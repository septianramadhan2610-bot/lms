"use client";

import { useEffect, useState } from "react";
import "./kurikulum.css";
import "./kurikulum-data.css";

type KurikulumPage = "Dashboard" | "Data Master" | "Kurikulum" | "Laporan" | "Pengaturan";
const dataCategories = ["Siswa", "Guru", "Kelas", "Mata Pelajaran"] as const;
type DataCategory = (typeof dataCategories)[number];
type MasterRecord = { id: string; name: string; detail: string; status: string };

const menu: KurikulumPage[] = ["Dashboard", "Data Master", "Kurikulum", "Laporan", "Pengaturan"];
const icons: Record<KurikulumPage, string> = {
  Dashboard: "▦", "Data Master": "▣", Kurikulum: "▤", Laporan: "▥", Pengaturan: "⚙",
};

const assessments = [
  ["Tugas Mandiri", "95%", "85%", "Lengkap", "green"],
  ["Ulangan Harian", "100%", "78.2", "Lengkap", "green"],
  ["UTS", "82%", "80.1", "Proses", "orange"],
];

export default function KurikulumPage() {
  const [active, setActive] = useState<KurikulumPage>("Dashboard");
  const [dataCategory, setDataCategory] = useState<DataCategory>("Siswa");
  const [masterRecords, setMasterRecords] = useState<MasterRecord[]>([]);
  const [dataCounts, setDataCounts] = useState({ students: 0, teachers: 0, classes: 0, subjects: 0 });
  const [dataLoading, setDataLoading] = useState(false);
  const [dataError, setDataError] = useState("");

  useEffect(() => {
    if (active !== "Dashboard" && active !== "Data Master") return;
    let cancelled = false;

    async function loadMasterData() {
      try {
        setDataLoading(true);
        setDataError("");
        const responses = await Promise.all(dataCategories.map((category) =>
          fetch(`/api/admin/data-master?category=${encodeURIComponent(category)}`, { cache: "no-store" })
        ));
        const results = await Promise.all(responses.map((response) => response.json()));
        if (responses.some((response) => !response.ok)
          || results.some((result) => !result.success || !Array.isArray(result.data))) {
          throw new Error("Gagal memuat Data Master sekolah.");
        }
        if (cancelled) return;
        const records = Object.fromEntries(dataCategories.map((category, index) => [category, results[index].data])) as Record<DataCategory, Array<{ _id: string; name: string; detail: string; status: string }>>;
        const countActive = (items: Array<{ status: string }>) => items.filter((item) => item.status === "Aktif").length;
        setDataCounts({
          students: countActive(records.Siswa),
          teachers: countActive(records.Guru),
          classes: countActive(records.Kelas),
          subjects: countActive(records["Mata Pelajaran"]),
        });
        const selected = records[dataCategory].map((item) => ({
          id: item._id,
          name: item.name,
          detail: item.detail,
          status: item.status,
        }));
        setMasterRecords(selected);
      } catch (error) {
        if (cancelled) return;
        console.error("Load Curriculum Master Data Error:", error);
        setDataError(error instanceof Error ? error.message : "Gagal memuat Data Master sekolah.");
      } finally {
        if (!cancelled) setDataLoading(false);
      }
    }

    loadMasterData();
    return () => { cancelled = true; };
  }, [active, dataCategory]);

  return (
    <main className="kur-app">
      <aside className="kur-sidebar">
        <div className="kur-brand">
          <div className="kur-brand-icon">C</div>
          <div><strong>Citra Negara</strong><small>Academic Core System</small></div>
        </div>
        <nav className="kur-nav" aria-label="Menu kurikulum">
          {menu.map((item) => (
            <button key={item} className={active === item ? "active" : ""} onClick={() => setActive(item)}>
              <span>{icons[item]}</span>{item}
            </button>
          ))}
        </nav>
        <button className="kur-logout" onClick={() => (window.location.href = "/login")}>↪ Keluar</button>
      </aside>

      <section className="kur-main">
        <header className="kur-header">
          <div className="kur-mobile-brand"><span>C</span><b>EduManage Pro</b></div>
          <div className="kur-header-search"><span>⌕</span><input placeholder="Cari data akademik..." /></div>
          <div className="kur-header-actions"><button>♧</button><div className="kur-grid-app">▦</div><div className="kur-profile">JD</div></div>
        </header>

        <div className="kur-content">
          {active === "Dashboard" ? (
            <>
              <div className="kur-title-row">
                <div><div className="kur-eyebrow">Kurikulum</div><h1>Dashboard Akademik</h1></div>
                <div className="kur-title-actions"><button className="kur-button light">⇩ Export Laporan</button><button className="kur-button">＋ Buat Jadwal</button></div>
              </div>

              <div className="kur-stats">
                <article className="kur-stat kur-achievement">
                  <span className="kur-stat-label">ACHIEVEMENT RATE</span>
                  <div><strong>82%</strong><small>▲ +4%</small></div>
                  <p>Progress kurikulum semester ini<br />melampaui target rata-rata periode.</p>
                </article>
                <article className="kur-stat"><span>♙</span><p>Total Guru</p><strong>{dataLoading ? "—" : dataCounts.teachers}</strong></article>
                <article className="kur-stat"><span>♧</span><p>Total Siswa</p><strong>{dataLoading ? "—" : dataCounts.students}</strong></article>
                <article className="kur-stat"><span>▣</span><p>Kelas Aktif</p><strong>{dataLoading ? "—" : dataCounts.classes}</strong></article>
                <article className="kur-stat"><span>▤</span><p>Mata Pelajaran</p><strong>{dataLoading ? "—" : dataCounts.subjects}</strong></article>
              </div>

              <div className="kur-dashboard-grid">
                <section className="kur-panel assessment">
                  <div className="kur-panel-head"><h2>▥&nbsp; Assessment Progress</h2><button>Lihat Detail</button></div>
                  <div className="kur-assessment-head"><span>KATEGORI PENILAIAN</span><span>PENCAPAIAN</span><span>STATUS</span><span>AKSI</span></div>
                  {assessments.map(([name, progress, , status, tone]) => (
                    <div className="kur-assessment-row" key={name}>
                      <div><strong>{name}</strong><small>Mingguan & Harian</small></div>
                      <div className="kur-progress-line"><i style={{ width: progress }} /></div>
                      <div><em className={`kur-status ${tone}`}>{status}</em></div>
                      <b>⋮</b>
                    </div>
                  ))}
                </section>

                <section className="kur-panel calendar">
                  <div className="kur-panel-head"><h2>▦&nbsp; Academic Calendar</h2></div>
                  <div className="kur-calendar-item"><div><span>OCT</span><strong>24</strong></div><div><b>Curriculum Coordination Meeting</b><small>Room A • 09:00 AM</small></div></div>
                  <div className="kur-calendar-item"><div><span>OCT</span><strong>28</strong></div><div><b>UTS Deadline</b><small>All Subjects • End of Day</small></div></div>
                  <div className="kur-calendar-item"><div><span>NOV</span><strong>02</strong></div><div><b>Teacher Training</b><small>Main Hall • 08:30 AM</small></div></div>
                  <button className="kur-full-button">Lihat Semua Kalender</button>
                </section>
              </div>

              <section className="kur-panel quick-access">
                <h2>Akses Cepat</h2>
                <div className="kur-quick-grid">
                  <button onClick={() => setActive("Data Master")}><i>♙</i><span><b>Data Guru</b><small>142 Pengajar Aktif</small></span></button>
                  <button onClick={() => setActive("Data Master")}><i>♧</i><span><b>Data Siswa</b><small>Pendaftaran & Mutasi</small></span></button>
                  <button onClick={() => setActive("Data Master")}><i>▣</i><span><b>Data Kelas</b><small>Plotting & Penjadwalan</small></span></button>
                  <button onClick={() => setActive("Kurikulum")}><i>▤</i><span><b>Kurikulum</b><small>RPP, Silabus & Modul</small></span></button>
                </div>
              </section>
            </>
          ) : active === "Laporan" ? (
            <>
              <div className="kur-title-row"><div><div className="kur-eyebrow">Reports</div><h1>Laporan Akademik</h1><p>Ringkasan performa kurikulum dan evaluasi guru periode semester ganjil.</p></div><button className="kur-button">⇩ Export All Data</button></div>
              <div className="kur-report-grid">
                <section className="kur-panel report-chart"><div className="kur-panel-head"><h2>Rata-rata Nilai per Mata Pelajaran</h2></div><div className="kur-bars">{[["Matematika",86],["Fisika",82],["B. Inggris",90],["Kimia",78],["B. Indo",88],["Sejarah",84]].map(([label,value]) => <div key={String(label)}><i style={{height:`${Number(value)*1.25}px`}}/><span>{label}</span></div>)}</div></section>
                <div className="kur-report-cards"><article><b>♙</b><p>Nilai Akhir<br />Angkatan</p><strong>Laporan setiap angkatan.</strong></article><article><b>▥</b><p>Performa Guru</p><strong>Evaluasi mengajar guru.</strong></article><article><b>⚑</b><p>Ketercapaian<br />Kurikulum</p><strong>82% target tercapai.</strong></article><article><b>▦</b><p>Sebaran Nilai</p><strong>Analisis siswa.</strong></article></div>
              </div>
              <section className="kur-panel report-table"><div className="kur-panel-head"><h2>Laporan Terbaru</h2><button>Filter by Date ≡</button></div><div className="kur-report-head"><span>NAMA LAPORAN</span><span>JENIS</span><span>TANGGAL</span><span>STATUS</span><span>AKSI</span></div>{[["Laporan Semester Ganjil XII IPA 1","Nilai Akhir","12 Des 2023","Finalized"],["Evaluasi Guru Pengampu Fisika","Performa Guru","10 Des 2023","Finalized"],["Analisis Capaian RPP Matematika","Kurikulum","08 Des 2023","In Review"],["Grafik Sebaran Nilai Try Out 2","Sebaran","05 Des 2023","Finalized"]].map(r=><div className="kur-report-row" key={r[0]}><b>{r[0]}</b><span>{r[1]}</span><span>{r[2]}</span><em className={r[3]==="Finalized"?"green":"orange"}>{r[3]}</em><b>◉ &nbsp;⇩</b></div>)}</section>
            </>
          ) : active === "Pengaturan" ? (
            <>
              <div className="kur-title-row"><div><div className="kur-eyebrow">Settings</div><h1>Pengaturan Kurikulum</h1></div></div>
              <div className="kur-settings-grid"><section className="kur-panel"><h2>Profil Akun</h2><div className="kur-settings-profile"><div>JD</div><div><b>Dr. Jane Doe, M.Ed.</b><small>jane.doe@citrasekolah.id</small></div></div><button className="kur-full-button">Edit Profil Lengkap</button></section><section className="kur-panel"><h2>Academic Structure</h2><label>Tahun Akademik<select><option>2023/2024</option><option>2024/2025</option></select></label><label>Status Semester<button className="kur-toggle on"><i /></button></label><h3>GRADING SCALE DEFINITIONS</h3><div className="kur-grades"><div><b>A</b><span>90 - 100</span><em>Sangat Baik</em></div><div><b>B</b><span>80 - 89</span><em>Baik</em></div><div><b>C</b><span>70 - 79</span><em>Cukup</em></div></div></section><section className="kur-panel kur-security"><h2>Security & Access</h2><div><p><b>Two-Factor Authentication</b><small>Aktifkan verifikasi tambahan.</small></p><button>Enable 2FA</button></div><div><p><b>Change Password</b><small>Perbarui kata sandi.</small></p><button>Update Key</button></div></section></div>
            </>
          ) : active === "Data Master" ? (
            <section className="kur-panel kur-master-panel">
              <div className="kur-panel-head"><div><h2>Data Master Sekolah</h2><p>Data kelas dan siswa yang dipakai bersama seluruh role.</p></div><b>{dataLoading ? "…" : `${masterRecords.filter((record) => record.status === "Aktif").length} aktif`}</b></div>
              <div className="kur-master-tabs">{dataCategories.map((category) => <button type="button" className={dataCategory === category ? "active" : ""} key={category} onClick={() => setDataCategory(category)}>{category}</button>)}</div>
              {dataError && <p className="kur-master-error" role="alert">{dataError}</p>}
              <div className="kur-report-head kur-master-row"><span>Nama</span><span>{dataCategory === "Siswa" ? "Kelas" : dataCategory === "Guru" ? "Mata Pelajaran" : dataCategory === "Kelas" ? "Wali Kelas" : "Kode Mapel"}</span><span>Status</span></div>
              {masterRecords.map((record) => <div className="kur-report-row kur-master-row" key={record.id}><b>{record.name}</b><span>{record.detail || "—"}</span><em className={record.status === "Aktif" ? "green" : "orange"}>{record.status}</em></div>)}
              {dataLoading && <p className="kur-master-empty">Memuat Data Master…</p>}
              {!dataLoading && !dataError && masterRecords.length === 0 && <p className="kur-master-empty">Belum ada data pada kategori ini.</p>}
            </section>
          ) : (
            <section className="kur-placeholder"><div className="kur-placeholder-icon">▤</div><h1>Manajemen Kurikulum</h1><p>Kelola RPP, silabus, modul, dan struktur mata pelajaran.</p><button className="kur-button" onClick={() => setActive("Dashboard")}>Kembali ke Dashboard</button></section>
          )}
        </div>
      </section>

      <nav className="kur-mobile-nav">{menu.slice(0,4).map(item => <button key={item} className={active===item?"active":""} onClick={()=>setActive(item)}><span>{icons[item]}</span>{item}</button>)}</nav>
    </main>
  );
}
