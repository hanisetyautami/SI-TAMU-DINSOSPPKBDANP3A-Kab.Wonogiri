import db from "../config/db.js";

// =====================================================
// HELPER UPLOAD FILE SURAT (TANPA DISK LOKAL / VERCEL)
// =====================================================
const saveLetterFile = async (file) => {
  if (!file || !file.buffer) {
    return null;
  }

  const base64 = file.buffer.toString("base64");
  const mimeType = file.mimetype || "application/octet-stream";

  return `data:${mimeType};base64,${base64}`;
};

// =====================================================
// GENERATE VISITOR CODE
// =====================================================
const visitorCode = () => {
  const random = Math.floor(
    100000 + Math.random() * 900000
  );

  return `VIS-${random}`;
};

// =====================================================
// GENERATE VISIT CODE
// =====================================================
const visitCode = () => {
  const random = Math.floor(
    100000 + Math.random() * 900000
  );

  return `KUN-${random}`;
};

// =====================================================
// GET VISITORS
// Mendukung:
// - visitors
// - buku_tamu_dinsos
// - Undangan Tersurat
// =====================================================
export const getVisitors = async (req, res) => {
  try {
    // =================================================
    // 1. DATA DARI TABEL VISITORS
    // =================================================
    const [visitorsRows] = await db.query(`
      SELECT
        v.id,
        v.visitor_code,
        v.visit_code,
        v.full_name,
        v.identity_number,
        v.phone,
        v.institution,
        v.position,
        v.email,
        v.address,
        v.purpose,
        v.visit_type,
        v.tempat_pelayanan,
        v.status,
        v.created_at,
        v.visit_date,
        v.host_name,
        v.notes,
        v.invitation_sender,
        v.letter_number,
        v.letter_date,
        v.letter_subject,
        v.event_date,
        v.event_place,
        v.letter_file,
        v.department_id,
        CASE WHEN v.visit_type = 'masyarakat' THEN COALESCE(NULLIF(v.tempat_pelayanan, ''), 'SLRT') ELSE COALESCE(d.name, CAST(v.department_id AS CHAR), '-') END AS department_name,
        'DATABASE' AS source,
        v.id AS source_id
      FROM visitors v
      LEFT JOIN departments d ON d.id = v.department_id
      ORDER BY v.created_at DESC
    `);

    // =================================================
    // 2. DATA DARI BUKU TAMU LAMA
    // =================================================
    let excelRows = [];

    try {
      const [rows] = await db.query(`
        SELECT
          id,
          'EXCEL' AS visitor_code,
          '-' AS visit_code,
          nama AS full_name,
          nik AS identity_number,
          no_hp AS phone,
          CONCAT(
            COALESCE(desa_kelurahan, ''),
            CASE
              WHEN kecamatan IS NOT NULL AND kecamatan <> ''
                THEN CONCAT(', Kec. ', kecamatan)
              ELSE ''
            END
          ) AS institution,
          desa_kelurahan AS kelurahan,
          kecamatan,
          aduan AS purpose,
          'masyarakat' AS visit_type,
          COALESCE(status, 'registered') AS status,
          tanggal_datang AS created_at,
          tanggal_datang AS visit_date,
          tempat_pelayanan AS department_name,
          'EXCEL' AS source,
          id AS source_id
        FROM buku_tamu_dinsos
        ORDER BY tanggal_datang DESC
      `);

      excelRows = rows;
    } catch (error) {
      console.warn(
        'Tidak dapat mengambil buku_tamu_dinsos:',
        error.message
      );

      excelRows = [];
    }

    // =================================================
    // 3. HINDARI DUPLIKASI ANTAR SUMBER
    // =================================================
    const normalize = (value) =>
      String(value ?? '')
        .trim()
        .toLowerCase()
        .replace(/\s+/g, ' ');

    const getDateKey = (value) => {
      if (!value) return '';

      if (value instanceof Date) {
        return `${value.getFullYear()}-${String(
          value.getMonth() + 1
        ).padStart(2, '0')}-${String(
          value.getDate()
        ).padStart(2, '0')}`;
      }

      return String(value).slice(0, 10);
    };

    const getDuplicateKey = (visitor) => {
      const identity = normalize(
        visitor.identity_number
      );

      const name = normalize(
        visitor.full_name
      );

      const personKey = identity || name;

      return [
        personKey,
        getDateKey(
          visitor.created_at || visitor.visit_date
        ),
        normalize(visitor.visit_type).replace(
          /[_-]+/g,
          ' '
        ),
        normalize(visitor.purpose),
      ].join('|');
    };

    const combinedVisitors = [];
    const seenKeys = new Set();

    [...visitorsRows, ...excelRows].forEach(
      (visitor) => {
        const key = getDuplicateKey(visitor);

        const canCheckDuplicate = Boolean(
          (visitor.identity_number || visitor.full_name) &&
          (visitor.created_at || visitor.visit_date)
        );

        if (canCheckDuplicate && seenKeys.has(key)) {
          return;
        }

        if (canCheckDuplicate) {
          seenKeys.add(key);
        }

        combinedVisitors.push(visitor);
      }
    );

    // =================================================
    // 4. URUTKAN BERDASARKAN TANGGAL TERBARU
    // =================================================
    combinedVisitors.sort((a, b) => {
      const dateA = new Date(
        a.created_at || a.visit_date || 0
      ).getTime();

      const dateB = new Date(
        b.created_at || b.visit_date || 0
      ).getTime();

      return (
        (Number.isNaN(dateB) ? 0 : dateB) -
        (Number.isNaN(dateA) ? 0 : dateA)
      );
    });

    // =================================================
    // 5. RESPONSE
    // =================================================
    return res.json({
      success: true,
      total: combinedVisitors.length,
      visitors: combinedVisitors,
    });

  } catch (error) {
    console.error('getVisitors ERROR:', error);

    return res.status(500).json({
      success: false,
      message: 'Gagal mengambil data kunjungan.',
      error: error.message,
    });
  }
};

// =====================================================
// VALIDATE DEPARTMENT
// =====================================================
const validateDepartment = async (
  connection,
  department_id
) => {
  if (!department_id) {
    return true;
  }

  // Jika department_id berupa angka
  if (!isNaN(department_id)) {
    const [rows] = await connection.query(
      `
        SELECT id
        FROM departments
        WHERE id = ?
        LIMIT 1
      `,
      [department_id]
    );

    return rows.length > 0;
  }

  // Jika berupa nama departemen
  const [rows] = await connection.query(
    `
      SELECT id
      FROM departments
      WHERE name = ?
      LIMIT 1
    `,
    [department_id]
  );

  return rows.length > 0;
};

// =====================================================
// RESOLVE DEPARTMENT ID
// =====================================================
const resolveDepartmentId = async (
  connection,
  department_id
) => {
  if (!department_id) {
    return null;
  }

  // Jika sudah berupa ID angka
  if (!isNaN(department_id)) {
    return department_id;
  }

  // Jika berupa nama department
  try {
    const [rows] = await connection.query(
      `
        SELECT id
        FROM departments
        WHERE name = ?
        LIMIT 1
      `,
      [department_id]
    );

    if (rows.length > 0) {
      return rows[0].id;
    }

  } catch (error) {
    console.error(
      "resolveDepartmentId ERROR:",
      error
    );
  }

  return null;
};

// =====================================================
// CREATE MANUAL VISIT
// =====================================================
export const createManualVisit = async (
  req,
  res
) => {
  let connection;

  try {
    connection = await db.getConnection();

    const {
      visit_type = "masyarakat",
      masyarakat_id = null,
      full_name,
      identity_number,
      phone,
      institution,
      position,
      email,
      address,
      department_id,
      tempat_pelayanan = "SLRT",
      purpose,
      host_name,
      notes,

      // DATA UNDANGAN TERSURAT
      invitation_sender,
      letter_number,
      letter_date,
      letter_subject,
      event_date,
      event_place,
    } = req.body;

    // =================================================
    // FILE SURAT
    // =================================================
    const uploadedLetterFile = req.file
      ? await saveLetterFile(req.file)
      : null;

    // =================================================
    // VALIDASI JENIS KUNJUNGAN
    // =================================================
    if (
      ![
        "dinas",
        "masyarakat",
        "undangan_tersurat",
      ].includes(visit_type)
    ) {
      return res.status(400).json({
        success: false,
        message: "Jenis kunjungan tidak valid.",
      });
    }

    // =================================================
    // VALIDASI DATA DASAR
    // =================================================
    if (
      !full_name ||
      !identity_number ||
      !purpose ||
      (
        [
          "dinas",
          "undangan_tersurat",
        ].includes(visit_type) &&
        !department_id
      )
    ) {
      return res.status(400).json({
        success: false,
        message:
          visit_type === "dinas"
            ? "Nama, identitas, tujuan bagian, dan keperluan wajib diisi."
            : "Nama, identitas, dan keperluan wajib diisi.",
      });
    }

    // =================================================
    // VALIDASI INSTANSI
    // =================================================
    if (
      [
        "dinas",
        "undangan_tersurat",
      ].includes(visit_type) &&
      !institution
    ) {
      return res.status(400).json({
        success: false,
        message:
          visit_type === "undangan_tersurat"
            ? "Instansi / pihak pengundang wajib diisi."
            : "Instansi / Dinas wajib diisi.",
      });
    }

    // =================================================
    // VALIDASI SURAT UNDANGAN
    // =================================================
    if (
      visit_type === "undangan_tersurat" &&
      (
        !invitation_sender ||
        !letter_number ||
        !letter_date ||
        !letter_subject ||
        !event_date ||
        !event_place
      )
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Data surat undangan, tanggal kegiatan, tempat kegiatan, dan pengundang wajib diisi.",
      });
    }

    // =================================================
    // VALIDASI FILE SURAT
    // =================================================
    if (
      visit_type === "undangan_tersurat" &&
      !uploadedLetterFile
    ) {
      return res.status(400).json({
        success: false,
        message:
          "File surat undangan wajib diunggah.",
      });
    }

    // =================================================
    // VALIDASI DEPARTMENT
    // =================================================
    const departmentExists =
      await validateDepartment(
        connection,
        department_id
      );

    if (!departmentExists) {
      return res.status(400).json({
        success: false,
        message:
          "Tujuan / bagian yang dipilih tidak ditemukan.",
      });
    }

    // =================================================
    // TRANSACTION
    // =================================================
    await connection.beginTransaction();

    const visitor_code = visitorCode();
    const visit_code = visitCode();

    const finalDepartmentId =
      await resolveDepartmentId(
        connection,
        department_id
      );

    // =================================================
    // INSERT VISITOR
    // =================================================
    const [result] = await connection.query(
      `
        INSERT INTO visitors (
          masyarakat_id,
          visit_type,
          visitor_code,
          visit_code,
          full_name,
          identity_number,
          phone,
          institution,
          position,
          email,
          address,
          department_id,
          tempat_pelayanan,
          purpose,
          host_name,
          notes,
          invitation_sender,
          letter_number,
          letter_date,
          letter_subject,
          event_date,
          event_place,
          letter_file,
          registration_type,
          status,
          visit_date
        )
        VALUES (
          ?, ?, ?, ?, ?,
          ?, ?, ?, ?, ?, ?,
          ?, ?, ?, ?, ?,
          ?, ?, ?, ?, ?, ?,
          ?,
          'manual',
          'registered',
          CURDATE()
        )
      `,
      [
        masyarakat_id || null,
        visit_type,
        visitor_code,
        visit_code,
        full_name,
        identity_number,
        phone || null,
        institution || null,
        position || null,
        email || null,
        address || null,
        finalDepartmentId,
        tempat_pelayanan || "SLRT",
        purpose,
        host_name || null,
        notes || null,
        invitation_sender || null,
        letter_number || null,
        letter_date || null,
        letter_subject || null,
        event_date || null,
        event_place || null,
        uploadedLetterFile,
      ]
    );

    // =================================================
    // INSERT VISIT LOG
    // =================================================
    await connection.query(
      `
        INSERT INTO visit_logs (
          visitor_id,
          action,
          description
        )
        VALUES (
          ?,
          'registration',
          ?
        )
      `,
      [
        result.insertId,
        `Registrasi manual ${visit_type}`,
      ]
    );

    // =================================================
    // COMMIT
    // =================================================
    await connection.commit();

    // =================================================
    // RESPONSE
    // =================================================
    return res.status(201).json({
      success: true,
      message: "Kunjungan berhasil didaftarkan.",
      data: {
        id: result.insertId,
        visitor_code,
        visit_code,
        visit_type,
        letter_file: uploadedLetterFile,
      },
    });

  } catch (error) {
    if (connection) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error(
          "Rollback error:",
          rollbackError
        );
      }
    }

    console.error(
      "createManualVisit ERROR:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Gagal membuat kunjungan.",
      error: error.message,
    });

  } finally {
    if (connection) {
      connection.release();
    }
  }
};

// =====================================================
// CREATE QR VISIT
// =====================================================
export const createQrVisit = async (
  req,
  res
) => {
  let connection;

  try {
    connection = await db.getConnection();

    const {
      visit_type = "masyarakat",
      masyarakat_id = null,
      full_name,
      identity_number,
      phone,
      institution,
      position,
      email,
      address,
      department_id,
      tempat_pelayanan = "SLRT",
      purpose,
      host_name,
      notes,

      // DATA UNDANGAN
      invitation_sender,
      letter_number,
      letter_date,
      letter_subject,
      event_date,
      event_place,
    } = req.body;

    // =================================================
    // FILE SURAT
    // =================================================
    const uploadedLetterFile = req.file
      ? await saveLetterFile(req.file)
      : null;

    // =================================================
    // VALIDASI JENIS
    // =================================================
    if (
      ![
        "dinas",
        "masyarakat",
        "undangan_tersurat",
      ].includes(visit_type)
    ) {
      return res.status(400).json({
        success: false,
        message: "Jenis kunjungan tidak valid.",
      });
    }

    // =================================================
    // VALIDASI DATA DASAR
    // =================================================
    if (
      !full_name ||
      !identity_number ||
      !purpose ||
      (
        [
          "dinas",
          "undangan_tersurat",
        ].includes(visit_type) &&
        !department_id
      )
    ) {
      return res.status(400).json({
        success: false,
        message:
          visit_type === "dinas"
            ? "Nama, identitas, tujuan bagian, dan keperluan wajib diisi."
            : "Nama, identitas, dan keperluan wajib diisi.",
      });
    }

    // =================================================
    // VALIDASI INSTANSI
    // =================================================
    if (
      [
        "dinas",
        "undangan_tersurat",
      ].includes(visit_type) &&
      !institution
    ) {
      return res.status(400).json({
        success: false,
        message:
          visit_type === "undangan_tersurat"
            ? "Instansi / pihak pengundang wajib diisi."
            : "Instansi / Dinas wajib diisi.",
      });
    }

    // =================================================
    // VALIDASI SURAT
    // =================================================
    if (
      visit_type === "undangan_tersurat" &&
      (
        !invitation_sender ||
        !letter_number ||
        !letter_date ||
        !letter_subject ||
        !event_date ||
        !event_place
      )
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Data surat undangan, tanggal kegiatan, tempat kegiatan, dan pengundang wajib diisi.",
      });
    }

    // =================================================
    // VALIDASI FILE SURAT
    // =================================================
    if (
      visit_type === "undangan_tersurat" &&
      !uploadedLetterFile
    ) {
      return res.status(400).json({
        success: false,
        message:
          "File surat undangan wajib diunggah.",
      });
    }

    // =================================================
    // VALIDASI DEPARTMENT
    // =================================================
    const departmentExists =
      await validateDepartment(
        connection,
        department_id
      );

    if (!departmentExists) {
      return res.status(400).json({
        success: false,
        message:
          "Tujuan / bagian yang dipilih tidak ditemukan.",
      });
    }

    // =================================================
    // TRANSACTION
    // =================================================
    await connection.beginTransaction();

    const visitor_code = visitorCode();
    const visit_code = visitCode();

    const qr_token =
      `${visit_code}-${Date.now()}`;

    const finalDepartmentId =
      await resolveDepartmentId(
        connection,
        department_id
      );

    // =================================================
    // INSERT VISITOR QR
    // =================================================
    const [result] = await connection.query(
      `
        INSERT INTO visitors (
          masyarakat_id,
          visit_type,
          visitor_code,
          visit_code,
          full_name,
          identity_number,
          phone,
          institution,
          position,
          email,
          address,
          department_id,
          tempat_pelayanan,
          purpose,
          host_name,
          notes,
          invitation_sender,
          letter_number,
          letter_date,
          letter_subject,
          event_date,
          event_place,
          letter_file,
          registration_type,
          qr_token,
          status,
          visit_date
        )
        VALUES (
          ?, ?, ?, ?, ?,
          ?, ?, ?, ?, ?, ?,
          ?, ?, ?, ?, ?,
          ?, ?, ?, ?, ?, ?,
          ?,
          'qr',
          ?,
          'registered',
          CURDATE()
        )
      `,
      [
        masyarakat_id || null,
        visit_type,
        visitor_code,
        visit_code,
        full_name,
        identity_number,
        phone || null,
        institution || null,
        position || null,
        email || null,
        address || null,
        finalDepartmentId,
        tempat_pelayanan || "SLRT",
        purpose,
        host_name || null,
        notes || null,
        invitation_sender || null,
        letter_number || null,
        letter_date || null,
        letter_subject || null,
        event_date || null,
        event_place || null,
        uploadedLetterFile,
        qr_token,
      ]
    );

    // =================================================
    // VISIT LOG
    // =================================================
    await connection.query(
      `
        INSERT INTO visit_logs (
          visitor_id,
          action,
          description
        )
        VALUES (
          ?,
          'registration',
          ?
        )
      `,
      [
        result.insertId,
        `Registrasi QR ${visit_type}`,
      ]
    );

    // =================================================
    // COMMIT
    // =================================================
    await connection.commit();

    // =================================================
    // RESPONSE
    // =================================================
    return res.status(201).json({
      success: true,
      message: "Registrasi QR berhasil.",
      data: {
        id: result.insertId,
        visitor_code,
        visit_code,
        qr_token,
        visit_type,
        letter_file: uploadedLetterFile,
      },
    });

  } catch (error) {
    if (connection) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error(
          "Rollback error:",
          rollbackError
        );
      }
    }

    console.error(
      "createQrVisit ERROR:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Gagal membuat registrasi QR.",
      error: error.message,
    });

  } finally {
    if (connection) {
      connection.release();
    }
  }
};

// =====================================================
// CHECK-IN QR
// =====================================================
export const checkInQr = async (
  req,
  res
) => {
  let connection;

  try {
    connection = await db.getConnection();

    const { qr_token } = req.body;

    if (!qr_token) {
      return res.status(400).json({
        success: false,
        message: "QR token wajib dikirim.",
      });
    }

    // =================================================
    // CARI DATA
    // =================================================
    const [rows] = await connection.query(
      `
        SELECT *
        FROM visitors
        WHERE qr_token = ?
        LIMIT 1
      `,
      [qr_token]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "QR Code tidak ditemukan.",
      });
    }

    const visitor = rows[0];

    // =================================================
    // VALIDASI STATUS
    // =================================================
    if (visitor.status === "checked_in") {
      return res.status(400).json({
        success: false,
        message: "Tamu sudah melakukan check-in.",
      });
    }

    if (visitor.status === "checked_out") {
      return res.status(400).json({
        success: false,
        message: "Kunjungan sudah selesai.",
      });
    }

    // =================================================
    // TRANSACTION
    // =================================================
    await connection.beginTransaction();

    // CHECK IN
    await connection.query(
      `
        UPDATE visitors
        SET
          status = 'checked_in',
          check_in = NOW()
        WHERE id = ?
      `,
      [visitor.id]
    );

    // LOG
    await connection.query(
      `
        INSERT INTO visit_logs (
          visitor_id,
          action,
          description
        )
        VALUES (
          ?,
          'check_in',
          ?
        )
      `,
      [
        visitor.id,
        "Tamu melakukan check-in melalui QR Code.",
      ]
    );

    await connection.commit();

    // =================================================
    // RESPONSE
    // =================================================
    return res.json({
      success: true,
      message: "Check-in berhasil.",
      data: {
        ...visitor,
        status: "checked_in",
      },
    });

  } catch (error) {
    if (connection) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error(
          "Rollback error:",
          rollbackError
        );
      }
    }

    console.error(
      "checkInQr ERROR:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Gagal melakukan check-in.",
      error: error.message,
    });

  } finally {
    if (connection) {
      connection.release();
    }
  }
};

// =====================================================
// CHECK-OUT
// =====================================================
export const checkOut = async (
  req,
  res
) => {
  let connection;

  try {
    connection = await db.getConnection();

    const { id } = req.params;

    // =================================================
    // CARI VISITOR
    // =================================================
    const [rows] = await connection.query(
      `
        SELECT *
        FROM visitors
        WHERE id = ?
        LIMIT 1
      `,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Data kunjungan tidak ditemukan.",
      });
    }

    const visitor = rows[0];

    // =================================================
    // VALIDASI STATUS
    // =================================================
    if (visitor.status !== "checked_in") {
      return res.status(400).json({
        success: false,
        message: "Tamu belum melakukan check-in.",
      });
    }

    // =================================================
    // TRANSACTION
    // =================================================
    await connection.beginTransaction();

    // CHECK OUT
    await connection.query(
      `
        UPDATE visitors
        SET
          status = 'checked_out',
          check_out = NOW()
        WHERE id = ?
      `,
      [id]
    );

    // LOG
    await connection.query(
      `
        INSERT INTO visit_logs (
          visitor_id,
          action,
          description
        )
        VALUES (
          ?,
          'check_out',
          ?
        )
      `,
      [
        id,
        "Tamu melakukan check-out.",
      ]
    );

    await connection.commit();

    // =================================================
    // RESPONSE
    // =================================================
    return res.json({
      success: true,
      message: "Check-out berhasil.",
    });

  } catch (error) {
    if (connection) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error(
          "Rollback error:",
          rollbackError
        );
      }
    }

    console.error(
      "checkOut ERROR:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Gagal melakukan check-out.",
      error: error.message,
    });

  } finally {
    if (connection) {
      connection.release();
    }
  }
};

// =====================================================
// DELETE VISITOR
// MENGHAPUS DATA KUNJUNGAN
// =====================================================
export const deleteVisitor = async (req, res) => {
  let connection;

  try {
    const { id } = req.params;

    // =====================================================
    // VALIDASI ID
    // =====================================================
    if (!id || isNaN(Number(id)) || Number(id) <= 0) {
      return res.status(400).json({
        success: false,
        message: "ID kunjungan tidak valid.",
      });
    }

    connection = await db.getConnection();

    // =====================================================
    // CEK DATA VISITOR
    // =====================================================
    const [rows] = await connection.query(
      `
        SELECT id, full_name
        FROM visitors
        WHERE id = ?
        LIMIT 1
      `,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Data kunjungan tidak ditemukan.",
      });
    }

    // =====================================================
    // MULAI TRANSACTION
    // =====================================================
    await connection.beginTransaction();

    // =====================================================
    // HAPUS RIWAYAT LOG KUNJUNGAN
    // =====================================================
    await connection.query(
      `
        DELETE FROM visit_logs
        WHERE visitor_id = ?
      `,
      [id]
    );

    // =====================================================
    // HAPUS DATA VISITOR
    // =====================================================
    await connection.query(
      `
        DELETE FROM visitors
        WHERE id = ?
      `,
      [id]
    );

    // =====================================================
    // COMMIT
    // =====================================================
    await connection.commit();

    return res.status(200).json({
      success: true,
      message: "Data kunjungan berhasil dihapus.",
    });

  } catch (error) {
    if (connection) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error(
          "Rollback deleteVisitor:",
          rollbackError
        );
      }
    }

    console.error("deleteVisitor ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Gagal menghapus data kunjungan.",
      error: error.message,
    });

  } finally {
    if (connection) {
      connection.release();
    }
  }
};

// =====================================================
// UPDATE VISITOR
// EDIT DATA KUNJUNGAN
// =====================================================
export const updateVisitor = async (req, res) => {
  try {
    const { id } = req.params;

    const [rows] = await db.query(
      "SELECT * FROM visitors WHERE id = ? LIMIT 1",
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Data kunjungan tidak ditemukan.",
      });
    }

    // Hanya kolom ini yang boleh diubah
    const fields = [
      "full_name",
      "identity_number",
      "phone",
      "institution",
      "position",
      "email",
      "address",
      "department_id",
      "tempat_pelayanan",
      "purpose",
      "host_name",
      "notes",
      "status",
    ];

    const data = {};

    for (const field of fields) {
      if (req.body[field] !== undefined) {
        data[field] = String(req.body[field] ?? "").trim() || null;
      }
    }

    // Masyarakat: SLRT/MPP. Dinas & undangan: divisi.
    if (rows[0].visit_type === "masyarakat") {
      delete data.department_id;
      if (data.tempat_pelayanan && !["SLRT", "MPP"].includes(data.tempat_pelayanan)) {
        return res.status(400).json({
          success: false,
          message: "Tujuan masyarakat harus SLRT atau MPP.",
        });
      }
    } else {
      delete data.tempat_pelayanan;
    }
    if (!data.tempat_pelayanan) delete data.tempat_pelayanan;

    // Bagian tujuan kosong = pertahankan yang lama
    if (!data.department_id) {
      delete data.department_id;
    } else {
      data.department_id = await resolveDepartmentId(db, data.department_id);
    }

    const merged = { ...rows[0], ...data };

    if (!merged.full_name || !merged.identity_number || !merged.purpose) {
      return res.status(400).json({
        success: false,
        message: "Nama, identitas, dan keperluan wajib diisi.",
      });
    }

    if (
      data.status !== undefined &&
      data.status !== rows[0].status &&
      !["registered", "checked_in", "checked_out"].includes(data.status)
    ) {
      return res.status(400).json({
        success: false,
        message: "Status harus registered, checked_in, atau checked_out.",
      });
    }

    if (Object.keys(data).length > 0) {
      await db.query("UPDATE visitors SET ? WHERE id = ?", [data, id]);
    }

    const [updated] = await db.query(
      `
        SELECT
          v.*,
          CASE WHEN v.visit_type = 'masyarakat' THEN COALESCE(NULLIF(v.tempat_pelayanan, ''), 'SLRT') ELSE COALESCE(d.name, CAST(v.department_id AS CHAR), '-') END AS department_name,
          'DATABASE' AS source
        FROM visitors v
        LEFT JOIN departments d ON d.id = v.department_id
        WHERE v.id = ?
      `,
      [id]
    );

    return res.json({
      success: true,
      message: "Data kunjungan berhasil diperbarui.",
      data: updated[0],
    });
  } catch (error) {
    console.error("updateVisitor ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Gagal memperbarui data kunjungan.",
      error: error.message,
    });
  }
};