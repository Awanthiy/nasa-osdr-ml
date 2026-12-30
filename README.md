# 🧬 OSD-104 Gene Expression Explorer

### Exploring spaceflight-associated gene-expression patterns in mouse soleus muscle using NASA OSDR data

An independent machine-learning project exploring gene-expression patterns between **spaceflight and ground-control mice** using publicly available data from NASA's Open Science Data Repository (OSDR).

The project combines **scientific data analysis, machine learning, Python, and a web-based prediction interface** to provide a small, reproducible introduction to space-life-science data.

> **Educational project:** This is an independent analysis using publicly available NASA OSDR data. It is not an official NASA tool, NASA-affiliated project, or NASA research publication.

---

## 🚀 Project Overview

This project uses **OSD-104 (Rodent Research-1)**, a NASA spaceflight study containing transcriptomic and epigenomic data from mouse soleus muscle.

The main question explored is:

> **How does gene expression in mouse soleus muscle differ between spaceflight and ground-control samples?**

The project follows a simple workflow:

```text
NASA OSDR Dataset
       ↓
Data Preparation
       ↓
Exploratory Analysis
       ↓
Gene Expression Comparison
       ↓
Feature Selection
       ↓
Machine Learning
       ↓
Flight / Ground Classification
       ↓
Interactive Web Demo
```

---

## 🔬 Dataset

**Study:** OSD-104 — Rodent Research-1 (RR1) NASA Validation Flight

**Organism:** *Mus musculus*

**Tissue:** Soleus muscle

**Assay:** RNA sequencing (RNA-Seq)

**Samples:** 12 mice

- 6 Ground Control samples
- 6 Spaceflight samples

**Gene features:** approximately 22,438 genes

The project uses the NASA-provided normalized RNA-seq expression data.

### Dataset identifier

**GeneLab ID:** GLDS-104

**DOI:** `10.26030/em9r-w619`

The original dataset should be obtained from the NASA Open Science Data Repository and placed locally at:

```text
data/raw/GLDS-104_rna_seq_Normalized_Counts_GLbulkRNAseq.csv
```

The raw dataset is **not included in this repository**.

---

## 📊 Exploratory Data Analysis

The notebook explores the OSD-104 dataset through several steps.

### Expression distribution

Log-transformed gene-expression distributions are examined across all mouse samples to identify major differences in overall expression profiles and potential outlier samples.

### Principal Component Analysis

PCA is used to visualize high-dimensional gene-expression patterns and explore whether the samples show separation between Ground Control and Flight groups.

### Gene-expression comparison

Mean expression is calculated for the Ground Control and Flight groups.

A log2 fold-change is then calculated as:

```text
log2((Flight Mean + 1) / (Ground Mean + 1))
```

This provides an exploratory view of genes with larger expression differences between the two groups.

### Statistical testing

Welch's t-test is applied to individual genes, followed by Benjamini-Hochberg false-discovery-rate correction.

The resulting analysis is intended for **exploration and learning**, rather than definitive biological conclusions.

---

## 🤖 Machine Learning

The project uses a simple supervised-learning approach to classify samples as:

```text
Ground
   or
Flight
```

### Model pipeline

The final model uses:

1. StandardScaler
2. SelectKBest with ANOVA F-statistic
3. Top 20 features selected inside the machine-learning pipeline
4. Logistic Regression

The complete pipeline is evaluated using **Leave-One-Out Cross-Validation (LOOCV)**.

```text
Gene Expression
       ↓
Standardization
       ↓
Feature Selection
       ↓
Logistic Regression
       ↓
Ground / Flight
```

### Why Logistic Regression?

Logistic Regression was selected because it is:

- simple
- interpretable
- computationally lightweight
- suitable for demonstrating a basic classification workflow
- easier to inspect than a more complex model

The goal is to demonstrate a scientifically responsible machine-learning workflow rather than build a production-grade biological prediction system.

---

## 📈 Model Evaluation

In the current educational experiment, the leakage-controlled Leave-One-Out evaluation classified all 12 available samples correctly.

```text
LOOCV accuracy: 100% (12/12)
```

### ⚠️ Important interpretation

This result **should not be interpreted as evidence that the model will achieve 100% accuracy on new biological samples**.

The dataset contains only 12 mice and thousands of gene features. With such a small sample size, machine-learning performance estimates can be highly unstable and overfitting remains a major concern.

Therefore, this project treats the result as a **learning demonstration**, not as a validated predictive model.

---

## 🖥️ Interactive Web Application

The project includes a web interface where users can upload the OSD-104 normalized expression CSV and run the trained model.

The application provides:

- CSV upload
- sample classification
- Ground / Flight prediction
- prediction confidence
- sample-level results
- summary of classifications
- explanation of the ML workflow

### Application architecture

```text
React Frontend
      │
      │ HTTP POST
      ▼
FastAPI Backend
      │
      ▼
Scikit-learn Model
      │
      ▼
Ground / Flight Prediction
```

### Technologies

**Frontend**

- React
- Vite
- CSS

**Backend**

- Python
- FastAPI
- pandas
- scikit-learn
- joblib

**Data Science**

- pandas
- NumPy
- SciPy
- statsmodels
- scikit-learn
- Matplotlib

---

## 📁 Project Structure

```text
nasa-osdr-ml/
│
├── README.md
├── LICENSE
├── requirements.txt
│
├── data/
│   ├── raw/
│   │   └── README.md
│   │
│   └── processed/
│       └── README.md
│
├── notebooks/
│   └── 01_exploring_osd104.ipynb
│
├── src/
│   ├── __init__.py
│   ├── data_preprocessing.py
│   ├── train_model.py
│   └── predict.py
│
├── models/
│   ├── osd104_flight_ground_model.joblib
│   └── osd104_gene_ids.csv
│
├── figures/
│   ├── top_20_genes.csv
│   └── .gitkeep
│
├── docs/
│   ├── methodology.md
│   └── limitations.md
│
└── app/
    ├── backend/
    │   ├── main.py
    │   └── requirements.txt
    │
    └── frontend/
        ├── package.json
        └── src/
            ├── App.jsx
            └── App.css
```

---

## ⚙️ Running the Project Locally

### 1. Clone the repository

```bash
git clone https://github.com/Awanthiy/nasa-osdr-ml.git
cd nasa-osdr-ml
```

### 2. Create a Python environment

```bash
python -m venv .venv
```

Activate it on Windows:

```powershell
.venv\Scripts\Activate.ps1
```

### 3. Install Python dependencies

```bash
pip install -r requirements.txt
```

### 4. Add the OSD-104 dataset

Download the NASA OSD-104 normalized RNA-seq expression dataset.

Place it here:

```text
data/raw/GLDS-104_rna_seq_Normalized_Counts_GLbulkRNAseq.csv
```

### 5. Run the notebook

Open:

```text
notebooks/01_exploring_osd104.ipynb
```

The notebook demonstrates the exploratory analysis and machine-learning workflow.

---

## 🌐 Running the Web Application

### Backend

Open a terminal:

```powershell
cd app/backend
```

Install dependencies:

```powershell
pip install -r requirements.txt
```

Start FastAPI:

```powershell
uvicorn main:app --reload
```

The API will run locally at:

```text
http://127.0.0.1:8000
```

### Frontend

Open another terminal:

```powershell
cd app/frontend
```

Install dependencies:

```powershell
npm install
```

Start the development server:

```powershell
npm run dev
```

Open the local URL shown by Vite in your browser.

---

## 🧪 Reproducibility

The project is designed so that the main analysis can be reproduced from the publicly available OSD-104 dataset.

Important design choices include:

- using the original NASA OSDR dataset
- keeping the raw dataset outside the repository
- using a documented preprocessing workflow
- performing feature selection inside the ML pipeline
- using Leave-One-Out Cross-Validation
- saving the trained scikit-learn pipeline
- keeping the web API separate from the data-analysis notebook

---

## ⚠️ Limitations

This project has several important limitations.

### Small sample size

Only 12 mouse samples are available for this analysis.

This makes statistical and machine-learning conclusions highly uncertain.

### High-dimensional data

There are thousands of gene features compared with only 12 observations.

This creates a substantial risk of overfitting.

### Educational model

The classifier is intended to demonstrate an ML workflow and should not be used for biological or medical prediction.

### Spaceflight-associated effects

A Flight vs Ground comparison cannot automatically attribute observed differences specifically to microgravity.

Spaceflight involves multiple environmental factors, including radiation and other mission-related conditions.

Therefore, this project uses the terminology:

> **spaceflight-associated gene-expression patterns**

rather than claiming that individual changes are caused solely by microgravity.

### Limited biological interpretation

The project does not attempt to establish biological mechanisms or causal relationships.

---

## 🔭 Future Improvements

Possible future directions include:

- stronger statistical differential-expression workflows
- biological pathway enrichment analysis
- gene annotation
- additional OSDR datasets
- larger independent validation datasets
- comparison of multiple ML algorithms
- improved model interpretability
- SHAP-based feature interpretation
- integration of additional metadata
- automated dataset preprocessing
- deployment of the prediction API and frontend
- exploration of other space-life-science studies

These would be considered future learning directions rather than claims of current capability.

---

## 🌌 Why I Built This

This project is a small step toward learning how machine learning and software engineering can be applied to scientific datasets.

As a Software Engineering graduate currently learning AI/ML and data science, I wanted to move beyond conventional software projects and explore real scientific data from space-life-science research.

The goal was not to build a large research system, but to understand the workflow:

```text
Scientific Dataset
       ↓
Understand the Data
       ↓
Analyze Patterns
       ↓
Build a Responsible ML Experiment
       ↓
Create a Reproducible Tool
```

---

## 📚 Data Source & Citation

This project uses data from:

**NASA Open Science Data Repository (OSDR)**

Study:

**OSD-104 — Rodent Research-1 (RR1) NASA Validation Flight: Mouse soleus muscle transcriptomic and epigenomic data**

GeneLab ID:

```text
GLDS-104
```

DOI:

```text
10.26030/em9r-w619
```

Please cite the original NASA OSDR study when using the dataset.

---

## 👩‍💻 Author

**Awanthi Malawanage**

BSc (Hons) Software Engineering

Independent Software Engineering & AI/ML Learner

Sri Lanka

---

## ⚖️ Disclaimer

This repository is an **independent educational project**.

It is not an official NASA project, NASA software product, NASA-affiliated research project, or representation of NASA.

The NASA OSDR data used in this project is publicly available and remains subject to the terms and attribution requirements of the original data source.

---

⭐ If you find this project useful for learning about machine learning and open space-life-science data, feel free to explore the repository.
