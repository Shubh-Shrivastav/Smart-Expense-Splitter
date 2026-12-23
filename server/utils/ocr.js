const Tesseract = require('tesseract.js');

/**
 * Performs OCR on an image buffer and extracts the total bill amount.
 *
 * Strategy (in priority order):
 *  1. Look for a line explicitly labeled "Total", "Grand Total", "Amount Due", etc.
 *  2. Look for currency-prefixed amounts (₹, $, €, £)
 *  3. Fall back to the largest numeric value in the text
 *
 * @param {Buffer} imageBuffer  - The image file buffer from multer
 * @returns {Promise<{ amount: number, currency: string, rawText: string }>}
 */
async function extractAmountFromImage(imageBuffer) {
  console.log('🔍 Starting OCR processing...');

  // Run Tesseract OCR on the image buffer
  const { data } = await Tesseract.recognize(imageBuffer, 'eng', {
    // Suppress verbose Tesseract console output
    logger: () => {},
  });

  const rawText = data.text || '';
  console.log('📄 Raw OCR text:\n', rawText.substring(0, 500));

  // ── Step 1: Look for labeled total lines ──────────────────────────────────
  // Matches: "Total: ₹1,234.50", "GRAND TOTAL $99.00", "Amount Due: 500", etc.
  const labeledPatterns = [
    /(?:grand\s+total|total\s+amount|amount\s+due|net\s+total|bill\s+total|payable|total)[^\d₹$€£]*([₹$€£\s]*)(\d[\d,]*\.?\d*)/gi,
    /(?:total)[^\d₹$€£\n]{0,20}([₹$€£\s]*)(\d[\d,]*\.?\d*)/gi,
  ];

  for (const pattern of labeledPatterns) {
    pattern.lastIndex = 0; // reset regex state
    const match = pattern.exec(rawText);
    if (match) {
      const currencySymbol = detectCurrency(rawText, match[1]);
      const amount = parseAmount(match[2]);
      if (amount > 0) {
        console.log(`✅ Found labeled total: ${currencySymbol}${amount}`);
        return { amount, currency: currencySymbol, rawText: rawText.substring(0, 1000) };
      }
    }
  }

  // ── Step 2: Look for currency-prefixed amounts ────────────────────────────
  // Matches: "₹1,234.50", "$99", "€ 200.00"
  const currencyPattern = /([₹$€£])\s*(\d[\d,]*\.?\d*)/g;
  const currencyMatches = [];
  let m;
  while ((m = currencyPattern.exec(rawText)) !== null) {
    const amount = parseAmount(m[2]);
    if (amount > 0) {
      currencyMatches.push({ currency: m[1], amount });
    }
  }

  if (currencyMatches.length > 0) {
    // Pick the largest currency-prefixed amount (likely the total)
    currencyMatches.sort((a, b) => b.amount - a.amount);
    const best = currencyMatches[0];
    console.log(`✅ Found currency-prefixed amount: ${best.currency}${best.amount}`);
    return { amount: best.amount, currency: best.currency, rawText: rawText.substring(0, 1000) };
  }

  // ── Step 3: Fallback — largest numeric value in text ─────────────────────
  const numberPattern = /\b(\d[\d,]*\.\d{2})\b/g; // prefer values with decimals (e.g. ₹ amounts)
  const allNumbers = [];
  while ((m = numberPattern.exec(rawText)) !== null) {
    const amount = parseAmount(m[1]);
    if (amount > 0) allNumbers.push(amount);
  }

  if (allNumbers.length === 0) {
    // Last resort: any standalone number
    const anyNumber = /\b(\d{2,})\b/g;
    while ((m = anyNumber.exec(rawText)) !== null) {
      const amount = parseFloat(m[1]);
      if (amount > 0) allNumbers.push(amount);
    }
  }

  if (allNumbers.length > 0) {
    allNumbers.sort((a, b) => b - a);
    const amount = allNumbers[0];
    const currency = detectCurrency(rawText, '');
    console.log(`⚠️  Fallback: using largest number ${currency}${amount}`);
    return { amount, currency, rawText: rawText.substring(0, 1000) };
  }

  // Nothing found
  throw new Error('No numeric amount could be detected in the image. Please try a clearer photo of your receipt.');
}

/**
 * Cleans and parses a number string like "1,234.50" → 1234.50
 */
function parseAmount(str) {
  if (!str) return 0;
  const cleaned = str.replace(/,/g, '').trim();
  const value = parseFloat(cleaned);
  return isNaN(value) ? 0 : value;
}

/**
 * Attempts to detect the currency symbol from the full OCR text.
 * Falls back to ₹ (Indian Rupee) if none found.
 */
function detectCurrency(text, hint) {
  if (hint && hint.trim()) return hint.trim();
  if (text.includes('₹') || text.toLowerCase().includes('rs') || text.toLowerCase().includes('inr')) return '₹';
  if (text.includes('$')) return '$';
  if (text.includes('€')) return '€';
  if (text.includes('£')) return '£';
  return '₹'; // default for Indian receipts
}

module.exports = { extractAmountFromImage };
