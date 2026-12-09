
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import {
  UserPlus,
  Loader2,
  Eye,
  EyeOff,
} from "lucide-react";

// ========================================
// API CONFIGURATION
// ========================================

const API_URL = (
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV
    ? "http://localhost:5000/api"
    : "")
).replace(/\/+$/, "");

// ========================================
// FORM FIELDS
// ========================================

const fields = [
  {
    name: "name",
    label: "Nama Lengkap",
    type: "text",
    auto: "name",
  },
  {
    name: "email",
    label: "Email",
    type: "email",
    auto: "email",
  },
  {
    name: "phone",
    label: "Nomor WhatsApp (contoh: 081234567890)",
    type: "tel",
    auto: "tel",
  },
  {
    name: "password",
    label: "Password (minimal 6 karakter)",
    type: "password",
    auto: "new-password",
  },
  {
    name: "confirm",
    label: "Ulangi Password",
    type: "password",
    auto: "new-password",
  },
];

// ========================================
// REGISTER COMPONENT
// ========================================

export default function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirm: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [visible, setVisible] = useState({});

  // ======================================
  // HANDLE CHANGE
  // ======================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
  };

  // ======================================
  // HANDLE REGISTER
  // ======================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    // VALIDASI FORM
    if (
      !form.name.trim() ||
      !form.email.trim() ||
      !form.phone.trim() ||
      !form.password ||
      !form.confirm
    ) {
      setError("Semua kolom wajib diisi.");
      return;
    }

    // VALIDASI PASSWORD
    if (form.password.length < 6) {
      setError("Password minimal 6 karakter.");
      return;
    }

    // VALIDASI KONFIRMASI
    if (form.password !== form.confirm) {
      setError("Konfirmasi password tidak sama.");
      return;
    }

    // VALIDASI API
    if (!API_URL) {
      setError(
        "URL backend belum dikonfigurasi. Periksa VITE_API_URL di Vercel."
      );
      return;
    }

    try {
      setLoading(true);

      // ==================================
      // REQUEST REGISTER KE BACKEND
      // ==================================

      const response = await axios.post(
        `${API_URL}/auth/register`,
        {
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          password: form.password,
        },
        {
          headers: {
            "Content-Type": "application/json",
          },
          timeout: 30000,
        }
      );

      // ==================================
      // REGISTRASI BERHASIL
      // ==================================

      console.log(
        "Register berhasil:",
        response.data
      );

      alert(
        response.data?.message ||
        "Registrasi berhasil. Silakan login."
      );

      navigate("/login", {
        replace: true,
      });

    } catch (err) {
      console.error(
        "Register error:",
        err
      );

      // ERROR DARI BACKEND
      if (err.response?.data?.message) {
        setError(err.response.data.message);
      }

      // EMAIL SUDAH TERDAFTAR
      else if (err.response?.status === 409) {
        setError("Email sudah terdaftar.");
      }

      // VALIDASI REQUEST
      else if (err.response?.status === 400) {
        setError(
          err.response.data?.message ||
          "Data registrasi tidak valid."
        );
      }

      // ENDPOINT TIDAK DITEMUKAN
      else if (err.response?.status === 404) {
        setError(
          "Endpoint registrasi tidak ditemukan. Periksa backend."
        );
      }

      // SERVER ERROR
      else if (err.response?.status >= 500) {
        setError(
          "Terjadi kesalahan pada server. Silakan coba kembali."
        );
      }

      // TIMEOUT
      else if (err.code === "ECONNABORTED") {
        setError(
          "Koneksi ke server terlalu lama. Silakan coba kembali."
        );
      }

      // SERVER TIDAK TERHUBUNG / CORS
      else if (err.request && !err.response) {
        setError(
          "Server backend tidak dapat dihubungi. Periksa URL backend dan konfigurasi CORS."
        );
      }

      // ERROR LAIN
      else {
        setError(
          "Server tidak dapat memproses registrasi."
        );
      }

    } finally {
      setLoading(false);
    }
  };

  // ========================================
  // RENDER
  // ========================================

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F5F8F6] px-4 py-8">

      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-lg ring-1 ring-gray-100 sm:p-8">

        {/* HEADER */}

        <div className="mb-7 text-center">

          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-green-50 text-green-700">

            <UserPlus size={28} />

          </div>

          <h1 className="text-2xl font-extrabold text-gray-800">
            Daftar Akun Admin
          </h1>

          <p className="mt-1.5 text-sm text-gray-500">
            SI-TAMU DINSOSPPKBP3A Wonogiri
          </p>

        </div>

        {/* ERROR MESSAGE */}

        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
            {error}
          </div>
        )}

        {/* FORM */}

        <form
          onSubmit={handleSubmit}
          className="space-y-4"
        >

          {fields.map((field) => (

            <label
              key={field.name}
              className="block text-sm font-semibold text-gray-700"
            >

              {field.label}

              <span className="relative mt-2 block">

                <input
                  name={field.name}
                  type={
                    field.type === "password" &&
                    visible[field.name]
                      ? "text"
                      : field.type
                  }
                  autoComplete={field.auto}
                  value={form[field.name]}
                  onChange={handleChange}
                  minLength={
                    field.type === "password"
                      ? 6
                      : undefined
                  }
                  required
                  disabled={loading}
                  className="w-full rounded-xl border border-gray-300 py-3 pl-4 pr-12 font-normal outline-none transition focus:border-green-700 focus:ring-4 focus:ring-green-100 disabled:bg-gray-100"
                />

                {/* SHOW / HIDE PASSWORD */}

                {field.type === "password" && (

                  <button
                    type="button"
                    onClick={() =>
                      setVisible((prev) => ({
                        ...prev,
                        [field.name]: !prev[field.name],
                      }))
                    }
                    aria-label={
                      visible[field.name]
                        ? "Sembunyikan password"
                        : "Tampilkan password"
                    }
                    disabled={loading}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                  >

                    {visible[field.name] ? (
                      <EyeOff size={19} />
                    ) : (
                      <Eye size={19} />
                    )}

                  </button>

                )}

              </span>

            </label>

          ))}

          {/* REGISTER BUTTON */}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-green-700 py-3.5 text-sm font-bold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:bg-gray-400"
          >

            {loading ? (
              <>
                <Loader2
                  size={19}
                  className="animate-spin"
                />

                Memproses...

              </>
            ) : (
              <>
                <UserPlus size={19} />

                Daftar

              </>
            )}

          </button>

        </form>

        {/* LINK LOGIN */}

        <p className="mt-6 text-center text-sm text-gray-500">

          Sudah punya akun?{" "}

          <Link
            to="/login"
            className="font-bold text-green-700 hover:underline"
          >
            Masuk
          </Link>

        </p>

      </div>

    </div>
  );
}
