import { Request, Response } from "express";

import mongoose from "mongoose";

import Product from "../models/Product";

import {
  uploadImage,
  deleteImage
} from "../utils/uploadImage";

// ========================================
// ALLOWED PRODUCT FIELDS
// ========================================

const allowedFields = [
  "name",
  "brand",
  "category",
  "description",
  "bottleSize",
  "bottlePrice",
  "cartonPrice",
  "bottlesPerCarton",
  "stock",
  "alcoholPercentage",
  "country",
  "featured",
  "status"
];

const getProductData = (
  body: Record<string, unknown>
): Record<string, unknown> => {

  const data: Record<string, unknown> = {};

  for (const field of allowedFields) {

    if (
      Object.prototype.hasOwnProperty.call(
        body,
        field
      )
    ) {
      data[field] = body[field];
    }
  }

  return data;
};

// ========================================
// IMAGE CLEANUP UTILITY
// ========================================

const cleanupImages = async (
  images: { publicId: string }[]
) => {

  const results = await Promise.allSettled(

    images.map((image) =>
      deleteImage(image.publicId)
    )

  );

  results.forEach((result) => {

    if (result.status === "rejected") {
      console.error(
        "Image cleanup failed:",
        result.reason
      );
    }

  });
};

// ========================================
// 1. CREATE PRODUCT
// ========================================

export const createProduct = async (
  req: Request,
  res: Response
): Promise<void> => {

  const uploadedImages: {
    url: string;
    publicId: string;
  }[] = [];

  try {

    const files =
      (req.files as Express.Multer.File[]) || [];

    if (files.length === 0) {

      res.status(400).json({
        success: false,
        message:
          "At least one product image is required"
      });

      return;
    }

    const data = getProductData(req.body || {});

    const product = new Product(data);

    // Validate product information

    await product.validate();

    // Upload images to Cloudflare R2

    for (const file of files) {

      const image = await uploadImage(
        file.buffer
      );

      uploadedImages.push(image);
    }

    // Save image URLs in MongoDB

    product.set("images", uploadedImages);

    await product.save();

    res.status(201).json({
      success: true,

      message: "Product created successfully",

      product
    });

  } catch (error) {

    await cleanupImages(uploadedImages);

    console.error(
      "Create product error:",
      error
    );

    res.status(
      error instanceof mongoose.Error.ValidationError
        ? 400
        : 500
    ).json({

      success: false,

      message:
        error instanceof mongoose.Error.ValidationError
          ? error.message
          : "Unable to create product"
    });
  }
};

// ========================================
// 2. GET ALL PUBLIC PRODUCTS
// ========================================

export const getPublicProducts = async (
  req: Request,
  res: Response
): Promise<void> => {

  try {

    const page = Math.max(
      1,
      Math.min(
        10000,
        Math.floor(Number(req.query.page) || 1)
      )
    );

    const limit = Math.max(
      1,
      Math.min(
        100,
        Math.floor(Number(req.query.limit) || 24)
      )
    );

    const skip = (page - 1) * limit;

    const filter: Record<string, unknown> = {

      status: "published"
    };

    // Category filtering

    if (
      typeof req.query.category === "string" &&
      req.query.category !== "all"
    ) {

      filter.category = req.query.category;
    }

    // Featured products

    if (req.query.featured === "true") {

      filter.featured = true;
    }

    // Product search

    if (
      typeof req.query.search === "string" &&
      req.query.search.trim()
    ) {

      const search = req.query.search
        .trim()
        .slice(0, 100);

      const escapedSearch = search.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      filter.$or = [

        {
          name: {
            $regex: escapedSearch,
            $options: "i"
          }
        },

        {
          brand: {
            $regex: escapedSearch,
            $options: "i"
          }
        },

        {
          description: {
            $regex: escapedSearch,
            $options: "i"
          }
        }

      ];
    }

    // Product sorting

    let sort: Record<string, 1 | -1> = {
      createdAt: -1
    };

    if (req.query.sort === "price-low") {

      sort = {
        bottlePrice: 1
      };
    }

    if (req.query.sort === "price-high") {

      sort = {
        bottlePrice: -1
      };
    }

    // Retrieve products

    const products = await Product.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .select("-__v");

    const total = await Product.countDocuments(
      filter
    );

    res.status(200).json({

      success: true,

      products,

      pagination: {

        page,

        limit,

        total,

        pages: Math.ceil(total / limit)
      }
    });

  } catch (error) {

    console.error(
      "Get public products error:",
      error
    );

    res.status(500).json({

      success: false,

      message: "Unable to retrieve products"
    });
  }
};

// ========================================
// 3. GET SINGLE PUBLIC PRODUCT
// ========================================

export const getPublicProduct = async (
  req: Request,
  res: Response
): Promise<void> => {

  try {

    const id = req.params.id;

    if (
      typeof id !== "string" ||
      !mongoose.isValidObjectId(id)
    ) {

      res.status(400).json({

        success: false,

        message: "Invalid product ID"
      });

      return;
    }

    const product = await Product.findOne({

      _id: id,

      status: "published"
    });

    if (!product) {

      res.status(404).json({

        success: false,

        message: "Product not found"
      });

      return;
    }

    res.status(200).json({

      success: true,

      product
    });

  } catch (error) {

    console.error(
      "Get product error:",
      error
    );

    res.status(500).json({

      success: false,

      message: "Unable to retrieve product"
    });
  }
};

// ========================================
// 4. ADMIN: GET ALL PRODUCTS
// ========================================

export const getAdminProducts = async (
  _req: Request,
  res: Response
): Promise<void> => {

  try {

    const products = await Product.find()
      .sort({
        createdAt: -1
      })
      .select("-__v");

    res.status(200).json({

      success: true,

      total: products.length,

      products
    });

  } catch (error) {

    console.error(
      "Get admin products error:",
      error
    );

    res.status(500).json({

      success: false,

      message: "Unable to retrieve products"
    });
  }
};

// ========================================
// 5. UPDATE PRODUCT
// ========================================

export const updateProduct = async (
  req: Request,
  res: Response
): Promise<void> => {

  const uploadedImages: {
    url: string;
    publicId: string;
  }[] = [];

  try {

    const id = req.params.id;

    if (
      typeof id !== "string" ||
      !mongoose.isValidObjectId(id)
    ) {

      res.status(400).json({

        success: false,

        message: "Invalid product ID"
      });

      return;
    }

    const product = await Product.findById(id);

    if (!product) {

      res.status(404).json({

        success: false,

        message: "Product not found"
      });

      return;
    }

    const data = getProductData(req.body || {});

    product.set(data);

    // Validate updated information

    await product.validate();

    const files =
      (req.files as Express.Multer.File[]) || [];

    // Maximum five product images

    if (
      product.images.length + files.length > 5
    ) {

      res.status(400).json({

        success: false,

        message:
          "Maximum of five product images allowed"
      });

      return;
    }

    // Upload additional images

    for (const file of files) {

      const image = await uploadImage(
        file.buffer
      );

      uploadedImages.push(image);
    }

    // Retain existing images

    if (uploadedImages.length > 0) {

      product.set("images", [

        ...product.images,

        ...uploadedImages

      ]);
    }

    await product.save();

    res.status(200).json({

      success: true,

      message: "Product updated successfully",

      product
    });

  } catch (error) {

    await cleanupImages(uploadedImages);

    console.error(
      "Update product error:",
      error
    );

    res.status(
      error instanceof mongoose.Error.ValidationError
        ? 400
        : 500
    ).json({

      success: false,

      message:
        error instanceof mongoose.Error.ValidationError
          ? error.message
          : "Unable to update product"
    });
  }
};

// ========================================
// 6. DELETE PRODUCT
// ========================================

export const deleteProduct = async (
  req: Request,
  res: Response
): Promise<void> => {

  try {

    const id = req.params.id;

    if (
      typeof id !== "string" ||
      !mongoose.isValidObjectId(id)
    ) {

      res.status(400).json({

        success: false,

        message: "Invalid product ID"
      });

      return;
    }

    const product =
      await Product.findByIdAndDelete(id);

    if (!product) {

      res.status(404).json({

        success: false,

        message: "Product not found"
      });

      return;
    }

    // Delete associated images from R2

    await cleanupImages(product.images);

    res.status(200).json({

      success: true,

      message: "Product deleted successfully"
    });

  } catch (error) {

    console.error(
      "Delete product error:",
      error
    );

    res.status(500).json({

      success: false,

      message: "Unable to delete product"
    });
  }
};

// ========================================
// 7. ADMIN DASHBOARD STATISTICS
// ========================================

export const getDashboardStats = async (
  _req: Request,
  res: Response
): Promise<void> => {

  try {

    const [

      totalProducts,

      publishedProducts,

      draftProducts,

      outOfStock,

      featuredProducts

    ] = await Promise.all([

      Product.countDocuments(),

      Product.countDocuments({
        status: "published"
      }),

      Product.countDocuments({
        status: "draft"
      }),

      Product.countDocuments({
        stock: 0
      }),

      Product.countDocuments({
        featured: true,
        status: "published"
      })

    ]);

    res.status(200).json({

      success: true,

      stats: {

        totalProducts,

        publishedProducts,

        draftProducts,

        outOfStock,

        featuredProducts
      }
    });

  } catch (error) {

    console.error(
      "Dashboard statistics error:",
      error
    );

    res.status(500).json({

      success: false,

      message: "Unable to retrieve statistics"
    });
  }
};