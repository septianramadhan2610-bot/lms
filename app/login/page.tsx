"use client";

import { FormEvent, useState } from "react";

export default function LoginPage() {
  const [role, setRole] = useState("SEMUA ROLE");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setError("");
    setLoading(true);

    console.log("DATA DARI FORM:", {
      email,
      password,
      role,
      remember,
    });

    try {
      const response = await fetch("/api/test-db/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          emailOrUsername: email.trim(),
          password: password,
          role: role,
          remember: remember,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Email atau password salah.");
        return;
      }

      console.log("LOGIN BERHASIL:", data);

      if (data.user?.role === "ADMIN") {
        window.location.href = "/admin";
      } else if (data.user?.role === "GURU") {
        window.location.href = "/guru";
      } else if (data.user?.role === "MURID") {
        window.location.href = "/murid";
      } else if (data.user?.role === "KURIKULUM") {
        window.location.href = "/kurikulum";
      } else if (data.user?.role === "KEPSEK") {
        window.location.href = "/kepsek";
      }
    } catch (error) {
      console.error("LOGIN ERROR:", error);
      setError("Tidak dapat terhubung ke server.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f5f5f7] p-0 sm:p-5 md:p-8">
      <div className="mx-auto flex min-h-screen max-w-[1180px] overflow-hidden bg-white shadow-2xl sm:min-h-[700px] sm:rounded-[4px]">

        {/* ================================================= */}
        {/* LEFT - LOGIN FORM */}
        {/* ================================================= */}

        <section className="flex w-full items-center justify-center bg-[#fafafa] px-8 py-12 sm:px-12 md:w-[50%] md:px-16 lg:px-20">

          <div className="w-full max-w-[370px]">

            {/* HEADER */}

            <div className="mb-7">
              <h1 className="text-[20px] font-bold tracking-tight text-[#222]">
                Selamat Datang Kembali
              </h1>

              <p className="mt-1 text-[11px] text-[#777]">
                Masuk ke portal akademik Anda dengan aman.
              </p>
            </div>

            {/* ERROR */}

            {error && (
              <div className="mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-[11px] text-red-600">
                {error}
              </div>
            )}

            <form
              onSubmit={handleLogin}
              className="space-y-[13px]"
            >

              {/* ROLE */}

              <div>
                <label className="mb-1.5 block text-[10px] font-medium text-[#555]">
                  Masuk Sebagai
                </label>

                <div className="relative">
                  <div className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#555]">
                    <svg
                      width="13"
                      height="13"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                    >
                      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                      <circle cx="9" cy="7" r="4" />
                      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                    </svg>
                  </div>

                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="h-[38px] w-full appearance-none rounded-[6px] border border-[#d8d8df] bg-[#f8f8fa] pl-9 pr-9 text-[11px] text-[#444] outline-none transition focus:border-[#8b4dff] focus:ring-2 focus:ring-[#8b4dff]/10"
                  >
                    <option value="SEMUA ROLE">
                      Deteksi Otomatis (Semua Role)
                    </option>
                    <option value="ADMIN">Admin</option>
                    <option value="GURU">Guru</option>
                    <option value="MURID">Murid</option>
                    <option value="KURIKULUM">Kurikulum</option>
                    <option value="KEPSEK">Kepala Sekolah</option>
                  </select>

                  <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#777]">
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path d="m6 9 6 6 6-6" />
                    </svg>
                  </div>
                </div>
              </div>

              {/* EMAIL */}

              <div>
                <label
                  htmlFor="email"
                  className="mb-1.5 block text-[10px] font-medium text-[#555]"
                >
                  Username atau Email
                </label>

                <div className="relative">
                  <div className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#777]">
                    <svg
                      width="13"
                      height="13"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                    >
                      <circle cx="12" cy="8" r="4" />
                      <path d="M4 21a8 8 0 0 1 16 0" />
                    </svg>
                  </div>

                  <input
                    id="email"
                    type="text"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@sekolah.id"
                    autoComplete="username"
                    required

                    className="h-[38px] w-full rounded-[6px] border border-[#d8d8df] bg-[#f8f8fa] pl-9 pr-3 text-[11px] text-[#333] outline-none transition placeholder:text-[#aaa] focus:border-[#8b4dff] focus:ring-2 focus:ring-[#8b4dff]/10"
                  />
                </div>
              </div>

              {/* PASSWORD */}

              <div>
                <label
                  htmlFor="password"
                  className="mb-1.5 block text-[10px] font-medium text-[#555]"
                >
                  Password
                </label>

                <div className="relative">
                  <div className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#777]">
                    <svg
                      width="13"
                      height="13"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                    >
                      <rect
                        x="3"
                        y="11"
                        width="18"
                        height="10"
                        rx="2"
                      />
                      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                    </svg>
                  </div>

                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    autoComplete="current-password"
                    required
                    className="h-[38px] w-full rounded-[6px] border border-[#d8d8df] bg-[#f8f8fa] pl-9 pr-10 text-[11px] text-[#333] outline-none transition placeholder:text-[#aaa] focus:border-[#8b4dff] focus:ring-2 focus:ring-[#8b4dff]/10"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#777] transition hover:text-[#7c3aed]"
                    aria-label={
                      showPassword
                        ? "Sembunyikan password"
                        : "Tampilkan password"
                    }
                  >
                    {showPassword ? (
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                      >
                        <path d="M3 3l18 18" />
                        <path d="M10.58 10.58a2 2 0 0 0 2.83 2.83" />
                        <path d="M9.88 5.09A10.94 10.94 0 0 1 12 5c7 0 10 7 10 7a18.5 18.5 0 0 1-3.16 4.19" />
                        <path d="M6.61 6.61C3.86 8.45 2 12 2 12a18.5 18.5 0 0 0 5.35 5.23A10.94 10.94 0 0 0 12 19c1.61 0 3.12-.34 4.47-.94" />
                      </svg>
                    ) : (
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                      >
                        <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              {/* OPTIONS */}

              <div className="flex items-center justify-between pt-1">

                <label className="flex cursor-pointer items-center gap-2 text-[10px] text-[#666]">
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                    className="h-3 w-3 rounded border-[#ccc] accent-[#8b4dff]"
                  />

                  Ingat Saya
                </label>

                <button
                  type="button"
                  className="text-[10px] font-semibold text-[#833cff] transition hover:text-[#6d28d9]"
                >
                  Lupa Password?
                </button>

              </div>

              {/* LOGIN BUTTON */}

              <button
                type="submit"
                disabled={loading}
                className="mt-1 flex h-[38px] w-full items-center justify-center gap-2 rounded-[6px] bg-[#9147ff] text-[11px] font-semibold text-white shadow-sm transition hover:bg-[#8035ef] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                    Memproses...
                  </>
                ) : (
                  <>
                    Masuk
                    <span className="text-[13px]">↪</span>
                  </>
                )}
              </button>

            </form>

            {/* DIVIDER */}

            <div className="my-3 border-t border-[#dedee3]" />

            {/* FOOTER ICON */}

            <div className="flex justify-center">
              <div className="flex h-5 w-5 items-center justify-center text-[#888]">
                <svg
                  width="10"
                  height="10"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                >
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 8v4" />
                  <path d="M12 16h.01" />
                </svg>
              </div>
            </div>

          </div>
        </section>


        {/* ================================================= */}
        {/* RIGHT - SCHOOL IMAGE */}
        {/* ================================================= */}

        <section className="relative hidden w-[50%] overflow-hidden md:block">

          {/* Foto */}
          <img
            src="/school.jpg"
            alt="Gedung sekolah"
            className="absolute inset-0 h-full w-full object-cover"
          />

          {/* Overlay ungu */}
          <div className="absolute inset-0 bg-gradient-to-br from-[#6d3bd1]/80 via-[#7546d9]/55 to-[#8d54e8]/65 mix-blend-multiply" />

          {/* Lapisan warna tambahan */}
          <div className="absolute inset-0 bg-[#7c4de0]/20" />

          {/* Lingkaran dekorasi kanan atas */}
          <div className="absolute right-5 top-5 h-14 w-14 rounded-full border border-white/30" />

          <div className="absolute right-12 top-16 h-3 w-3 rounded-full bg-white/20" />

          {/* Lingkaran dekorasi bawah */}
          <div className="absolute bottom-8 left-8 h-20 w-20 rounded-full border border-white/10" />

          <div className="absolute bottom-20 left-20 h-3 w-3 rounded-full bg-white/20" />

        </section>

      </div>
    </main>
  );
}