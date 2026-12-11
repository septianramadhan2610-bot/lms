
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  clearAdminActivities,
  readAdminActivities,
  recordAdminActivity,
  type AdminActivity,
} from "../../lib/admin-activity";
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
  const [masterCounts, setMasterCounts] = useState<Record<string, number> | null>(null);
  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const [quickAddLoading, setQuickAddLoading] = useState(false);
  const [quickAddForm, setQuickAddForm] = useState({
    category: "Siswa",
    name: "",
    detail: "",
    status: "Aktif",
  });
  const quickAddDetailLabels: Record<string, string> = {
    Siswa: "Kelas",
    Guru: "Mata Pelajaran",
    Kelas: "Wali Kelas",
    "Mata Pelajaran": "Kode Mata Pelajaran",
  };

  useEffect(() => {
    async function loadMasterCounts() {
      try {
        const response = await fetch("/api/admin/data-master");
        const result = await response.json();

        if (!response.ok || !result.success || !Array.isArray(result.data)) {
          throw new Error(result.message || "Gagal mengambil jumlah data master");
        }

        const counts: Record<string, number> = {
          Siswa: 0,
          Guru: 0,
          Kelas: 0,
          "Mata Pelajaran": 0,
        };

        for (const item of result.data as Array<{ category?: string }>) {
          if (item.category && Object.hasOwn(counts, item.category)) {
            counts[item.category] += 1;
          }
        }
        setMasterCounts(counts);
      } catch (error) {
        console.error("Load Master Counts Error:", error);
        alert(error instanceof Error ? error.message : "Gagal mengambil jumlah data master");
      }
    }

    loadMasterCounts();
  }, []);

  async function handleQuickAdd(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    try {
      setQuickAddLoading(true);
      const response = await fetch("/api/admin/data-master", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(quickAddForm),
      });
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Gagal menambahkan data");
      }

      setMasterCounts((counts) => ({
        Siswa: counts?.Siswa ?? 0,
        Guru: counts?.Guru ?? 0,
        Kelas: counts?.Kelas ?? 0,
        "Mata Pelajaran": counts?.["Mata Pelajaran"] ?? 0,
        [quickAddForm.category]: (counts?.[quickAddForm.category] ?? 0) + 1,
      }));
      recordAdminActivity(
        "Data master ditambahkan",
        `${quickAddForm.category}: ${quickAddForm.name.trim()}`
      );
      setShowQuickAdd(false);
      setQuickAddForm({
        category: "Siswa",
        name: "",
        detail: "",
        status: "Aktif",
      });
      alert("Data berhasil ditambahkan.");
    } catch (error) {
      alert(error instanceof Error ? error.message : "Gagal menambahkan data");
    } finally {
      setQuickAddLoading(false);
    }
  }

  const cards = [
    {
      name: "Guru",
      category: "Guru",
      note: "+ 3 dari bulan lalu",
      icon: "♙",
      tone: "purple",
      button: "Kelola Guru",
    },
    {
      name: "Murid",
      category: "Siswa",
      note: "+ 42 registrasi",
      icon: "♧",
      tone: "violet",
      button: "Kelola Murid",
    },
    {
      name: "Kelas",
      category: "Kelas",
      note: "All rooms allocated",
      icon: "▣",
      tone: "teal",
      button: "Kelola Kelas",
    },
    {
      name: "Mapel",
      category: "Mata Pelajaran",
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
              onClick={() => setShowQuickAdd(true)}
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
            <strong>
              {masterCounts ? masterCounts[c.category].toLocaleString("id-ID") : "—"}
            </strong>
            <small>{c.note}</small>

            <button
              onClick={() => {
                const category = c.name === "Murid"
                  ? "Siswa"
                  : c.name === "Mapel"
                    ? "Mata Pelajaran"
                    : c.name;
                window.location.href = `/admin/data-master?category=${encodeURIComponent(category)}`;
              }}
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

      {showQuickAdd && (
        <div
          className="cn-admin-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !quickAddLoading) {
              setShowQuickAdd(false);
            }
          }}
        >
          <form className="cn-admin-modal" onSubmit={handleQuickAdd}>
            <div className="cn-panel-head">
              <div>
                <h2>Quick Add Data</h2>
                <p>Tambahkan data tanpa meninggalkan halaman ini.</p>
              </div>
              <button
                type="button"
                className="cn-admin-modal-close"
                onClick={() => setShowQuickAdd(false)}
                disabled={quickAddLoading}
              >
                ×
              </button>
            </div>

            <div className="cn-admin-modal-grid">
              <label>
                KATEGORI
                <select
                  value={quickAddForm.category}
                  onChange={(event) =>
                    setQuickAddForm({
                      ...quickAddForm,
                      category: event.target.value,
                      detail: "",
                    })
                  }
                >
                  {Object.keys(quickAddDetailLabels).map((category) => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
              </label>
              <label>
                NAMA {quickAddForm.category.toUpperCase()}
                <input
                  value={quickAddForm.name}
                  onChange={(event) =>
                    setQuickAddForm({ ...quickAddForm, name: event.target.value })
                  }
                  required
                />
              </label>
              <label>
                {quickAddDetailLabels[quickAddForm.category].toUpperCase()}
                <input
                  value={quickAddForm.detail}
                  onChange={(event) =>
                    setQuickAddForm({ ...quickAddForm, detail: event.target.value })
                  }
                  required
                />
              </label>
              <label>
                STATUS
                <select
                  value={quickAddForm.status}
                  onChange={(event) =>
                    setQuickAddForm({ ...quickAddForm, status: event.target.value })
                  }
                >
                  <option value="Aktif">Aktif</option>
                  <option value="Nonaktif">Nonaktif</option>
                </select>
              </label>
            </div>

            <div className="cn-admin-modal-actions">
              <button
                type="button"
                className="cn-button light"
                onClick={() => setShowQuickAdd(false)}
                disabled={quickAddLoading}
              >
                Batal
              </button>
              <button type="submit" className="cn-button primary" disabled={quickAddLoading}>
                {quickAddLoading ? "Menyimpan..." : "Simpan Data"}
              </button>
            </div>
          </form>
        </div>
      )}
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
  const [activeSettings, setActiveSettings] = useState(() =>
    typeof window !== "undefined" && window.location.hash === "#pengaturan-peran"
      ? "Peran & Izin"
      : "Profil Sekolah"
  );
  const [school, setSchool] = useState("EduWorld International Academy");
  const [id, setId] = useState("SDA-2024-ADMIN");
  const [address, setAddress] = useState("124 Academic Way, North District, Silicon Valley, CA 94025");
  const [saved, setSaved] = useState(false);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [notificationSettings, setNotificationSettings] = useState({
    email: true,
    system: true,
    attendance: true,
    registration: true,
  });
  const [notificationSaved, setNotificationSaved] = useState(false);
  const [adminActivities, setAdminActivities] = useState<AdminActivity[]>([]);
  const [managedRole, setManagedRole] = useState<"ADMIN" | "GURU">("ADMIN");
  const [admins, setAdmins] = useState<Array<{ _id: string; name: string; username: string; email: string }>>([]);
  const [loadingAdmins, setLoadingAdmins] = useState(false);
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [editingAdmin, setEditingAdmin] = useState<string | null>(null);
  const [adminForm, setAdminForm] = useState({ name: "", username: "", email: "", password: "" });

  useEffect(() => {
    const savedProfile = window.localStorage.getItem("citra-negara-profile");
    if (savedProfile) {
      try {
        const profile = JSON.parse(savedProfile);
        setSchool(profile.school || "EduWorld International Academy");
        setId(profile.id || "SDA-2024-ADMIN");
        setAddress(profile.address || "124 Academic Way, North District, Silicon Valley, CA 94025");
        setLogoPreview(profile.logo || null);
      } catch {
        window.localStorage.removeItem("citra-negara-profile");
      }
    }
    const savedNotifications = window.localStorage.getItem("citra-negara-notifications");
    if (savedNotifications) {
      try {
        setNotificationSettings({
          email: true,
          system: true,
          attendance: true,
          registration: true,
          ...JSON.parse(savedNotifications),
        });
      } catch (error) {
        console.error("Load Notification Settings Error:", error);
      }
    }

    const syncSettingsHash = () => {
      if (window.location.hash === "#pengaturan-peran") {
        setActiveSettings("Peran & Izin");
      }
    };

    syncSettingsHash();
    window.addEventListener("hashchange", syncSettingsHash);
    return () => window.removeEventListener("hashchange", syncSettingsHash);
  }, []);

  function handleLogoUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    const allowedTypes = ["image/png", "image/jpeg", "image/svg+xml"];
    if (!allowedTypes.includes(file.type)) {
      alert("Logo harus berformat PNG, JPG, atau SVG.");
      event.target.value = "";
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      alert("Ukuran logo maksimal 2 MB.");
      event.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setLogoPreview(String(reader.result));
      setSaved(false);
    };
    reader.readAsDataURL(file);
  }

  function removeLogo() {
    setLogoPreview(null);
    setSaved(false);
  }

  function saveProfile() {
    window.localStorage.setItem(
      "citra-negara-profile",
      JSON.stringify({ school, id, address, logo: logoPreview })
    );
    setSaved(true);
    recordAdminActivity("Profil sekolah diperbarui", school.trim() || "Profil institusi");
  }

  function saveNotificationSettings() {
    try {
      window.localStorage.setItem(
        "citra-negara-notifications",
        JSON.stringify(notificationSettings)
      );
      setNotificationSaved(true);
    } catch (error) {
      console.error("Save Notification Settings Error:", error);
      alert("Pengaturan notifikasi tidak dapat disimpan di browser ini.");
      return;
    }
  }

  function clearActivityLogs() {
    if (!window.confirm("Hapus semua log aktivitas yang tersimpan di browser ini?")) return;
    try {
      clearAdminActivities();
      setAdminActivities([]);
    } catch (error) {
      console.error("Clear Admin Activities Error:", error);
      alert("Log aktivitas gagal dihapus.");
    }
  }

  async function loadAdmins() {
    try {
      setLoadingAdmins(true);
      const response = await fetch(`/api/admin/users?role=${managedRole}`);
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || `Gagal mengambil data ${managedRole === "ADMIN" ? "administrator" : "guru"}`);
      setAdmins(result.data);
    } catch (error) {
      alert(error instanceof Error ? error.message : "Gagal mengambil data administrator");
    } finally {
      setLoadingAdmins(false);
    }
  }

  useEffect(() => {
    if (activeSettings === "Peran & Izin") {
      setAdmins([]);
      loadAdmins();
    }
    if (activeSettings === "Log Sistem") setAdminActivities(readAdminActivities());
  }, [activeSettings, managedRole]);

  function openAddAdmin() {
    setEditingAdmin(null);
    setAdminForm({ name: "", username: "", email: "", password: "" });
    setShowAdminModal(true);
  }

  function openEditAdmin(admin: { _id: string; name: string; username: string; email: string }) {
    setEditingAdmin(admin._id);
    setAdminForm({ name: admin.name, username: admin.username, email: admin.email, password: "" });
    setShowAdminModal(true);
  }

  async function saveAdmin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!adminForm.name.trim() || !adminForm.username.trim() || !adminForm.email.trim()) {
      alert("Nama, username, dan email wajib diisi!");
      return;
    }
    if (!editingAdmin && adminForm.password.length < 6) {
      alert("Password minimal 6 karakter!");
      return;
    }

    try {
      setLoadingAdmins(true);
      const response = await fetch("/api/admin/users", {
        method: editingAdmin ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editingAdmin
          ? { id: editingAdmin, ...adminForm, role: managedRole }
          : { ...adminForm, role: managedRole }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || `Gagal menyimpan ${managedRole === "ADMIN" ? "administrator" : "guru"}`);

      if (editingAdmin) {
        setAdmins((items) => items.map((item) => item._id === editingAdmin ? result.data : item));
        recordAdminActivity(`${managedRole === "ADMIN" ? "Administrator" : "Guru"} diperbarui`, adminForm.name.trim());
      } else {
        setAdmins((items) => [result.data, ...items]);
        recordAdminActivity(`${managedRole === "ADMIN" ? "Administrator" : "Guru"} ditambahkan`, adminForm.name.trim());
      }
      setShowAdminModal(false);
      alert(result.message);
    } catch (error) {
      alert(error instanceof Error ? error.message : "Gagal menyimpan administrator");
    } finally {
      setLoadingAdmins(false);
    }
  }

  async function deleteAdmin(admin: { _id: string; name: string }) {
    const roleLabel = managedRole === "ADMIN" ? "administrator" : "guru";
    if (!window.confirm(`Hapus ${roleLabel} ${admin.name}?`)) return;
    try {
      setLoadingAdmins(true);
      const response = await fetch(`/api/admin/users?id=${encodeURIComponent(admin._id)}&role=${managedRole}`, { method: "DELETE" });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || `Gagal menghapus ${roleLabel}`);
      setAdmins((items) => items.filter((item) => item._id !== admin._id));
      recordAdminActivity(`${managedRole === "ADMIN" ? "Administrator" : "Guru"} dihapus`, admin.name);
      alert(result.message);
    } catch (error) {
      alert(error instanceof Error ? error.message : "Gagal menghapus administrator");
    } finally {
      setLoadingAdmins(false);
    }
  }

  return (
    <>
      <SectionHeading title="Pengaturan Sistem" subtitle="Konfigurasi parameter institusi dan kontrol administrasi untuk lembaga." />

      <div className="cn-settings-layout">
        <aside className="cn-settings-menu">
          <h3>Pengaturan</h3>
          {["Profil Sekolah", "Peran & Izin", "Notifikasi", "Log Sistem"].map((name, i) => (
            <button
              className={activeSettings === name ? "selected" : ""}
              key={name}
              onClick={() => {
                setActiveSettings(name);
                if (name === "Peran & Izin") {
                  window.history.replaceState(null, "", "/admin#pengaturan-peran");
                } else if (window.location.hash === "#pengaturan-peran") {
                  window.history.replaceState(null, "", "/admin#pengaturan");
                }
              }}
            >
              {["♙", "♧", "♢", "▤"][i]} {name}
            </button>
          ))}
        </aside>

        {activeSettings === "Profil Sekolah" ? (
          <section className="cn-panel cn-settings-form">
            <div className="cn-panel-head"><div><h2>Identitas Institusi</h2><p>Informasi utama lembaga pendidikan</p></div></div>
            <div className="cn-form-grid">
              <label>NAMA SEKOLAH<input value={school} onChange={(e) => { setSchool(e.target.value); setSaved(false); }} /></label>
              <label>ID INSTITUSI<input value={id} onChange={(e) => { setId(e.target.value); setSaved(false); }} /></label>
              <label className="wide">ALAMAT<input value={address} onChange={(e) => { setAddress(e.target.value); setSaved(false); }} /></label>
            </div>
            <div className="cn-branding">
              <b>Branding</b>
              <p>Unggah logo resmi sekolah Anda. Ukuran yang direkomendasikan adalah 512x512px (PNG, JPG, atau SVG, maksimal 2 MB).</p>
              <input
                id="school-logo-upload"
                type="file"
                accept="image/png,image/jpeg,image/svg+xml"
                hidden
                onChange={handleLogoUpload}
              />
              <div className="cn-logo-preview">
                {logoPreview ? <img src={logoPreview} alt="Logo sekolah" /> : <span>C</span>}
              </div>
              <button
                type="button"
                className="cn-button light"
                onClick={() => document.getElementById("school-logo-upload")?.click()}
              >
                Unggah
              </button>
              <button type="button" className="cn-button danger" onClick={removeLogo} disabled={!logoPreview}>Hapus</button>
            </div>
            <div className="cn-form-footer">
              <span className={saved ? "cn-saved" : ""}>{saved ? "Perubahan tersimpan (demo)." : ""}</span>
              <button className="cn-button primary" onClick={saveProfile}>Simpan Perubahan Profil</button>
            </div>
          </section>
        ) : activeSettings === "Peran & Izin" ? (
          <section className="cn-panel cn-settings-form">
            <div className="cn-panel-head">
              <div>
                <h2>{managedRole === "ADMIN" ? "Administrator" : "Guru"}</h2>
                <p>Kelola akun dengan peran {managedRole === "ADMIN" ? "administrator" : "guru"}.</p>
              </div>
              <button className="cn-button primary" onClick={openAddAdmin}>
                + Tambah {managedRole === "ADMIN" ? "Admin" : "Guru"}
              </button>
            </div>

            <div className="cn-role-tabs" role="tablist" aria-label="Pilih role pengguna">
              <button
                type="button"
                role="tab"
                aria-selected={managedRole === "ADMIN"}
                className={managedRole === "ADMIN" ? "selected" : ""}
                onClick={() => setManagedRole("ADMIN")}
              >
                Administrator
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={managedRole === "GURU"}
                className={managedRole === "GURU" ? "selected" : ""}
                onClick={() => setManagedRole("GURU")}
              >
                Guru
              </button>
            </div>

            {loadingAdmins && admins.length === 0 ? (
              <p className="cn-admin-empty">Memuat data {managedRole === "ADMIN" ? "administrator" : "guru"}...</p>
            ) : (
              <div className="cn-table-scroll cn-admin-table">
                <table className="cn-table">
                  <thead><tr><th>Nama</th><th>Username</th><th>Email</th><th>Peran</th><th>Aksi</th></tr></thead>
                  <tbody>
                    {admins.map((admin) => (
                      <tr key={admin._id}>
                        <td><b>{admin.name}</b></td><td>{admin.username}</td><td>{admin.email}</td>
                        <td><span className="cn-role-badge">{managedRole}</span></td>
                        <td>
                          <button className="cn-table-action" title="Edit" onClick={() => openEditAdmin(admin)}>✎</button>
                          <button className="cn-table-action cn-delete-action" title="Hapus" onClick={() => deleteAdmin(admin)}>⌫</button>
                        </td>
                      </tr>
                    ))}
                    {admins.length === 0 && <tr><td colSpan={5} className="cn-admin-empty">Belum ada akun {managedRole === "ADMIN" ? "administrator" : "guru"}.</td></tr>}
                  </tbody>
                </table>
              </div>
            )}

            {showAdminModal && (
              <div className="cn-admin-modal-overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowAdminModal(false); }}>
                <form className="cn-admin-modal" onSubmit={saveAdmin}>
                  <div className="cn-panel-head"><div><h2>{editingAdmin ? `Edit ${managedRole === "ADMIN" ? "Administrator" : "Guru"}` : `Tambah ${managedRole === "ADMIN" ? "Administrator" : "Guru"}`}</h2><p>{editingAdmin ? "Perbarui data akun" : "Buat akun baru"}</p></div><button type="button" className="cn-admin-modal-close" onClick={() => setShowAdminModal(false)}>×</button></div>
                  <div className="cn-admin-modal-grid">
                    <label>NAMA LENGKAP<input value={adminForm.name} onChange={(e) => setAdminForm({ ...adminForm, name: e.target.value })} required /></label>
                    <label>USERNAME<input value={adminForm.username} onChange={(e) => setAdminForm({ ...adminForm, username: e.target.value })} required /></label>
                    <label>EMAIL<input type="email" value={adminForm.email} onChange={(e) => setAdminForm({ ...adminForm, email: e.target.value })} required /></label>
                    <label>PASSWORD{editingAdmin ? " (kosongkan jika tidak diubah)" : ""}<input type="password" minLength={editingAdmin ? undefined : 6} value={adminForm.password} onChange={(e) => setAdminForm({ ...adminForm, password: e.target.value })} required={!editingAdmin} /></label>
                  </div>
                  <div className="cn-admin-modal-actions"><button type="button" className="cn-button light" onClick={() => setShowAdminModal(false)}>Batal</button><button type="submit" className="cn-button primary" disabled={loadingAdmins}>{loadingAdmins ? "Menyimpan..." : "Simpan"}</button></div>
                </form>
              </div>
            )}
          </section>
        ) : activeSettings === "Notifikasi" ? (
          <section className="cn-panel cn-settings-form">
            <div className="cn-panel-head">
              <div>
                <h2>Preferensi Notifikasi</h2>
                <p>Pilih jenis pemberitahuan yang ingin ditampilkan oleh sistem.</p>
              </div>
            </div>

            <div className="cn-notification-options">
              {([
                ["system", "Notifikasi dalam aplikasi", "Pemberitahuan umum dari sistem."],
                ["email", "Notifikasi email", "Preferensi untuk pemberitahuan melalui email."],
                ["attendance", "Kehadiran", "Pembaruan dan ringkasan kehadiran."],
                ["registration", "Pendaftaran baru", "Pemberitahuan saat ada pendaftaran baru."],
              ] as const).map(([key, title, description]) => (
                <label className="cn-notification-option" key={key}>
                  <span>
                    <b>{title}</b>
                    <small>{description}</small>
                  </span>
                  <input
                    type="checkbox"
                    checked={notificationSettings[key]}
                    onChange={(event) => {
                      setNotificationSettings((settings) => ({
                        ...settings,
                        [key]: event.target.checked,
                      }));
                      setNotificationSaved(false);
                    }}
                  />
                </label>
              ))}
            </div>

            <div className="cn-form-footer">
              <span className={notificationSaved ? "cn-saved" : ""}>
                {notificationSaved ? "Preferensi tersimpan di browser ini." : ""}
              </span>
              <button className="cn-button primary" onClick={saveNotificationSettings}>
                Simpan Preferensi
              </button>
            </div>
          </section>
        ) : (
          <section className="cn-panel cn-settings-form">
            <div className="cn-panel-head">
              <div>
                <h2>Log Sistem</h2>
                <p>Aktivitas perubahan dari browser ini, maksimal 200 catatan.</p>
              </div>
              <button
                className="cn-button light"
                onClick={clearActivityLogs}
                disabled={adminActivities.length === 0}
              >
                Hapus Log
              </button>
            </div>
            <div className="cn-table-scroll cn-admin-table">
              <table className="cn-table">
                <thead>
                  <tr><th>Waktu</th><th>Aktivitas</th><th>Detail</th></tr>
                </thead>
                <tbody>
                  {adminActivities.map((activity) => (
                    <tr key={activity.id}>
                      <td>{new Date(activity.createdAt).toLocaleString("id-ID")}</td>
                      <td><b>{activity.action}</b></td>
                      <td>{activity.detail}</td>
                    </tr>
                  ))}
                  {adminActivities.length === 0 && (
                    <tr>
                      <td colSpan={3} className="cn-admin-empty">
                        Belum ada aktivitas tercatat. Aktivitas baru akan muncul setelah perubahan dilakukan di browser ini.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>
    </>
  );
}

export default function AdminPage() {
  const [active, setActive] = useState<Page>("Dashboard");

  useEffect(() => {
    const syncHash = () => {
      if (window.location.hash === "#pengaturan-peran" || window.location.hash === "#pengaturan") {
        setActive("Pengaturan");
      } else if (window.location.hash === "#data-master") {
        setActive("Data Master");
      } else if (window.location.hash === "#kurikulum") {
        setActive("Kurikulum");
      } else if (window.location.hash === "#laporan") {
        setActive("Laporan");
      }
    };

    syncHash();
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, []);

  const changePage = (page: Page) => {
    setActive(page);
    const hash = page === "Dashboard"
      ? ""
      : `#${page.toLowerCase().replace(/ & /g, "-").replace(/ /g, "-")}`;
    window.history.replaceState(null, "", `${window.location.pathname}${hash}`);
  };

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
        return <Dashboard go={changePage} />;
    }
  }, [active]);

  return (
    <div className="cn-app">
      <Sidebar active={active} onChange={changePage} />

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
