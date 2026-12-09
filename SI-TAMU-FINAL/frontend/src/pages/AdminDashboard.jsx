import React, {
  useEffect,
  useMemo,
  useState,
  useCallback,
} from "react";

import axios from "axios";

import {
  LayoutDashboard,
  Users,
  FileText,
  Mail,
  Settings,
  UserCircle,
  LogOut,
  Menu,
  X,
  Plus,
  Download,
  Search,
  RefreshCw,
  Eye,
  CalendarDays,
  Building2,
  CheckCircle2,
  UserRound,
  BriefcaseBusiness,
  AlertCircle,
  Pencil,
  Trash2,
  CalendarClock,
  CarFront,
  ClipboardCheck,
  UserPlus,
  Palette,
  ShieldCheck,
  ShieldAlert,
  KeyRound,
  Check,
  Sparkles,
} from "lucide-react";

/* =========================================================
   API CONFIG
========================================================= */

const rawEnvApiUrl = String(
  import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE_URL || ""
).trim();
const API_URL = (
  rawEnvApiUrl ||
  "https://si-tamu-dinsosppkbdanp-3-a-kab-wono-rust.vercel.app/api"
).replace(/\/+$/, "");

const rawEnvFileUrl = String(import.meta.env.VITE_FILE_URL || "").trim();
const FILE_URL = (
  rawEnvFileUrl ||
  API_URL.replace(/\/api$/i, "") ||
  "https://si-tamu-dinsosppkbdanp-3-a-kab-wono-rust.vercel.app"
).replace(/\/+$/, "");

/* =========================================================
   THEME PRESETS (PENGUBAH WARNA WEB)
========================================================= */

const WEB_THEMES = {
  navy: {
    id: "navy",
    name: "Navy Resmi",
    primary: "#1E3A8A",
    primaryHover: "#1E40AF",
    sidebarBg: "#1E3A8A",
    sidebarActive: "#1D4ED8",
    sidebarBorder: "#172554",
    accentSoft: "#EFF6FF",
    accentText: "#1E3A8A",
    pageBg: "#F1F5F9",
  },
  emerald: {
    id: "emerald",
    name: "Hijau Dinsos",
    primary: "#08753F",
    primaryHover: "#075F34",
    sidebarBg: "#07532F",
    sidebarActive: "#08753F",
    sidebarBorder: "#053B21",
    accentSoft: "#EAF6EF",
    accentText: "#08753F",
    pageBg: "#F5F8F6",
  },
  teal: {
    id: "teal",
    name: "Teal Modern",
    primary: "#0F766E",
    primaryHover: "#115E59",
    sidebarBg: "#134E4A",
    sidebarActive: "#0F766E",
    sidebarBorder: "#042F2E",
    accentSoft: "#F0FDFA",
    accentText: "#0F766E",
    pageBg: "#F0F9F8",
  },
  indigo: {
    id: "indigo",
    name: "Indigo Elegan",
    primary: "#4338CA",
    primaryHover: "#3730A3",
    sidebarBg: "#312E81",
    sidebarActive: "#4338CA",
    sidebarBorder: "#1E1B4B",
    accentSoft: "#EEF2FF",
    accentText: "#4338CA",
    pageBg: "#F3F4F8",
  },
  slate: {
    id: "slate",
    name: "Slate Gelap",
    primary: "#1E293B",
    primaryHover: "#0F172A",
    sidebarBg: "#0F172A",
    sidebarActive: "#334155",
    sidebarBorder: "#020617",
    accentSoft: "#F1F5F9",
    accentText: "#0F172A",
    pageBg: "#E2E8F0",
  },
};

/* =========================================================
   MASTER DATA KECAMATAN & KELURAHAN/DESA DI KABUPATEN WONOGIRI (25 KECAMATAN)
========================================================= */

const WONOGIRI_KECAMATAN_DATA = {
  "Baturetno": ["Baturetno", "Balepanjang", "Watuagung", "Belikurip", "Glesungrejo", "Gambiranom", "Talunombo", "Saradan", "Temon", "Setrorejo", "Boto", "Sendangrejo", "Kedungombo"],
  "Batuwarno": ["Selopuro", "Sumberejo", "Batuwarno", "Tegiri", "Sendangsari", "Kudi", "Sumberagung", "Ronggojati"],
  "Bulukerto": ["Bulukerto", "Geneng", "Bulurejo", "Ngaglik", "Tanjung", "Krandegan", "Nadi", "Domas", "Sugihan", "Conto"],
  "Eromoko": ["Puloharjo", "Ngadirejo", "Eromoko", "Tegalharjo", "Ngunggahan", "Tempurharjo", "Ngandong", "Pasekan", "Pucung", "Basuhan", "Baleharjo", "Minggarharjo", "Panekan", "Sumberharjo", "Sindukarto"],
  "Girimarto": ["Sidokarto", "Gemawang", "Girimarto", "Jendi", "Nungkulan", "Doho", "Sanan", "Giriwarno", "Selorejo", "Bubakan", "Jatirejo", "Tambakmerang", "Semagar", "Waleng"],
  "Giritontro": ["Giritontro", "Bayemharjo", "Ngargoharjo", "Tlogosari", "Tlogoharjo", "Jatirejo", "Pucanganom"],
  "Giriwoyo": ["Giriwoyo", "Girikikis", "Sedangagung", "Gedongrejo", "Bumiharjo", "Sirnoboyo", "Tawangrejo", "Ngancar", "Tirtosuworo", "Platarejo", "Selomarto", "Guwotirto", "Sejati", "Pidekso", "Tukulrejo", "Bulurejo"],
  "Jatipurno": ["Jatipurno", "Balepanjang", "Giriyoso", "Kopen", "Tawangrejo", "Jatipurwo", "Slogoretno", "Kembang", "Girimulyo", "Jeporo", "Mangunharjo"],
  "Jatiroto": ["Jatiroto", "Sanggrong", "Mojopuro", "Pesido", "Pengkol", "Duren", "Dawungan", "Cangkring", "Sugihan", "Pingkuk", "Guno", "Boto", "Ngelo", "Brenggolo", "Jatirejo"],
  "Jatisrono": ["Tanjungsari", "Pelem", "Jatisrono", "Gunungsari", "Tanggulangin", "Sambirejo", "Pule", "Ngrompak", "Semen", "Sidorejo", "Gondangsari", "Rejosari", "Sumberejo", "Watangsono", "Pandeyan", "Tasikhargo"],
  "Karangtengah": ["Karangtengah", "Temboro", "Ngambarsari", "Jeblogan", "Purwoharjo"],
  "Kismantoro": ["Kismantoro", "Gesing", "Gambiranom", "Pucung", "Plosorejo", "Ngroto", "Bugelan", "Lemahbang", "Miri", "Gedawung"],
  "Manyaran": ["Punduhsari", "Pagutan", "Pijiharjo", "Bero", "Kepuhsari", "Karanglor", "Gunungan"],
  "Ngadirojo": ["Kasihan", "Mlokomanis Kulon", "Gedong", "Kerjokidul", "Kerjolor", "Pondok", "Ngadirojo Kidul", "Ngadirojo Lor", "Gemawang", "Mlokomanis Wetan", "Jatimarto"],
  "Nguntoronadi": ["Kedungrejo", "Beji", "Wonoharjo", "Bulurejo", "Kulurejo", "Semin", "Bumiharjo", "Gebang", "Pondoksari", "Ngadiroyo", "Ngadipiro"],
  "Paranggupito": ["Gendayakan", "Gudangharjo", "Gunturharjo", "Johunut", "Ketos", "Paranggupito", "Sambiharjo", "Songbledeg"],
  "Pracimantoro": ["Banaran", "Gambirmanis", "Gebangharjo", "Glinggang", "Jimbar", "Joho", "Lebak", "Petirsari", "Pracimantoro"],
  "Puhpelem": ["Golo", "Nguneng", "Puhpelem", "Sukorejo", "Tengger"],
  "Purwantoro": ["Purwantoro", "Tegalrejo"],
  "Selogiri": ["Beji", "Kedungrejo"],
  "Sidoharjo": ["Kayuloko", "Sidoharjo"],
  "Slogohimo": ["Genukharjo", "Gumiwang Lor", "Mlopoharjo", "Pulutan Kulon", "Pulutan Wetan", "Sumberejo"],
  "Tirtomoyo": ["Ngarjosari", "Tirtomoyo"],
  "Wonogiri": ["Giripurwo", "Giritirto", "Giriwono", "Wonoboyo", "Wonokarto", "Wuryorejo"],
  "Wuryantoro": ["Mojopuro", "Wuryantoro"]
};

/* =========================================================
   SIDEBAR MENU (TANPA PENGATURAN & AKUN)
========================================================= */

const sidebarMenuItems = [
  {
    id: "dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
  },
  {
    id: "visitors",
    label: "Data Kunjungan",
    icon: Users,
  },
  {
    id: "kunjungan",
    label: "Kunjungan",
    icon: CalendarClock,
  },
  {
    id: "reports",
    label: "Laporan",
    icon: FileText,
  },
  {
    id: "surat",
    label: "Surat",
    icon: Mail,
  },
];

/* =========================================================
   GET USER
========================================================= */

function getStoredUser() {
  try {
    return JSON.parse(
      localStorage.getItem("sitamu_user") ||
        localStorage.getItem("loggedInUser") ||
        localStorage.getItem("user") ||
        "{}"
    );
  } catch {
    return {};
  }
}

/* =========================================================
   GET TOKEN
========================================================= */

function getAuthToken() {
  return (
    localStorage.getItem("sitamu_token") ||
    localStorage.getItem("token") ||
    sessionStorage.getItem("sitamu_token") ||
    sessionStorage.getItem("token") ||
    ""
  );
}

/* =========================================================
   NORMALIZE VISITORS
========================================================= */

function normalizeVisitors(responseData) {
  if (!responseData) {
    return [];
  }

  if (Array.isArray(responseData)) {
    return responseData;
  }

  if (Array.isArray(responseData.visitors)) {
    return responseData.visitors;
  }

  if (Array.isArray(responseData.data)) {
    return responseData.data;
  }

  if (
    responseData.data &&
    Array.isArray(responseData.data.visitors)
  ) {
    return responseData.data.visitors;
  }

  if (
    responseData.data &&
    Array.isArray(responseData.data.recent)
  ) {
    return responseData.data.recent;
  }

  if (
    responseData.data &&
    Array.isArray(responseData.data.rows)
  ) {
    return responseData.data.rows;
  }

  if (Array.isArray(responseData.results)) {
    return responseData.results;
  }

  return [];
}

/* =========================================================
   HELPER STATUS SURAT (SUDAH DIBACA & DITERIMA)
========================================================= */

function isSuratDibacaDiterima(visitor) {
  const status = String(visitor?.status || "")
    .trim()
    .toLowerCase()
    .replace(/[_-]+/g, " ");

  return [
    "sudah dibaca & diterima",
    "sudah dibaca dan diterima",
    "sudah dibaca diterima",
    "sudah dibaca",
    "diterima",
    "selesai",
    "completed",
    "done",
    "checked out",
    "checkout",
  ].includes(status);
}

function normalizeBackendStatus(rawStatus) {
  const s = String(rawStatus || "").trim().toLowerCase();
  if (s === "checked_in" || s === "sedang berkunjung") return "checked_in";
  if (
    s === "checked_out" ||
    s === "selesai" ||
    s === "sudah_dibaca_diterima" ||
    s === "sudah dibaca & diterima"
  ) {
    return "checked_out";
  }
  return "registered";
}

/* =========================================================
   MAIN
========================================================= */

export default function AdminDashboard() {
  const [visitors, setVisitors] = useState([]);
  const [visitCategory, setVisitCategory] = useState("semua");
  const [selectedKecamatan, setSelectedKecamatan] = useState("");
  const [selectedKelurahan, setSelectedKelurahan] = useState("");

  const [activeMenu, setActiveMenu] = useState("dashboard");
  const [kunjunganTab, setKunjunganTab] = useState("jadwal");
  const [schedules, setSchedules] = useState(() => {
    try { return JSON.parse(localStorage.getItem("sitamu_schedules") || "[]"); }
    catch { return []; }
  });
  const [drivers, setDrivers] = useState(() => {
    try { return JSON.parse(localStorage.getItem("sitamu_drivers") || "[]"); }
    catch { return []; }
  });
  const [vehicles, setVehicles] = useState(() => {
    try { return JSON.parse(localStorage.getItem("sitamu_vehicles") || "[]"); }
    catch { return []; }
  });
  const [scheduleForm, setScheduleForm] = useState({ date: "", departure: "", returnTime: "", destination: "", purpose: "", driverId: "", vehicleId: "", responsible: "" });
  const [driverForm, setDriverForm] = useState({ name: "", phone: "", employeeId: "" });
  const [vehicleForm, setVehicleForm] = useState({ plate: "", type: "", brand: "", capacity: "" });
  const [editingScheduleId, setEditingScheduleId] = useState(null);
  const [editingDriverId, setEditingDriverId] = useState(null);
  const [editingVehicleId, setEditingVehicleId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showAccountMenu, setShowAccountMenu] = useState(false);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [selectedVisitor, setSelectedVisitor] = useState(null);

  /* =========================================================
     THEME & VERIFICATION STATES
  ========================================================= */

  const [themeKey, setThemeKey] = useState(() => {
    const saved = localStorage.getItem("sitamu_theme");
    return WEB_THEMES[saved] ? saved : "navy";
  });

  const activeTheme = WEB_THEMES[themeKey] || WEB_THEMES.navy;

  useEffect(() => {
    localStorage.setItem("sitamu_theme", themeKey);
  }, [themeKey]);

  const [user, setUser] = useState(() => {
    const stored = getStoredUser();
    return { ...stored, is_verified: false, verified_at: null };
  });

  const [showVerifyModal, setShowVerifyModal] = useState(false);
  const [verifyStep, setVerifyStep] = useState("request");
  const [verifyForm, setVerifyForm] = useState({
    email: user?.email || "",
    nip: user?.nip || user?.employee_id || "",
    phone: user?.phone || "",
    otp: "",
  });
  const [verifyLoading, setVerifyLoading] = useState(false);
  const [verifyError, setVerifyError] = useState("");

  const verificationRequest = (method, path, data) =>
    axios({
      method,
      url: `${API_URL}/auth/verification${path}`,
      data,
      headers: { Authorization: `Bearer ${getAuthToken()}` },
    });

  useEffect(() => {
    verificationRequest("get", "")
      .then(({ data }) =>
        setUser((current) => ({
          ...current,
          verified_at: data.verified_at,
          is_verified: Boolean(data.verified_at),
        }))
      )
      .catch((error) => console.error("STATUS VERIFIKASI:", error.message));
  }, []);

  const openVerificationModal = () => {
    setVerifyForm({
      email: user?.email || "",
      nip: user?.nip || user?.employee_id || "",
      phone: user?.phone || "",
      otp: "",
    });
    setVerifyError("");
    setVerifyStep(user?.is_verified ? "success" : "request");
    setShowAccountMenu(false);
    setShowVerifyModal(true);
  };

  const handleRequestOtp = async (e) => {
    e.preventDefault();
    try {
      setVerifyError("");
      await verificationRequest("post", "/request");
      setVerifyStep("code");
    } catch (err) {
      setVerifyError(err.response?.data?.message || "Gagal mengirim kode.");
    }
  };

  const handleConfirmVerification = async (e) => {
    e.preventDefault();
    try {
      setVerifyLoading(true);
      setVerifyError("");
      const { data } = await verificationRequest("post", "/confirm", {
        otp: verifyForm.otp.trim(),
      });
      setUser((current) => ({
        ...current,
        is_verified: true,
        verified_at: data.verified_at,
      }));
      setVerifyStep("success");
    } catch (err) {
      setVerifyError(err.response?.data?.message || "Gagal memverifikasi akun.");
    } finally {
      setVerifyLoading(false);
    }
  };

  /* =========================================================
     EDIT & DELETE VISITOR STATES
  ========================================================= */

  const [showEditVisitor, setShowEditVisitor] = useState(false);
  const [editVisitor, setEditVisitor] = useState(null);
  const [editVisitorForm, setEditVisitorForm] = useState({
    full_name: "",
    identity_number: "",
    phone: "",
    institution: "",
    position: "",
    email: "",
    address: "",
    department_id: "",
    purpose: "",
    host_name: "",
    notes: "",
    status: "registered",
    invitation_sender: "",
    letter_number: "",
    letter_date: "",
    letter_subject: "",
    letter_file: "",
  });

  const [editVisitorLoading, setEditVisitorLoading] = useState(false);
  const [editVisitorError, setEditVisitorError] = useState("");

  const [departments, setDepartments] = useState([]);

  useEffect(() => {
    axios
      .get(`${API_URL}/public/departments`)
      .then(({ data }) => {
        const list = data?.data || data?.departments || data;
        setDepartments(Array.isArray(list) ? list : []);
      })
      .catch((error) => console.error("GET DEPARTMENTS:", error.message));
  }, []);

  const handleEditVisitor = (visitor) => {
    if (!visitor?.id || String(visitor.source || "").toUpperCase() === "EXCEL") {
      alert("Data ini tidak memiliki ID database yang valid atau berasal dari dataset Excel.");
      return;
    }

    const formattedLetterDate = visitor.letter_date
      ? String(visitor.letter_date).slice(0, 10)
      : "";

    setEditVisitor(visitor);
    setEditVisitorForm({
      full_name: visitor.full_name || "",
      identity_number: visitor.identity_number || "",
      phone: visitor.phone || "",
      institution: visitor.institution || "",
      position: visitor.position || "",
      email: visitor.email || "",
      address: visitor.address || visitor.alamat || "",
      department_id: visitor.department_id || "",
      visit_type: visitor.visit_type || "masyarakat",
      tempat_pelayanan: visitor.tempat_pelayanan || "SLRT",
      purpose: visitor.purpose || "",
      host_name: visitor.host_name || "",
      notes: visitor.notes || "",
      status: normalizeBackendStatus(visitor.status),
      invitation_sender: visitor.invitation_sender || "",
      letter_number: visitor.letter_number || "",
      letter_date: formattedLetterDate,
      letter_subject: visitor.letter_subject || "",
      letter_file: visitor.letter_file || "",
    });
    setEditVisitorError("");
    setShowEditVisitor(true);
  };

  const handleEditVisitorChange = (e) => {
    const { name, value } = e.target;
    setEditVisitorForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const closeEditVisitor = () => {
    if (editVisitorLoading) return;
    setShowEditVisitor(false);
    setEditVisitor(null);
    setEditVisitorError("");
  };

  const handleSaveEditVisitor = async (e) => {
    e.preventDefault();

    if (!editVisitor?.id) {
      setEditVisitorError("ID data kunjungan tidak ditemukan.");
      return;
    }

    if (!editVisitorForm.full_name.trim()) {
      setEditVisitorError("Nama lengkap wajib diisi.");
      return;
    }

    if (!editVisitorForm.identity_number.trim()) {
      setEditVisitorError("Nomor identitas wajib diisi.");
      return;
    }

    if (!editVisitorForm.purpose.trim()) {
      setEditVisitorError("Keperluan wajib diisi.");
      return;
    }

    try {
      setEditVisitorLoading(true);
      setEditVisitorError("");

      const token = getAuthToken();

      if (!token) {
        throw new Error("Sesi login tidak ditemukan. Silakan login kembali.");
      }

      const payloadToSend = {
        ...editVisitorForm,
        status: normalizeBackendStatus(editVisitorForm.status),
      };

      const response = await axios.put(
        `${API_URL}/visitors/${editVisitor.id}`,
        payloadToSend,
        {
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.data?.success === false) {
        throw new Error(
          response.data?.message ||
            "Gagal memperbarui data kunjungan."
        );
      }

      const updatedVisitor = response.data?.data || {
        ...editVisitor,
        ...payloadToSend,
      };

      setVisitors((currentVisitors) =>
        currentVisitors.map((item) =>
          String(item.id) === String(editVisitor.id) &&
          String(item.source || "DATABASE") === String(editVisitor.source || "DATABASE")
            ? { ...item, ...updatedVisitor }
            : item
        )
      );

      setSelectedVisitor((currentVisitor) =>
        currentVisitor &&
        String(currentVisitor.id) === String(editVisitor.id) &&
        String(currentVisitor.source || "DATABASE") === String(editVisitor.source || "DATABASE")
          ? { ...currentVisitor, ...updatedVisitor }
          : currentVisitor
      );

      setShowEditVisitor(false);
      setEditVisitor(null);
      setEditVisitorError("");

      alert(
        response.data?.message ||
          "Data kunjungan berhasil diperbarui."
      );
    } catch (error) {
      console.error("UPDATE VISITOR ERROR:", error);
      let errorMsg = error?.response?.data?.message || error?.message || "Gagal memperbarui data kunjungan.";
      if (error?.response?.status === 404) {
        errorMsg = "Data kunjungan tidak ditemukan di server (Endpoint API atau ID data tidak terdaftar di database backend).";
      }
      setEditVisitorError(errorMsg);
    } finally {
      setEditVisitorLoading(false);
    }
  };

  const handleDeleteVisitor = async (visitor) => {
    if (!visitor?.id) {
      alert("ID data kunjungan tidak ditemukan.");
      return;
    }

    if (String(visitor.source || "").toUpperCase() === "EXCEL") {
      alert("Data dari dataset Excel tidak dapat dihapus dari dashboard.");
      return;
    }

    const visitorName = visitor.full_name || "data kunjungan ini";

    const confirmed = window.confirm(
      `Apakah Anda yakin ingin menghapus data kunjungan atas nama "${visitorName}"?\n\nData yang sudah dihapus tidak dapat dikembalikan.`
    );

    if (!confirmed) return;

    try {
      const token = getAuthToken();

      if (!token) {
        alert("Sesi login tidak ditemukan. Silakan login kembali.");
        return;
      }

      const response = await axios.delete(
        `${API_URL}/visitors/${visitor.id}`,
        {
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.data?.success === false) {
        throw new Error(
          response.data?.message ||
            "Gagal menghapus data kunjungan."
        );
      }

      setVisitors((currentVisitors) =>
        currentVisitors.filter(
          (item) =>
            !(
              String(item.id) === String(visitor.id) &&
              String(item.source || "DATABASE") === String(visitor.source || "DATABASE")
            )
        )
      );

      setSelectedVisitor((currentVisitor) =>
        currentVisitor &&
        String(currentVisitor.id) === String(visitor.id) &&
        String(currentVisitor.source || "DATABASE") === String(visitor.source || "DATABASE")
          ? null
          : currentVisitor
      );

      alert(
        response.data?.message ||
          "Data kunjungan berhasil dihapus."
      );
    } catch (error) {
      console.error("DELETE VISITOR ERROR:", error);

      if (
        error?.response?.status === 401 ||
        error?.response?.status === 403
      ) {
        alert("Sesi login tidak valid atau sudah berakhir. Silakan login kembali.");
        return;
      }

      if (error?.response?.status === 404) {
        alert(
          error?.response?.data?.message ||
            `Data dengan ID ${visitor.id} atau endpoint DELETE /visitors/:id tidak ditemukan di server.`
        );
        return;
      }

      alert(
        error?.response?.data?.message ||
          error?.message ||
          "Gagal menghapus data kunjungan."
      );
    }
  };

  const [autoRefresh, setAutoRefresh] = useState(false);

  const fetchVisitors = useCallback(async () => {
    try {
      setLoading(true);
      setErrorMessage("");

      const token = getAuthToken();

      const headers = {
        Accept: "application/json",
        "Content-Type": "application/json",
      };

      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      const response = await axios.get(`${API_URL}/visitors`, { headers });

      if (response.data?.success === false) {
        throw new Error(
          response.data?.message || "API gagal mengambil data."
        );
      }

      const visitorData = normalizeVisitors(response.data);

      setVisitors(Array.isArray(visitorData) ? visitorData : []);
    } catch (error) {
      console.error("GET VISITORS ERROR:", error);

      if (error?.response?.status === 401 || error?.response?.status === 403) {
        setErrorMessage(
          !getAuthToken()
            ? "Sesi login tidak ditemukan. Silakan login kembali."
            : "Sesi login tidak valid atau sudah berakhir. Silakan login kembali."
        );
      } else if (error?.response?.status === 404) {
        setErrorMessage(
          `Endpoint ${API_URL}/visitors tidak ditemukan. Periksa route backend SI-TAMU.`
        );
      } else if (error?.response?.status >= 500) {
        setErrorMessage(
          error?.response?.data?.message || "Terjadi error pada server/backend."
        );
      } else if (error?.code === "ERR_NETWORK") {
        setErrorMessage(
          `Backend SI-TAMU tidak dapat dihubungi (${API_URL}). Pastikan server backend berjalan dan CORS diizinkan.`
        );
      } else {
        setErrorMessage(
          error?.response?.data?.message ||
            error?.message ||
            "Gagal mengambil data kunjungan."
        );
      }

      setVisitors([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchVisitors();
  }, [fetchVisitors]);

  useEffect(() => {
    if (!autoRefresh) return;

    const interval = setInterval(() => {
      fetchVisitors();
    }, 30000);

    return () => {
      clearInterval(interval);
    };
  }, [autoRefresh, fetchVisitors]);

  useEffect(() => {
    if (activeMenu !== "dashboard") return;

    const refreshDashboard = () => {
      if (document.visibilityState === "visible") {
        fetchVisitors();
      }
    };

    const interval = setInterval(refreshDashboard, 15000);
    window.addEventListener("focus", refreshDashboard);
    document.addEventListener("visibilitychange", refreshDashboard);

    return () => {
      clearInterval(interval);
      window.removeEventListener("focus", refreshDashboard);
      document.removeEventListener("visibilitychange", refreshDashboard);
    };
  }, [activeMenu, fetchVisitors]);

  useEffect(() => { localStorage.setItem("sitamu_schedules", JSON.stringify(schedules)); }, [schedules]);
  useEffect(() => { localStorage.setItem("sitamu_drivers", JSON.stringify(drivers)); }, [drivers]);
  useEffect(() => { localStorage.setItem("sitamu_vehicles", JSON.stringify(vehicles)); }, [vehicles]);

  // =========================================================
  // NORMALISASI DATA WILAYAH
  // =========================================================
  const normalizeFilterValue = (value) =>
    String(value ?? "")
      .trim()
      .toLowerCase()
      .replace(/\s+/g, " ");

  const getVisitorKecamatan = useCallback((visitor) => {
    if (visitor?.kecamatan) {
      return String(visitor.kecamatan).trim();
    }

    const source = [
      visitor?.institution,
      visitor?.address,
      visitor?.alamat,
    ].filter(Boolean).join(", ");

    // Coba format alamat eksplisit terlebih dahulu.
    const explicitMatch = source.match(
      /(?:kec(?:amatan)?\.?\s*)([^,;]+)/i
    );
    if (explicitMatch?.[1]) return explicitMatch[1].trim();

    // Alamat buku tamu lama sering hanya berupa daftar nama wilayah.
    const segments = source
      .split(/[,;]/)
      .map((item) => normalizeFilterValue(item)
        .replace(/^(desa|kelurahan)\s+/i, "")
        .replace(/^kecamatan\s+/i, ""));

    return Object.keys(WONOGIRI_KECAMATAN_DATA).find((kecamatan) =>
      segments.includes(normalizeFilterValue(kecamatan))
    ) || "";
  }, []);

  const getVisitorKelurahan = useCallback((visitor) => {
    if (visitor?.kelurahan || visitor?.desa || visitor?.desa_kelurahan) {
      return String(
        visitor.kelurahan || visitor.desa || visitor.desa_kelurahan
      ).trim();
    }

    const source = [
      visitor?.institution,
      visitor?.address,
      visitor?.alamat,
    ].filter(Boolean).join(", ");

    const explicitMatch = source.match(
      /(?:kel(?:urahan)?\.?\s*|des(?:a)?\.?\s*)([^,;]+)/i
    );
    if (explicitMatch?.[1]) return explicitMatch[1].trim();

    const segments = source
      .split(/[,;]/)
      .map((item) => normalizeFilterValue(item)
        .replace(/^(desa|kelurahan)\s+/i, ""));

    // Jika kecamatan dipilih, cocokkan desa hanya pada kecamatan itu.
    const candidateLists = selectedKecamatan &&
      WONOGIRI_KECAMATAN_DATA[selectedKecamatan]
      ? [WONOGIRI_KECAMATAN_DATA[selectedKecamatan]]
      : Object.values(WONOGIRI_KECAMATAN_DATA);

    for (const list of candidateLists) {
      const found = list.find((kelurahan) =>
        segments.includes(normalizeFilterValue(kelurahan))
      );
      if (found) return found;
    }

    return "";
  }, [selectedKecamatan]);

  const kecamatanList = useMemo(() => {
    return Object.keys(WONOGIRI_KECAMATAN_DATA).sort((a, b) =>
      a.localeCompare(b, "id")
    );
  }, []);

  const kelurahanList = useMemo(() => {
    if (selectedKecamatan && WONOGIRI_KECAMATAN_DATA[selectedKecamatan]) {
      return WONOGIRI_KECAMATAN_DATA[selectedKecamatan];
    }

    const allKelurahan = new Set();
    Object.values(WONOGIRI_KECAMATAN_DATA).forEach((list) => {
      list.forEach((item) => allKelurahan.add(item));
    });

    return Array.from(allKelurahan).sort((a, b) =>
      a.localeCompare(b, "id")
    );
  }, [selectedKecamatan]);

  // =========================================================
  // FILTER DATA KUNJUNGAN
  // Kategori + kecamatan + desa + pencarian diterapkan sekaligus.
  // =========================================================
  const filteredVisitors = useMemo(() => {
    const keyword = normalizeFilterValue(searchTerm);
    const filterKecamatan = normalizeFilterValue(selectedKecamatan);
    const filterKelurahan = normalizeFilterValue(selectedKelurahan);

    return visitors.filter((visitor) => {
      // 1. Normalisasi jenis kunjungan dari berbagai nama field.
      const rawType =
        visitor?.visit_type ??
        visitor?.visitType ??
        visitor?.category ??
        visitor?.kategori ??
        visitor?.jenis_kunjungan ??
        visitor?.jenis ??
        visitor?.type ??
        "";

      const type = normalizeFilterValue(rawType).replace(/[_-]+/g, " ");

      const isUndangan =
        type.includes("undangan") || type.includes("tersurat");

      const isMasyarakat =
        !isUndangan &&
        (type.includes("masyarakat") || type === "warga");

      const isDinas =
        !isUndangan &&
        !isMasyarakat &&
        (type === "dinas" || type.includes("kunjungan dinas"));

      if (visitCategory === "masyarakat" && !isMasyarakat) return false;
      if (visitCategory === "dinas" && !isDinas) return false;
      if (visitCategory === "undangan" && !isUndangan) return false;

      // 2. Kecamatan harus sama, bukan sekadar potongan teks.
      const visitorKecamatan = normalizeFilterValue(
        getVisitorKecamatan(visitor)
      );

      if (filterKecamatan && visitorKecamatan !== filterKecamatan) {
        return false;
      }

      // 3. Kelurahan/desa harus sama.
      const visitorKelurahan = normalizeFilterValue(
        getVisitorKelurahan(visitor)
      );

      if (filterKelurahan && visitorKelurahan !== filterKelurahan) {
        return false;
      }

      // 4. Pencarian dijalankan setelah semua filter lainnya.
      if (!keyword) return true;

      const searchableValues = [
        visitor?.full_name,
        visitor?.identity_number,
        visitor?.phone,
        visitor?.institution,
        visitor?.address,
        visitor?.alamat,
        visitor?.purpose,
        visitor?.aduan,
        visitor?.department_name,
        visitor?.department,
        rawType,
        visitor?.status,
        visitor?.visit_code,
        visitor?.visitor_code,
        visitor?.host_name,
        visitor?.kecamatan,
        visitor?.kelurahan,
        visitor?.desa,
      ];

      return searchableValues.some((value) =>
        normalizeFilterValue(value).includes(keyword)
      );
    });
  }, [
    visitors,
    searchTerm,
    visitCategory,
    selectedKecamatan,
    selectedKelurahan,
    getVisitorKecamatan,
    getVisitorKelurahan,
  ]);

  const statistics = useMemo(() => {
    const total = visitors.length;

    const dinas = visitors.filter((visitor) => {
      const type = String(visitor.visit_type || "")
        .trim()
        .toLowerCase();

      return type === "dinas";
    }).length;

    const masyarakat = visitors.filter((visitor) => {
      const type = String(visitor.visit_type || "")
        .trim()
        .toLowerCase();

      return type === "masyarakat" || type === "masyarakat biasa";
    }).length;

    const undangan = visitors.filter((visitor) => {
      const type = String(visitor.visit_type || "")
        .trim()
        .toLowerCase();

      return type.includes("undangan") || type === "undangan_tersurat";
    }).length;

    const active = visitors.filter((visitor) => {
      const status = String(visitor.status || "")
        .trim()
        .toLowerCase();

      return [
        "checked_in",
        "checked-in",
        "check_in",
        "checkin",
        "active",
        "aktif",
        "sedang berkunjung",
        "sedang_berkunjung",
      ].includes(status);
    }).length;

    return { total, dinas, masyarakat, undangan, active };
  }, [visitors]);

  const handleMenuClick = (menu) => {
    setActiveMenu(menu);
    setSidebarOpen(false);
    setSearchTerm("");
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("sitamu_token");
    localStorage.removeItem("loggedInUser");
    localStorage.removeItem("user");
    localStorage.removeItem("sitamu_user");
    localStorage.removeItem("isAuthenticated");

    window.location.href = "/login";
  };

  const downloadReport = () => {
    if (!visitors.length) {
      alert("Belum ada data kunjungan.");
      return;
    }

    const headers = [
      "ID",
      "Kode Pengunjung",
      "Kode Kunjungan",
      "Nama",
      "Jenis Kunjungan",
      "NIK",
      "Telepon",
      "Instansi",
      "Alamat",
      "Kecamatan",
      "Kelurahan/Desa",
      "Email",
      "Tujuan Bagian",
      "Keperluan",
      "Bertemu Dengan",
      "Status",
      "Tanggal",
    ];

    const rows = visitors.map((visitor) => [
      visitor.id || "",
      visitor.visitor_code || "",
      visitor.visit_code || "",
      visitor.full_name || visitor.nama || "",
      visitor.visit_type || "",
      visitor.identity_number || visitor.nik || "",
      visitor.phone || "",
      visitor.institution || "",
      visitor.address || visitor.alamat || "",
      getVisitorKecamatan(visitor) || "",
      getVisitorKelurahan(visitor) || "",
      visitor.email || "",
      visitor.department_name || visitor.department || "",
      visitor.purpose || visitor.aduan || visitor.keperluan || "",
      visitor.host_name || "",
      visitor.status || "",
      visitor.created_at
        ? new Date(visitor.created_at).toLocaleString("id-ID")
        : visitor.visit_date
        ? new Date(visitor.visit_date).toLocaleString("id-ID")
        : "",
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row
          .map((value) => `"${String(value).replace(/"/g, '""')}"`)
          .join(",")
      )
      .join("\n");

    const blob = new Blob(["\ufeff" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `laporan-semua-kunjungan-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const renderDashboard = () => (
    <>
      <PageHeader
        title="Dashboard Monitoring Tamu"
        subtitle="Monitoring kunjungan dinas dan masyarakat DINSOSPPKBP3A Wonogiri"
        onDownload={downloadReport}
      />

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Kunjungan"
          value={statistics.total}
          icon={Users}
          borderClass="border-l-4 border-emerald-600 bg-emerald-50/50 text-emerald-700 border-emerald-100"
        />
        <StatCard
          title="Kunjungan Dinas"
          value={statistics.dinas}
          icon={BriefcaseBusiness}
          borderClass="border-l-4 border-blue-600 bg-blue-50/50 text-blue-700 border-blue-100"
        />
        <StatCard
          title="Masyarakat Biasa"
          value={statistics.masyarakat}
          icon={UserRound}
          borderClass="border-l-4 border-amber-500 bg-amber-50/50 text-amber-700 border-amber-100"
        />
        <StatCard
          title="Undangan Tersurat"
          value={statistics.undangan}
          icon={FileText}
          borderClass="border-l-4 border-purple-600 bg-purple-50/50 text-purple-700 border-purple-100"
        />
      </div>

      <VisitorSection
        title="Riwayat Data Kunjungan"
        visitors={filteredVisitors.slice(0, 8)}
        loading={loading}
        errorMessage={errorMessage}
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        onRefresh={fetchVisitors}
        onDetail={setSelectedVisitor}
        onEdit={handleEditVisitor}
        onDelete={handleDeleteVisitor}
        activeTheme={activeTheme}
      />
    </>
  );

  const renderVisitors = () => (
    <>
      <PageHeader
        title="Data Kunjungan"
        subtitle="Kelola seluruh data pengunjung SI-TAMU."
        onDownload={downloadReport}
      />

      <VisitorSection
        title="Seluruh Data Kunjungan"
        visitors={filteredVisitors}
        loading={loading}
        errorMessage={errorMessage}
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        onRefresh={fetchVisitors}
        onDetail={setSelectedVisitor}
        onEdit={handleEditVisitor}
        onDelete={handleDeleteVisitor}
        showVisitFilters={true}
        visitCategory={visitCategory}
        setVisitCategory={setVisitCategory}
        selectedKecamatan={selectedKecamatan}
        setSelectedKecamatan={setSelectedKecamatan}
        selectedKelurahan={selectedKelurahan}
        setSelectedKelurahan={setSelectedKelurahan}
        kecamatanList={kecamatanList}
        kelurahanList={kelurahanList}
        activeTheme={activeTheme}
      />
    </>
  );

  const renderReports = () => (
    <>
      <PageHeader
        title="Laporan Kunjungan"
        subtitle="Rekap data kunjungan SI-TAMU."
        onDownload={downloadReport}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard
          title="Total"
          value={statistics.total}
          icon={Users}
          borderClass="border-l-4 border-emerald-600 bg-emerald-50/50 text-emerald-700 border-emerald-100"
        />
        <StatCard
          title="Dinas"
          value={statistics.dinas}
          icon={BriefcaseBusiness}
          borderClass="border-l-4 border-blue-600 bg-blue-50/50 text-blue-700 border-blue-100"
        />
        <StatCard
          title="Masyarakat"
          value={statistics.masyarakat}
          icon={UserRound}
          borderClass="border-l-4 border-amber-500 bg-amber-50/50 text-amber-700 border-amber-100"
        />
        <StatCard
          title="Undangan Tersurat"
          value={statistics.undangan}
          icon={FileText}
          borderClass="border-l-4 border-purple-600 bg-purple-50/50 text-purple-700 border-purple-100"
        />
        <StatCard
          title="Aktif"
          value={statistics.active}
          icon={CheckCircle2}
          borderClass="border-l-4 border-teal-500 bg-teal-50/50 text-teal-700 border-teal-100"
        />
      </div>

      <div className="mt-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-xs">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-bold text-gray-900">Export Semua Data</h2>
            <p className="mt-1 text-xs text-gray-500">
              Unduh seluruh data kunjungan ({visitors.length} data) dalam format CSV tanpa filter.
            </p>
          </div>

          <button
            type="button"
            onClick={downloadReport}
            style={{ backgroundColor: activeTheme.primary }}
            className="inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-bold text-white hover:opacity-95 transition shadow-xs"
          >
            <Download size={15} />
            Unduh Semua Laporan
          </button>
        </div>
      </div>
    </>
  );

  const renderSettings = () => (
    <>
      <PageHeader
        title="Pengaturan & Akun"
        subtitle="Kelola preferensi sistem, warna tampilan, dan verifikasi akun administrator."
      />

      <div className="w-full max-w-6xl space-y-5">
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
            <div
              style={{ backgroundColor: activeTheme.accentSoft, color: activeTheme.accentText }}
              className="flex h-10 w-10 items-center justify-center rounded-xl"
            >
              <Palette size={19} />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">Tema & Warna Tampilan Web</h2>
              <p className="mt-0.5 text-xs text-slate-500">Pilih skema warna utama untuk sidebar dan tombol aksi SI-TAMU.</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 p-5 sm:grid-cols-5 sm:p-6">
            {Object.values(WEB_THEMES).map((theme) => {
              const selected = themeKey === theme.id;
              return (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() => setThemeKey(theme.id)}
                  className={`flex flex-col items-start gap-2.5 rounded-xl border p-3.5 text-left transition ${
                    selected
                      ? "border-slate-900 bg-slate-50 ring-2 ring-slate-900/10"
                      : "border-slate-200 bg-white hover:bg-slate-50"
                  }`}
                >
                  <div className="flex w-full items-center justify-between">
                    <span
                      className="h-6 w-6 rounded-full border border-black/10 shadow-xs"
                      style={{ backgroundColor: theme.primary }}
                    />
                    {selected && <Check size={15} className="text-emerald-600" />}
                  </div>
                  <span className="text-xs font-bold text-slate-800">{theme.name}</span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
            <div
              style={{ backgroundColor: activeTheme.accentSoft, color: activeTheme.accentText }}
              className="flex h-10 w-10 items-center justify-center rounded-xl"
            >
              <Settings size={19} />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">Konfigurasi Sistem</h2>
              <p className="mt-0.5 text-xs text-slate-500">Atur pembaruan data dashboard SI-TAMU.</p>
            </div>
          </div>

          <div className="grid divide-y divide-slate-100 md:grid-cols-2 md:divide-x md:divide-y-0">
            <div className="flex items-center justify-between gap-4 p-5 sm:p-6">
              <div className="flex min-w-0 items-center gap-3">
                <div
                  style={{ backgroundColor: activeTheme.accentSoft, color: activeTheme.accentText }}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                >
                  <RefreshCw size={18} />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-slate-900">Refresh Otomatis</h3>
                  <p className="mt-1 text-xs leading-5 text-slate-500">Perbarui data setiap 30 detik.</p>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={autoRefresh}
                aria-label="Aktifkan refresh otomatis"
                onClick={() => setAutoRefresh((value) => !value)}
                style={{ backgroundColor: autoRefresh ? activeTheme.primary : "#CBD5E1" }}
                className="relative h-6 w-11 shrink-0 rounded-full transition"
              >
                <span className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow transition-all ${autoRefresh ? "left-6" : "left-1"}`} />
              </button>
            </div>

            <div className="flex items-center justify-between gap-4 p-5 sm:p-6">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                  <RefreshCw size={18} />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-slate-900">Refresh Manual</h3>
                  <p className="mt-1 text-xs leading-5 text-slate-500">Ambil data terbaru dari database.</p>
                </div>
              </div>
              <button
                type="button"
                onClick={fetchVisitors}
                className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                <RefreshCw size={14} /> Refresh
              </button>
            </div>
          </div>
        </section>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div className="flex items-center gap-3">
              <div
                style={{ backgroundColor: activeTheme.accentSoft, color: activeTheme.accentText }}
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl"
              >
                <UserCircle size={30} />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Akun Administrator</p>
                <h2 className="mt-0.5 truncate text-base font-bold text-slate-900">
                  {user?.full_name || user?.name || "Administrator"}
                </h2>
                <p className="truncate text-xs text-slate-500">{user?.email || "Admin SI-TAMU"}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {user?.is_verified ? (
                <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-[11px] font-semibold text-emerald-700 border border-emerald-200">
                  <ShieldCheck size={14} /> Akun Terverifikasi
                </span>
              ) : (
                <button
                  type="button"
                  onClick={openVerificationModal}
                  className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3.5 py-1.5 text-[11px] font-bold text-amber-700 border border-amber-200 hover:bg-amber-100 transition"
                >
                  <ShieldAlert size={14} /> Verifikasi Akun Sekarang
                </button>
              )}
            </div>
          </div>

          <div className="grid gap-3 p-5 sm:grid-cols-2 sm:p-6">
            <InfoBox label="Nama" value={user?.full_name || user?.name || "-"} />
            <InfoBox label="Email" value={user?.email || "-"} />
            <InfoBox label="Role" value={user?.role || "Admin"} />
            <InfoBox
              label="Status Verifikasi"
              value={user?.is_verified ? "Terverifikasi" : "Belum Terverifikasi"}
            />
          </div>

          <div className="flex flex-col gap-3 border-t border-slate-100 bg-slate-50/70 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <p className="text-xs text-slate-500">Pastikan akun Anda terverifikasi dan keluar setelah selesai menggunakan sistem.</p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={openVerificationModal}
                style={{ backgroundColor: activeTheme.primary }}
                className="inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold text-white transition hover:opacity-95"
              >
                <ShieldCheck size={15} /> {user?.is_verified ? "Detail Verifikasi" : "Verifikasi Akun"}
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-red-200 bg-white px-4 py-2.5 text-xs font-semibold text-red-600 transition hover:bg-red-50"
              >
                <LogOut size={15} /> Keluar dari Sistem
              </button>
            </div>
          </div>
        </section>
      </div>
    </>
  );

  const renderAccount = renderSettings;

  const renderSurat = () => {
    const suratVisitors = visitors.filter((visitor) => {
      const type = String(visitor?.visit_type || "")
        .trim()
        .toLowerCase();

      return type.includes("undangan") || type.includes("tersurat");
    });

    const handleMarkSuratDibacaDiterima = async (visitor) => {
      if (!visitor?.id) {
        alert("ID data surat tidak ditemukan.");
        return;
      }

      if (String(visitor.source || "").toUpperCase() === "EXCEL") {
        alert("Data dari dataset Excel tidak dapat diubah statusnya.");
        return;
      }

      try {
        const token = getAuthToken();
        if (!token) {
          alert("Sesi login tidak ditemukan. Silakan login kembali.");
          return;
        }

        const payload = {
          ...visitor,
          status: "checked_out",
        };

        const response = await axios.put(
          `${API_URL}/visitors/${visitor.id}`,
          payload,
          {
            headers: {
              Accept: "application/json",
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (response.data?.success === false) {
          throw new Error(
            response.data?.message || "Gagal memperbarui status surat."
          );
        }

        const updatedItem = response.data?.data || payload;

        setVisitors((current) =>
          current.map((item) =>
            String(item.id) === String(visitor.id) &&
            String(item.source || "DATABASE") === String(visitor.source || "DATABASE")
              ? {
                  ...item,
                  ...updatedItem,
                  status: updatedItem.status || "checked_out",
                }
              : item
          )
        );
      } catch (error) {
        console.error("UPDATE SURAT STATUS ERROR:", error);
        alert(
          error?.response?.data?.message ||
            error?.message ||
            "Gagal menandai surat sebagai Sudah Dibaca & Diterima."
        );
      }
    };

    const getTanggal = (visitor) => {
      const value =
        visitor?.check_in_at ||
        visitor?.created_at ||
        visitor?.tanggal_datang ||
        visitor?.visit_date;

      if (!value) return "-";

      const date = new Date(value);
      if (Number.isNaN(date.getTime())) return String(value);

      return date.toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      });
    };

    const getAlamat = (visitor) =>
      visitor?.address ||
      visitor?.alamat ||
      visitor?.institution ||
      visitor?.institution_name ||
      "-";

    const getKeperluan = (visitor) =>
      visitor?.purpose ||
      visitor?.aduan ||
      visitor?.keperluan ||
      visitor?.letter_subject ||
      visitor?.perihal ||
      "-";

    const getTujuan = (visitor) => {
      const type = String(visitor?.visit_type || "")
        .trim()
        .toLowerCase();

      const tujuan =
        visitor?.department_name ||
        visitor?.department ||
        visitor?.tujuan_bagian ||
        visitor?.departmentName ||
        visitor?.tempat_pelayanan ||
        "-";

      if (type.includes("masyarakat")) {
        const normalized = String(tujuan).trim().toLowerCase();
        if (normalized.includes("slrt")) return "SLRT";
        if (normalized.includes("mpp")) return "MPP";
      }

      return tujuan;
    };

    const getSuratStatusLabel = (visitor) => {
      if (isSuratDibacaDiterima(visitor)) {
        return "Sudah Dibaca & Diterima";
      }
      return visitor?.status || "-";
    };

    return (
      <>
        <PageHeader
          title="Surat & Undangan"
          subtitle="Data kunjungan dengan jenis Undangan Tersurat."
        />

        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <StatCard
            title="Total Undangan Tersurat"
            value={suratVisitors.length}
            icon={Mail}
            borderClass="border-l-4 border-purple-600 bg-purple-50/50 text-purple-700 border-purple-100"
          />

          <StatCard
            title="Tujuan Bagian"
            value={
              new Set(
                suratVisitors
                  .map((visitor) => getTujuan(visitor))
                  .filter((value) => value && value !== "-")
              ).size
            }
            icon={Building2}
            borderClass="border-l-4 border-blue-600 bg-blue-50/50 text-blue-700 border-blue-100"
          />
        </div>

        <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xs">
          <div className="flex flex-col gap-3 border-b border-gray-100 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-sm font-bold text-gray-900">
                Data Undangan Tersurat
              </h2>
              <p className="mt-0.5 text-xs text-gray-500">
                Data diambil dari kunjungan yang sudah tersimpan di database.
              </p>
            </div>

            <span className="inline-flex w-fit items-center rounded-md bg-purple-50 px-3 py-1 text-xs font-bold text-purple-700 border border-purple-100">
              {suratVisitors.length} Data
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-gray-50 text-gray-500 font-semibold border-b border-gray-200">
                  <th className="py-3 px-5">TANGGAL</th>
                  <th className="py-3 px-5">NAMA TAMU</th>
                  <th className="py-3 px-5">ALAMAT</th>
                  <th className="py-3 px-5">KEPERLUAN</th>
                  <th className="py-3 px-5">TUJUAN BAGIAN</th>
                  <th className="py-3 px-5">STATUS</th>
                  <th className="py-3 px-5 text-center">AKSI</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {loading ? (
                  <tr>
                    <td colSpan="7" className="px-5 py-12 text-center text-gray-500">
                      Memuat data surat...
                    </td>
                  </tr>
                ) : suratVisitors.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="px-5 py-12 text-center text-gray-400">
                      <Mail size={36} className="mx-auto mb-2 opacity-50" />
                      <p className="font-semibold text-gray-500">
                        Belum ada data Undangan Tersurat.
                      </p>
                    </td>
                  </tr>
                ) : (
                  suratVisitors.map((visitor) => {
                    const sudahDiterima = isSuratDibacaDiterima(visitor);

                    return (
                      <tr
                        key={
                          visitor?.id ||
                          visitor?.visit_code ||
                          visitor?.visitor_code ||
                          `${visitor?.full_name}-${visitor?.created_at}`
                        }
                        className="hover:bg-blue-50/30 transition"
                      >
                        <td className="whitespace-nowrap px-5 py-3.5 text-gray-500">
                          {getTanggal(visitor)}
                        </td>

                        <td className="px-5 py-3.5">
                          <p className="font-semibold text-gray-900">
                            {visitor?.full_name || visitor?.nama || "-"}
                          </p>
                          <p className="text-[11px] text-gray-400">
                            {visitor?.identity_number || visitor?.nik || "-"}
                          </p>
                        </td>

                        <td className="max-w-[240px] px-5 py-3.5 text-gray-600">
                          <span className="line-clamp-2">
                            {getAlamat(visitor)}
                          </span>
                        </td>

                        <td className="max-w-[240px] px-5 py-3.5 text-gray-600">
                          <span className="line-clamp-2">
                            {getKeperluan(visitor)}
                          </span>
                        </td>

                        <td className="px-5 py-3.5 text-gray-600">
                          <div className="flex items-center gap-1.5">
                            <Building2 size={14} className="shrink-0 text-gray-400" />
                            <span>{getTujuan(visitor)}</span>
                          </div>
                        </td>

                        <td className="px-5 py-3.5">
                          <span
                            className={`inline-flex rounded px-2 py-0.5 text-[10px] font-bold ${
                              sudahDiterima
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-gray-100 text-gray-700"
                            }`}
                          >
                            {getSuratStatusLabel(visitor)}
                          </span>
                        </td>

                        <td className="px-5 py-3.5 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setSelectedVisitor(visitor)}
                              className="inline-flex items-center gap-1 rounded p-1 text-xs font-bold text-blue-600 hover:bg-blue-50 hover:text-blue-800"
                              title="Detail"
                            >
                              <Eye size={15} />
                              <span>Detail</span>
                            </button>

                            {!sudahDiterima && visitor?.id && (
                              <button
                                type="button"
                                onClick={() => handleMarkSuratDibacaDiterima(visitor)}
                                className="rounded p-1 text-emerald-600 hover:bg-emerald-50 hover:text-emerald-800"
                                title="Tandai Sudah Dibaca & Diterima"
                              >
                                <CheckCircle2 size={15} />
                              </button>
                            )}

                            {visitor?.id && (
                              <button
                                type="button"
                                onClick={() => handleEditVisitor(visitor)}
                                className="rounded p-1 text-amber-600 hover:bg-amber-50 hover:text-amber-800"
                                title="Edit Surat"
                              >
                                <Pencil size={15} />
                              </button>
                            )}

                            {visitor?.id && (
                              <button
                                type="button"
                                onClick={() => handleDeleteVisitor(visitor)}
                                className="rounded p-1 text-red-600 hover:bg-red-50 hover:text-red-800"
                                title="Hapus Surat"
                              >
                                <Trash2 size={15} />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>
      </>
    );
  };

  const renderKunjungan = () => {
    const tabs = [
      { id: "jadwal", label: "Jadwal Kunjungan", icon: CalendarDays },
      { id: "kendaraan", label: "Kendaraan", icon: CarFront },
      { id: "pengemudi", label: "Pengemudi", icon: UserRound },
      { id: "checklist", label: "Checklist Selesai", icon: ClipboardCheck },
    ];
    const inputClass = "w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-xs outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100";
    const labelClass = "mb-1.5 block text-xs font-semibold text-gray-700";
    const buttonClass = "inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold text-white hover:opacity-95 transition";

    const saveSchedule = (e) => {
      e.preventDefault();
      if (!scheduleForm.date || !scheduleForm.destination.trim() || !scheduleForm.driverId || !scheduleForm.vehicleId) {
        alert("Tanggal, tujuan, pengemudi, dan kendaraan wajib diisi."); return;
      }
      const driver = drivers.find(x => String(x.id) === String(scheduleForm.driverId));
      const vehicle = vehicles.find(x => String(x.id) === String(scheduleForm.vehicleId));
      const record = { ...scheduleForm, id: editingScheduleId || Date.now(), driverName: driver?.name || "", vehiclePlate: vehicle?.plate || "", checklist: {}, status: "Terjadwal" };
      setSchedules(old => editingScheduleId ? old.map(x => x.id === editingScheduleId ? { ...x, ...record, checklist: x.checklist || {}, status: x.status || "Terjadwal" } : x) : [record, ...old]);
      setScheduleForm({ date: "", departure: "", returnTime: "", destination: "", purpose: "", driverId: "", vehicleId: "", responsible: "" });
      setEditingScheduleId(null);
      alert("Jadwal kunjungan berhasil disimpan pada browser ini.");
    };
    const editSchedule = (item) => {
      setEditingScheduleId(item.id);
      setScheduleForm({ date: item.date || "", departure: item.departure || "", returnTime: item.returnTime || "", destination: item.destination || "", purpose: item.purpose || "", driverId: String(item.driverId || ""), vehicleId: String(item.vehicleId || ""), responsible: item.responsible || "" });
      setKunjunganTab("jadwal");
      window.scrollTo({ top: 0, behavior: "smooth" });
    };
    const updateChecklist = (scheduleId, key, checked) => {
      const checklistKeys = ["berangkat", "tiba", "kegiatan", "kembali", "laporan"];
      setSchedules(old => old.map(item => {
        if (item.id !== scheduleId) return item;
        const checklist = { ...(item.checklist || {}), [key]: checked };
        const complete = checklistKeys.every(k => checklist[k] === true);
        return { ...item, checklist, status: complete ? "Selesai" : "Dalam Proses" };
      }));
    };

    return (
      <>
        <PageHeader title="Manajemen Kunjungan" subtitle="Kelola jadwal perjalanan, kendaraan, pengemudi, dan penyelesaian kunjungan." />
        <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <StatCard title="Total Jadwal" value={schedules.length} icon={CalendarDays} borderClass="border-l-4 border-blue-600 bg-blue-50/50 text-blue-700 border-blue-100" />
          <StatCard title="Kendaraan" value={vehicles.length} icon={CarFront} borderClass="border-l-4 border-emerald-600 bg-emerald-50/50 text-emerald-700 border-emerald-100" />
          <StatCard title="Pengemudi" value={drivers.length} icon={UserRound} borderClass="border-l-4 border-amber-500 bg-amber-50/50 text-amber-700 border-amber-100" />
        </div>
        <div className="mb-5 flex flex-wrap gap-2 rounded-xl border border-gray-200 bg-white p-2 shadow-xs">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setKunjunganTab(id)}
              style={kunjunganTab === id ? { backgroundColor: activeTheme.primary } : undefined}
              className={`inline-flex items-center gap-2 rounded-lg px-3 py-2.5 text-xs font-semibold transition ${kunjunganTab === id ? "text-white" : "text-gray-600 hover:bg-gray-100"}`}
            >
              <Icon size={16}/>{label}
            </button>
          ))}
        </div>

        {kunjunganTab === "jadwal" && <>
          <section className="mb-5 rounded-2xl border border-gray-200 bg-white p-5 shadow-xs">
            <h3 className="mb-4 text-sm font-bold text-gray-900">{editingScheduleId ? "Edit Jadwal Kunjungan" : "Tambah Jadwal Kunjungan"}</h3>
            <form onSubmit={saveSchedule} className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div><label className={labelClass}>Tanggal *</label><input className={inputClass} type="date" value={scheduleForm.date} onChange={e=>setScheduleForm({...scheduleForm,date:e.target.value})} required /></div>
              <div><label className={labelClass}>Jam Berangkat</label><input className={inputClass} type="time" value={scheduleForm.departure} onChange={e=>setScheduleForm({...scheduleForm,departure:e.target.value})}/></div>
              <div><label className={labelClass}>Perkiraan Kembali</label><input className={inputClass} type="time" value={scheduleForm.returnTime} onChange={e=>setScheduleForm({...scheduleForm,returnTime:e.target.value})}/></div>
              <div><label className={labelClass}>Tujuan Kunjungan *</label><input className={inputClass} value={scheduleForm.destination} onChange={e=>setScheduleForm({...scheduleForm,destination:e.target.value})} placeholder="Lokasi tujuan" required /></div>
              <div><label className={labelClass}>Pengemudi *</label><select className={inputClass} value={scheduleForm.driverId} onChange={e=>setScheduleForm({...scheduleForm,driverId:e.target.value})} required><option value="">Pilih pengemudi</option>{drivers.map(d=><option key={d.id} value={d.id}>{d.name}</option>)}</select></div>
              <div><label className={labelClass}>Kendaraan *</label><select className={inputClass} value={scheduleForm.vehicleId} onChange={e=>setScheduleForm({...scheduleForm,vehicleId:e.target.value})} required><option value="">Pilih kendaraan</option>{vehicles.map(v=><option key={v.id} value={v.id}>{v.plate} - {v.brand || v.type}</option>)}</select></div>
              <div><label className={labelClass}>Penanggung Jawab</label><input className={inputClass} value={scheduleForm.responsible} onChange={e=>setScheduleForm({...scheduleForm,responsible:e.target.value})} placeholder="Nama pegawai"/></div>
              <div><label className={labelClass}>Keperluan</label><input className={inputClass} value={scheduleForm.purpose} onChange={e=>setScheduleForm({...scheduleForm,purpose:e.target.value})} placeholder="Keperluan kunjungan"/></div>
              <div className="flex items-end gap-2 sm:col-span-2 lg:col-span-4"><button style={{ backgroundColor: activeTheme.primary }} className={buttonClass} type="submit"><Plus size={15}/>{editingScheduleId ? "Simpan Perubahan" : "Simpan Jadwal"}</button>{editingScheduleId && <button type="button" onClick={()=>{setEditingScheduleId(null);setScheduleForm({date:"",departure:"",returnTime:"",destination:"",purpose:"",driverId:"",vehicleId:"",responsible:""});}} className="rounded-lg border border-gray-300 px-4 py-2.5 text-xs">Batal</button>}</div>
            </form>
            {(drivers.length===0 || vehicles.length===0) && <p className="mt-3 text-xs text-amber-700">Tambahkan minimal satu pengemudi dan satu kendaraan pada tab masing-masing sebelum membuat jadwal.</p>}
          </section>
          <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xs">
            <div className="border-b border-gray-100 p-5"><h3 className="text-sm font-bold">Daftar Jadwal Kunjungan</h3><p className="mt-1 text-xs text-gray-500">Jadwal yang telah dibuat admin.</p></div>
            <div className="overflow-x-auto"><table className="w-full min-w-[850px] text-left text-xs"><thead className="bg-gray-50 text-gray-500"><tr>{["Tanggal / Waktu","Tujuan","Pengemudi","Kendaraan","Penanggung Jawab","Status","Aksi"].map(x=><th key={x} className="px-4 py-3">{x}</th>)}</tr></thead><tbody className="divide-y divide-gray-100">{schedules.length===0 ? <tr><td colSpan="7" className="p-8 text-center text-gray-400">Belum ada jadwal kunjungan.</td></tr> : schedules.map(item=><tr key={item.id}><td className="px-4 py-3">{item.date}<br/><span className="text-gray-400">{item.departure || "-"} – {item.returnTime || "-"}</span></td><td className="px-4 py-3 font-semibold">{item.destination}<br/><span className="font-normal text-gray-400">{item.purpose}</span></td><td className="px-4 py-3">{item.driverName || drivers.find(d=>String(d.id)===String(item.driverId))?.name || "-"}</td><td className="px-4 py-3">{item.vehiclePlate || vehicles.find(v=>String(v.id)===String(item.vehicleId))?.plate || "-"}</td><td className="px-4 py-3">{item.responsible || "-"}</td><td className="px-4 py-3"><span className={`rounded px-2 py-1 text-[10px] font-bold ${item.status==="Selesai"?"bg-emerald-50 text-emerald-700":"bg-amber-50 text-amber-700"}`}>{item.status || "Terjadwal"}</span></td><td className="px-4 py-3"><div className="flex gap-2"><button onClick={()=>editSchedule(item)} className="text-blue-600" title="Edit"><Pencil size={15}/></button><button onClick={()=>{if(window.confirm("Hapus jadwal ini?"))setSchedules(old=>old.filter(x=>x.id!==item.id));}} className="text-red-600" title="Hapus"><Trash2 size={15}/></button></div></td></tr>)}</tbody></table></div>
          </section>
        </>}

        {kunjunganTab === "kendaraan" && <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-xs">
          <h3 className="mb-4 text-sm font-bold">Data Kendaraan</h3>
          <form onSubmit={e=>{e.preventDefault();if(!vehicleForm.plate.trim())return;setVehicles(old=>editingVehicleId?old.map(x=>x.id===editingVehicleId?{...vehicleForm,id:editingVehicleId}:x):[{...vehicleForm,id:Date.now()},...old]);setVehicleForm({plate:"",type:"",brand:"",capacity:""});setEditingVehicleId(null);}} className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div><label className={labelClass}>Nomor Polisi *</label><input className={inputClass} value={vehicleForm.plate} onChange={e=>setVehicleForm({...vehicleForm,plate:e.target.value.toUpperCase()})} placeholder="AD 1234 XX" required/></div>
            <div><label className={labelClass}>Jenis Kendaraan</label><input className={inputClass} value={vehicleForm.type} onChange={e=>setVehicleForm({...vehicleForm,type:e.target.value})} placeholder="Mobil / Motor"/></div>
            <div><label className={labelClass}>Merek / Model</label><input className={inputClass} value={vehicleForm.brand} onChange={e=>setVehicleForm({...vehicleForm,brand:e.target.value})} placeholder="Toyota Avanza"/></div>
            <div><label className={labelClass}>Kapasitas</label><input className={inputClass} value={vehicleForm.capacity} onChange={e=>setVehicleForm({...vehicleForm,capacity:e.target.value})} placeholder="7 orang"/></div>
            <div className="sm:col-span-2 lg:col-span-4"><button style={{ backgroundColor: activeTheme.primary }} className={buttonClass} type="submit"><Plus size={15}/>{editingVehicleId?"Simpan Perubahan":"Tambah Kendaraan"}</button></div>
          </form>
          <div className="overflow-x-auto"><table className="w-full min-w-[600px] text-xs"><thead className="bg-gray-50 text-left text-gray-500"><tr><th className="p-3">Nomor Polisi</th><th className="p-3">Jenis</th><th className="p-3">Merek</th><th className="p-3">Kapasitas</th><th className="p-3">Aksi</th></tr></thead><tbody className="divide-y divide-gray-100">{vehicles.length===0?<tr><td colSpan="5" className="p-8 text-center text-gray-400">Belum ada data kendaraan.</td></tr>:vehicles.map(v=><tr key={v.id}><td className="p-3 font-semibold">{v.plate}</td><td className="p-3">{v.type||"-"}</td><td className="p-3">{v.brand||"-"}</td><td className="p-3">{v.capacity||"-"}</td><td className="p-3"><div className="flex gap-2"><button className="text-blue-600" onClick={()=>{setVehicleForm({plate:v.plate,type:v.type||"",brand:v.brand||"",capacity:v.capacity||""});setEditingVehicleId(v.id);}}><Pencil size={15}/></button><button className="text-red-600" onClick={()=>{if(schedules.some(s=>String(s.vehicleId)===String(v.id))){alert("Kendaraan masih digunakan pada jadwal. Hapus atau ubah jadwal terlebih dahulu.");return;}if(window.confirm("Hapus kendaraan ini?"))setVehicles(old=>old.filter(x=>x.id!==v.id));}}><Trash2 size={15}/></button></div></td></tr>)}</tbody></table></div>
        </section>}

        {kunjunganTab === "pengemudi" && <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-xs">
          <h3 className="mb-4 text-sm font-bold">Data Pengemudi</h3>
          <form onSubmit={e=>{e.preventDefault();if(!driverForm.name.trim())return;setDrivers(old=>editingDriverId?old.map(x=>x.id===editingDriverId?{...driverForm,id:editingDriverId}:x):[{...driverForm,id:Date.now()},...old]);setDriverForm({name:"",phone:"",employeeId:""});setEditingDriverId(null);}} className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div><label className={labelClass}>Nama Pengemudi *</label><input className={inputClass} value={driverForm.name} onChange={e=>setDriverForm({...driverForm,name:e.target.value})} required placeholder="Nama lengkap"/></div>
            <div><label className={labelClass}>Nomor Telepon</label><input className={inputClass} value={driverForm.phone} onChange={e=>setDriverForm({...driverForm,phone:e.target.value})} placeholder="08xxxxxxxxxx"/></div>
            <div><label className={labelClass}>NIP / ID Pegawai</label><input className={inputClass} value={driverForm.employeeId} onChange={e=>setDriverForm({...driverForm,employeeId:e.target.value})} placeholder="Nomor pegawai"/></div>
            <div className="sm:col-span-3"><button style={{ backgroundColor: activeTheme.primary }} className={buttonClass} type="submit"><UserPlus size={15}/>{editingDriverId?"Simpan Perubahan":"Tambah Pengemudi"}</button></div>
          </form>
          <div className="overflow-x-auto"><table className="w-full min-w-[600px] text-xs"><thead className="bg-gray-50 text-left text-gray-500"><tr><th className="p-3">Nama</th><th className="p-3">Telepon</th><th className="p-3">NIP / ID</th><th className="p-3">Aksi</th></tr></thead><tbody className="divide-y divide-gray-100">{drivers.length===0?<tr><td colSpan="4" className="p-8 text-center text-gray-400">Belum ada data pengemudi.</td></tr>:drivers.map(d=><tr key={d.id}><td className="p-3 font-semibold">{d.name}</td><td className="p-3">{d.phone||"-"}</td><td className="p-3">{d.employeeId||"-"}</td><td className="p-3"><div className="flex gap-2"><button className="text-blue-600" onClick={()=>{setDriverForm({name:d.name,phone:d.phone||"",employeeId:d.employeeId||""});setEditingDriverId(d.id);}}><Pencil size={15}/></button><button className="text-red-600" onClick={()=>{if(schedules.some(s=>String(s.driverId)===String(d.id))){alert("Pengemudi masih terhubung dengan jadwal. Ubah jadwal terlebih dahulu.");return;}if(window.confirm("Hapus pengemudi ini?"))setDrivers(old=>old.filter(x=>x.id!==d.id));}}><Trash2 size={15}/></button></div></td></tr>)}</tbody></table></div>
        </section>}

        {kunjunganTab === "checklist" && <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-xs">
          <h3 className="mb-1 text-sm font-bold">Checklist Penyelesaian Kunjungan</h3><p className="mb-4 text-xs text-gray-500">Status berubah menjadi Selesai setelah seluruh checklist dicentang.</p>
          {schedules.length===0?<p className="py-8 text-center text-xs text-gray-400">Belum ada jadwal untuk diperiksa.</p>:<div className="space-y-4">{schedules.map(item=>{const checklist=[{id:"berangkat",label:"Kendaraan sudah berangkat"},{id:"tiba",label:"Sudah tiba di lokasi tujuan"},{id:"kegiatan",label:"Kegiatan kunjungan telah selesai"},{id:"kembali",label:"Kendaraan sudah kembali"},{id:"laporan",label:"Laporan kunjungan sudah dicatat"}];const checked=checklist.filter(c=>item.checklist?.[c.id]).length;return <div key={item.id} className="rounded-xl border border-gray-200 p-4"><div className="mb-3 flex flex-wrap items-start justify-between gap-2"><div><p className="text-sm font-bold">{item.destination}</p><p className="text-xs text-gray-500">{item.date} · {item.driverName || drivers.find(d=>String(d.id)===String(item.driverId))?.name || "Pengemudi belum tersedia"} · {item.vehiclePlate || vehicles.find(v=>String(v.id)===String(item.vehicleId))?.plate || "Kendaraan belum tersedia"}</p></div><span className={`rounded px-2 py-1 text-[10px] font-bold ${item.status==="Selesai"?"bg-emerald-50 text-emerald-700":"bg-amber-50 text-amber-700"}`}>{item.status||"Terjadwal"}</span></div><div className="mb-3 h-2 overflow-hidden rounded-full bg-gray-100"><div className="h-full rounded-full bg-emerald-600" style={{width:`${checked/checklist.length*100}%`}}/></div><p className="mb-2 text-[11px] text-gray-500">{checked}/{checklist.length} checklist selesai</p><div className="grid gap-2 sm:grid-cols-2">{checklist.map(c=><label key={c.id} className="flex cursor-pointer items-center gap-2 text-xs text-gray-700"><input type="checkbox" checked={!!item.checklist?.[c.id]} onChange={e=>updateChecklist(item.id,c.id,e.target.checked)} className="h-4 w-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"/>{c.label}</label>)}</div></div>})}</div>}
        </section>}
      </>
    );
  };

  const content = {
    dashboard: renderDashboard,
    visitors: renderVisitors,
    kunjungan: renderKunjungan,
    reports: renderReports,
    surat: renderSurat,
    settings: renderSettings,
    account: renderAccount,
  };

  const currentPage = content[activeMenu] || renderDashboard;

  return (
    <div style={{ backgroundColor: activeTheme.pageBg }} className="flex h-screen font-sans text-gray-800">
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
        />
      )}

      {/* SIDEBAR - TANPA PENGATURAN & AKUN */}
      <aside
        style={{ backgroundColor: activeTheme.sidebarBg }}
        className={`
          fixed inset-y-0 left-0 z-50 flex w-64 flex-col text-white shadow-xl transition-all duration-300 lg:static lg:translate-x-0
          ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
        `}
      >
        <div
          style={{ borderColor: activeTheme.sidebarBorder }}
          className="p-5 border-b flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <div className="bg-white p-2 rounded-xl shadow-md flex items-center justify-center">
              <img
                src="/logo wonogiri.jpeg"
                alt="Logo Wonogiri"
                className="h-8 w-8 object-contain"
              />
            </div>
            <div>
              <h1 className="font-bold tracking-wide text-sm text-white">SI-TAMU</h1>
              <p className="text-[9px] uppercase tracking-wider text-white/75">
                DINSOSPPKBP3A Wonogiri
              </p>
            </div>
          </div>

          <button
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1.5 hover:bg-white/10 lg:hidden text-white"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1.5 text-xs font-medium overflow-y-auto">
          <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-white/60">
            Menu Utama
          </div>

          {sidebarMenuItems.map(({ id, label, icon: Icon }) => {
            const active = activeMenu === id;

            return (
              <button
                key={id}
                onClick={() => handleMenuClick(id)}
                style={active ? { backgroundColor: activeTheme.sidebarActive } : undefined}
                className={`
                  flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-xs transition ${
                    active
                      ? "text-white font-semibold shadow-xs"
                      : "text-white/80 hover:bg-white/10"
                  }
                `}
              >
                <Icon size={17} />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>

        <div style={{ borderColor: activeTheme.sidebarBorder }} className="p-4 border-t">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-xs font-semibold text-red-200 hover:bg-red-600/20 transition"
          >
            <LogOut size={16} />
            <span>Keluar Sistem</span>
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* MOBILE HEADER */}
        <div className="sticky top-0 z-30 flex items-center justify-between border-b border-gray-200 bg-white px-4 py-3 lg:hidden">
          <button
            onClick={() => setSidebarOpen(true)}
            className="rounded-lg border border-gray-200 p-2 text-gray-700"
          >
            <Menu size={20} />
          </button>

          <div className="text-center">
            <p style={{ color: activeTheme.primary }} className="text-xs font-bold">SI-TAMU</p>
            <p className="text-[10px] text-gray-500">Admin Dashboard</p>
          </div>

          <button
            type="button"
            onClick={() => setShowAccountMenu((value) => !value)}
            aria-label="Buka menu akun"
            className="rounded-lg border border-gray-200 p-2 text-gray-700"
          >
            <UserCircle size={20} />
          </button>
        </div>

        {/* DESKTOP TOP BAR - MENU USER KOMPLEKS (PENGATURAN, AKUN, TEMA WARNA & VERIFIKASI AKUN) */}
        <div className="relative z-30 hidden h-[68px] shrink-0 items-center justify-between border-b border-slate-200 bg-white px-6 lg:flex">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: activeTheme.primary }}
            />
            <span>Tema aktif:</span>
            <strong className="text-slate-700">{activeTheme.name}</strong>
          </div>

          <div className="flex items-center gap-3">
            {!user?.is_verified && (
              <button
                type="button"
                onClick={openVerificationModal}
                className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800 transition hover:bg-amber-100"
              >
                <ShieldAlert size={15} className="text-amber-600" />
                <span>Verifikasi Akun</span>
              </button>
            )}

            <div className="relative">
              <button
                type="button"
                onClick={() => setShowAccountMenu((value) => !value)}
                aria-label="Buka menu akun administrator"
                aria-expanded={showAccountMenu}
                className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2 text-left transition hover:border-slate-300 hover:bg-slate-50"
              >
                <span
                  style={{ backgroundColor: activeTheme.accentSoft, color: activeTheme.accentText }}
                  className="relative flex h-9 w-9 items-center justify-center rounded-full"
                >
                  <UserCircle size={23} />
                  <span
                    className={`absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white ${
                      user?.is_verified ? "bg-emerald-500" : "bg-amber-500"
                    }`}
                  />
                </span>
                <span className="hidden min-w-0 xl:block">
                  <span className="flex items-center gap-1.5">
                    <span className="block max-w-[140px] truncate text-xs font-bold text-slate-800">
                      {user?.full_name || user?.name || "Administrator"}
                    </span>
                    {user?.is_verified && (
                      <ShieldCheck size={13} className="shrink-0 text-emerald-600" />
                    )}
                  </span>
                  <span className="block text-[10px] text-slate-500">
                    {user?.role || "Administrator"} · {user?.is_verified ? "Terverifikasi" : "Belum Verifikasi"}
                  </span>
                </span>
                <span className="text-slate-400">▾</span>
              </button>

              {showAccountMenu && (
                <>
                  <button
                    type="button"
                    aria-label="Tutup menu akun"
                    className="fixed inset-0 z-40 cursor-default"
                    onClick={() => setShowAccountMenu(false)}
                  />
                  <div className="absolute right-0 top-full z-50 mt-2 w-80 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
                    {/* HEADER PROFIL USER */}
                    <div
                      style={{ backgroundColor: activeTheme.accentSoft }}
                      className="border-b border-slate-100 p-4"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            style={{ backgroundColor: activeTheme.primary }}
                            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-bold text-white shadow-xs"
                          >
                            {(user?.full_name || user?.name || "A").charAt(0).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-bold text-slate-900">
                              {user?.full_name || user?.name || "Administrator"}
                            </p>
                            <p className="truncate text-[11px] text-slate-600">
                              {user?.email || "admin@sitamu.wonogirikab.go.id"}
                            </p>
                          </div>
                        </div>

                        {user?.is_verified ? (
                          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800">
                            <ShieldCheck size={12} /> Verified
                          </span>
                        ) : (
                          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold text-amber-800">
                            <ShieldAlert size={12} /> Unverified
                          </span>
                        )}
                      </div>
                    </div>

                    {/* PENGUBAH WARNA WEB */}
                    <div className="border-b border-slate-100 px-4 py-3.5">
                      <div className="mb-2.5 flex items-center justify-between">
                        <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                          <Palette size={13} /> Pengubah Warna Web
                        </span>
                        <span className="text-[11px] font-semibold text-slate-700">
                          {activeTheme.name}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        {Object.values(WEB_THEMES).map((theme) => {
                          const isSelected = themeKey === theme.id;
                          return (
                            <button
                              key={theme.id}
                              type="button"
                              onClick={() => setThemeKey(theme.id)}
                              title={`Ganti tema ke ${theme.name}`}
                              style={{ backgroundColor: theme.primary }}
                              className={`flex h-9 w-9 items-center justify-center rounded-xl text-white transition transform hover:scale-105 ${
                                isSelected
                                  ? "ring-2 ring-offset-2 ring-slate-800 scale-105"
                                  : "opacity-85 hover:opacity-100"
                              }`}
                            >
                              {isSelected && <Check size={15} strokeWidth={3} />}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* VERIFIKASI AKUN */}
                    <div className="border-b border-slate-100 p-3">
                      <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            {user?.is_verified ? (
                              <ShieldCheck size={17} className="text-emerald-600 shrink-0" />
                            ) : (
                              <ShieldAlert size={17} className="text-amber-600 shrink-0" />
                            )}
                            <div>
                              <p className="text-xs font-bold text-slate-800">
                                {user?.is_verified ? "Akun Terverifikasi" : "Verifikasi Akun Admin"}
                              </p>
                              <p className="text-[10px] text-slate-500">
                                {user?.is_verified
                                  ? "Identitas & email telah dikonfirmasi"
                                  : "Konfirmasi email & NIP untuk keamanan"}
                              </p>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={openVerificationModal}
                            style={{ backgroundColor: user?.is_verified ? "#10B981" : activeTheme.primary }}
                            className="shrink-0 rounded-lg px-2.5 py-1.5 text-[11px] font-bold text-white hover:opacity-90 transition"
                          >
                            {user?.is_verified ? "Lihat" : "Verifikasi"}
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* MENU PENGATURAN & AKUN */}
                    <div className="py-1">
                      <button
                        type="button"
                        onClick={() => {
                          handleMenuClick("settings");
                          setShowAccountMenu(false);
                        }}
                        className="flex w-full items-center justify-between px-4 py-2.5 text-left text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        <span className="flex items-center gap-2.5">
                          <Settings size={16} className="text-slate-500" />
                          <span>Pengaturan Sistem</span>
                        </span>
                        <Sparkles size={13} className="text-slate-400" />
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          handleMenuClick("account");
                          setShowAccountMenu(false);
                        }}
                        className="flex w-full items-center justify-between px-4 py-2.5 text-left text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        <span className="flex items-center gap-2.5">
                          <UserCircle size={16} className="text-slate-500" />
                          <span>Profil & Informasi Akun</span>
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={openVerificationModal}
                        className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        <KeyRound size={16} className="text-slate-500" />
                        <span>Status Keamanan & Verifikasi</span>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2.5 border-t border-slate-100 px-4 py-3 text-left text-xs font-semibold text-red-600 hover:bg-red-50"
                    >
                      <LogOut size={16} /> Keluar Sistem
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5 md:p-7">
          {currentPage()}
        </div>
      </div>

      {/* MODAL VERIFIKASI AKUN */}
      {showVerifyModal && (
        <AccountVerificationModal
          user={user}
          step={verifyStep}
          form={verifyForm}
          loading={verifyLoading}
          errorMessage={verifyError}
          activeTheme={activeTheme}
          onChange={(e) => {
            const { name, value } = e.target;
            setVerifyForm((prev) => ({ ...prev, [name]: value }));
          }}
          onRequestOtp={handleRequestOtp}
          onConfirm={handleConfirmVerification}
          onResetToRequest={() => {
            setVerifyError("");
            setVerifyStep("request");
          }}
          onClose={() => setShowVerifyModal(false)}
        />
      )}

      {selectedVisitor && (
        <VisitorDetailModal
          visitor={selectedVisitor}
          onClose={() => setSelectedVisitor(null)}
        />
      )}

      {showEditVisitor && (
        <EditVisitorModal
          visitor={editVisitor}
          form={editVisitorForm}
          departments={departments}
          errorMessage={editVisitorError}
          loading={editVisitorLoading}
          onChange={handleEditVisitorChange}
          onClose={closeEditVisitor}
          onSubmit={handleSaveEditVisitor}
          activeTheme={activeTheme}
        />
      )}
    </div>
  );
}

/* =========================================================
   ACCOUNT VERIFICATION MODAL COMPONENT
========================================================= */

function AccountVerificationModal({
  user,
  step,
  form,
  loading,
  errorMessage,
  activeTheme,
  onChange,
  onRequestOtp,
  onConfirm,
  onResetToRequest,
  onClose,
}) {
  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div
          style={{ backgroundColor: activeTheme.primary }}
          className="flex items-center justify-between p-5 text-white"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15">
              <ShieldCheck size={22} />
            </div>
            <div>
              <h3 className="text-sm font-bold">Verifikasi Akun Administrator</h3>
              <p className="text-[11px] text-white/80">
                Keamanan identitas pengguna SI-TAMU
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-white/80 hover:bg-white/15 hover:text-white"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-5 text-xs">
          {errorMessage && (
            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-red-700 font-medium">
              {errorMessage}
            </div>
          )}

          {step === "request" && (
            <form onSubmit={onRequestOtp} className="space-y-3.5">
              <p className="text-slate-600 leading-5">
                Kode 6 digit akan dikirim ke nomor WhatsApp yang terdaftar pada akun Anda.
              </p>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl border border-slate-200 px-4 py-2 font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  style={{ backgroundColor: activeTheme.primary }}
                  className="rounded-xl px-4 py-2 font-bold text-white hover:opacity-95"
                >
                  Kirim Kode Verifikasi
                </button>
              </div>
            </form>
          )}

          {step === "code" && (
            <form onSubmit={onConfirm} className="space-y-4">
              <div className="rounded-xl border border-blue-200 bg-blue-50 p-3.5 text-blue-900">
                <p className="font-semibold">
                  Kode verifikasi telah dikirim ke WhatsApp Anda. Berlaku 5 menit.
                </p>
              </div>

              <div>
                <label className="mb-1 block font-semibold text-slate-700">
                  Masukkan 6 Digit Kode Verifikasi *
                </label>
                <input
                  type="text"
                  name="otp"
                  maxLength={6}
                  value={form.otp}
                  onChange={onChange}
                  placeholder="123456"
                  required
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-center font-mono text-base font-bold tracking-[0.35em] outline-none focus:border-blue-600"
                />
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={onResetToRequest}
                  className="text-xs font-semibold text-slate-500 hover:text-slate-800"
                >
                  ← Kirim Ulang
                </button>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-xl border border-slate-200 px-4 py-2 font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    style={{ backgroundColor: activeTheme.primary }}
                    className="rounded-xl px-4 py-2 font-bold text-white hover:opacity-95 disabled:opacity-60"
                  >
                    {loading ? "Memverifikasi..." : "Konfirmasi Verifikasi"}
                  </button>
                </div>
              </div>
            </form>
          )}

          {step === "success" && (
            <div className="space-y-4 text-center py-2">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                <ShieldCheck size={30} />
              </div>

              <div>
                <h4 className="text-base font-bold text-slate-900">
                  Akun Sudah Terverifikasi
                </h4>
                <p className="mt-1 text-xs text-slate-500">
                  Akun administrator <strong>{user?.full_name || user?.name || "Administrator"}</strong> telah terverifikasi secara resmi.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2 text-left">
                <InfoBox label="Email" value={user?.email || form.email || "-"} />
                <InfoBox label="Role" value={user?.role || "Administrator"} />
                <InfoBox label="NIP / ID" value={user?.nip || form.nip || "-"} />
                <InfoBox
                  label="Waktu Verifikasi"
                  value={
                    user?.verified_at
                      ? new Date(user.verified_at).toLocaleDateString("id-ID")
                      : "Aktif"
                  }
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={onResetToRequest}
                  className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Verifikasi Ulang
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  style={{ backgroundColor: activeTheme.primary }}
                  className="rounded-xl px-5 py-2 text-xs font-bold text-white hover:opacity-95"
                >
                  Selesai
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function PageHeader({ title, subtitle, onDownload }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h2 className="text-lg font-bold text-gray-900 tracking-tight">
          {title}
        </h2>
        <p className="text-xs text-gray-500">{subtitle}</p>
      </div>

      <div className="flex flex-wrap gap-2.5">
        {onDownload && (
          <button
            onClick={onDownload}
            className="flex items-center gap-2 bg-white hover:bg-gray-50 text-gray-700 px-4 py-2 rounded-lg text-xs font-semibold border border-gray-300 transition shadow-xs"
          >
            <Download size={15} />
            Unduh Laporan
          </button>
        )}
      </div>
    </div>
  );
}

function StatCard({ title, value, icon: Icon, borderClass }) {
  return (
    <div
      className={`bg-white p-4 rounded-xl border shadow-xs flex items-center justify-between ${borderClass}`}
    >
      <div>
        <p className="text-xs font-medium text-gray-500">{title}</p>
        <h3 className="text-xl font-extrabold text-gray-900 mt-1">{value}</h3>
      </div>
      <div className="p-2 rounded-lg">
        <Icon size={20} />
      </div>
    </div>
  );
}

function VisitorSection({
  title,
  visitors,
  loading,
  errorMessage,
  searchTerm,
  setSearchTerm,
  onRefresh,
  onDetail,
  onEdit,
  onDelete,
  showVisitFilters = false,
  visitCategory = "semua",
  setVisitCategory = () => {},
  selectedKecamatan = "",
  setSelectedKecamatan = () => {},
  selectedKelurahan = "",
  setSelectedKelurahan = () => {},
  kecamatanList = [],
  kelurahanList = [],
  activeTheme = WEB_THEMES.navy,
}) {
  return (
    <section className="bg-white rounded-2xl shadow-xs border border-gray-200 overflow-hidden">
      <div className="p-5 border-b border-gray-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="font-bold text-gray-900 text-sm">{title}</h3>
          <p className="text-xs text-gray-500">
            Menampilkan data kunjungan yang tersimpan di database.
          </p>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <SearchBox value={searchTerm} onChange={setSearchTerm} />

          <button
            onClick={onRefresh}
            className="p-2 bg-gray-50 border border-gray-200 rounded-lg hover:bg-gray-100 text-gray-600 transition"
          >
            <RefreshCw size={15} />
          </button>
        </div>
      </div>

      {showVisitFilters && (
        <div className="border-b border-gray-100 bg-gray-50/70 p-4">
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setVisitCategory("semua")}
                style={visitCategory === "semua" ? { backgroundColor: activeTheme.primary } : undefined}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  visitCategory === "semua"
                    ? "text-white"
                    : "border border-gray-200 bg-white text-gray-600 hover:bg-gray-100"
                }`}
              >
                Semua
              </button>

              <button
                type="button"
                onClick={() => setVisitCategory("masyarakat")}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  visitCategory === "masyarakat"
                    ? "bg-amber-600 text-white"
                    : "border border-gray-200 bg-white text-gray-600 hover:bg-gray-100"
                }`}
              >
                Masyarakat
              </button>

              <button
                type="button"
                onClick={() => setVisitCategory("dinas")}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  visitCategory === "dinas"
                    ? "bg-blue-600 text-white"
                    : "border border-gray-200 bg-white text-gray-600 hover:bg-gray-100"
                }`}
              >
                Dinas
              </button>

              <button
                type="button"
                onClick={() => setVisitCategory("undangan")}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  visitCategory === "undangan"
                    ? "bg-purple-600 text-white"
                    : "border border-gray-200 bg-white text-gray-600 hover:bg-gray-100"
                }`}
              >
                Undangan Tersurat
              </button>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <select
                value={selectedKecamatan}
                onChange={(e) => {
                  setSelectedKecamatan(e.target.value);
                  setSelectedKelurahan("");
                }}
                className="w-full rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs text-gray-700 outline-none focus:border-blue-600 sm:max-w-xs"
              >
                <option value="">Semua Kecamatan (25 Kecamatan)</option>
                {kecamatanList.map((kecamatan) => (
                  <option key={kecamatan} value={kecamatan}>
                    {kecamatan}
                  </option>
                ))}
              </select>

              <select
                value={selectedKelurahan}
                onChange={(e) => setSelectedKelurahan(e.target.value)}
                className="w-full rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs text-gray-700 outline-none focus:border-blue-600 sm:max-w-xs"
              >
                <option value="">Semua Kelurahan / Desa</option>
                {kelurahanList.map((kel) => (
                  <option key={kel} value={kel}>
                    {kel}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => {
                  setVisitCategory("semua");
                  setSelectedKecamatan("");
                  setSelectedKelurahan("");
                }}
                className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-100"
              >
                Reset
              </button>
            </div>
          </div>
        </div>
      )}

      {errorMessage && (
        <div className="m-4 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
          <AlertCircle size={16} className="mt-0.5 shrink-0" />
          <div>
            <p className="font-bold">Gagal mengambil data</p>
            <p>{errorMessage}</p>
          </div>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-gray-50 text-gray-500 font-semibold border-b border-gray-200">
              <th className="py-3 px-5">WAKTU</th>
              <th className="py-3 px-5">NAMA TAMU</th>
              <th className="py-3 px-5">JENIS</th>
              <th className="py-3 px-5">KEPERLUAN</th>
              <th className="py-3 px-5">TUJUAN BAGIAN</th>
              <th className="py-3 px-5">STATUS</th>
              <th className="py-3 px-5 text-center">AKSI</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr>
                <td colSpan="7" className="py-12 px-5 text-center text-gray-500">
                  <RefreshCw size={20} className="mx-auto mb-2 animate-spin text-blue-800" />
                  Memuat data kunjungan...
                </td>
              </tr>
            ) : visitors.length > 0 ? (
              visitors.map((visitor) => (
                <VisitorRow
                  key={`${visitor.source || "DATABASE"}-${visitor.source_id || visitor.id || visitor.visit_code || visitor.visitor_code}`}
                  visitor={visitor}
                  onDetail={onDetail}
                  onEdit={onEdit}
                  onDelete={onDelete}
                />
              ))
            ) : (
              <tr>
                <td colSpan="7" className="py-12 px-5 text-center">
                  <Users size={32} className="mx-auto mb-2 text-gray-300" />
                  <p className="font-semibold text-gray-500">
                    Tidak ada data kunjungan ditemukan.
                  </p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function SearchBox({ value, onChange }) {
  return (
    <div className="relative flex-1 sm:w-64">
      <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Cari nama, NIK, instansi..."
        className="w-full pl-9 pr-4 py-1.5 text-xs bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
      />
    </div>
  );
}

function VisitorRow({ visitor, onDetail, onEdit, onDelete }) {
  const type = String(visitor.visit_type || "").trim().toLowerCase();
  const status = String(visitor.status || "").trim().toLowerCase();

  const isDinas = type.includes("dinas");
  const isUndangan = type.includes("undangan") || type === "undangan_tersurat";

  const isActive = [
    "checked_in",
    "checked-in",
    "check_in",
    "checkin",
    "active",
    "aktif",
    "sedang berkunjung",
    "sedang_berkunjung",
  ].includes(status);

  const isCheckedOut = [
    "checked_out",
    "checked-out",
    "check_out",
    "checkout",
    "selesai",
    "sudah_dibaca_diterima",
    "sudah dibaca & diterima",
    "sudah dibaca dan diterima",
  ].includes(status);

  const getDisplayStatus = () => {
    if (isUndangan && isSuratDibacaDiterima(visitor)) {
      return "Sudah Dibaca & Diterima";
    }
    if (isActive) return "Sedang Berkunjung";
    if (isCheckedOut) return "Selesai";
    return visitor.status || "Terdaftar";
  };

  return (
    <tr className="hover:bg-blue-50/30 transition">
      <td className="py-3.5 px-5 text-gray-500 flex items-center gap-1.5 whitespace-nowrap">
        <CalendarDays size={13} className="text-gray-400" />
        {visitor.created_at
          ? new Date(visitor.created_at).toLocaleDateString("id-ID")
          : visitor.updated_at
          ? new Date(visitor.updated_at).toLocaleDateString("id-ID")
          : "-"}
      </td>

      <td className="py-3.5 px-5">
        <p className="font-semibold text-gray-900">{visitor.full_name || "-"}</p>
        <p className="text-[11px] text-gray-400">{visitor.institution || "-"}</p>
      </td>

      <td className="py-3.5 px-5">
        <span
          className={`px-2.5 py-1 rounded-md font-medium text-[11px] border ${
            isUndangan
              ? "bg-purple-50 text-purple-700 border-purple-100"
              : isDinas
              ? "bg-blue-50 text-blue-700 border-blue-100"
              : "bg-amber-50 text-amber-700 border-amber-100"
          }`}
        >
          {isUndangan
            ? "Undangan Tersurat"
            : isDinas
            ? "Kunjungan Dinas"
            : "Kunjungan Masyarakat"}
        </span>
      </td>

      <td className="py-3.5 px-5 text-gray-600 max-w-[200px]">
        <span className="line-clamp-2">
          {visitor.purpose || visitor.aduan || visitor.keperluan || "-"}
        </span>
      </td>

      <td className="py-3.5 px-5 text-gray-600">
        <div className="flex items-center gap-1.5">
          <Building2 size={13} className="text-gray-400" />
          {visitor.department_name ||
            visitor.department ||
            visitor.tujuan_bagian ||
            visitor.tempat_pelayanan ||
            "-"}
        </div>
      </td>

      <td className="py-3.5 px-5">
        <span
          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
            isActive
              ? "bg-teal-100 text-teal-800"
              : isCheckedOut
              ? "bg-emerald-100 text-emerald-800"
              : "bg-gray-100 text-gray-700"
          }`}
        >
          {getDisplayStatus()}
        </span>
      </td>

      <td className="py-3.5 px-5 text-center">
        <div className="flex items-center justify-center gap-1.5">
          <button
            type="button"
            onClick={() => onDetail(visitor)}
            className="text-blue-600 hover:text-blue-800 p-1"
            title="Detail"
          >
            <Eye size={15} />
          </button>

          {onEdit && visitor.id && (
            <button
              type="button"
              onClick={() => onEdit(visitor)}
              className="text-amber-600 hover:text-amber-800 p-1"
              title="Edit"
            >
              <Pencil size={15} />
            </button>
          )}

          {onDelete && visitor.id && (
            <button
              type="button"
              onClick={() => onDelete(visitor)}
              className="text-red-600 hover:text-red-800 p-1"
              title="Hapus"
            >
              <Trash2 size={15} />
            </button>
          )}
        </div>
      </td>
    </tr>
  );
}

function EditVisitorModal({
  visitor,
  form,
  departments = [],
  errorMessage,
  loading,
  onChange,
  onClose,
  onSubmit,
  activeTheme = WEB_THEMES.navy,
}) {
  const isUndangan = String(visitor?.visit_type || form?.visit_type || "")
    .toLowerCase()
    .includes("undangan");

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/50 p-4">
      <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-gray-100 p-5">
          <div>
            <h3 className="text-base font-bold text-gray-900">
              Edit Data Kunjungan
            </h3>
            <p className="text-xs text-gray-500">
              Perbarui data tamu, status kunjungan, dan informasi surat undangan.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100 disabled:opacity-50"
          >
            <X size={18} />
          </button>
        </div>

        {errorMessage && (
          <div className="mx-5 mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700">
            {errorMessage}
          </div>
        )}

        <form onSubmit={onSubmit} className="overflow-y-auto p-5 text-xs">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <EditInput
              label="Nama Lengkap"
              name="full_name"
              value={form.full_name}
              onChange={onChange}
              required
            />
            <EditInput
              label="No. Identitas"
              name="identity_number"
              value={form.identity_number}
              onChange={onChange}
              required
            />
            <EditInput
              label="No. Telepon"
              name="phone"
              value={form.phone}
              onChange={onChange}
            />
            <EditInput
              label="Email"
              name="email"
              type="email"
              value={form.email}
              onChange={onChange}
            />
            <EditInput
              label="Instansi"
              name="institution"
              value={form.institution}
              onChange={onChange}
            />
            <EditInput
              label="Jenis"
              name="visit_type"
              value={form.visit_type}
              onChange={onChange}
            />

            <div>
              <label className="mb-1 block font-semibold text-gray-700">
                Tujuan Bagian
              </label>
              <select
                name={form.visit_type === "masyarakat" ? "tempat_pelayanan" : "department_id"}
                value={form.visit_type === "masyarakat" ? form.tempat_pelayanan : form.department_id}
                onChange={onChange}
                className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 outline-none focus:border-blue-600"
              >
                {form.visit_type === "masyarakat" ? (
                  ["SLRT", "MPP"].map((name) => (
                    <option key={name} value={name}>{name}</option>
                  ))
                ) : (
                  <>
                    <option value="">Pilih divisi</option>
                    {departments
                      .filter((d) => String(d.name).toLowerCase() !== "pelayanan sosial")
                      .map((d) => (
                        <option key={d.id} value={d.id}>{d.name}</option>
                      ))}
                  </>
                )}
              </select>
            </div>

            <EditInput
              label="Bertemu Dengan"
              name="host_name"
              value={form.host_name}
              onChange={onChange}
            />

            <div>
              <label className="mb-1 block font-semibold text-gray-700">
                Status Kunjungan
              </label>
              <select
                name="status"
                value={form.status}
                onChange={onChange}
                className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 outline-none focus:border-blue-600"
              >
                <option value="registered">registered</option>
                <option value="checked_in">checked_in</option>
                <option value="checked_out">
                  {isUndangan ? "checked_out (Sudah Dibaca & Diterima)" : "checked_out (Selesai)"}
                </option>
              </select>
            </div>

            <EditInput
              label="Jabatan / Posisi"
              name="position"
              value={form.position}
              onChange={onChange}
            />
          </div>

          <EditTextarea
            label="Alamat Lengkap"
            name="address"
            value={form.address}
            onChange={onChange}
          />

          <EditTextarea
            label="Keperluan"
            name="purpose"
            value={form.purpose}
            onChange={onChange}
            required
          />

          {isUndangan && (
            <div className="mt-4 rounded-xl border border-purple-100 bg-purple-50/50 p-4">
              <p className="mb-3 text-xs font-bold text-purple-800">
                Data Surat Undangan
              </p>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <EditInput
                  label="Pengundang"
                  name="invitation_sender"
                  value={form.invitation_sender}
                  onChange={onChange}
                />
                <EditInput
                  label="Nomor Surat"
                  name="letter_number"
                  value={form.letter_number}
                  onChange={onChange}
                />
                <EditInput
                  label="Tanggal Surat"
                  name="letter_date"
                  type="date"
                  value={form.letter_date}
                  onChange={onChange}
                />
                <EditInput
                  label="Perihal"
                  name="letter_subject"
                  value={form.letter_subject}
                  onChange={onChange}
                />
              </div>

              {form.letter_file && (
                <div className="mt-3 flex items-center justify-between rounded-lg border border-purple-200 bg-white px-3 py-2.5">
                  <span className="truncate pr-3 text-xs font-medium text-gray-700">
                    {form.letter_file}
                  </span>
                  <a
                    href={`${FILE_URL}${String(form.letter_file).startsWith("/") ? form.letter_file : `/${form.letter_file}`}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex shrink-0 items-center gap-1 rounded bg-purple-600 px-3 py-1 text-xs font-semibold text-white hover:bg-purple-700"
                  >
                    <Eye size={14} /> Lihat Surat
                  </a>
                </div>
              )}
            </div>
          )}

          <EditTextarea
            label="Catatan"
            name="notes"
            value={form.notes}
            onChange={onChange}
          />

          <div className="mt-5 flex justify-end gap-2 border-t border-gray-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="rounded-lg border border-gray-200 px-4 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            >
              Batal
            </button>

            <button
              type="submit"
              disabled={loading}
              style={{ backgroundColor: activeTheme.primary }}
              className="rounded-lg px-5 py-2 text-xs font-bold text-white hover:opacity-95 disabled:opacity-60"
            >
              {loading ? "Menyimpan..." : "Simpan Perubahan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function EditInput({ label, name, value, onChange, type = "text", required = false }) {
  return (
    <div>
      <label className="mb-1 block font-semibold text-gray-700">{label}</label>
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        required={required}
        className="w-full rounded-lg border border-gray-200 px-3 py-2 outline-none focus:border-blue-600"
      />
    </div>
  );
}

function EditTextarea({ label, name, value, onChange, required = false }) {
  return (
    <div className="mt-4">
      <label className="mb-1 block font-semibold text-gray-700">{label}</label>
      <textarea
        name={name}
        rows="2"
        value={value}
        onChange={onChange}
        required={required}
        className="w-full rounded-lg border border-gray-200 px-3 py-2 outline-none focus:border-blue-600"
      />
    </div>
  );
}

function InfoBox({ label, value }) {
  return (
    <div className="rounded-lg bg-gray-50 p-3 border border-gray-100">
      <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">{label}</p>
      <p className="mt-0.5 text-xs font-semibold text-gray-800 break-words">{value}</p>
    </div>
  );
}

function VisitorDetailModal({ visitor, onClose }) {
  const isUndangan = String(visitor.visit_type || "").toLowerCase().includes("undangan");
  const statusDisplay = isUndangan && isSuratDibacaDiterima(visitor)
    ? "Sudah Dibaca & Diterima"
    : visitor.status || "-";

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-gray-100 p-5">
          <div>
            <h3 className="text-base font-bold text-gray-900">Detail Kunjungan</h3>
            <p className="text-xs text-gray-500">Informasi lengkap tamu.</p>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg p-1 text-gray-500 hover:bg-gray-100"
          >
            <X size={18} />
          </button>
        </div>

        <div className="grid gap-3 p-5 sm:grid-cols-2 text-xs">
          <InfoBox label="Nama Lengkap" value={visitor.full_name || "-"} />
          <InfoBox label="NIK / Identitas" value={visitor.identity_number || "-"} />
          <InfoBox label="No. Telepon" value={visitor.phone || "-"} />
          <InfoBox label="Email" value={visitor.email || "-"} />
          <InfoBox label="Instansi" value={visitor.institution || "-"} />
          <InfoBox label="Jenis" value={visitor.visit_type || "-"} />
          <InfoBox
            label="Tujuan Bagian"
            value={visitor.department_name || visitor.department || "-"}
          />
          <InfoBox label="Bertemu Dengan" value={visitor.host_name || "-"} />
          <InfoBox label="Kode Pengunjung" value={visitor.visitor_code || "-"} />
          <InfoBox label="Kode Kunjungan" value={visitor.visit_code || "-"} />
          <InfoBox label="Status" value={statusDisplay} />
          <InfoBox
            label="Tanggal"
            value={
              visitor.created_at
                ? new Date(visitor.created_at).toLocaleString("id-ID")
                : "-"
            }
          />

          <div className="sm:col-span-2">
            <InfoBox label="Keperluan" value={visitor.purpose || "-"} />
          </div>

          {isUndangan && (
            <div className="sm:col-span-2 rounded-xl border border-purple-100 bg-purple-50/50 p-3">
              <p className="mb-2 text-xs font-bold text-purple-800">Data Surat Undangan</p>
              <div className="grid gap-2 sm:grid-cols-2">
                <InfoBox label="Pengundang" value={visitor.invitation_sender || "-"} />
                <InfoBox label="Nomor Surat" value={visitor.letter_number || "-"} />
                <InfoBox label="Tanggal Surat" value={visitor.letter_date || "-"} />
                <InfoBox label="Perihal" value={visitor.letter_subject || "-"} />
              </div>

              {visitor.letter_file && (
                <div className="mt-3 rounded-lg border border-purple-200 bg-white p-3">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold text-gray-800">File Surat Undangan</p>
                    <a
                      href={`${FILE_URL}${String(visitor.letter_file).startsWith("/") ? visitor.letter_file : `/${visitor.letter_file}`}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded bg-purple-600 px-3 py-1 text-xs font-semibold text-white hover:bg-purple-700"
                    >
                      <Eye size={14} /> Lihat Surat
                    </a>
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="sm:col-span-2">
            <InfoBox label="Catatan" value={visitor.notes || "-"} />
          </div>
        </div>

        <div className="flex justify-end border-t border-gray-100 p-4">
          <button
            onClick={onClose}
            className="rounded-lg bg-gray-100 px-4 py-2 text-xs font-bold text-gray-700 hover:bg-gray-200"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}