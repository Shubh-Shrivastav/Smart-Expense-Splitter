const express = require('express');
const router = express.Router();

const upload = require('../middleware/upload');
const { extractAmountFromImage } = require('../utils/ocr');
const BillRecord = require('../models/BillRecord');
const sequelize = require('../config/database');

/**
 * POST /api/bill/upload
 *
 * Accepts a multipart/form-data request with:
 *  - image: the bill/receipt image file
 *  - numPersons: number of persons to split among
 *
 * Returns:
 *  {
 *    success: true,
 *    totalAmount: number,
 *    currency: string,
 *    numPersons: number,
 *    splitValue: number,
 *    recordId: string | null
 *  }
 */
router.post('/upload', upload.single('image'), async (req, res) => {
  try {
    // ── Validate file ──────────────────────────────────────────────────────
    if (!req.file) {
      return res.status(400).json({ success: false, error: 'No image file uploaded. Please attach a bill image.' });
    }

    // ── Validate numPersons ────────────────────────────────────────────────
    const numPersons = parseInt(req.body.numPersons, 10);
    if (isNaN(numPersons) || numPersons < 1 || numPersons > 100) {
      return res.status(400).json({ success: false, error: 'numPersons must be a number between 1 and 100.' });
    }

    // ── Run OCR ────────────────────────────────────────────────────────────
    const { amount, currency, rawText } = await extractAmountFromImage(req.file.buffer);

    // ── Compute split ──────────────────────────────────────────────────────
    const splitValue = parseFloat((amount / numPersons).toFixed(2));

    // ── Save to MySQL (non-fatal if DB not connected) ────────────────────
    let recordId = null;

    try {
      await sequelize.authenticate(); // Check DB connection
      
      // Only save a base64 preview if image is < 1 MB (keep DB lean)
      const imageBase64 =
        req.file.size < 1 * 1024 * 1024
          ? `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`
          : null;

      const record = await BillRecord.create({
        imageBase64,
        fileName: req.file.originalname,
        totalAmount: amount,
        currency,
        numPersons,
        splitValue,
        rawText: rawText.substring(0, 1000),
      });

      recordId = record.id.toString(); // Using '.id' instead of '._id'
      console.log(`\ud83d\udcbe Saved bill record to MySQL: ${recordId}`);
    } catch (dbErr) {
      console.warn('\u26a0\ufe0f  MySQL not connected or error \u2014 skipping DB save:', dbErr.message);
    }

    // ── Respond ───────────────────────────────────────────────────────────
    return res.status(200).json({
      success: true,
      totalAmount: amount,
      currency,
      numPersons,
      splitValue,
      recordId,
    });
  } catch (err) {
    console.error('\u274c Upload/OCR error:', err.message);

    // Distinguish user errors from server errors
    const isUserError =
      err.message.includes('No numeric amount') ||
      err.message.includes('Unsupported file type');

    return res.status(isUserError ? 400 : 500).json({
      success: false,
      error: err.message || 'An unexpected error occurred during processing.',
    });
  }
});

/**
 * POST /api/bill/split
 *
 * Quick endpoint to (re)split an already-extracted amount without re-uploading.
 * Body: { totalAmount, numPersons, currency, recordId? }
 */
router.post('/split', async (req, res) => {
  try {
    const { totalAmount, numPersons, currency, recordId } = req.body;

    if (!totalAmount || isNaN(parseFloat(totalAmount))) {
      return res.status(400).json({ success: false, error: 'totalAmount is required and must be a number.' });
    }

    const persons = parseInt(numPersons, 10);
    if (isNaN(persons) || persons < 1 || persons > 100) {
      return res.status(400).json({ success: false, error: 'numPersons must be between 1 and 100.' });
    }

    const splitValue = parseFloat((parseFloat(totalAmount) / persons).toFixed(2));

    // Update the existing record in MySQL if connected
    if (recordId) {
      try {
        await sequelize.authenticate();
        await BillRecord.update({ numPersons: persons, splitValue }, { where: { id: recordId } });
      } catch (dbErr) {
         // ignore db error
      }
    }

    return res.status(200).json({
      success: true,
      totalAmount: parseFloat(totalAmount),
      currency: currency || '\u20b9',
      numPersons: persons,
      splitValue,
      recordId: recordId || null,
    });
  } catch (err) {
    console.error('\u274c Split error:', err.message);
    return res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * GET /api/bill/history
 * Returns the 10 most recent bill records.
 */
router.get('/history', async (req, res) => {
  try {
    try {
      await sequelize.authenticate();
    } catch (err) {
      return res.status(200).json({ success: true, records: [] });
    }

    const records = await BillRecord.findAll({
      order: [['createdAt', 'DESC']],
      limit: 10,
      attributes: { exclude: ['imageBase64', 'rawText'] }
    });

    return res.status(200).json({ success: true, records });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
