// ======================================================
// LOAD ENVIRONMENT VARIABLES TERLEBIH DAHULU
// ======================================================
import "dotenv/config";

import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";

// ======================================================
// DATABASE (TAMBAHAN PENGUJIAN)
// ======================================================
import db from "./config/db.js";

// ======================================================
// ROUTES
// ======================================================
import authRoutes from "./routes/auth.js";
import publicRoutes from "./routes/public.js";
import visitorRoutes from "./routes/visitors.js";

// ======================================================
// APP
// ======================================================
const app = express();

// ======================================================
// PATH ES MODULE
// ======================================================
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ======================================================
// CORS
// ======================================================
const allowedOrigins = [
  "http://localhost:5173",
  "https://si-tamu-dinsosppkbdanp-3-a-kab-wono.vercel.app",
  process.env.FRONTEND_URL,
]
  .filter(Boolean)
  .map((url) => url.trim().replace(/\/+$/, ""));

const corsOptions = {
  origin(origin, callback) {
    if (!origin) return callback(null, true);
    const cleanOrigin = origin.replace(/\/+$/, "");
    if (allowedOrigins.includes(cleanOrigin)) {
      return callback(null, true);
    }
    return callback(new Error(`Origin ${origin} tidak diizinkan oleh CORS`));
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
};

app.use(cors(corsOptions));
app.options("*", cors(corsOptions));

// ======================================================
// BODY PARSER
// ======================================================
app.use(express.json());

// ======================================================
// STATIC FILES - UPLOAD SURAT
// ======================================================
app.use(
  "/uploads",
  express.static(
    path.join(
      __dirname,
      "uploads"
    )
  )
);

// ======================================================
// ROUTES
// ======================================================

// ======================================================
// AUTH
// ======================================================
app.use(
  "/api/auth",
  authRoutes
);

// ======================================================
// PUBLIC
// QR CODE & DEPARTMENTS
// ======================================================
app.use(
  "/api/public",
  publicRoutes
);

// ======================================================
// VISITORS
// ======================================================
app.use(
  "/api/visitors",
  visitorRoutes
);

// ======================================================
// TEST API
// ======================================================
app.get(
  "/",
  (req, res) => {

    res.json({
      success: true,
      message:
        "API SI-TAMU berjalan",
    });

  }
);

// ======================================================
// ERROR HANDLER
// ======================================================
app.use(
  (err, req, res, next) => {

    console.error(
      "SERVER ERROR:",
      err
    );

    res.status(
      err.status || 500
    ).json({

      success: false,

      message:
        err.message ||
        "Terjadi kesalahan server.",

    });

  }
);

// ======================================================
// SERVER
// ======================================================
const PORT =
  process.env.PORT || 5000;

if (!process.env.VERCEL) {        // tambahan
  app.listen(PORT, async () => {

    console.log(
      "======================================"
    );

    console.log(
      "     SI-TAMU BACKEND SERVER"
    );

    console.log(
      "======================================"
    );

    console.log(
      `Server berjalan pada port ${PORT}`
    );

    console.log(
      `JWT_SECRET: ${
        process.env.JWT_SECRET
          ? "TERBACA"
          : "TIDAK TERBACA"
      }`
    );

    console.log(
      `FONNTE_TOKEN: ${
        process.env.FONNTE_TOKEN
          ? "TERBACA"
          : "TIDAK TERBACA"
      }`
    );

    // ======================================================
    // PENGUJIAN KONEKSI DATABASE TIDB
    // ======================================================
    try {
      const connection = await db.getConnection();

      console.log("DATABASE TIDB: TERHUBUNG");

      connection.release();

    } catch (error) {

      console.error(
        "DATABASE TIDB: GAGAL TERHUBUNG ->",
        error.message
      );

    }

    console.log(
      "======================================"
    );

  });
}                                 // tambahan

export default app;               // tambahan