
import os
import json
import urllib.request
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
os.makedirs(MODEL_DIR, exist_ok=True)

MODEL_PATH = os.path.join(
    MODEL_DIR, "best_mnv2_pv_original.keras"
)

LABELS_PATH = os.path.join(
    MODEL_DIR, "labels_pv_original.json"
)

MODEL_URL = (
    "https://huggingface.co/ashikaasriarun/"
    "MobileNet-V2-PlantVillage/resolve/main/"
    "best_mnv2_pv_original.keras"
)

IMG_SIZE = 160

model = None
labels = []
model_error = None


def load_ai_model():
    global model, labels, model_error

    try:
        if not os.path.exists(LABELS_PATH):
            raise FileNotFoundError("Disease labels JSON not found")

        with open(LABELS_PATH, encoding="utf-8") as f:
            labels = json.load(f)

        if not isinstance(labels, list) or len(labels) != 38:
            raise ValueError("Expected 38 disease labels")

        if not os.path.exists(MODEL_PATH):
            print("Downloading trained AI model...")

            urllib.request.urlretrieve(
                MODEL_URL,
                MODEL_PATH
            )

        print("Loading TensorFlow model...")

        model = tf.keras.models.load_model(
            MODEL_PATH,
            compile=False
        )

        if model.output_shape[-1] != len(labels):
            raise ValueError("Model output and labels do not match")

        print("AI MODEL LOADED SUCCESSFULLY!")
        print("Total classes:", len(labels))

    except Exception as exc:
        model = None
        model_error = str(exc)
        print("AI MODEL ERROR:", model_error)


def format_label(label):
    if "___" in label:
        crop, disease = label.split("___", 1)
        crop = crop.replace("_", " ")
        disease = disease.replace("_", " ")
        return crop, disease

    return "Unknown", label.replace("_", " ")


# Load model when service starts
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
        "model_loaded": model is not None,
        "classes": len(labels),
        "error": model_error
    })


@app.post("/predict")
def predict():

    if model is None:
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

        image = image.resize(
            (IMG_SIZE, IMG_SIZE)
        )

        array = np.asarray(
            image,
            dtype=np.float32
        )

        array = np.expand_dims(array, axis=0)

        # Original MobileNetV2 preprocessing
        array = preprocess_input(array)

        predictions = model.predict(
            array,
            verbose=0
        )[0]

        index = int(np.argmax(predictions))

        label = labels[index]

        crop, disease = format_label(label)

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
                "Check the plant symptoms and growing conditions.",
                "Consult a local agriculture expert before applying treatment."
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
