/**
 * LoadingOverlay — Full-screen glass overlay shown during OCR processing
 */
export default function LoadingOverlay() {
  return (
    <div className="loading-overlay" role="status" aria-live="polite" id="loading-overlay">
      <div className="spinner" aria-hidden="true" />
      <p className="loading-text">
        Scanning receipt
        <span className="loading-dots">
          <span>.</span><span>.</span><span>.</span>
        </span>
      </p>
      <p className="loading-subtext">OCR is reading your bill — this may take a few seconds</p>
    </div>
  );
}
