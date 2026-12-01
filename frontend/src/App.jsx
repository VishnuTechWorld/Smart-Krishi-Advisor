
<section className="panel result-panel">
  <div className="panel-title">
    <div>
      <h3>AI Prediction Results</h3>
      <p>Plant disease analysis</p>
    </div>
    <span className="step">02</span>
  </div>

  {result ? (
    <div className="result-content">

      {Number(result.confidence) < 30 ? (
        <div className="confidence-warning">
          <AlertCircle size={18} />
          <div>
            <b>Prediction uncertain</b>
            <p>
              Confidence is low. Try uploading a clearer
              leaf image in good lighting.
            </p>
          </div>
        </div>
      ) : (
        <div className="result-badge">
          <CheckCircle2 size={16} />
          {result.mode === "model" ? "AI MODEL RESULT" : "DEMO RESULT"}
        </div>
      )}

      <div className="main-prediction">
        <span className="eyebrow-text">TOP PREDICTED RESULT</span>

        <h2>{result.disease}</h2>

        <p>
          Crop: <b>{result.crop}</b>
        </p>

        <div className="confidence">
          <span>Confidence score</span>
          <b>{Number(result.confidence).toFixed(2)}%</b>
        </div>

        <div className="progress">
          <i
            style={{
              width: `${Math.min(
                100,
                Math.max(0, Number(result.confidence) || 0)
              )}%`
            }}
          />
        </div>
      </div>

      <div className="top-predictions">
        <h4>
          <Scan size={17} />
          Top 3 possible predictions
        </h4>

        {(result.top_predictions || []).length > 0 ? (
          result.top_predictions.slice(0, 3).map((item, index) => (
            <div className="prediction-item" key={index}>
              <div className="prediction-info">
                <div className="prediction-name">
                  <span className="prediction-rank">
                    {index + 1}
                  </span>

                  <div>
                    <b>{item.disease}</b>
                    <small>{item.crop}</small>
                  </div>
                </div>

                <strong>
                  {Number(item.confidence).toFixed(2)}%
                </strong>
              </div>

              <div className="prediction-progress">
                <i
                  style={{
                    width: `${Math.min(
                      100,
                      Math.max(0, Number(item.confidence) || 0)
                    )}%`
                  }}
                />
              </div>
            </div>
          ))
        ) : (
          <p className="no-predictions">
            Top predictions are not available from the API.
          </p>
        )}
      </div>

      <div className="recommendation-box">
        <h4>
          <Lightbulb size={17} />
          Suggested next steps
        </h4>

        <ul>
          {(result.recommendations || []).map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
      </div>

      {result.mode !== "model" && (
        <div className="confidence-warning">
          <AlertCircle size={18} />
          Demo output only. No trained model result is available.
        </div>
      )}

    </div>
  ) : (
    <div className="empty-result">
      <div className="empty-leaf">
        <Scan size={28} />
      </div>

      <b>Waiting for your image</b>

      <p>
        Upload a plant leaf image to see disease predictions,
        confidence scores and suggested next steps.
      </p>
    </div>
  )}
</section>
