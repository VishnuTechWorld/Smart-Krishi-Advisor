
import os
import json
import threading
from io import BytesIO

import numpy as np
import tensorflow as tf

from flask import Flask, request, jsonify
from flask_cors import CORS
from PIL import Image

from tensorflow.keras.applications.mobilenet_v2 import preprocess_input

app = Flask(__name__)
CORS(app)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_DIR = os.path.join(BASE_DIR, "model")

MODEL_PATH = os.path.join(
    MODEL_DIR, "plant_disease_model.tflite"
)

LABELS_PATH = os.path.join(
    MODEL_DIR, "labels_pv_original.json"
)

IMG_SIZE = 160

interpreter = None
input_details = None
output_details = None
labels = []
model_error = None

prediction_lock = threading.Lock()


def load_ai_model():
    global interpreter, input_details
    global output_details, labels, model_error

    try:
        with open(LABELS_PATH, "r", encoding="utf-8") as f:
            labels = json.load(f)

        if not isinstance(labels, list) or len(labels) != 38:
            raise ValueError("Expected 38 disease labels")

        if not os.path.exists(MODEL_PATH):
            raise FileNotFoundError("TFLite model not found")

        interpreter = tf.lite.Interpreter(
            model_path=MODEL_PATH,
            num_threads=1
        )

        interpreter.allocate_tensors()

        input_details = interpreter.get_input_details()
        output_details = interpreter.get_output_details()

        if tuple(input_details[0]["shape"])[1:] != (160, 160, 3):
            raise ValueError("Unexpected model input shape")

        if output_details[0]["shape"][-1] != len(labels):
            raise ValueError("Model output and labels mismatch")

        print("TFLite MODEL LOADED SUCCESSFULLY!")
        print("Input:", input_details[0]["shape"])
        print("Classes:", len(labels))

    except Exception as exc:
        model_error = str(exc)
        interpreter = None
        print("MODEL ERROR:", model_error)


def format_label(label):
    if "___" in label:
        crop, disease = label.split("___", 1)
        return (
            crop.replace("_", " "),
            disease.replace("_", " ")
        )

    return "Unknown", label.replace("_", " ")


load_ai_model()


@app.get("/")
def home():
    return jsonify({
        "service": "Smart Krishi AI",
        "status": "running"
    })


@app.get("/health")
def health():
    return jsonify({
        "status": "ok",
        "model_loaded": interpreter is not None,
        "classes": len(labels),
        "error": model_error
    })


@app.post("/predict")
def predict():

    if interpreter is None:
        return jsonify({
            "error": "AI model is not loaded",
            "details": model_error
        }), 503

    uploaded = request.files.get("image")

    if uploaded is None:
        return jsonify({
            "error": "Please upload a plant leaf image"
        }), 400

    try:
        image = Image.open(
            BytesIO(uploaded.read())
        ).convert("RGB")

        image = image.resize((IMG_SIZE, IMG_SIZE))

        array = np.asarray(image, dtype=np.float32)
        array = np.expand_dims(array, axis=0)

        # Same preprocessing used during MobileNetV2 training
        array = preprocess_input(array)

        with prediction_lock:
            interpreter.set_tensor(
                input_details[0]["index"],
                array
            )

            interpreter.invoke()

            predictions = interpreter.get_tensor(
                output_details[0]["index"]
            )[0]

        index = int(np.argmax(predictions))

        crop, disease = format_label(labels[index])

        confidence = float(predictions[index]) * 100

        top_indices = np.argsort(predictions)[-3:][::-1]

        top_predictions = []

        for i in top_indices:
            c, d = format_label(labels[int(i)])

            top_predictions.append({
                "crop": c,
                "disease": d,
                "confidence": round(
                    float(predictions[int(i)]) * 100, 2
                )
            })

        return jsonify({
            "crop": crop,
            "disease": disease,
            "confidence": round(confidence, 2),
            "mode": "model",
            "top_predictions": top_predictions,
            "recommendations": [
                "This is an AI screening result, not a confirmed diagnosis.",
                "Check plant symptoms and growing conditions.",
                "Consult a local agriculture expert before treatment."
            ]
        })

    except Exception as exc:
        print("Prediction error:", str(exc))

        return jsonify({
            "error": "Image prediction failed",
            "details": str(exc)
        }), 500


if __name__ == "__main__":
    app.run(
        host="0.0.0.0",
        port=int(os.getenv("PORT", 5001)),
        debug=False
    )
