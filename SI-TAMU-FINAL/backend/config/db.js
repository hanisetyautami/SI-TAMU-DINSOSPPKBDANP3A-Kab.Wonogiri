import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

const requiredEnv = [
  "DB_HOST",
  "DB_USER",
  "DB_PASSWORD",
  "DB_NAME",
];

for (const key of requiredEnv) {
  if (!process.env[key]) {
    console.error(`ENV DATABASE BELUM DIISI: ${key}`);
  }
}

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
});

// TEST KONEKSI DATABASE
try {
  const connection = await db.getConnection();

  await connection.ping();

  console.log("==================================");
  console.log("DATABASE TIDB: BERHASIL TERHUBUNG");
  console.log("==================================");

  connection.release();
} catch (error) {
  console.error("DATABASE TIDB: GAGAL TERHUBUNG");
  console.error("Kode error:", error.code);
  console.error("Pesan error:", error.message);
}

export default db;