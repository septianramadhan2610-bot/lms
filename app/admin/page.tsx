
"use client";

import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import "./admin.css";

type Page =
  | "Dashboard"
  | "Data Master"
  | "Kurikulum"
  | "Laporan"
  | "Pengaturan";

const attendance = [
  { month: "JAN", value: 62 },
  { month: "FEB", value: 78 },
  { month: "MAR", value: 48 },
  { month: "APR", value: 92 },
  { month: "MEI", value: 83 },
  { month: "JUN", value: 66 },
  { month: "JUL", value: 72 },
  { month: "AGU", value: 88 },
  { month: "SEP", value: 96 },
  { month: "OKT", value: 58 },
];

const reportBars = [
  { day: "Sen", value: 76 },
  { day: "Sel", value: 90 },
  { day: "Rab", value: 84 },
  { day: "Kam", value: 70 },
  { day: "Jum", value: 95 },
];

const competency = [
  {
    code: "SK1",
    title: "Sikap Spiritual",
    detail: "Capaian pembelajaran",
    subjects: 12,
    elements: 4,
  },
  {
    code: "SK3",
    title: "Pengetahuan",
    detail: "Capaian pembelajaran",
    subjects: 48,
    elements: 24,
  },
  {
    code: "SK4",
    title: "Keterampilan",
    detail: "Capaian pembelajaran",
    subjects: 36,
    elements: 18,
  },
];

const activities = [
  {
    color: "green",
    title: "Guru Baru Terdaftar",
    desc: "Admin menambahkan guru baru ke departemen matematika",
    time: "10 menit yang lalu",
    icon: "＋",
  },
  {
    color: "blue",
    title: "Subjek Diperbarui",
    desc: "Rencana pembelajaran untuk fisika telah dimodifikasi oleh kurikulum",
    time: "35 menit yang lalu",
    icon: "✎",
  },
  {
    color: "orange",
    title: "Penugasan Kembali Siswa",
    desc: "Sebanyak 12 siswa pindah dari kelas 10-A ke kelas 10-C",
    time: "1 jam yang lalu",
    icon: "↗",
  },
];

function Icon({ name }: { name: string }) {
  const icons: Record<string, string> = {
    Dashboard: "▦",
    "Data Master": "▣",
    Kurikulum: "▤",
    Laporan: "▥",
    Pengaturan: "⚙",
    Guru: "♙",
    Murid: "♧",
    Kelas: "▣",
    Mapel: "▤",
    bell: "♧",
    search: "⌕",
    plus: "+",
    upload: "↑",
    download: "↓",
    edit: "✎",
    eye: "◉",
    calendar: "▦",
    filter: "☷",
    logout: "↪",
  };

  return (
    <span className="cn-icon" aria-hidden="true">
      {icons[name] ?? "•"}
    </span>
  );
}

function Sidebar({
  active,
  onChange,
}: {
  active: Page;
  onChange: (p: Page) => void;
}) {
  const items: Page[] = [
    "Dashboard",
    "Data Master",
    "Kurikulum",
    "Laporan",
    "Pengaturan",
  ];

  return (
    <aside className="cn-sidebar">
      <div className="cn-brand">
        <div className="cn-brand-mark">C</div>
        <div>
          <strong>Citra Negara</strong>
          <small>Education Management</small>
        </div>
      </div>

      <div className="cn-side-label">MENU UTAMA</div>

      <nav className="cn-nav">
        {items.map((item) => (
          <button
            key={item}
            className={`cn-nav-item ${
              active === item ? "active" : ""
            }`}
            onClick={() => onChange(item)}
          >
            <Icon name={item} />
            <span>{item}</span>
          </button>
        ))}
      </nav>

      <div className="cn-sidebar-bottom">
        <div className="cn-admin-mini">
          <div className="cn-avatar">A</div>
          <div>
            <strong>Admin Utama</strong>
            <small>Administrator</small>
          </div>
        </div>

        <button
          className="cn-logout"
          onClick={() =>
            alert("Hubungkan tombol ini ke proses logout aplikasi.")
          }
        >
          <Icon name="logout" /> Keluar
        </button>

        <small className="cn-version">v1.0.4</small>
      </div>
    </aside>
  );
}

function Header({ title }: { title: Page }) {
  return (
    <header className="cn-header">
      <div className="cn-mobile-brand">
        <span className="cn-brand-mark">C</span>
        <b>Citra Negara</b>
      </div>

      <div className="cn-breadcrumb">
        <span>Administrator</span>
        <i>/</i>
        <b>{title}</b>
      </div>

      <div className="cn-header-actions">
        <button className="cn-icon-button" aria-label="Bantuan">
          ⓘ
        </button>

        <button
          className="cn-icon-button cn-notification"
          aria-label="Notifikasi"
        >
          ♧<em />
        </button>

        <div className="cn-header-user">
          <div className="cn-avatar">A</div>
          <span>Admin User</span>
          <b>⌄</b>
        </div>
      </div>
    </header>
  );
}

function SectionHeading({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="cn-section-heading">
      <div>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
      {action}
    </div>
  );
}

function Dashboard({ go }: { go: (p: Page) => void }) {
  const [range, setRange] = useState("Bulanan");

  const stats = [
    {
      title: "TOTAL MURID",
      value: "1,248",
      note: "+12% from last semester",
      icon: "♧",
      tone: "blue",
    },
    {
      title: "TOTAL GURU",
      value: "86",
      note: "Stable ratio (1:14)",
      icon: "♙",
      tone: "purple",
    },
    {
      title: "TOTAL KELAS",
      value: "42",
      note: "2 classes near capacity",
      icon: "▣",
      tone: "teal",
    },
  ];

  return (
    <>
      <section className="cn-welcome">
        <div>
          <h1>Selamat datang kembali, Admin.</h1>
          <p>
            Berikut adalah ringkasan performa dan data terkini dari seluruh
            unit pendidikan.
          </p>
        </div>

        <div className="cn-welcome-right">
          <span className="cn-live-dot" />
          Sistem Akademik Aktif
        </div>
      </section>

      <div className="cn-stat-grid cn-three">
        {stats.map((s) => (
          <article className="cn-stat-card" key={s.title}>
            <div className={`cn-stat-icon ${s.tone}`}>{s.icon}</div>
            <span className="cn-stat-watermark">{s.icon}</span>
            <p>{s.title}</p>
            <strong>{s.value}</strong>
            <small className={s.tone}>{s.note}</small>
          </article>
        ))}
      </div>

      <div className="cn-dashboard-grid">
        <section className="cn-panel cn-trend-panel">
          <div className="cn-panel-head">
            <div>
              <h2>Akademik Trend</h2>
              <p>Ringkasan perkembangan aktivitas akademik</p>
            </div>

            <select
              value={range}
              onChange={(e) => setRange(e.target.value)}
            >
              <option>Bulanan</option>
              <option>Mingguan</option>
              <option>Tahunan</option>
            </select>
          </div>

          <div className="cn-chart-wrap">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={attendance}
                margin={{ top: 8, right: 8, left: -22, bottom: 0 }}
              >
                <CartesianGrid
                  vertical={false}
                  stroke="#eef0f5"
                />
                <XAxis
                  dataKey="month"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: "#9aa0ae", fontSize: 10 }}
                />
                <YAxis hide domain={[0, 100]} />
                <Tooltip
                  formatter={(v) => [`${v}%`, "Kehadiran"]}
                />
                <Bar
                  dataKey="value"
                  radius={[4, 4, 0, 0]}
                  barSize={24}
                  fill="#d9e7ff"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="cn-panel cn-activity-panel">
          <div className="cn-panel-head">
            <div>
              <h2>Aktivitas Terbaru</h2>
              <p>Aktivitas penting di sistem</p>
            </div>
            <button className="cn-more">•••</button>
          </div>

          <div className="cn-activity-list">
            {activities.map((a, i) => (
              <div className="cn-activity" key={i}>
                <span className={`cn-activity-icon ${a.color}`}>
                  {a.icon}
                </span>
                <div>
                  <b>{a.title}</b>
                  <p>{a.desc}</p>
                  <small>{a.time}</small>
                </div>
              </div>
            ))}
          </div>

          <button
            className="cn-text-link"
            onClick={() => go("Laporan")}
          >
            Lihat Semua Aktivitas →
          </button>
        </section>
      </div>

      <section className="cn-panel cn-attendance-panel">
        <div className="cn-panel-head">
          <div>
            <h2>Distribusi Kehadiran (Bulanan)</h2>
            <p>Persentase kehadiran siswa sepanjang tahun</p>
          </div>

          <button
            className="cn-text-link"
            onClick={() => go("Laporan")}
          >
            Lihat laporan →
          </button>
        </div>

        <div className="cn-attendance-bars">
          {attendance.map((a) => (
            <div className="cn-attendance-col" key={a.month}>
              <div
                className="cn-attendance-bar"
                style={{ height: `${a.value}%` }}
              />
              <small>{a.month}</small>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

function DataMaster() {
  const cards = [
    {
      name: "Guru",
      count: "124",
      note: "+ 3 dari bulan lalu",
      icon: "♙",
      tone: "purple",
      button: "Kelola Guru",
    },
    {
      name: "Murid",
      count: "2,840",
      note: "+ 42 registrasi",
      icon: "♧",
      tone: "violet",
      button: "Kelola Murid",
    },
    {
      name: "Kelas",
      count: "86",
      note: "All rooms allocated",
      icon: "▣",
      tone: "teal",
      button: "Kelola Kelas",
    },
    {
      name: "Mapel",
      count: "42",
      note: "4 pending review",
      icon: "▤",
      tone: "blue",
      button: "Kelola Subjek",
    },
  ];

  return (
    <>
      <SectionHeading
        title="Data Master"
        subtitle="Kontrol terpusat untuk entitas dan catatan kelembagaan."
        action={
          <div className="cn-action-row">
            <button
              className="cn-button primary"
              onClick={() => alert("Hubungkan ke form tambah data.")}
            >
              ＋ Quick Add
            </button>
            <button
              className="cn-button light"
              onClick={() => alert("Hubungkan ke ekspor CSV.")}
            >
              ⇧ Export CSV
            </button>
          </div>
        }
      />

      <div className="cn-master-grid">
        {cards.map((c) => (
          <article
            className={`cn-master-card ${c.tone}`}
            key={c.name}
          >
            <div className="cn-master-top">
              <span className="cn-master-icon">{c.icon}</span>
              <span className="cn-pill">
                {c.name === "Guru"
                  ? "Aktif"
                  : c.name === "Murid"
                    ? "Pendaftaran"
                    : c.name === "Kelas"
                      ? "Kurikulum"
                      : "Mapel"}
              </span>
            </div>

            <h3>{c.name}</h3>
            <strong>{c.count}</strong>
            <small>{c.note}</small>

            <button
              onClick={() =>
                alert(
                  `Halaman pengelolaan ${c.name} akan dihubungkan ke modul CRUD.`
                )
              }
            >
              {c.button} →
            </button>
          </article>
        ))}
      </div>

      <section className="cn-panel cn-master-activity">
        <div className="cn-panel-head">
          <div>
            <h2>Daftar Aktivitas Terkini</h2>
            <p>Aktivitas terbaru dari seluruh data master</p>
          </div>
          <button className="cn-text-link">
            Lihat semua aktivitas
          </button>
        </div>

        {activities.map((a, i) => (
          <div className="cn-master-row" key={i}>
            <span className={`cn-activity-icon ${a.color}`}>
              {a.icon}
            </span>
            <div>
              <b>{a.title}</b>
              <p>{a.desc}</p>
            </div>
            <small>{a.time}</small>
          </div>
        ))}
      </section>

      <section className="cn-panel">
        <div className="cn-panel-head">
          <div>
            <h2>Distribusi Kehadiran (Bulanan)</h2>
            <p>Ringkasan kehadiran per bulan</p>
          </div>
        </div>

        <div className="cn-attendance-bars">
          {attendance.map((a) => (
            <div className="cn-attendance-col" key={a.month}>
              <div
                className="cn-attendance-bar"
                style={{ height: `${a.value}%` }}
              />
              <small>{a.month}</small>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

function Curriculum() {
  const [semester, setSemester] = useState(
    "Ganjil (2023 - 2024)"
  );
  const [query, setQuery] = useState("");

  const years = [
    {
      year: "2023 / 2024",
      status: "ACTIVE",
      curriculum: "Standard Curriculum (K-13)",
    },
    {
      year: "2022 / 2023",
      status: "ARCHIVED",
      curriculum: "Standard Curriculum (K-13)",
    },
    {
      year: "2024 / 2025",
      status: "DRAFT",
      curriculum: "Merdeka Belajar",
    },
  ];

  return (
    <>
      <SectionHeading
        title="Curriculum Management"
        subtitle="Define academic years, active semesters, and competency standards."
        action={
          <div className="cn-action-row">
            <button className="cn-button light">
              ⇧ Export Curriculum
            </button>
            <button className="cn-button primary">
              ＋ Upload New Guidelines
            </button>
          </div>
        }
      />

      <div className="cn-curriculum-layout">
        <section className="cn-panel">
          <div className="cn-panel-head">
            <div>
              <h2>▣ Active Academic Years</h2>
              <p>Daftar tahun ajaran dan kurikulum yang digunakan</p>
            </div>
            <button className="cn-text-link">＋ Add Year</button>
          </div>

          <div className="cn-table-scroll">
            <table className="cn-table">
              <thead>
                <tr>
                  <th>Academic Year</th>
                  <th>Status</th>
                  <th>Configuration</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {years.map((y) => (
                  <tr key={y.year}>
                    <td><b>{y.year}</b></td>
                    <td>
                      <span className={`cn-status ${y.status.toLowerCase()}`}>
                        {y.status}
                      </span>
                    </td>
                    <td>{y.curriculum}</td>
                    <td>
                      <button className="cn-table-action">◉</button>
                      <button className="cn-table-action">✎</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <div className="cn-curriculum-side">
          <section className="cn-panel">
            <div className="cn-panel-head">
              <div>
                <h2>▦ Semester Settings</h2>
                <p>Pengaturan semester aktif</p>
              </div>
            </div>

            <label className="cn-field-label">
              SEMESTER AKTIF
            </label>

            <select
              className="cn-select"
              value={semester}
              onChange={(e) => setSemester(e.target.value)}
            >
              <option>Ganjil (2023 - 2024)</option>
              <option>Genap (2023 - 2024)</option>
              <option>Ganjil (2024 - 2025)</option>
            </select>

            <div className="cn-progress-meta">
              <span>JUL 2023 - DEC 2023</span>
              <b>ACTIVE</b>
            </div>

            <div className="cn-progress">
              <span style={{ width: "68%" }} />
            </div>

            <p className="cn-muted-small">Ends in 24 days</p>

            <div className="cn-next-semester">
              <b>GENAP (EVEN)</b>
              <span>Jan 2024 - June 2024</span>
              <small>Status: Upcoming</small>
            </div>

            <button className="cn-button light full">
              Switch Semester Manual Mode
            </button>
          </section>

          <section className="cn-coverage">
            <small>CURRICULUM COVERAGE</small>
            <strong>92.4%</strong>
            <p>SK/KD mapped to assessments across all levels.</p>
          </section>
        </div>
      </div>

      <section className="cn-panel cn-competency">
        <div className="cn-panel-head">
          <div>
            <h2>▣ Competency Standards (SK/KD)</h2>
            <p>Standar kompetensi dan elemen pembelajaran</p>
          </div>

          <div className="cn-search">
            <input
              placeholder="Search competency code..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button>☷</button>
          </div>
        </div>

        <div className="cn-competency-grid">
          {competency
            .filter((c) =>
              `${c.code} ${c.title}`
                .toLowerCase()
                .includes(query.toLowerCase())
            )
            .map((c) => (
              <article className="cn-competency-card" key={c.code}>
                <div className="cn-competency-head">
                  <b>{c.code}</b>
                  <span>↗</span>
                </div>

                <h3>{c.title}</h3>
                <p>{c.detail}</p>

                <div className="cn-competency-meta">
                  <span>
                    Linked Subjects
                    <b>{c.subjects} Subjects</b>
                  </span>
                  <span>
                    KD Sub-units
                    <b>{c.elements} Elements</b>
                  </span>
                </div>

                <button className="cn-button light full">
                  View Details
                </button>
              </article>
            ))}
        </div>
      </section>

      <section className="cn-panel">
        <div className="cn-panel-head">
          <div>
            <h2>▣ Documented Guidelines</h2>
            <p>Dokumen panduan kurikulum</p>
          </div>
          <button className="cn-text-link">
            View All Archives
          </button>
        </div>

        <div className="cn-doc-grid">
          <div className="cn-doc">
            ▤
            <span>
              <b>Merdeka_Belajar_SMA_2024</b>
              <small>Updated 2 days ago · PDF · 4.2 MB</small>
            </span>
            <button>↓</button>
          </div>

          <div className="cn-doc">
            ▤
            <span>
              <b>Core_Mapping_V2.xlsx</b>
              <small>Uploaded 1 week ago · XLSX · 1.8 MB</small>
            </span>
            <button>↓</button>
          </div>
        </div>
      </section>
    </>
  );
}

function Reports() {
  const teachers = [
    ["Dr. Sarah Johnson", "Matematika Senior", "4.9"],
    ["Mr. David Chen", "Ilmu Fisika", "4.7"],
    ["Mrs. Elena Rodriguez", "Bahasa Inggris", "4.6"],
  ];

  const kpis = [
    ["♧", "RATA-RATA KEHADIRAN", "94.2%", "+2.4%", "green"],
    ["▤", "RATA-RATA NILAI", "3.62", "-0.5%", "purple"],
    ["☆", "PERINGKAT GURU", "4.8/5", "Stabil", "teal"],
    ["▣", "TINGKAT KELULUSAN", "88.5%", "12 TERLAMBAT", "red"],
  ];

  return (
    <>
      <SectionHeading
        title="Pusat Laporan"
        subtitle="Visualisasi performa akademik dan metrik administratif."
        action={
          <div className="cn-action-row">
            <button className="cn-button light">
              ▦ Semester Ini
            </button>
            <button className="cn-button primary">
              ⇩ Export PDF
            </button>
          </div>
        }
      />

      <div className="cn-report-kpis">
        {kpis.map((k) => (
          <article className="cn-report-kpi" key={k[1]}>
            <div className={`cn-report-icon ${k[4]}`}>
              {k[0]}
            </div>
            <small>{k[1]}</small>
            <strong>{k[2]}</strong>
            <span className={k[4]}>{k[3]}</span>
          </article>
        ))}
      </div>

      <div className="cn-report-layout">
        <section className="cn-panel">
          <div className="cn-panel-head">
            <div>
              <h2>Ringkasan Kehadiran Mingguan</h2>
              <p>Persentase kehadiran siswa setiap hari</p>
            </div>
            <button className="cn-more">•••</button>
          </div>

          <div className="cn-report-chart">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={reportBars}
                margin={{ top: 10, right: 5, left: -22, bottom: 0 }}
              >
                <CartesianGrid
                  vertical={false}
                  stroke="#f0edf7"
                />
                <XAxis
                  dataKey="day"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: "#999" }}
                />
                <YAxis hide domain={[0, 100]} />
                <Tooltip
                  formatter={(v) => [`${v}%`, "Kehadiran"]}
                />
                <Bar
                  dataKey="value"
                  fill="#a855f7"
                  radius={[3, 3, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="cn-legend">
            <span><i className="purple-dot" /> Di atas 90%</span>
            <span><i className="gray-dot" /> Di bawah 80%</span>
          </div>
        </section>

        <section className="cn-panel">
          <div className="cn-panel-head">
            <div>
              <h2>Guru Terbaik</h2>
              <p>Penilaian periode ini</p>
            </div>
            <button className="cn-text-link">
              Lihat Semua
            </button>
          </div>

          {teachers.map((t, i) => (
            <div className="cn-teacher" key={t[0]}>
              <div className="cn-teacher-avatar">
                {t[0]
                  .split(" ")
                  .map((x) => x[0])
                  .slice(0, 2)
                  .join("")}
              </div>
              <div>
                <b>{t[0]}</b>
                <small>{t[1]}</small>
              </div>
              <strong>★ {t[2]}</strong>
            </div>
          ))}

          <div className="cn-progress-label">
            <span>Progress Observasi</span>
            <b>12/16 Guru Dievaluasi</b>
          </div>

          <div className="cn-progress">
            <span style={{ width: "75%" }} />
          </div>
        </section>
      </div>
    </>
  );
}

function Settings() {
  const [school, setSchool] = useState(
    "EduWorld International Academy"
  );
  const [id, setId] = useState("SDA-2024-ADMIN");
  const [address, setAddress] = useState(
    "124 Academic Way, North District, Silicon Valley, CA 94025"
  );
  const [saved, setSaved] = useState(false);

  return (
    <>
      <SectionHeading
        title="Pengaturan Sistem"
        subtitle="Konfigurasi parameter institusi dan kontrol administrasi untuk lembaga."
      />

      <div className="cn-settings-layout">
        <aside className="cn-settings-menu">
          <h3>Pengaturan</h3>

          {["Profil Sekolah", "Peran & Izin", "Notifikasi", "Log Sistem"].map(
            (x, i) => (
              <button
                className={i === 0 ? "selected" : ""}
                key={x}
              >
                {["♙", "♧", "♢", "▤"][i]} {x}
              </button>
            )
          )}
        </aside>

        <section className="cn-panel cn-settings-form">
          <div className="cn-panel-head">
            <div>
              <h2>Identitas Institusi</h2>
              <p>Informasi utama lembaga pendidikan</p>
            </div>
          </div>

          <div className="cn-form-grid">
            <label>
              NAMA SEKOLAH
              <input
                value={school}
                onChange={(e) => {
                  setSchool(e.target.value);
                  setSaved(false);
                }}
              />
            </label>

            <label>
              ID INSTITUSI
              <input
                value={id}
                onChange={(e) => {
                  setId(e.target.value);
                  setSaved(false);
                }}
              />
            </label>

            <label className="wide">
              ALAMAT
              <input
                value={address}
                onChange={(e) => {
                  setAddress(e.target.value);
                  setSaved(false);
                }}
              />
            </label>
          </div>

          <div className="cn-branding">
            <b>Branding</b>
            <p>
              Unggah logo resmi sekolah Anda. Ukuran yang direkomendasikan
              adalah 512x512px (format PNG atau SVG).
            </p>
            <div className="cn-logo-preview">C</div>
            <button className="cn-button light">Unggah</button>
            <button className="cn-button danger">Hapus</button>
          </div>

          <div className="cn-form-footer">
            <span className={saved ? "cn-saved" : ""}>
              {saved ? "Perubahan tersimpan (demo)." : ""}
            </span>
            <button
              className="cn-button primary"
              onClick={() => setSaved(true)}
            >
              Simpan Perubahan Profil
            </button>
          </div>
        </section>
      </div>
    </>
  );
}

export default function AdminPage() {
  const [active, setActive] = useState<Page>("Dashboard");

  const page = useMemo(() => {
    switch (active) {
      case "Data Master":
        return <DataMaster />;
      case "Kurikulum":
        return <Curriculum />;
      case "Laporan":
        return <Reports />;
      case "Pengaturan":
        return <Settings />;
      default:
        return <Dashboard go={setActive} />;
    }
  }, [active]);

  return (
    <div className="cn-app">
      <Sidebar active={active} onChange={setActive} />

      <main className="cn-main">
        <Header title={active} />

        <div className="cn-content">
          {page}

          <footer className="cn-footer">
            © 2024 Citra Negara. All rights reserved.
          </footer>
        </div>
      </main>
    </div>
  );
}
