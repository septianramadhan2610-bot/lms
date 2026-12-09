"use client";

import { useState } from "react";
import "./murid.css";

type StudentPage = "Beranda" | "Kursus" | "Tugas" | "Nilai" | "Profil";

const menu: StudentPage[] = ["Beranda", "Kursus", "Tugas", "Nilai", "Profil"];
const icons: Record<StudentPage, string> = { Beranda: "▦", Kursus: "▤", Tugas: "▣", Nilai: "▥", Profil: "♙" };

export default function StudentDashboard() {
  const [active, setActive] = useState<StudentPage>("Beranda");

  function logout() {
    window.location.href = "/login";
  }

  const subjects = [
    { icon: "Σ", name: "Matematika Diskrit", detail: "Dr. Aris Sulistyo · 3 SKS", tugas: "92", uts: "88", uas: "95", akhir: "A" },
    { icon: "‹/›", name: "Algoritma & Pemrograman", detail: "Ibu Maya Rumias · 4 SKS", tugas: "85", uts: "90", uas: "82", akhir: "A-" },
    { icon: "◉", name: "Basis Data Lanjut", detail: "Bpk. Hendra · 3 SKS", tugas: "78", uts: "75", uas: "80", akhir: "B+" },
    { icon: "◎", name: "Bahasa Inggris Teknik", detail: "Ms. Clara · 2 SKS", tugas: "95", uts: "98", uas: "94", akhir: "A" },
  ];

  return (
    <main className="murid-app">
      <aside className="murid-desktop-sidebar">
        <div className="murid-sidebar-user">
          <div className="murid-sidebar-avatar">BS</div>
          <div><strong>Budi Santoso</strong><small>Siswa Kelas 10-A</small></div>
        </div>
        <nav className="murid-side-nav">
          {menu.map((item) => (
            <button key={item} className={active === item ? "active" : ""} onClick={() => setActive(item)}>
              <span className="symbol">{icons[item]}</span>{item}
            </button>
          ))}
        </nav>
        <button className="murid-side-nav" onClick={logout} style={{ marginTop: "auto", border: 0, background: "transparent", color: "#667085", height: 42 }}>
          ↪ Keluar
        </button>
        <div className="murid-sidebar-foot">EDUMANAGE PRO V1.0.4</div>
      </aside>

      <section className="murid-main">
        <header className="murid-header">
          <div className="murid-header-inner">
            <div className="murid-brand">Sistem Akademik</div>
            <div className="murid-actions"><span className="murid-bell">♧</span><div className="murid-header-avatar">BS</div></div>
          </div>
        </header>

        <div className="murid-content">
          {active === "Beranda" ? (
            <>
              <div className="murid-dashboard-head">
                <div className="murid-title">
                  <div className="murid-title-eyebrow">Hasil Studi</div>
                  <h1>Semester Ganjil 2023</h1>
                </div>
                <button className="murid-download">↓ Download Report</button>
              </div>

              <div className="murid-stats">
                <div className="murid-card murid-prestasi">
                  <div className="murid-prestasi-head">
                    <div><strong>Indeks Prestasi</strong><small>Tren perkembangan nilai 4 semester terakhir</small></div>
                    <div className="murid-index"><strong>3.82</strong><small>-0.10 dari semester lalu</small></div>
                  </div>
                  <div className="murid-chart">
                    {[45, 58, 52, 68, 64, 78].map((height, index) => (
                      <div key={index} style={{ width: "14%", height, background: index === 3 ? "#155eef" : "#edf2fa", borderRadius: "5px 5px 0 0", maxHeight: 70 }} />
                    ))}
                  </div>
                  <div className="murid-chart-labels"><span>Smt 1</span><span>Smt 2</span><span>Smt 3</span><span>Smt 4</span></div>
                </div>
                <div className="murid-mini-stats">
                  <div className="murid-mini blue"><small>SKS Diambil</small><strong>24</strong></div>
                  <div className="murid-mini teal"><small>Peringkat Kelas</small><strong>05/32</strong></div>
                </div>
              </div>

              <div className="murid-card murid-grade-card">
                <div className="murid-panel-head"><h2>Detail Nilai Matakuliah</h2><button className="murid-filter">≡ Urutkan</button></div>
                <div className="murid-grade-table">
                  <div className="murid-grade-row header"><div>Mata Pelajaran</div><div>Tugas</div><div>UTS</div><div>UAS</div><div>Nilai Akhir</div></div>
                  {subjects.map((subject) => (
                    <div className="murid-grade-row" key={subject.name}>
                      <div className="murid-subject"><div className="murid-subject-icon">{subject.icon}</div><div><strong>{subject.name}</strong><small>{subject.detail}</small></div></div>
                      <div className="murid-grade">{subject.tugas}</div><div className="murid-grade">{subject.uts}</div><div className="murid-grade">{subject.uas}</div><div><span className="grade-badge">{subject.akhir}</span></div>
                    </div>
                  ))}
                </div>
                <div className="murid-view-all">Lihat Semua Riwayat Nilai</div>
              </div>

              <div className="murid-quick">
                <div className="murid-card murid-quick-card"><div className="murid-quick-icon">?</div><div><strong>Butuh Klarifikasi Nilai?</strong><p>Ajukan pengajuan nilai melalui sistem banding nilai.</p></div></div>
                <div className="murid-card murid-quick-card"><div className="murid-quick-icon">▤</div><div><strong>Transkrip Akademik</strong><p>Akses transkrip lengkap dari semester pertama.</p></div></div>
              </div>
            </>
          ) : (
            <div className="murid-card murid-empty">
              <h2>{active}</h2>
              <p>Halaman {active.toLowerCase()} siap dikembangkan untuk siswa.</p>
            </div>
          )}
        </div>
      </section>

      <nav className="murid-mobile-nav">
        {menu.map((item) => (
          <button key={item} className={active === item ? "active" : ""} onClick={() => setActive(item)}>
            <span className="murid-nav-symbol">{icons[item]}</span><span>{item}</span>
          </button>
        ))}
      </nav>
    </main>
  );
}
