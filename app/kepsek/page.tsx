"use client";

import { useEffect, useMemo, useState } from "react";
import "./kepsek.css";
import "./kepsek-data.css";

const menu = ["Dashboard", "Data Master", "Kurikulum", "Laporan", "Pengaturan"];
const dataCategories = ["Siswa", "Guru", "Kelas", "Mata Pelajaran"] as const;
type DataCategory = (typeof dataCategories)[number];
type MasterRecord = { id: string; name: string; detail: string; status: string };

const icons: Record<string, string> = {
  Dashboard: "▦",
  "Data Master": "▣",
  Kurikulum: "▤",
  Laporan: "▥",
  Pengaturan: "⚙",
};

export default function KepsekPage() {
  const [active, setActive] = useState("Dashboard");
  const [masterCategory, setMasterCategory] = useState<DataCategory>("Siswa");
  const [masterRecords, setMasterRecords] = useState<MasterRecord[]>([]);
  const [schoolCounts, setSchoolCounts] = useState({ students: 0, teachers: 0, classes: 0 });
  const [masterLoading, setMasterLoading] = useState(false);
  const [masterError, setMasterError] = useState("");

  useEffect(() => {
    if (active !== "Dashboard" && active !== "Data Master") return;
    let cancelled = false;

    async function loadSchoolData() {
      try {
        setMasterLoading(true);
        setMasterError("");
        const [studentResponse, teacherResponse, classResponse, selectedResponse] = await Promise.all([
          fetch("/api/admin/data-master?category=Siswa", { cache: "no-store" }),
          fetch("/api/admin/data-master?category=Guru", { cache: "no-store" }),
          fetch("/api/admin/data-master?category=Kelas", { cache: "no-store" }),
          fetch(`/api/admin/data-master?category=${encodeURIComponent(masterCategory)}`, { cache: "no-store" }),
        ]);
        const [studentResult, teacherResult, classResult, selectedResult] = await Promise.all([
          studentResponse.json(),
          teacherResponse.json(),
          classResponse.json(),
          selectedResponse.json(),
        ]);
        if ([studentResponse, teacherResponse, classResponse, selectedResponse].some((response) => !response.ok)
          || [studentResult, teacherResult, classResult, selectedResult].some((result) => !result.success || !Array.isArray(result.data))) {
          throw new Error("Gagal memuat data sekolah dari Data Master.");
        }
        if (cancelled) return;
        const countActive = (items: Array<{ status: string }>) => items.filter((item) => item.status === "Aktif").length;
        setSchoolCounts({
          students: countActive(studentResult.data),
          teachers: countActive(teacherResult.data),
          classes: countActive(classResult.data),
        });
        setMasterRecords(selectedResult.data.map((item: { _id: string; name: string; detail: string; status: string }) => ({
          id: item._id,
          name: item.name,
          detail: item.detail,
          status: item.status,
        })));
      } catch (error) {
        if (cancelled) return;
        console.error("Load Principal School Data Error:", error);
        setMasterError(error instanceof Error ? error.message : "Gagal memuat data sekolah.");
      } finally {
        if (!cancelled) setMasterLoading(false);
      }
    }

    loadSchoolData();
    return () => { cancelled = true; };
  }, [active, masterCategory]);

  const activeMasterCount = useMemo(() => masterRecords.filter((record) => record.status === "Aktif").length, [masterRecords]);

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
                  <div className="kepsek-kpi-content"><div><span>Siswa Aktif</span><b>{masterLoading ? "—" : schoolCounts.students}</b></div><small>Data Master sekolah</small></div>
                  <div className="kepsek-progress"><i style={{ width: `${Math.min(schoolCounts.students, 100)}%` }} /></div>
                </article>
                <article className="kepsek-kpi purple">
                  <div className="kepsek-kpi-icon">◎</div>
                  <div className="kepsek-kpi-content"><div><span>Guru Aktif</span><b>{masterLoading ? "—" : schoolCounts.teachers}</b></div><small>Data Master sekolah</small></div>
                  <div className="kepsek-progress"><i style={{ width: `${Math.min(schoolCounts.teachers, 100)}%` }} /></div>
                </article>
                <article className="kepsek-kpi teal">
                  <div className="kepsek-kpi-icon">▤</div>
                  <div className="kepsek-kpi-content"><div><span>Kelas Aktif</span><b>{masterLoading ? "—" : schoolCounts.classes}</b></div><small>Data Master sekolah</small></div>
                  <div className="kepsek-progress"><i style={{ width: `${Math.min(schoolCounts.classes, 100)}%` }} /></div>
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
          ) : active === "Data Master" ? (
            <section className="kepsek-panel">
              <div className="kepsek-panel-head">
                <div><h2>Data Master Sekolah</h2><p>Data bersama yang digunakan Administrator, Guru, dan Siswa.</p></div>
                <strong>{masterLoading ? "…" : `${activeMasterCount} aktif`}</strong>
              </div>
              <nav className="kepsek-master-tabs" aria-label="Kategori Data Master">
                {dataCategories.map((category) => (
                  <button type="button" className={masterCategory === category ? "active" : ""} key={category} onClick={() => setMasterCategory(category)}>{category}</button>
                ))}
              </nav>
              {masterError && <p className="kepsek-master-error" role="alert">{masterError}</p>}
              <div className="kepsek-master-table">
                <div className="kepsek-master-row heading"><b>Nama</b><b>{masterCategory === "Siswa" ? "Kelas" : masterCategory === "Guru" ? "Mata Pelajaran" : masterCategory === "Kelas" ? "Wali Kelas" : "Kode Mapel"}</b><b>Status</b></div>
                {masterRecords.map((record) => (
                  <div className="kepsek-master-row" key={record.id}>
                    <b>{record.name}</b><span>{record.detail || "—"}</span><span className={record.status === "Aktif" ? "active" : "inactive"}>{record.status}</span>
                  </div>
                ))}
                {!masterLoading && !masterError && masterRecords.length === 0 && <p className="kepsek-master-empty">Belum ada data pada kategori ini.</p>}
                {masterLoading && <p className="kepsek-master-empty">Memuat data sekolah…</p>}
              </div>
            </section>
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
