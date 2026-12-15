import mongoose, { Schema } from "mongoose";

// ========================================
// PRODUCT DATABASE SCHEMA
// ========================================

const productSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150
    },

    brand: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100
    },

    category: {
      type: String,
      required: true,
      enum: [
  "Red Wine",
  "White Wine",
  "Rosé Wine",
  "Sparkling Wine",
  "Champagne",
  "Non-Alcoholic Wine",
  "Sweet Wine",
  "Fortified Wine",
  "Cognac",
  "Brandy",
  "Whisky",
  "Vodka",
  "Gin",
  "Rum",
  "Tequila",
  "Liqueur",
  "Beer",
  "Cider",
  "Bitters",
  "Cream Liqueur",
  "Non-Alcoholic Drinks",
  "Energy Drinks",
  "Other"
],
    },

    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 5000
    },

    bottleSize: {
      type: String,
      required: true,
      default: "750ml"
    },

    bottlePrice: {
      type: Number,
      required: true,
      min: 0
    },

    cartonPrice: {
      type: Number,
      required: true,
      min: 0
    },

    bottlesPerCarton: {
      type: Number,
      required: true,
      min: 1,
      default: 6,
      validate: Number.isSafeInteger
    },

    stock: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
      validate: Number.isSafeInteger
    },

    alcoholPercentage: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    },

    country: {
      type: String,
      trim: true,
      default: ""
    },

    // ========================================
    // CLOUDFLARE R2 PRODUCT IMAGES
    // ========================================

    images: [
      {
        url: {
          type: String,
          required: true
        },

        publicId: {
          type: String,
          required: true
        }
      }
    ],

    // ========================================
    // PUBLICATION SETTINGS
    // ========================================

    featured: {
      type: Boolean,
      default: false
    },

    status: {
      type: String,
      enum: ["draft", "published"],
      default: "published"
    }
  },

  {
    timestamps: true
  }
);

// ========================================
// DATABASE INDEXES
// ========================================

productSchema.index({
  status: 1,
  category: 1
});

productSchema.index({
  name: "text",
  brand: "text",
  description: "text"
});

// ========================================
// EXPORT PRODUCT MODEL
// ========================================

const Product = mongoose.model(
  "Product",
  productSchema
);

export default Product;