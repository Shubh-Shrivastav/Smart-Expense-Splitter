import { useRef, useState, useCallback } from 'react';

/**
 * UploadZone — Drag-and-drop + click-to-browse file input
 * Props:
 *  - onFileSelected(file): called when a valid image is chosen
 */
export default function UploadZone({ onFileSelected }) {
  const inputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  const ACCEPTED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif', 'image/bmp'];

  const handleFile = useCallback(
    (file) => {
      if (!file) return;
      if (!ACCEPTED_TYPES.includes(file.type)) {
        alert('Please upload a valid image file (JPEG, PNG, WebP, BMP, or GIF).');
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        alert('File is too large. Maximum allowed size is 10 MB.');
        return;
      }
      onFileSelected(file);
    },
    [onFileSelected]
  );

  // ── Drag events ──────────────────────────────────────────────
  const onDragOver = (e) => { e.preventDefault(); setIsDragging(true); };
  const onDragLeave = () => setIsDragging(false);
  const onDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    handleFile(file);
  };

  // ── Click to browse ──────────────────────────────────────────
  const onClick = () => inputRef.current?.click();
  const onInputChange = (e) => handleFile(e.target.files?.[0]);

  return (
    <div
      id="upload-zone"
      className={`upload-zone ${isDragging ? 'drag-over' : ''}`}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      onClick={onClick}
      role="button"
      tabIndex={0}
      aria-label="Upload bill image"
      onKeyDown={(e) => e.key === 'Enter' && onClick()}
    >
      {/* Hidden native file input */}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        style={{ display: 'none' }}
        onChange={onInputChange}
        id="file-input"
      />

      <span className="upload-icon">🧾</span>
      <p className="upload-title">
        {isDragging ? 'Release to upload' : 'Drop your bill here'}
      </p>
      <p className="upload-hint">
        or <span>browse files</span> from your device
      </p>
      <p className="upload-types">Supports: JPEG · PNG · WebP · BMP · GIF · Max 10 MB</p>
    </div>
  );
}
