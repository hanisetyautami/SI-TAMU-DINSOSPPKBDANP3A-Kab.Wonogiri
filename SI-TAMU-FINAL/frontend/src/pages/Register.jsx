import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { UserPlus, Loader2, Eye, EyeOff } from "lucide-react";

const API_URL = "http://localhost:5000/api";

const fields = [
  { name: "name", label: "Nama Lengkap", type: "text", auto: "name" },
  { name: "email", label: "Email", type: "email", auto: "email" },
  { name: "phone", label: "Nomor WhatsApp (contoh: 081234567890)", type: "tel", auto: "tel" },
  { name: "password", label: "Password (minimal 6 karakter)", type: "password", auto: "new-password" },
  { name: "confirm", label: "Ulangi Password", type: "password", auto: "new-password" },
];

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "", confirm: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [visible, setVisible] = useState({});

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (form.password !== form.confirm) {
      setError("Konfirmasi password tidak sama.");
      return;
    }

    try {
      setLoading(true);
      await axios.post(`${API_URL}/auth/register`, {
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        password: form.password,
      });
      alert("Registrasi berhasil. Silakan login.");
      navigate("/login", { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || "Server tidak dapat memproses registrasi.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F5F8F6] px-4 py-8">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-lg ring-1 ring-gray-100 sm:p-8">
        <div className="mb-7 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-green-50 text-green-700">
            <UserPlus size={28} />
          </div>
          <h1 className="text-2xl font-extrabold text-gray-800">Daftar Akun Admin</h1>
          <p className="mt-1.5 text-sm text-gray-500">SI-TAMU DINSOSPPKBP3A Wonogiri</p>
        </div>

        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {fields.map((field) => (
            <label key={field.name} className="block text-sm font-semibold text-gray-700">
              {field.label}
              <span className="relative mt-2 block">
                <input
                  name={field.name}
                  type={field.type === "password" && visible[field.name] ? "text" : field.type}
                  autoComplete={field.auto}
                  value={form[field.name]}
                  onChange={handleChange}
                  minLength={field.type === "password" ? 6 : undefined}
                  required
                  className="w-full rounded-xl border border-gray-300 py-3 pl-4 pr-12 font-normal outline-none focus:border-green-700 focus:ring-4 focus:ring-green-100"
                />
                {field.type === "password" && (
                  <button
                    type="button"
                    onClick={() =>
                      setVisible((prev) => ({ ...prev, [field.name]: !prev[field.name] }))
                    }
                    aria-label={visible[field.name] ? "Sembunyikan password" : "Tampilkan password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                  >
                    {visible[field.name] ? <EyeOff size={19} /> : <Eye size={19} />}
                  </button>
                )}
              </span>
            </label>
          ))}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-green-700 py-3.5 text-sm font-bold text-white hover:bg-green-800 disabled:bg-gray-400"
          >
            {loading ? <Loader2 size={19} className="animate-spin" /> : <UserPlus size={19} />}
            {loading ? "Memproses..." : "Daftar"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-500">
          Sudah punya akun?{" "}
          <Link to="/login" className="font-bold text-green-700 hover:underline">Masuk</Link>
        </p>
      </div>
    </div>
  );
}