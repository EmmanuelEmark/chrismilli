import "dotenv/config";

import mongoose from "mongoose";
import bcrypt from "bcryptjs";

import Admin from "../models/Admin";
import { connectDatabase } from "../config/database";

const createAdmin = async () => {
  try {
    const name = process.env.ADMIN_NAME?.trim();

    const email = process.env.ADMIN_EMAIL
      ?.trim()
      .toLowerCase();

    const password = process.env.ADMIN_PASSWORD;

    if (!name || !email || !password) {
      throw new Error(
        "Admin credentials are missing in .env"
      );
    }

    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      throw new Error("Invalid email address");
    }

    if (
      password.length < 12 ||
      Buffer.byteLength(password, "utf8") > 72
    ) {
      throw new Error(
        "Password must contain at least 12 characters and no more than 72 bytes"
      );
    }

    await connectDatabase();

    const existingAdmin = await Admin.findOne({
      email
    });

    if (existingAdmin) {
      console.log("Administrator already exists");
      return;
    }

    const hashedPassword = await bcrypt.hash(
      password,
      12
    );

    await Admin.create({
      name,
      email,
      password: hashedPassword,
      role: "admin",
      isActive: true
    });

    console.log(
      "Administrator created successfully"
    );

    console.log("Email:", email);

  } catch (error) {
    console.error(
      "Administrator creation failed:",
      error
    );

    process.exitCode = 1;

  } finally {
    await mongoose.disconnect();
  }
};

createAdmin();