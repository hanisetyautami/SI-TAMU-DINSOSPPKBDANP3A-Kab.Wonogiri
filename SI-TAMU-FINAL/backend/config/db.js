import mysql from "mysql2/promise";
import dotenv from "dotenv";
import { createHash } from "node:crypto";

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

for (const key of requiredEnv) {
  if (!process.env[key]) {
    console.error(`ENV DATABASE BELUM DIISI: ${key}`);

    throw new Error(
      `Konfigurasi database belum lengkap: ${key}`
    );
  }
}

// ========================================
// FINGERPRINT PASSWORD
// Tidak menampilkan password asli
// ========================================
const passwordFingerprint = createHash("sha256")
  .update(process.env.DB_PASSWORD)
  .digest("hex")
  .slice(0, 12);

// ========================================
// KONFIGURASI DATABASE TIDB CLOUD
// ========================================
const db = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 4000),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,

  ssl: {
    minVersion: "TLSv1.2",
    rejectUnauthorized: true,
  },

  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  connectTimeout: 20000,
});

// ========================================
// INFORMASI ENVIRONMENT
// ========================================
console.log("======================================");
console.log("PEMERIKSAAN ENVIRONMENT DATABASE");
console.log("======================================");

console.log("DB_HOST tersedia:", !!process.env.DB_HOST);
console.log("DB_PORT:", process.env.DB_PORT || 4000);
console.log("DB_USER tersedia:", !!process.env.DB_USER);
console.log("DB_PASSWORD tersedia:", !!process.env.DB_PASSWORD);
console.log("DB_PASSWORD FINGERPRINT:", passwordFingerprint);
console.log("DB_NAME:", process.env.DB_NAME);

console.log("======================================");

// ========================================
// TEST KONEKSI DATABASE
// ========================================
const testDatabaseConnection = async () => {
  let connection;

  try {
    connection = await db.getConnection();

    await connection.ping();

    const [rows] = await connection.query(
      "SELECT DATABASE() AS database_name"
    );

    const activeDatabase = rows[0]?.database_name;

    console.log("======================================");
    console.log("DATABASE TIDB: BERHASIL TERHUBUNG");
    console.log("DATABASE AKTIF:", activeDatabase);
    console.log("DATABASE TARGET:", process.env.DB_NAME);

    if (activeDatabase !== process.env.DB_NAME) {
      console.error(
        "PERINGATAN: DATABASE AKTIF TIDAK SESUAI TARGET"
      );
    } else {
      console.log("STATUS DATABASE: SESUAI");
    }

    console.log("======================================");

    return true;

  } catch (error) {
    console.error("======================================");
    console.error("DATABASE TIDB: GAGAL TERHUBUNG");
    console.error("Kode error:", error.code);
    console.error("Pesan error:", error.message);
    console.error("======================================");

    return false;

  } finally {
    if (connection) {
      connection.release();
    }
  }
};

// ========================================
// JALANKAN TEST KONEKSI
// ========================================
await testDatabaseConnection();

// ========================================
// EXPORT DATABASE
// ========================================
export default db;