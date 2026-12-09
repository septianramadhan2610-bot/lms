"use client";

import { useState } from "react";
import "./kepsek.css";

const menu = ["Dashboard", "Data Master", "Kurikulum", "Laporan", "Pengaturan"];

const icons: Record<string, string> = {
  Dashboard: "▦",
  "Data Master": "▣",
  Kurikulum: "▤",
  Laporan: "▥",
  Pengaturan: "⚙",
};

export default function KepsekPage() {
  const [active, setActive] = useState("Dashboard");

  function logout() {
    window.location.href = "/login";
  }

  return (
    <main className="kepsek-app">
      <aside className="kepsek-sidebar">
        <div className="kepsek-brand">
          <div className="kepsek-brand-mark">C</div>
          <div>
            <strong>Citra Negara</strong>
            <small>Education Management</small>
          </div>
        </div>

        <nav className="kepsek-nav">
          {menu.map((item) => (
            <button
              key={item}
              className={active === item ? "active" : ""}
              onClick={() => setActive(item)}
            >
              <span>{icons[item]}</span>
              {item}
            </button>
          ))}
        </nav>

        <div className="kepsek-sidebar-bottom">
          <div className="kepsek-mini-profile">
            <div className="kepsek-avatar">DS</div>
            <div>
              <strong>Drs. Ahmad S</strong>
              <small>Kepala Sekolah</small>
            </div>
          </div>
          <button className="kepsek-logout" onClick={logout}>↪ <span>Keluar</span></button>
        </div>
      </aside>

      <section className="kepsek-main">
        <header className="kepsek-header">
          <div className="kepsek-mobile-brand">
            <div className="kepsek-brand-mark">C</div>
            <strong>Citra Negara</strong>
          </div>
          <div className="kepsek-breadcrumb"><span>Kepala Sekolah</span><i>/</i><b>{active}</b></div>
          <div className="kepsek-header-actions">
            <button aria-label="Bantuan">ⓘ</button>
            <button className="kepsek-bell" aria-label="Notifikasi">♧<i /></button>
            <div className="kepsek-header-profile"><div className="kepsek-avatar small">DS</div><span>Drs. Ahmad S</span><b>⌄</b></div>
          </div>
        </header>

        <div className="kepsek-content">
          {active === "Dashboard" ? (
            <>
              <div className="kepsek-title-row">
                <div>
                  <h1>Ringkasan Sekolah</h1>
                  <p>Laporan performa akademik real-time hari ini.</p>
                </div>
                <button className="kepsek-primary">⇩ Export Data</button>
              </div>

              <div className="kepsek-kpi-grid">
                <article className="kepsek-kpi blue">
                  <div className="kepsek-kpi-icon">♙</div>
                  <div className="kepsek-kpi-content"><div><span>Presensi Siswa</span><b>94.2%</b></div><small>+1.2% dari kemarin</small></div>
                  <div className="kepsek-progress"><i style={{ width: "94.2%" }} /></div>
                </article>
                <article className="kepsek-kpi purple">
                  <div className="kepsek-kpi-icon">◎</div>
                  <div className="kepsek-kpi-content"><div><span>Rata-rata UN</span><b>86.5</b></div><small>Target: 85.0%</small></div>
                  <div className="kepsek-progress"><i style={{ width: "86.5%" }} /></div>
                </article>
                <article className="kepsek-kpi teal">
                  <div className="kepsek-kpi-icon">▤</div>
                  <div className="kepsek-kpi-content"><div><span>Materi Selesai</span><b>78%</b></div><small>Semester Ganjil</small></div>
                  <div className="kepsek-progress"><i style={{ width: "78%" }} /></div>
                </article>
              </div>

              <div className="kepsek-top-grid">
                <section className="kepsek-panel semester">
                  <div className="kepsek-panel-head"><h2>Semester Performance Stats</h2><button>Detail Report</button></div>
                  <div className="kepsek-table-head"><span>SUBJECT</span><span>AVG.<br />SCORE</span><span>PROGRESSION</span><span>STATUS</span></div>
                  <div className="kepsek-subject-row"><b><i className="subject blue">▦</i>Mathematics</b><strong>88.4</strong><span>↗&nbsp; High</span><em className="status on">On Target</em></div>
                  <div className="kepsek-subject-row"><b><i className="subject purple">◎</i>English</b><strong>84.2</strong><span>→&nbsp; Stable</span><em className="status avg">Average</em></div>
                  <div className="kepsek-subject-row"><b><i className="subject red">A</i>Physics</b><strong>79.8</strong><span className="review">↘&nbsp; Review Needed</span><em className="status low">Low Priority</em></div>
                </section>

                <section className="kepsek-panel teacher">
                  <div className="kepsek-panel-head"><h2>Teacher Performance</h2><span className="count">48<br />Aktif</span></div>
                  {[
                    ["AS", "Dra. Siti Aminah", "Mathematics", "88%"],
                    ["AW", "Bpk. Andi Wijaya", "Physics", "92%"],
                    ["MS", "Ibu Maya Sari", "English", "85%"],
                  ].map(([initial, name, subject, score]) => (
                    <div className="kepsek-teacher" key={name}><div className="kepsek-teacher-avatar">{initial}</div><div><b>{name}</b><span>{subject}</span></div><strong>{score}</strong></div>
                  ))}
                  <button className="kepsek-full-button">Lihat Semua Guru</button>
                </section>
              </div>

              <div className="kepsek-bottom-grid">
                <section className="kepsek-announcement">
                  <div><h2>Pengumuman Terbaru</h2><p>Persiapan Ujian Akhir Semester (UAS) akan dimulai minggu depan. Mohon pastikan seluruh kurikulum sudah diinput ke dalam sistem.</p></div>
                  <div className="kepsek-announcement-actions"><button>Detail Pengumuman</button><button className="light">Arsip</button></div>
                </section>

                <section className="kepsek-panel agenda">
                  <div className="kepsek-panel-head"><h2>Agenda Sekolah</h2><span>▦</span></div>
                  <div className="kepsek-agenda-item"><div className="date">MEI<br /><b>15</b></div><div><strong>Rapat Koordinasi Guru</strong><small>Ruang Guru Utama • 09:00 WIB</small></div></div>
                  <div className="kepsek-agenda-item"><div className="date">MEI<br /><b>22</b></div><div><strong>Workshop Kurikulum Merdeka</strong><small>Aula Mini • 08:30 WIB</small></div></div>
                </section>
              </div>

              <section className="kepsek-panel verification">
                <h2>Data Siswa Terverifikasi</h2>
                <div><strong>1,142</strong><span>/1,200</span><b>95.1%</b></div>
                <div className="kepsek-progress dark"><i style={{ width: "95.1%" }} /></div>
                <p>Sebanyak 58 siswa masih dalam proses kelengkapan dokumen admin semester ini.</p>
              </section>
            </>
          ) : (
            <section className="kepsek-panel kepsek-placeholder">
              <div className="kepsek-placeholder-icon">{icons[active]}</div>
              <h1>{active}</h1>
              <p>Halaman {active.toLowerCase()} siap dikelola oleh Kepala Sekolah.</p>
              <button className="kepsek-primary" onClick={() => setActive("Dashboard")}>Kembali ke Dashboard</button>
            </section>
          )}
        </div>
      </section>

      <nav className="kepsek-mobile-nav">
        {menu.slice(0, 4).map((item) => (
          <button key={item} className={active === item ? "active" : ""} onClick={() => setActive(item)}><span>{icons[item]}</span>{item}</button>
        ))}
      </nav>
    </main>
  );
}
