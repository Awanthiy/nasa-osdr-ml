import { useState } from "react";
import "./App.css";

const API_URL = "http://127.0.0.1:8000";

function App() {
  const [file, setFile] = useState(null);
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");

  const handleFile = (selectedFile) => {
    if (!selectedFile) return;

    if (!selectedFile.name.toLowerCase().endsWith(".csv")) {
      setError("Please upload a CSV file.");
      return;
    }

    setFile(selectedFile);
    setResults(null);
    setError("");
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);

    const droppedFile = e.dataTransfer.files[0];
    handleFile(droppedFile);
  };

  const runPrediction = async () => {
    if (!file) {
      setError("Please upload an OSD-104 CSV file first.");
      return;
    }

    setLoading(true);
    setError("");
    setResults(null);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch(`${API_URL}/predict`, {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Prediction failed.");
      }

      setResults(data.results);
    } catch (err) {
      console.error(err);
      setError(err.message || "Unable to connect to the prediction API.");
    } finally {
      setLoading(false);
    }
  };

  const resultEntries = results
    ? Object.entries(results)
    : [];

  const flightCount = resultEntries.filter(
    ([, value]) => value.prediction === "Flight"
  ).length;

  const groundCount = resultEntries.filter(
    ([, value]) => value.prediction === "Ground"
  ).length;

  return (
    <div className="app">

      {/* NAVBAR */}
      <header className="navbar">
        <div className="nav-inner">

          <div className="brand">
            <div className="brand-mark">OS</div>

            <div>
              <div className="brand-name">
                OSD-104 Explorer
              </div>

              <div className="brand-subtitle">
                NASA Open Science Data Repository
              </div>
            </div>
          </div>

          <div className="status">
            <span className="status-dot"></span>
            Educational ML Demo
          </div>

        </div>
      </header>


      {/* MAIN */}
      <main className="main">

        {/* HERO */}
        <section className="hero">

          <div className="eyebrow">
            <span>NASA OSDR</span>
            <span className="dot">•</span>
            <span>RODENT RESEARCH-1</span>
          </div>

          <h1>
            Exploring the
            <span> effects of spaceflight.</span>
          </h1>

          <p className="hero-description">
            An independent machine-learning project exploring
            gene-expression patterns in mouse soleus muscle
            using publicly available OSD-104 data.
          </p>

          <div className="hero-tags">
            <span>🧬 Gene Expression</span>
            <span>🤖 Machine Learning</span>
            <span>🚀 Space Biology</span>
          </div>

        </section>


        {/* WORKSPACE */}
        <section className="workspace">

          <div className="section-number">
            01
          </div>

          <div className="section-heading">
            <div>
              <p className="section-label">
                ANALYSIS
              </p>

              <h2>
                Classify gene-expression samples
              </h2>
            </div>

            <p className="section-description">
              Upload the NASA OSD-104 normalized expression
              dataset to classify each mouse sample as
              Ground Control or Flight.
            </p>
          </div>


          {/* UPLOAD */}
          <div
            className={`upload-zone ${
              dragging ? "dragging" : ""
            } ${file ? "has-file" : ""}`}
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
          >

            <input
              type="file"
              accept=".csv"
              id="file-input"
              onChange={(e) =>
                handleFile(e.target.files[0])
              }
            />

            <label htmlFor="file-input">

              <div className="upload-icon">
                {file ? "✓" : "↑"}
              </div>

              {file ? (
                <>
                  <h3>{file.name}</h3>

                  <p>
                    CSV ready for analysis
                  </p>
                </>
              ) : (
                <>
                  <h3>
                    Drop your CSV here
                  </h3>

                  <p>
                    or <span>browse files</span>
                  </p>

                  <small>
                    OSD-104 normalized gene-expression data
                  </small>
                </>
              )}

            </label>
          </div>


          {/* ACTIONS */}
          <div className="actions">

            <button
              className="primary-button"
              onClick={runPrediction}
              disabled={!file || loading}
            >
              {loading ? (
                <>
                  <span className="spinner"></span>
                  Analyzing samples...
                </>
              ) : (
                <>
                  Run ML Prediction
                  <span>→</span>
                </>
              )}
            </button>

            {file && (
              <button
                className="clear-button"
                onClick={() => {
                  setFile(null);
                  setResults(null);
                  setError("");
                }}
              >
                Clear
              </button>
            )}

          </div>


          {/* ERROR */}
          {error && (
            <div className="error-box">
              <strong>Something went wrong</strong>
              <span>{error}</span>
            </div>
          )}


          {/* RESULTS */}
          {results && (
            <section className="results">

              <div className="results-header">

                <div>
                  <p className="section-label">
                    PREDICTION RESULTS
                  </p>

                  <h2>
                    Sample classification
                  </h2>
                </div>

                <div className="sample-count">
                  {resultEntries.length} samples analyzed
                </div>

              </div>


              {/* SUMMARY */}
              <div className="summary-grid">

                <div className="summary-card">
                  <span className="summary-icon ground">
                    G
                  </span>

                  <div>
                    <span>Ground Control</span>
                    <strong>{groundCount}</strong>
                  </div>
                </div>


                <div className="summary-card">
                  <span className="summary-icon flight">
                    F
                  </span>

                  <div>
                    <span>Flight</span>
                    <strong>{flightCount}</strong>
                  </div>
                </div>

              </div>


              {/* RESULT LIST */}
              <div className="result-list">

                {resultEntries.map(
                  ([sample, value]) => {

                    const confidence =
                      value.probability * 100;

                    const isFlight =
                      value.prediction === "Flight";

                    return (
                      <div
                        className="result-row"
                        key={sample}
                      >

                        <div className="sample-info">

                          <div className="sample-badge">
                            {isFlight ? "F" : "G"}
                          </div>

                          <div>
                            <strong>{sample}</strong>

                            <span>
                              OSD-104 mouse sample
                            </span>
                          </div>

                        </div>


                        <div
                          className={`prediction ${
                            isFlight
                              ? "flight"
                              : "ground"
                          }`}
                        >
                          {value.prediction}
                        </div>


                        <div className="confidence">

                          <div className="confidence-top">
                            <span>Confidence</span>
                            <strong>
                              {confidence.toFixed(1)}%
                            </strong>
                          </div>

                          <div className="progress">
                            <div
                              style={{
                                width: `${confidence}%`,
                              }}
                            />
                          </div>

                        </div>

                      </div>
                    );
                  }
                )}

              </div>

            </section>
          )}

        </section>


        {/* METHOD */}
        <section className="method">

          <div className="method-intro">
            <p className="section-label">
              HOW IT WORKS
            </p>

            <h2>
              From gene expression
              <br />
              to classification.
            </h2>
          </div>


          <div className="method-steps">

            <div className="method-step">
              <span>01</span>

              <h3>
                NASA OSD-104
              </h3>

              <p>
                Normalized RNA-seq expression
                data from mouse soleus muscle.
              </p>
            </div>


            <div className="method-step">
              <span>02</span>

              <h3>
                Feature selection
              </h3>

              <p>
                Statistical feature selection
                identifies informative gene-expression
                patterns.
              </p>
            </div>


            <div className="method-step">
              <span>03</span>

              <h3>
                Logistic regression
              </h3>

              <p>
                A simple supervised model
                classifies samples as Ground or Flight.
              </p>
            </div>

          </div>

        </section>


        {/* DISCLAIMER */}
        <section className="disclaimer">

          <div className="disclaimer-icon">
            i
          </div>

          <div>
            <strong>
              Independent educational project
            </strong>

            <p>
              This project uses publicly available NASA
              Open Science Data Repository data. It is
              an independent educational analysis and is
              not an official NASA tool or NASA-affiliated
              research project.
            </p>
          </div>

        </section>

      </main>


      {/* FOOTER */}
      <footer>

        <div>
          <strong>OSD-104 Explorer</strong>
          <span>
            Built for learning from open space-life-science data.
          </span>
        </div>

        <span>
          NASA OSDR · Rodent Research-1
        </span>

      </footer>

    </div>
  );
}

export default App;