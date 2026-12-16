import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

console.log("PEMERIKSAAN ENV DATABASE:", {
  DB_HOST: process.env.DB_HOST,
  DB_PORT: process.env.DB_PORT,
  DB_USER: process.env.DB_USER,
  DB_NAME: process.env.DB_NAME,
  DB_PASSWORD_TERISI: Boolean(process.env.DB_PASSWORD),
});

const db = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT) || 4000,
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

  console.log("DATABASE TIDB: BERHASIL TERHUBUNG");

  connection.release();
} catch (error) {
  console.error("DATABASE TIDB: GAGAL TERHUBUNG");
  console.error("Pesan error:", error.message);
}

export default db;