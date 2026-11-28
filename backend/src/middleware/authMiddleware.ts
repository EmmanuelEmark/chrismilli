import {
  Request,
  Response,
  NextFunction
} from "express";

import jwt, { JwtPayload } from "jsonwebtoken";

import mongoose from "mongoose";

import Admin from "../models/Admin";

// ========================================
// PROTECT ADMIN ROUTES
// ========================================

export const protectAdmin = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {

  const authorization = req.headers.authorization;

  if (
    !authorization ||
    !authorization.startsWith("Bearer ")
  ) {
    res.status(401).json({
      success: false,
      message: "Authentication required"
    });

    return;
  }

  const token = authorization.slice(7).trim();

  const secret = process.env.JWT_SECRET;

  if (!secret || secret.length < 32) {
    res.status(500).json({
      success: false,
      message: "Authentication configuration error"
    });

    return;
  }

  let decoded: string | JwtPayload;

  try {
    decoded = jwt.verify(token, secret, {
      algorithms: ["HS256"],
      issuer: "chrismilli-api",
      audience: "chrismilli-admin"
    });

  } catch {
    res.status(401).json({
      success: false,
      message: "Invalid or expired authentication token"
    });

    return;
  }

  if (
    typeof decoded === "string" ||
    decoded.role !== "admin" ||
    typeof decoded.id !== "string" ||
    !mongoose.isValidObjectId(decoded.id)
  ) {
    res.status(403).json({
      success: false,
      message: "Administrator access required"
    });

    return;
  }

  try {
    const admin = await Admin.findById(
      decoded.id
    ).select("name email role isActive");

    if (!admin || !admin.isActive) {
      res.status(403).json({
        success: false,
        message: "Administrator access denied"
      });

      return;
    }

    res.locals.admin = {
      id: admin._id.toString(),
      name: admin.name,
      email: admin.email,
      role: admin.role
    };

    next();

  } catch (error) {
    next(error);
  }
};