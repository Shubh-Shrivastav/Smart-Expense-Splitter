const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

/**
 * BillRecord Model
 * Stores each bill scan result with split details.
 */
const BillRecord = sequelize.define('BillRecord', {
  // Base64-encoded preview image (optional, may be omitted for large images)
  imageBase64: {
    type: DataTypes.TEXT('long'), // Use LONGTEXT for base64 images
    allowNull: true,
  },

  // Original filename of the uploaded image
  fileName: {
    type: DataTypes.STRING,
    defaultValue: 'unknown',
  },

  // Extracted total amount from OCR
  totalAmount: {
    type: DataTypes.DOUBLE,
    allowNull: false,
  },

  // Currency symbol detected (₹, $, €, £, or '')
  currency: {
    type: DataTypes.STRING,
    defaultValue: '₹',
  },

  // Number of persons to split among
  numPersons: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 1,
    },
  },

  // Computed split amount per person
  splitValue: {
    type: DataTypes.DOUBLE,
    allowNull: false,
  },

  // Raw OCR text (trimmed to 1000 chars for storage)
  rawText: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
}, {
  // Automatically adds createdAt and updatedAt timestamps
  timestamps: true,
});

module.exports = BillRecord;
