"use client";

import { useState } from "react";
import "./guru.css";

type GuruPage = "Dashboard" | "Kelas Saya" | "Materi" | "Tugas" | "Nilai" | "Pengaturan";

const menu: GuruPage[] = ["Dashboard", "Kelas Saya", "Materi", "Tugas", "Nilai", "Pengaturan"];

const icons: Record<GuruPage, string> = {
    Dashboard: "▦",
    "Kelas Saya": "▣",
    Materi: "▤",
    Tugas: "✓",
    Nilai: "▥",
    Pengaturan: "⚙",
};

export default function GuruDashboard() {
    const [active, setActive] = useState<GuruPage>("Dashboard");

    function logout() {
        window.location.href = "/login";
    }

    return (
        <main className="guru-shell">
            <aside className="guru-sidebar">
                <div className="guru-brand">
                    <div className="guru-brand-icon">C</div>
                    <div>
                        <strong>Citra Negara</strong>
                        <small>Education Management</small>
                    </div>
                </div>

                <nav className="guru-nav" aria-label="Menu guru">
                    {menu.map((item) => (
                        <button
                            key={item}
                            className={active === item ? "active" : ""}
                            onClick={() => setActive(item)}
                        >
                            <span className="symbol">{icons[item]}</span>
                            <span>{item}</span>
                        </button>
                    ))}
                </nav>

                <div className="guru-sidebar-bottom">
                    <div className="guru-user-mini">
                        <div className="guru-avatar">BS</div>
                        <div>
                            <strong>Budi Setiawan</strong>
                            <small>Guru Matematika</small>
                        </div>
                    </div>
                    <button className="guru-logout" onClick={logout}>↪ <span> Keluar</span></button>
                </div>
            </aside>

            <section className="guru-main">
                <header className="guru-header">
                    <div className="guru-header-user">
                        <span>♧</span>
                        <div className="guru-header-avatar">BS</div>
                        <strong>Budi Setiawan</strong>
                    </div>
                </header>

                <div className="guru-content">
                    <div className="guru-title-row">
                        <div>
                            <h1>{active === "Dashboard" ? "Dashboard Guru" : active}</h1>
                            <p>
                                {active === "Dashboard"
                                    ? "Kelola kelas, materi, tugas, dan nilai siswa Anda."
                                    : `Kelola data ${active.toLowerCase()} untuk pembelajaran.`}
                            </p>
                        </div>
                        {active === "Dashboard" && <button className="guru-primary">＋ Buat Tugas Baru</button>}
                    </div>

                    {active === "Dashboard" ? (
                        <>
                            <div className="guru-stats">
                                <div className="guru-stat">
                                    <div className="guru-stat-label">Kelas yang Diajar</div>
                                    <div className="guru-stat-value blue">5</div>
                                    <div className="guru-stat-note">142 siswa aktif</div>
                                </div>
                                <div className="guru-stat">
                                    <div className="guru-stat-label">Tugas Aktif</div>
                                    <div className="guru-stat-value">12</div>
                                    <div className="guru-stat-note">3 perlu diperiksa</div>
                                </div>
                                <div className="guru-stat">
                                    <div className="guru-stat-label">Materi Terpublikasi</div>
                                    <div className="guru-stat-value">28</div>
                                    <div className="guru-stat-note">4 materi baru bulan ini</div>
                                </div>
                            </div>

                            <div className="guru-grid">
                                <div className="guru-panel">
                                    <div className="guru-panel-head">
                                        <h2>Kelas Aktif</h2>
                                        <button className="guru-link">Lihat semua</button>
                                    </div>
                                    <div className="guru-course-list">
                                        <div className="guru-course">
                                            <div className="guru-course-icon">M</div>
                                            <div>
                                                <strong>Matematika Wajib</strong>
                                                <small>Kelas 10-A · 28 siswa</small>
                                            </div>
                                            <div className="guru-course-status">
                                                <strong>7 tugas dikumpulkan</strong>
                                                <div className="guru-progress"><div style={{ width: "78%" }} /></div>
                                            </div>
                                        </div>
                                        <div className="guru-course">
                                            <div className="guru-course-icon">M</div>
                                            <div>
                                                <strong>Matematika Peminatan</strong>
                                                <small>Kelas 11-IPA · 26 siswa</small>
                                            </div>
                                            <div className="guru-course-status">
                                                <strong>5 tugas dikumpulkan</strong>
                                                <div className="guru-progress"><div style={{ width: "64%" }} /></div>
                                            </div>
                                        </div>
                                        <div className="guru-course">
                                            <div className="guru-course-icon">M</div>
                                            <div>
                                                <strong>Statistika Dasar</strong>
                                                <small>Kelas 12-IPA · 31 siswa</small>
                                            </div>
                                            <div className="guru-course-status">
                                                <strong>9 tugas dikumpulkan</strong>
                                                <div className="guru-progress"><div style={{ width: "86%" }} /></div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="guru-panel">
                                    <div className="guru-panel-head">
                                        <h2>Jadwal Hari Ini</h2>
                                        <button className="guru-link">▦</button>
                                    </div>
                                    <div className="guru-schedule">
                                        <div className="guru-schedule-item">
                                            <div className="guru-time">08:00<br />09:30</div>
                                            <div className="guru-line" />
                                            <div className="guru-schedule-info"><strong>Matematika Wajib</strong><small>Ruang 201 · Kelas 10-A</small></div>
                                        </div>
                                        <div className="guru-schedule-item">
                                            <div className="guru-time">10:00<br />11:30</div>
                                            <div className="guru-line" />
                                            <div className="guru-schedule-info"><strong>Matematika Peminatan</strong><small>Ruang 204 · Kelas 11-IPA</small></div>
                                        </div>
                                        <div className="guru-schedule-item">
                                            <div className="guru-time">13:00<br />14:30</div>
                                            <div className="guru-line" />
                                            <div className="guru-schedule-info"><strong>Statistika Dasar</strong><small>Ruang 202 · Kelas 12-IPA</small></div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="guru-panel guru-bottom">
                                <div className="guru-panel-head"><h2>Aktivitas Terbaru</h2></div>
                                <div className="guru-activity"><div className="guru-dot" /><div><strong>Tugas Statistika telah dikumpulkan 8 siswa</strong><small>12 menit yang lalu</small></div></div>
                                <div className="guru-activity"><div className="guru-dot" /><div><strong>Materi “Turunan Fungsi” telah dipublikasikan</strong><small>1 jam yang lalu</small></div></div>
                            </div>
                        </>
                    ) : (
                        <div className="guru-panel">
                            <div className="guru-panel-head">
                                <h2>{active}</h2>
                                <button className="guru-primary">＋ Tambah Baru</button>
                            </div>
                            <p style={{ color: "#667085", fontSize: 13 }}>Halaman {active.toLowerCase()} siap dikembangkan.</p>
                        </div>
                    )}
                </div>
            </section>
        </main>
    );
}
