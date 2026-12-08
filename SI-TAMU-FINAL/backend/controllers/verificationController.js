import crypto from "crypto";
import bcrypt from "bcryptjs";
import db from "../config/db.js";

const fail = (res, code, message) =>
  res.status(code).json({ success: false, message });

export const getVerification = async (req, res) => {
  try {
    const [rows] = await db.execute(
      "SELECT verified_at FROM users WHERE id = ?",
      [req.user.id]
    );
    res.json({ success: true, verified_at: rows[0]?.verified_at || null });
  } catch (error) {
    console.error("GET VERIFICATION ERROR:", error);
    fail(res, 500, "Gagal mengambil status verifikasi.");
  }
};

export const requestOtp = async (req, res) => {
  try {
    const [rows] = await db.execute(
      "SELECT phone FROM users WHERE id = ?",
      [req.user.id]
    );
    const phone = rows[0]?.phone;
    if (!phone) return fail(res, 400, "Nomor WhatsApp akun belum didaftarkan.");
    if (!process.env.FONNTE_TOKEN) return fail(res, 500, "FONNTE_TOKEN belum diisi.");

    const otp = String(crypto.randomInt(100000, 1000000));
    const hash = await bcrypt.hash(otp, 10);

    // Jeda 60 detik antar pengiriman
    const [result] = await db.execute(
      `UPDATE users SET otp_hash = ?, otp_attempts = 0, otp_sent_at = NOW(),
         otp_expires_at = NOW() + INTERVAL 5 MINUTE
       WHERE id = ? AND (otp_sent_at IS NULL OR otp_sent_at < NOW() - INTERVAL 60 SECOND)`,
      [hash, req.user.id]
    );
    if (!result.affectedRows) return fail(res, 429, "Tunggu 60 detik sebelum meminta kode lagi.");

    const response = await fetch("https://api.fonnte.com/send", {
      method: "POST",
      headers: { Authorization: process.env.FONNTE_TOKEN },
      body: new URLSearchParams({
        target: phone,
        message: `Kode verifikasi SI-TAMU: ${otp}. Berlaku 5 menit. Jangan bagikan kepada siapa pun.`,
      }),
    });
    const sent = await response.json();
    if (!sent.status) return fail(res, 502, sent.reason || "Gagal mengirim WhatsApp.");

    res.json({ success: true, message: "Kode dikirim ke WhatsApp." });
  } catch (error) {
    console.error("REQUEST OTP ERROR:", error);
    fail(res, 500, "Gagal mengirim kode verifikasi.");
  }
};

export const confirmOtp = async (req, res) => {
  try {
    // Maksimal 5 percobaan per kode
    const [attempt] = await db.execute(
      `UPDATE users SET otp_attempts = otp_attempts + 1
       WHERE id = ? AND otp_hash IS NOT NULL AND otp_expires_at > NOW() AND otp_attempts < 5`,
      [req.user.id]
    );
    if (!attempt.affectedRows) return fail(res, 400, "Kode kedaluwarsa. Minta kode baru.");

    const [rows] = await db.execute("SELECT otp_hash FROM users WHERE id = ?", [req.user.id]);
    const valid = await bcrypt.compare(String(req.body.otp || ""), rows[0].otp_hash);
    if (!valid) return fail(res, 400, "Kode verifikasi salah.");

    await db.execute(
      "UPDATE users SET verified_at = NOW(), otp_hash = NULL WHERE id = ?",
      [req.user.id]
    );
    res.json({ success: true, verified_at: new Date().toISOString() });
  } catch (error) {
    console.error("CONFIRM OTP ERROR:", error);
    fail(res, 500, "Gagal memverifikasi kode.");
  }
};