from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import pandas as pd
import joblib
import io
from pathlib import Path


# --------------------------------------------------
# FastAPI app
# --------------------------------------------------

app = FastAPI(
    title="OSD-104 Gene Expression Explorer",
    description="Educational ML demo using public NASA OSDR OSD-104 data."
)


# --------------------------------------------------
# CORS
# --------------------------------------------------

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# --------------------------------------------------
# Load trained model
# --------------------------------------------------

MODEL_PATH = (
    Path(__file__).resolve().parents[2]
    / "models"
    / "osd104_flight_ground_model.joblib"
)

model = joblib.load(MODEL_PATH)

print("Model loaded successfully!")
print("Model path:", MODEL_PATH)


# --------------------------------------------------
# Home endpoint
# --------------------------------------------------

@app.get("/")
def home():
    return {
        "status": "online",
        "project": "NASA OSD-104 Gene Expression Explorer"
    }


# --------------------------------------------------
# Prediction endpoint
# --------------------------------------------------

@app.post("/predict")
async def predict(file: UploadFile = File(...)):

    try:

        # Read uploaded CSV
        contents = await file.read()

        expression_df = pd.read_csv(
            io.BytesIO(contents)
        )

        print("\n-----------------------------")
        print("CSV received")
        print("CSV shape:", expression_df.shape)
        print(
            "CSV columns:",
            expression_df.columns[:5].tolist()
        )

        # --------------------------------------------------
        # Identify gene ID column
        # --------------------------------------------------

        if "gene_id" in expression_df.columns:

            expression_df = expression_df.set_index(
                "gene_id"
            )

        elif "Unnamed: 0" in expression_df.columns:

            expression_df = expression_df.set_index(
                "Unnamed: 0"
            )

        else:

            raise ValueError(
                "CSV must contain either 'gene_id' "
                "or 'Unnamed: 0' as the gene ID column."
            )

        # --------------------------------------------------
        # Transpose data
        #
        # Original:
        # rows    = genes
        # columns = mice
        #
        # After transpose:
        # rows    = mice
        # columns = genes
        # --------------------------------------------------

        sample_matrix = expression_df.T

        print(
            "Prediction matrix shape:",
            sample_matrix.shape
        )

        print(
            "First samples:",
            sample_matrix.index[:5].tolist()
        )

        # --------------------------------------------------
        # Get genes expected by trained model
        # --------------------------------------------------

        if not hasattr(model, "feature_names_in_"):

            raise ValueError(
                "The saved model does not contain "
                "gene feature names. Please retrain "
                "and save the model using the updated notebook code."
            )

        expected_genes = list(
            model.feature_names_in_
        )

        print(
            "Expected genes:",
            len(expected_genes)
        )

        print(
            "Uploaded genes:",
            len(sample_matrix.columns)
        )

        # --------------------------------------------------
        # Check for missing genes
        # --------------------------------------------------

        missing_genes = [
            gene
            for gene in expected_genes
            if gene not in sample_matrix.columns
        ]

        if missing_genes:

            raise ValueError(
                f"Missing {len(missing_genes)} genes "
                "from uploaded CSV."
            )

        # --------------------------------------------------
        # Arrange genes in exactly the same order
        # used during model training
        # --------------------------------------------------

        sample_matrix = sample_matrix.reindex(
            columns=expected_genes
        )

        print(
            "Final prediction matrix:",
            sample_matrix.shape
        )

        # --------------------------------------------------
        # Make predictions
        # --------------------------------------------------

        predictions = model.predict(
            sample_matrix
        )

        probabilities = model.predict_proba(
            sample_matrix
        ).max(axis=1)

        # --------------------------------------------------
        # Build results
        # --------------------------------------------------

        results = {}

        for sample, prediction, probability in zip(
            sample_matrix.index,
            predictions,
            probabilities
        ):

            results[str(sample)] = {
                "prediction": str(prediction),
                "probability": round(
                    float(probability),
                    4
                )
            }

        print("Prediction completed successfully!")
        print("-----------------------------\n")

        return {
            "results": results
        }

    # --------------------------------------------------
    # Error handling
    # --------------------------------------------------

    except Exception as e:

        print("\nPREDICTION ERROR:")
        print(repr(e))
        print("-----------------------------\n")

        raise HTTPException(
            status_code=500,
            detail=str(e)
        )