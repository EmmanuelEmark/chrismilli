import { Request, Response } from "express";

import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import Admin from "../models/Admin";

// ========================================
// ADMIN LOGIN
// ========================================

export const loginAdmin = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { email, password } = req.body || {};

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password ||
      email.length > 254 ||
      Buffer.byteLength(password, "utf8") > 72
    ) {
      res.status(400).json({
        success: false,
        message: "Valid email and password are required"
      });

      return;
    }

    const admin = await Admin.findOne({
      email: email.trim().toLowerCase()
    }).select("+password");

    if (!admin || !admin.isActive) {
      res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });

      return;
    }

    const passwordMatches = await bcrypt.compare(
      password,
      admin.password
    );

    if (!passwordMatches) {
      res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });

      return;
    }

    const secret = process.env.JWT_SECRET;

    if (!secret || secret.length < 32) {
      throw new Error(
        "JWT secret is not configured securely"
      );
    }

    const token = jwt.sign(
      {
        id: admin._id.toString(),
        role: admin.role
      },

      secret,

      {
        expiresIn: "1d",
        algorithm: "HS256",
        issuer: "chrismilli-api",
        audience: "chrismilli-admin"
      }
    );

    res.status(200).json({
      success: true,
      message: "Login successful",

      token,

      admin: {
        id: admin._id.toString(),
        name: admin.name,
        email: admin.email,
        role: admin.role
      }
    });

  } catch (error) {
    console.error("Admin login error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to log in"
    });
  }
};

// ========================================
// GET ADMIN PROFILE
// ========================================

export const getAdminProfile = async (
  _req: Request,
  res: Response
): Promise<void> => {

  res.status(200).json({
    success: true,
    admin: res.locals.admin
  });
};