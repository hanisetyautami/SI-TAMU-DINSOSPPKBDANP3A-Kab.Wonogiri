import "dotenv/config";
import mysql from "mysql2/promise";

async function testConnection() {
  let connection;

  try {
    connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT || 4000),
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      ssl: {
        minVersion: "TLSv1.2",
        rejectUnauthorized: true,
      },
      connectTimeout: 20000,
    });

    const [rows] = await connection.query(
      "SELECT DATABASE() AS database_name"
    );

    console.log("KONEKSI MYSQL2: BERHASIL");
    console.log("DATABASE AKTIF:", rows[0].database_name);
  } catch (error) {
    console.log("KONEKSI MYSQL2: GAGAL");
    console.log("KODE ERROR:", error.code);
    console.log("PESAN:", error.message);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

testConnection();