import joblib
import pandas as pd


MODEL_PATH = "../models/osd104_flight_ground_model.joblib"


def predict_sample(expression_values):
    """
    Predict whether a sample resembles
    Ground Control or Flight gene-expression patterns.
    """

    model = joblib.load(MODEL_PATH)

    sample = pd.DataFrame([expression_values])

    prediction = model.predict(sample)[0]

    probability = model.predict_proba(sample).max()

    return {
        "prediction": prediction,
        "confidence": float(probability)
    }