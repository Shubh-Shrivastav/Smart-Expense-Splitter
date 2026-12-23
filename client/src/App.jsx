import { useState, useEffect, useRef, useCallback } from 'react';

import UploadZone from './components/UploadZone';
import ImagePreview from './components/ImagePreview';
import ResultCard from './components/ResultCard';
import LoadingOverlay from './components/LoadingOverlay';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default function App() {
  // ─── State ──────────────────────────────────────────────────────────────
  const [file, setFile]             = useState(null);         // selected File object
  const [previewUrl, setPreviewUrl] = useState(null);         // object URL for <img>
  const [loading, setLoading]       = useState(false);        // OCR in progress
  const [error, setError]           = useState(null);         // error message string

  // OCR result from backend
  const [ocrResult, setOcrResult]   = useState(null);         // { totalAmount, currency, numPersons, splitValue, recordId }

  // Person count (lives here so slider updates trigger live split)
  const [numPersons, setNumPersons] = useState(2);

  // Computed split (updated live when numPersons changes after OCR)
  const [splitValue, setSplitValue] = useState(null);

  // Debounce ref for split API
  const splitTimer = useRef(null);

  // ─── Cleanup object URL on unmount / file change ─────────────────────────
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  // ─── Live split recalculation ─────────────────────────────────────────────
  useEffect(() => {
    if (!ocrResult) return;

    // Instant local calculation
    const localSplit = parseFloat((ocrResult.totalAmount / numPersons).toFixed(2));
    setSplitValue(localSplit);

    // Debounced server-side update (saves to MongoDB)
    clearTimeout(splitTimer.current);
    splitTimer.current = setTimeout(async () => {
      try {
        await fetch(`${API_URL}/api/bill/split`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            totalAmount: ocrResult.totalAmount,
            currency: ocrResult.currency,
            numPersons,
            recordId: ocrResult.recordId,
          }),
        });
      } catch (_) {
        // Silent — local split value is already shown
      }
    }, 600);

    return () => clearTimeout(splitTimer.current);
  }, [numPersons, ocrResult]);

  // ─── File selection handler ───────────────────────────────────────────────
  const handleFileSelected = useCallback((selectedFile) => {
    // Reset previous state
    setError(null);
    setOcrResult(null);
    setSplitValue(null);

    // Revoke old preview URL to free memory
    if (previewUrl) URL.revokeObjectURL(previewUrl);

    setFile(selectedFile);
    setPreviewUrl(URL.createObjectURL(selectedFile));
  }, [previewUrl]);

  // ─── Remove file ──────────────────────────────────────────────────────────
  const handleRemove = useCallback(() => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(null);
    setPreviewUrl(null);
    setOcrResult(null);
    setSplitValue(null);
    setError(null);
  }, [previewUrl]);

  // ─── Scan bill (POST to backend) ──────────────────────────────────────────
  const handleScan = useCallback(async () => {
    if (!file) return;

    setLoading(true);
    setError(null);
    setOcrResult(null);
    setSplitValue(null);

    try {
      const formData = new FormData();
      formData.append('image', file);
      formData.append('numPersons', numPersons.toString());

      const res = await fetch(`${API_URL}/api/bill/upload`, {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || `Server error (${res.status})`);
      }

      setOcrResult(data);
      setSplitValue(data.splitValue);
    } catch (err) {
      console.error('Scan failed:', err);
      setError(err.message || 'Failed to connect to the server. Is the backend running?');
    } finally {
      setLoading(false);
    }
  }, [file, numPersons]);

  // ─── Person count controls ────────────────────────────────────────────────
  const decrement = () => setNumPersons((n) => Math.max(1, n - 1));
  const increment = () => setNumPersons((n) => Math.min(50, n + 1));

  // Person dot icons (up to 10 shown)
  const personDots = Array.from({ length: Math.min(numPersons, 10) }, (_, i) => (
    <span
      key={i}
      className={`person-dot ${i < numPersons ? 'active' : ''}`}
      title={`Person ${i + 1}`}
    >
      🧑
    </span>
  ));

  // ─── Render ───────────────────────────────────────────────────────────────
  return (
    <>
      {/* Loading overlay */}
      {loading && <LoadingOverlay />}

      <div className="app-wrapper">
        {/* ── Header ─────────────────────────────────────────────────── */}
        <header className="app-header">
          <div className="app-logo" aria-hidden="true">💰</div>
          <h1 className="app-title">Smart Expense Splitter</h1>
          <p className="app-subtitle">
            Upload a receipt · Extract the total with AI·OCR · Split it fairly
          </p>
        </header>

        <div className="stack">
          {/* ── Upload / Preview Section ──────────────────────────────── */}
          <section className="glass-card" aria-label="Bill upload">
            <p className="section-label">Step 1 — Upload Bill</p>

            {!file ? (
              <UploadZone onFileSelected={handleFileSelected} />
            ) : (
              <ImagePreview
                file={file}
                previewUrl={previewUrl}
                onRemove={handleRemove}
              />
            )}
          </section>

          {/* ── Person Selector ───────────────────────────────────────── */}
          <section className="glass-card" aria-label="Number of persons">
            <p className="section-label">Step 2 — Number of Persons</p>

            <div className="person-selector">
              <label htmlFor="person-stepper">How many people are splitting the bill?</label>

              <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
                {/* Stepper control */}
                <div className="stepper" id="person-stepper" role="group" aria-label="Person count stepper">
                  <button
                    className="stepper-btn"
                    onClick={decrement}
                    disabled={numPersons <= 1}
                    aria-label="Decrease persons"
                    id="btn-decrease-persons"
                  >
                    −
                  </button>
                  <span className="stepper-value" aria-live="polite" id="persons-display">
                    {numPersons}
                  </span>
                  <button
                    className="stepper-btn"
                    onClick={increment}
                    disabled={numPersons >= 50}
                    aria-label="Increase persons"
                    id="btn-increase-persons"
                  >
                    +
                  </button>
                </div>

                {/* Visual person dots */}
                <div className="person-icons" aria-hidden="true">
                  {personDots}
                  {numPersons > 10 && (
                    <span style={{ color: 'var(--color-text-muted)', fontSize: 13, marginLeft: 4 }}>
                      +{numPersons - 10} more
                    </span>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* ── Scan Button ───────────────────────────────────────────── */}
          <button
            id="btn-scan"
            className="btn-scan"
            onClick={handleScan}
            disabled={!file || loading}
            aria-busy={loading}
          >
            {loading ? 'Scanning…' : '🔍 Scan Bill & Split'}
          </button>

          {/* ── Error Banner ──────────────────────────────────────────── */}
          {error && (
            <div className="error-banner" role="alert" id="error-banner">
              <span className="error-icon">⚠️</span>
              <p className="error-text">{error}</p>
            </div>
          )}

          {/* ── Result Card ───────────────────────────────────────────── */}
          {ocrResult && splitValue !== null && (
            <section aria-label="Split result">
              <p className="section-label" style={{ marginBottom: 16 }}>
                Step 3 — Split Result
              </p>
              <ResultCard
                totalAmount={ocrResult.totalAmount}
                currency={ocrResult.currency}
                numPersons={numPersons}
                splitValue={splitValue}
              />
            </section>
          )}
        </div>

        {/* ── Footer ─────────────────────────────────────────────────── */}
        <footer style={{ textAlign: 'center', marginTop: 48, color: 'var(--color-text-faint)', fontSize: 12 }}>
          Smart Expense Splitter · Powered by Tesseract OCR &amp; MongoDB
        </footer>
      </div>
    </>
  );
}
