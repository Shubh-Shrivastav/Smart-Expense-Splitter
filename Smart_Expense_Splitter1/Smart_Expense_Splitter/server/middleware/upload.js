const multer = require('multer');

// Store files in memory (Buffer) — passed directly to Tesseract, no disk I/O
const storage = multer.memoryStorage();

// File filter — only accept common image formats
const fileFilter = (req, file, cb) => {
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif', 'image/bmp', 'image/tiff'];

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true); // Accept file
  } else {
    cb(new Error(`Unsupported file type: ${file.mimetype}. Please upload a JPEG, PNG, WebP, or BMP image.`), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB max
  },
});

module.exports = upload;
