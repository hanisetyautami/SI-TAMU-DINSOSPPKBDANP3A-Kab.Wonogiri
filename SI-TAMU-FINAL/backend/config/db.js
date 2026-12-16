import mysql from "mysql2/promise";
import dotenv from "dotenv";

// ========================================
// LOAD ENVIRONMENT VARIABLES
// ========================================
dotenv.config();

// ========================================
// VALIDASI ENVIRONMENT VARIABLES
// ========================================
const requiredEnv = [
  "DB_HOST",
  "DB_USER",
  "DB_PASSWORD",
  "DB_NAME",
];

let envError = false;

for (const key of requiredEnv) {
  if (!process.env[key]) {
    console.error(`ENV DATABASE BELUM DIISI: ${key}`);
    envError = true;
  }
}

if (envError) {
  throw new Error(
    "Konfigurasi database belum lengkap. Periksa Railway Variables."
  );
}

// ========================================
// KONFIGURASI DATABASE TIDB CLOUD
// ========================================
const db = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 4000),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,

  // SSL TIDB CLOUD
  ssl: {
    minVersion: "TLSv1.2",
    rejectUnauthorized: true,
  },

  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// ========================================
// PEMERIKSAAN ENVIRONMENT RAILWAY
// ========================================
console.log("========== CEK ENV DATABASE ==========");
console.log("DB_HOST tersedia:", !!process.env.DB_HOST);
console.log("DB_PORT:", process.env.DB_PORT || 4000);
console.log("DB_USER:", process.env.DB_USER);
console.log(
  "DB_PASSWORD tersedia:",
  !!process.env.DB_PASSWORD
);
console.log(
  "DB_PASSWORD panjang:",
  process.env.DB_PASSWORD?.length
);
console.log("DB_NAME:", process.env.DB_NAME);
console.log("======================================");

// ========================================
// TEST KONEKSI DATABASE
// ========================================
try {
  const connection = await db.getConnection();

  await connection.ping();

  console.log("======================================");
  console.log("DATABASE TIDB: BERHASIL TERHUBUNG");
  console.log("DATABASE AKTIF:", process.env.DB_NAME);
  console.log("======================================");

  connection.release();

} catch (error) {
  console.error("======================================");
  console.error("DATABASE TIDB: GAGAL TERHUBUNG");
  console.error("Kode error:", error.code);
  console.error("Pesan error:", error.message);
  console.error("======================================");
}

// ========================================
// EXPORT DATABASE
// ========================================
export default db;