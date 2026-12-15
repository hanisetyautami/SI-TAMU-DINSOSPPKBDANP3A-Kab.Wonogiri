import jwt from "jsonwebtoken";

// ======================================================
// JWT SECRET
// Harus sama dengan secret yang digunakan saat login
// ======================================================
const JWT_SECRET =
  process.env.JWT_SECRET || "48e949dce602510fd19d96680d7200cc874592a62f4c175c28e950bd60fcf00bd675b7686ae05746d39503be69dca0719191f079d7cabfe6c757a9e8fe32962c";

// ======================================================
// AUTHENTICATE
// ======================================================
export function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    console.log("========== AUTHENTICATE ==========");
    console.log(
      "Authorization:",
      authHeader ? "ADA" : "TIDAK ADA"
    );

    // --------------------------------------------------
    // CEK HEADER
    // --------------------------------------------------
    if (!authHeader) {
      return res.status(401).json({
        success: false,
        message: "Token tidak ditemukan.",
      });
    }

    // --------------------------------------------------
    // CEK FORMAT BEARER
    // --------------------------------------------------
    if (!authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Format token tidak valid.",
      });
    }

    // --------------------------------------------------
    // AMBIL TOKEN
    // --------------------------------------------------
    const token = authHeader.substring(7).trim();

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Token kosong.",
      });
    }

    console.log(
      "Token diterima:",
      `${token.substring(0, 20)}...`
    );

    // --------------------------------------------------
    // VERIFY JWT
    // --------------------------------------------------
    const decoded = jwt.verify(
      token,
      JWT_SECRET
    );

    console.log("JWT VALID");
    console.log("User:", decoded);

    // Simpan data user
    req.user = decoded;

    next();

  } catch (error) {
    console.error(
      "JWT ERROR:",
      error.name,
      "-",
      error.message
    );

    // --------------------------------------------------
    // TOKEN EXPIRED
    // --------------------------------------------------
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({
        success: false,
        code: "TOKEN_EXPIRED",
        message:
          "Sesi login sudah berakhir. Silakan login kembali.",
      });
    }

    // --------------------------------------------------
    // TOKEN INVALID
    // --------------------------------------------------
    return res.status(401).json({
      success: false,
      code: "TOKEN_INVALID",
      message: "Token tidak valid. Silakan login kembali.",
    });
  }
}

// ======================================================
// AUTHORIZE ROLE
// ======================================================
export function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "User belum terautentikasi.",
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "Anda tidak memiliki hak akses.",
      });
    }

    next();
  };
}