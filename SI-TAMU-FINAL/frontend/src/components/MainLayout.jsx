import React from "react";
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
  Palette,
  ShieldCheck,
  ShieldAlert,
  KeyRound,
  Check,
  Sparkles,
  CalendarClock,
} from "lucide-react";

const DEFAULT_SIDEBAR_MENU_ITEMS = [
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

export default function MainLayout({
  children,
  activeTheme,
  themes = {},
  themeKey,
  onSelectTheme,
  activeMenu,
  onMenuClick,
  menuItems = DEFAULT_SIDEBAR_MENU_ITEMS,
  sidebarOpen,
  setSidebarOpen,
  showAccountMenu,
  setShowAccountMenu,
  user,
  onOpenVerification,
  onLogout,
  logoSrc = "/logo wonogiri.jpeg",
  logoAlt = "Logo Wonogiri",
  appName = "SI-TAMU",
  appSubtitle = "DINSOSPPKBP3A Wonogiri",
}) {
  const themeList = Object.values(themes || {});

  return (
    <div
      style={{ backgroundColor: activeTheme?.pageBg }}
      className="flex h-screen font-sans text-gray-800"
    >
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
        />
      )}

      {/* SIDEBAR */}
      <aside
        style={{ backgroundColor: activeTheme?.sidebarBg }}
        className={`
          fixed inset-y-0 left-0 z-50 flex w-64 flex-col text-white shadow-xl transition-all duration-300 lg:static lg:translate-x-0
          ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
        `}
      >
        <div
          style={{ borderColor: activeTheme?.sidebarBorder }}
          className="p-5 border-b flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <div className="bg-white p-2 rounded-xl shadow-md flex items-center justify-center">
              <img
                src={logoSrc}
                alt={logoAlt}
                className="h-8 w-8 object-contain"
              />
            </div>
            <div>
              <h1 className="font-bold tracking-wide text-sm text-white">
                {appName}
              </h1>
              <p className="text-[9px] uppercase tracking-wider text-white/75">
                {appSubtitle}
              </p>
            </div>
          </div>

          <button
            type="button"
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

          {menuItems.map(({ id, label, icon: Icon }) => {
            const active = activeMenu === id;

            return (
              <button
                key={id}
                type="button"
                onClick={() => onMenuClick(id)}
                style={
                  active
                    ? { backgroundColor: activeTheme?.sidebarActive }
                    : undefined
                }
                className={`
                  flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-xs transition ${
                    active
                      ? "text-white font-semibold shadow-xs"
                      : "text-white/80 hover:bg-white/10"
                  }
                `}
              >
                {Icon && <Icon size={17} />}
                <span>{label}</span>
              </button>
            );
          })}
        </nav>

        <div
          style={{ borderColor: activeTheme?.sidebarBorder }}
          className="p-4 border-t"
        >
          <button
            type="button"
            onClick={onLogout}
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
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="rounded-lg border border-gray-200 p-2 text-gray-700"
          >
            <Menu size={20} />
          </button>

          <div className="text-center">
            <p
              style={{ color: activeTheme?.primary }}
              className="text-xs font-bold"
            >
              {appName}
            </p>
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

        {/* DESKTOP TOP BAR */}
        <div className="relative z-30 hidden h-[68px] shrink-0 items-center justify-between border-b border-slate-200 bg-white px-6 lg:flex">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: activeTheme?.primary }}
            />
            <span>Tema aktif:</span>
            <strong className="text-slate-700">{activeTheme?.name}</strong>
          </div>

          <div className="flex items-center gap-3">
            {!user?.is_verified && (
              <button
                type="button"
                onClick={onOpenVerification}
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
                  style={{
                    backgroundColor: activeTheme?.accentSoft,
                    color: activeTheme?.accentText,
                  }}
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
                      <ShieldCheck
                        size={13}
                        className="shrink-0 text-emerald-600"
                      />
                    )}
                  </span>
                  <span className="block text-[10px] text-slate-500">
                    {user?.role || "Administrator"} ·{" "}
                    {user?.is_verified ? "Terverifikasi" : "Belum Verifikasi"}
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
                      style={{ backgroundColor: activeTheme?.accentSoft }}
                      className="border-b border-slate-100 p-4"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            style={{ backgroundColor: activeTheme?.primary }}
                            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-bold text-white shadow-xs"
                          >
                            {(user?.full_name || user?.name || "A")
                              .charAt(0)
                              .toUpperCase()}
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
                          {activeTheme?.name}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        {themeList.map((theme) => {
                          const isSelected = themeKey === theme.id;
                          return (
                            <button
                              key={theme.id}
                              type="button"
                              onClick={() => onSelectTheme(theme.id)}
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
                              <ShieldCheck
                                size={17}
                                className="text-emerald-600 shrink-0"
                              />
                            ) : (
                              <ShieldAlert
                                size={17}
                                className="text-amber-600 shrink-0"
                              />
                            )}
                            <div>
                              <p className="text-xs font-bold text-slate-800">
                                {user?.is_verified
                                  ? "Akun Terverifikasi"
                                  : "Verifikasi Akun Admin"}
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
                            onClick={onOpenVerification}
                            style={{
                              backgroundColor: user?.is_verified
                                ? "#10B981"
                                : activeTheme?.primary,
                            }}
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
                          onMenuClick("settings");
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
                          onMenuClick("account");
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
                        onClick={onOpenVerification}
                        className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        <KeyRound size={16} className="text-slate-500" />
                        <span>Status Keamanan & Verifikasi</span>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={onLogout}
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

        {/* PAGE CONTENT */}
        <div className="flex-1 overflow-y-auto p-5 md:p-7">{children}</div>
      </div>
    </div>
  );
}