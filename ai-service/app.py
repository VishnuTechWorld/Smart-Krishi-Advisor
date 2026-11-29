import os
from io import BytesIO
from flask import Flask, request, jsonify
from flask_cors import CORS
from PIL import Image
import numpy as np

app = Flask(__name__)
CORS(app)
MODEL_PATH = os.getenv("MODEL_PATH", "model/plant_disease_model.keras")
LABELS_PATH = os.getenv("LABELS_PATH", "model/labels.txt")
model = None
labels = []

try:
    import tensorflow as tf
    if os.path.exists(MODEL_PATH):
        model = tf.keras.models.load_model(MODEL_PATH)
        if os.path.exists(LABELS_PATH):
            with open(LABELS_PATH, encoding="utf-8") as f:
                labels = [line.strip() for line in f if line.strip()]
        print("Trained plant disease model loaded.")
    else:
        print("No trained model found: demo mode enabled.")
except Exception as exc:
    print(f"TensorFlow/model unavailable: {exc}. Demo mode enabled.")

@app.get("/health")
def health():
    return jsonify({"status": "ok", "model_loaded": model is not None})

@app.post("/predict")
def predict():
    uploaded = request.files.get("image")
    if uploaded is None:
        return jsonify({"error": "Image file is required"}), 400
    try:
        image = Image.open(BytesIO(uploaded.read())).convert("RGB").resize((224, 224))
    except Exception:
        return jsonify({"error": "Please upload a valid JPG or PNG image."}), 400

    if model is None:
        return jsonify({
            "crop": "Plant", "disease": "Demo result — model not trained",
            "confidence": 0, "mode": "demo",
            "recommendations": [
                "This is a demonstration response, not a real diagnosis.",
                "Train and install a compatible TensorFlow model to enable predictions.",
                "For crop treatment, consult a local agriculture expert."
            ]
        })

    array = np.asarray(image, dtype=np.float32) / 255.0
    prediction = model.predict(np.expand_dims(array, axis=0), verbose=0)[0]
    index = int(np.argmax(prediction))
    label = labels[index] if index < len(labels) else f"Class {index}"
    confidence = float(prediction[index]) * 100
    return jsonify({
        "crop": label.split("___")[0] if "___" in label else "Unknown crop",
        "disease": label, "confidence": round(confidence, 2), "mode": "model",
        "recommendations": [
            "Treat this result as a screening aid, not a confirmed diagnosis.",
            "Compare with symptoms and consult a local agriculture expert before treatment."
        ]
    })

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=int(os.getenv("PORT", 5001)), debug=True)
