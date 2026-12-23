/**
 * ImagePreview — Shows a thumbnail of the uploaded image with filename, size, and a remove button
 * Props:
 *  - file: File object
 *  - previewUrl: object URL string created with URL.createObjectURL()
 *  - onRemove(): called when user clicks "Remove"
 */
export default function ImagePreview({ file, previewUrl, onRemove }) {
  const formatSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="preview-wrapper" id="image-preview">
      <img
        src={previewUrl}
        alt={`Preview of ${file.name}`}
        className="preview-img"
      />
      <div className="preview-meta">
        <div>
          <span className="preview-filename" title={file.name}>
            📄 {file.name}
          </span>
          <span style={{ marginLeft: 8, color: 'var(--color-text-faint)', fontSize: 11 }}>
            {formatSize(file.size)}
          </span>
        </div>
        <button className="btn-remove" onClick={onRemove} id="btn-remove-image">
          ✕ Remove
        </button>
      </div>
    </div>
  );
}
