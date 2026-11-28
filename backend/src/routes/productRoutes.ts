import { Router } from "express";

import {
  createProduct,
  getPublicProducts,
  getPublicProduct,
  getAdminProducts,
  updateProduct,
  deleteProduct,
  getDashboardStats
} from "../controllers/productController";

import {
  protectAdmin
} from "../middleware/authMiddleware";

import upload from "../middleware/uploadMiddleware";

const router = Router();

// ========================================
// PUBLIC PRODUCT ROUTES
// ========================================

router.get("/", getPublicProducts);

// ========================================
// ADMIN PRODUCT ROUTES
// ========================================

router.get(
  "/admin/all",
  protectAdmin,
  getAdminProducts
);

router.get(
  "/admin/stats",
  protectAdmin,
  getDashboardStats
);

router.post(
  "/",
  protectAdmin,
  upload.array("images", 5),
  createProduct
);

router.patch(
  "/:id",
  protectAdmin,
  upload.array("images", 5),
  updateProduct
);

router.delete(
  "/:id",
  protectAdmin,
  deleteProduct
);

// ========================================
// SINGLE PRODUCT
// ========================================

router.get(
  "/:id",
  getPublicProduct
);

export default router;