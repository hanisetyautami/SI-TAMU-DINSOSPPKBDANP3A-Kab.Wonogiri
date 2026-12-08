
import db from "../config/db.js";

export async function getSummary(req, res) {
  try {
    // =====================================================
    // 1. SUMMARY DATA KUNJUNGAN
    // =====================================================
    // Menggunakan IFNULL untuk memastikan nilai ringkasan
    // tidak bernilai null saat tabel kosong.

    const [[summary]] = await db.query(`
      SELECT 
        IFNULL(COUNT(*), 0) total, 

        IFNULL(
          SUM(DATE(created_at) = CURDATE()),
          0
        ) today, 

        IFNULL(
          SUM(
            MONTH(created_at) = MONTH(CURDATE())
            AND YEAR(created_at) = YEAR(CURDATE())
          ),
          0
        ) month_total, 

        IFNULL(
          SUM(method = 'QR_CODE'),
          0
        ) qr_total, 

        IFNULL(
          SUM(method = 'MANUAL'),
          0
        ) manual_total, 

        IFNULL(
          SUM(status = 'ACTIVE'),
          0
        ) active_total 

      FROM visits
    `);

    // =====================================================
    // 2. DATA KUNJUNGAN TERBARU
    // =====================================================
    // Memisahkan instansi dan alamat agar tidak tertukar.
    // LEFT JOIN tetap dipertahankan agar data kunjungan
    // tetap tampil meskipun relasi belum tersedia.

    const [recent] = await db.query(`
      SELECT 

        vi.id,
        vi.visitor_id,
        vi.visit_code,

        -- Nama lengkap pengunjung
        COALESCE(
          NULLIF(v.full_name, ''),
          '-'
        ) AS full_name,

        -- Jenis kunjungan
        COALESCE(
          NULLIF(v.visit_type, ''),
          '-'
        ) AS visit_type,

        -- Instansi pengunjung
        COALESCE(
          NULLIF(v.institution, ''),
          '-'
        ) AS institution,

        -- Alamat pengunjung
        COALESCE(
          NULLIF(v.address, ''),
          '-'
        ) AS address,

        -- Nomor identitas
        COALESCE(
          NULLIF(v.identity_number, ''),
          '-'
        ) AS identity_number,

        -- Nomor telepon
        COALESCE(
          NULLIF(v.phone, ''),
          '-'
        ) AS phone,

        -- Posisi / jabatan
        COALESCE(
          NULLIF(v.position, ''),
          '-'
        ) AS position,

        -- Tujuan bagian
        COALESCE(
          NULLIF(d.name, ''),
          '-'
        ) AS department_name,

        -- Keperluan kunjungan
        COALESCE(
          NULLIF(vi.purpose, ''),
          NULLIF(v.purpose, ''),
          '-'
        ) AS purpose,

        -- Informasi tambahan untuk ditampilkan
        CASE

          WHEN LOWER(
            COALESCE(v.visit_type, '')
          ) = 'masyarakat'

          THEN COALESCE(
            NULLIF(v.address, ''),
            NULLIF(v.institution, ''),
            '-'
          )

          WHEN LOWER(
            COALESCE(v.visit_type, '')
          ) IN ('dinas', 'undangan_tersurat')

          THEN COALESCE(
            NULLIF(v.institution, ''),
            '-'
          )

          ELSE COALESCE(
            NULLIF(v.address, ''),
            NULLIF(v.institution, ''),
            '-'
          )

        END AS visitor_location,

        -- Informasi waktu dan status
        vi.method,
        vi.status,
        vi.check_in_at,
        vi.check_out_at,
        vi.created_at

      FROM visits vi

      LEFT JOIN visitors v
        ON v.id = vi.visitor_id

      LEFT JOIN departments d
        ON d.id = vi.department_id

      ORDER BY vi.created_at DESC

      LIMIT 8
    `);

    // =====================================================
    // 3. DATA GRAFIK KUNJUNGAN 7 HARI TERAKHIR
    // =====================================================

    const [chart] = await db.query(`
      SELECT 

        DATE(created_at) AS label,

        COUNT(*) AS total,

        IFNULL(
          SUM(method = 'QR_CODE'),
          0
        ) AS qr,

        IFNULL(
          SUM(method = 'MANUAL'),
          0
        ) AS manual

      FROM visits

      WHERE created_at >= DATE_SUB(
        CURDATE(),
        INTERVAL 6 DAY
      )

      AND created_at < DATE_ADD(
        CURDATE(),
        INTERVAL 1 DAY
      )

      GROUP BY DATE(created_at)

      ORDER BY label ASC
    `);

    // =====================================================
    // 4. FORMAT RESPONSE
    // =====================================================

    return res.json({

      success: true,

      data: {

        summary,

        recent,

        chart,

      },

    });

  } catch (e) {

    // =====================================================
    // 5. ERROR HANDLING
    // =====================================================

    console.error(
      "Error pada getSummary dashboard:",
      e
    );

    return res.status(500).json({

      success: false,

      message: "Gagal mengambil dashboard.",

      error: e.message,

    });

  }
}
