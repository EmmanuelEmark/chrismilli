import "dotenv/config";

import express, {
  Request,
  Response,
  NextFunction
} from "express";

import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { connectDatabase } from "./config/database";
import authRoutes from "./routes/authRoutes";
import productRoutes from "./routes/productRoutes";

const app = express();

const PORT = Number(process.env.PORT) || 5000;

// ========================================
// 1. SECURITY
// ========================================

app.use(helmet());

// ======================================
// CORS CONFIGURATION
// ======================================

const allowedOrigins = [
  "http://localhost:5173",
  "https://chrismilli.pages.dev",
  "https://75617d3f.chrismilli.pages.dev",
  process.env.FRONTEND_URL
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Origin not allowed by CORS"));
      }
    },

    methods: [
      "GET",
      "POST",
      "PUT",
      "PATCH",
      "DELETE",
      "OPTIONS"
    ],

    allowedHeaders: [
      "Content-Type",
      "Authorization"
    ],

    credentials: true
  })
);

// ========================================
// 2. REQUEST PARSING
// ========================================

app.use(
  express.json({
    limit: "1mb"
  })
);

app.use(
  express.urlencoded({
    extended: true,
    limit: "1mb"
  })
);

// ========================================
// 3. RATE LIMITING
// ========================================

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,

  limit: 300,

  standardHeaders: true,

  legacyHeaders: false,

  message: {
    success: false,
    message:
      "Too many requests. Please try again later."
  }
});

app.use("/api", apiLimiter);

// ========================================
// 4. HOME ROUTE
// ========================================

app.get(
  "/",
  (_req: Request, res: Response) => {
    res.status(200).json({
      success: true,
      message: "Chrismilli API is running"
    });
  }
);

// ========================================
// 5. HEALTH CHECK
// ========================================

app.get(
  "/api/health",
  (_req: Request, res: Response) => {
    res.status(200).json({
      success: true,
      service: "Chrismilli Backend",
      status: "healthy",
      timestamp: new Date().toISOString()
    });
  }
);

// ========================================
// API ROUTES
// ========================================

app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);

// ========================================
// 6. ROUTE NOT FOUND
// ========================================

app.use(
  (_req: Request, res: Response) => {
    res.status(404).json({
      success: false,
      message: "Route not found"
    });
  }
);

// ========================================
// 7. GLOBAL ERROR HANDLER
// ========================================

app.use(
  (
    error: Error,
    _req: Request,
    res: Response,
    _next: NextFunction
  ) => {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "An unexpected error occurred"
    });
  }
);

// ========================================
// 8. START SERVER
// ========================================

// ========================================
// START SERVER
// ========================================

const startServer = async () => {
  try {
    await connectDatabase();

    app.listen(PORT, () => {
      console.log(
        `Chrismilli server running on port ${PORT}`
      );

      console.log(
        `http://localhost:${PORT}`
      );
    });

  } catch (error) {
    console.error("Server startup failed:", error);

    process.exit(1);
  }
};

startServer();