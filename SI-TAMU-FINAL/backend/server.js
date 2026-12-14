
// ======================================================
// LOAD ENVIRONMENT VARIABLES
// ======================================================
import "dotenv/config";

import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";

// ======================================================
// DATABASE TIDB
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
// RAILWAY HEALTH CHECK
// ======================================================
app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    status: "OK",
    message: "SI-TAMU Backend berjalan di Railway"
  });
});

// ======================================================
// CORS CONFIGURATION
// ======================================================
function normalizeOrigin(value) {
  if (!value) return null;

  try {
    return new URL(value).origin;
  } catch {
    return value.trim().replace(/\/+$/, "");
  }
}

const allowedOrigins = [
  "http://localhost:5173",
  "http://127.0.0.1:5173",

  // DOMAIN FRONTEND VERCEL
  "https://si-tamu-dinsosppkbdanp-3-a-kab-wonogiri-p0k3dykbr-si-tamu.vercel.app",

  // DOMAIN LAMA
  "https://si-tamu-dinsosppkbdanp-3-a-kab-wono.vercel.app",

  // DOMAIN FRONTEND DARI RAILWAY VARIABLES
  process.env.FRONTEND_URL,
]
  .filter(Boolean)
  .map(normalizeOrigin);

const corsOptions = {
  origin(origin, callback) {
    if (!origin) {
      return callback(null, true);
    }

    const cleanOrigin = normalizeOrigin(origin);

    if (allowedOrigins.includes(cleanOrigin)) {
      return callback(null, true);
    }

    console.warn("CORS BLOCKED:", origin);

    return callback(
      new Error("Origin tidak diizinkan oleh CORS.")
    );
  },

  credentials: true,

  methods: [
    "GET",
    "POST",
    "PUT",
    "PATCH",
    "DELETE",
    "OPTIONS",
  ],

  allowedHeaders: [
    "Content-Type",
    "Authorization",
  ],
};

app.use(cors(corsOptions));

// ======================================================
// BODY PARSER
// ======================================================
app.use(express.json({ limit: "10mb" }));

app.use(
  express.urlencoded({
    extended: true,
    limit: "10mb",
  })
);

// ======================================================
// STATIC FILES - UPLOAD SURAT
// ======================================================
app.use(
  "/uploads",
  express.static(
    path.join(__dirname, "uploads")
  )
);

// ======================================================
// AUTH ROUTES
// ======================================================
app.use(
  "/api/auth",
  authRoutes
);

// ======================================================
// PUBLIC ROUTES
// QR CODE DAN DEPARTMENTS
// ======================================================

// Endpoint lama:
// /api/public/departments
// /api/public/registration-qr

app.use(
  "/api/public",
  publicRoutes
);

// ======================================================
// ENDPOINT TAMBAHAN
// ======================================================

// /api/departments
// /api/registration-qr

app.use(
  "/api",
  publicRoutes
);

// ======================================================
// VISITORS ROUTES
// ======================================================
app.use(
  "/api/visitors",
  visitorRoutes
);

// ======================================================
// DATABASE HEALTH CHECK
// ======================================================
app.get(
  "/api/database-status",
  async (req, res) => {
    let connection;

    try {
      connection = await db.getConnection();

      const [result] = await connection.query(
        "SELECT DATABASE() AS database_name"
      );

      const databaseName = result[0]?.database_name;

      if (databaseName !== "db_sitamu") {
        return res.status(500).json({
          success: false,
          message: "Database yang digunakan bukan db_sitamu.",
          database: databaseName,
        });
      }

      return res.json({
        success: true,
        message: "Koneksi database TiDB berhasil.",
        database: databaseName,
      });

    } catch (error) {
      console.error(
        "DATABASE HEALTH CHECK ERROR:",
        error
      );

      return res.status(500).json({
        success: false,
        message: "Koneksi database gagal.",
        error: error.message,
      });

    } finally {
      if (connection) {
        connection.release();
      }
    }
  }
);

// ======================================================
// TEST API
// ======================================================
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "API SI-TAMU berjalan",
    database: "TiDB Cloud",

    endpoints: [
      "/health",
      "/api/auth",
      "/api/departments",
      "/api/public/departments",
      "/api/registration-qr",
      "/api/public/registration-qr",
      "/api/visitors",
      "/api/database-status",
    ],
  });
});

// ======================================================
// 404 HANDLER
// ======================================================
app.use((req, res) => {
  return res.status(404).json({
    success: false,
    message: "Endpoint tidak ditemukan.",
    endpoint: req.originalUrl,
  });
});

// ======================================================
// GLOBAL ERROR HANDLER
// ======================================================
app.use((err, req, res, next) => {
  console.error(
    "======================================"
  );

  console.error(
    "SERVER ERROR:",
    err
  );

  console.error(
    "REQUEST:",
    req.method,
    req.originalUrl
  );

  console.error(
    "======================================"
  );

  const statusCode = err.status || 500;

  return res.status(statusCode).json({
    success: false,
    message:
      err.message ||
      "Terjadi kesalahan pada server.",
  });
});

// ======================================================
// SERVER CONFIGURATION - RAILWAY
// ======================================================
const PORT = process.env.PORT || 5000;

// ======================================================
// START SERVER
// ======================================================
if (!process.env.VERCEL) {
  app.listen(PORT, "0.0.0.0", async () => {

    console.log(
      "======================================"
    );

    console.log(
      "       SI-TAMU BACKEND SERVER"
    );

    console.log(
      "======================================"
    );

    console.log(
      `Server berjalan pada port ${PORT}`
    );

    console.log(
      "Host: 0.0.0.0"
    );

    console.log(
      `JWT_SECRET: ${
        process.env.JWT_SECRET
          ? "TERBACA"
          : "TIDAK TERBACA"
      }`
    );

    console.log(
      `FRONTEND_URL: ${
        process.env.FRONTEND_URL || "BELUM DIATUR"
      }`
    );

    // ================================================
    // TEST DATABASE TIDB
    // ================================================
    let connection;

    try {
      connection = await db.getConnection();

      const [result] = await connection.query(
        "SELECT DATABASE() AS database_name"
      );

      console.log(
        "DATABASE TIDB: TERHUBUNG"
      );

      console.log(
        "DATABASE AKTIF:",
        result[0].database_name
      );

    } catch (error) {

      console.error(
        "DATABASE TIDB GAGAL:",
        error.message
      );

    } finally {

      if (connection) {
        connection.release();
      }
    }

    console.log(
      "======================================"
    );
  });
}

// ======================================================
// EXPORT APP UNTUK VERCEL
// ======================================================
export default app;