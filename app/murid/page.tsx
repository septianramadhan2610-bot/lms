"use client";

import { useEffect, useMemo, useState, type ChangeEvent } from "react";
import "./murid.css";

type StudentPage = "Dashboard" | "Kelas Saya" | "Tugas & Ujian" | "Nilai Akademik" | "Pengaturan";
type AssignmentStatus = "Belum Dikumpulkan" | "Menunggu Nilai" | "Selesai" | "Mendatang";
type Assignment = {
  id: string;
  subject: string;
  title: string;
  description: string;
  status: AssignmentStatus;
  due?: string;
  score?: string;
  fileName?: string;
  kind: "TUGAS" | "UJIAN AKHIR";
};
type ClassRecord = { id: string; name: string; detail: string; status: "Aktif" | "Nonaktif" };
type Subject = {
  name: string;
  teacher: string;
  detail: string;
  progress: number;
  color: "blue" | "purple" | "teal";
  icon: string;
};

const menu: StudentPage[] = ["Dashboard", "Kelas Saya", "Tugas & Ujian", "Nilai Akademik", "Pengaturan"];
const icons: Record<StudentPage, string> = {
  Dashboard: "▦",
  "Kelas Saya": "▣",
  "Tugas & Ujian": "▤",
  "Nilai Akademik": "▥",
  Pengaturan: "⚙",
};

const subjects: Subject[] = [
  { name: "Matematika Wajib", teacher: "Drs. Ahmad Subarjo", detail: "Kelas 10-A • Ruang A02", progress: 85, color: "blue", icon: "Σ" },
  { name: "Fisika", teacher: "Ibu Sri Wahyuni", detail: "Kelas 10-A • Laboratorium Fisika", progress: 60, color: "purple", icon: "⚗" },
  { name: "Bahasa Inggris", teacher: "Mr. David Smith", detail: "Kelas 10-A • Ruang Bahasa", progress: 92, color: "blue", icon: "◉" },
  { name: "Biologi", teacher: "Ibu Maria Ulfa", detail: "Kelas 10-A • Ruang Lab Biologi", progress: 45, color: "teal", icon: "♧" },
  { name: "Sejarah Indonesia", teacher: "Drs. Bambang H.", detail: "Kelas 10-A • Ruang A07", progress: 100, color: "teal", icon: "◷" },
];

const initialAssignments: Assignment[] = [
  {
    id: "assignment-1",
    subject: "MATEMATIKA",
    title: "Persamaan Kuadrat & Fungsi",
    description: "Selesaikan soal latihan halaman 142-145 dan unggah dalam format PDF.",
    status: "Belum Dikumpulkan",
    due: "Sisa 5j 41m 59d",
    kind: "TUGAS",
  },
  {
    id: "assignment-2",
    subject: "UJIAN AKHIR",
    title: "Fisika: Termodinamika & Fluida",
    description: "Ujian daring melalui portal pengawasan. Siapkan kartu ujian digital.",
    status: "Mendatang",
    due: "Selasa, 15 Des • 08:00 WIB",
    kind: "UJIAN AKHIR",
  },
  {
    id: "assignment-3",
    subject: "B. INGGRIS",
    title: "Essay: Global Connectivity",
    description: "Telah dikumpulkan pada 9 Des 2026, 14:30 WIB.",
    status: "Menunggu Nilai",
    fileName: "essay_final_revisi.pdf",
    kind: "TUGAS",
  },
  {
    id: "assignment-4",
    subject: "SEJARAH",
    title: "Perang Dunia II: Dampak Global",
    description: "Nilai Akhir:",
    status: "Selesai",
    score: "92/100",
    kind: "TUGAS",
  },
];

const gradeRows = [
  { name: "Matematika Wajib", teacher: "Drs. Ahmad Subarjo", credits: "4 JP", task: 92, midterm: 88, final: 95, grade: "A", icon: "Σ", tone: "blue" },
  { name: "Fisika", teacher: "Ibu Sri Wahyuni", credits: "4 JP", task: 85, midterm: 90, final: 82, grade: "A−", icon: "⚗", tone: "purple" },
  { name: "Biologi", teacher: "Ibu Maria Ulfa", credits: "3 JP", task: 78, midterm: 75, final: 80, grade: "B+", icon: "♧", tone: "teal" },
  { name: "Bahasa Inggris", teacher: "Mr. David Smith", credits: "3 JP", task: 95, midterm: 98, final: 94, grade: "A", icon: "◉", tone: "blue" },
];

const defaultNotifications = { assignmentReminders: true, newGrades: true, announcements: true };
const defaultProfile = { name: "Budi Santoso", email: "budi.santoso@citranegara.sch.id", phone: "+62 812-3456-7890", className: "", classId: "" };

function readStoredProfile() {
  if (typeof window === "undefined") return defaultProfile;
  try {
    const saved = window.localStorage.getItem("citra-negara-murid-profile");
    if (!saved) return defaultProfile;
    const parsed: unknown = JSON.parse(saved);
    if (typeof parsed !== "object" || parsed === null) return defaultProfile;
    return {
      name: "name" in parsed && typeof parsed.name === "string" ? parsed.name : defaultProfile.name,
      email: "email" in parsed && typeof parsed.email === "string" ? parsed.email : defaultProfile.email,
      phone: "phone" in parsed && typeof parsed.phone === "string" ? parsed.phone : defaultProfile.phone,
      className: "className" in parsed && typeof parsed.className === "string" ? parsed.className : defaultProfile.className,
      classId: "classId" in parsed && typeof parsed.classId === "string" ? parsed.classId : defaultProfile.classId,
    };
  } catch (error) {
    console.error("Gagal memuat profil lokal siswa:", error);
    return defaultProfile;
  }
}

function readNotifications() {
  if (typeof window === "undefined") return defaultNotifications;
  try {
    const saved = window.localStorage.getItem("citra-negara-murid-notifications");
    if (!saved) return defaultNotifications;
    const parsed: unknown = JSON.parse(saved);
    if (typeof parsed !== "object" || parsed === null) return defaultNotifications;
    return {
      assignmentReminders: "assignmentReminders" in parsed ? Boolean(parsed.assignmentReminders) : true,
      newGrades: "newGrades" in parsed ? Boolean(parsed.newGrades) : true,
      announcements: "announcements" in parsed ? Boolean(parsed.announcements) : true,
    };
  } catch (error) {
    console.error("Gagal memuat pengaturan notifikasi siswa:", error);
    return defaultNotifications;
  }
}

export default function StudentDashboard() {
  const [active, setActive] = useState<StudentPage>("Dashboard");
  const [assignments, setAssignments] = useState(initialAssignments);
  const [assignmentFilter, setAssignmentFilter] = useState<"Semua" | "Belum Selesai" | "Menunggu Nilai" | "Selesai">("Semua");
  const [notifications, setNotifications] = useState(() => readNotifications());
  const [profile, setProfile] = useState(() => readStoredProfile());
  const [profileSaved, setProfileSaved] = useState(false);
  const [profileError, setProfileError] = useState("");
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileAuthenticated, setProfileAuthenticated] = useState(false);
  const [gradesAscending, setGradesAscending] = useState(false);
  const [classes, setClasses] = useState<ClassRecord[]>([]);
  const [classesLoading, setClassesLoading] = useState(false);
  const [classesError, setClassesError] = useState("");
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
  const [securityDialog, setSecurityDialog] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [uploadTarget, setUploadTarget] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function loadProfile() {
      try {
        const response = await fetch("/api/murid/profile", { cache: "no-store" });
        const result = await response.json();
        if (!response.ok || !result.success) throw new Error(result.message || "Gagal memuat profil siswa.");
        if (cancelled) return;
        setProfileAuthenticated(true);
        setProfile({
          name: result.data.name,
          email: result.data.email,
          phone: result.data.phone,
          className: result.data.className,
          classId: result.data.classId,
        });
      } catch (error) {
        if (cancelled) return;
        console.error("Gagal memuat profil siswa:", error);
        setProfileAuthenticated(false);
        setProfileError(error instanceof Error ? error.message : "Gagal memuat profil siswa.");
      }
    }
    loadProfile();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (active !== "Pengaturan") return;
    let cancelled = false;

    async function loadClasses() {
      try {
        setClassesLoading(true);
        setClassesError("");
        const response = await fetch("/api/admin/data-master?category=Kelas", { cache: "no-store" });
        const result = await response.json();
        if (!response.ok || !result.success || !Array.isArray(result.data)) {
          throw new Error(result.message || "Gagal memuat daftar kelas.");
        }
        if (cancelled) return;
        setClasses(result.data
          .filter((item: { status?: string }) => item.status !== "Nonaktif")
          .map((item: { _id: string; name: string; detail: string; status: string }) => ({
            id: item._id,
            name: item.name,
            detail: item.detail || "",
            status: item.status === "Nonaktif" ? "Nonaktif" : "Aktif",
          })));
        setProfile((current) => current.classId
          ? current
          : { ...current, classId: result.data.find((item: { name: string; status: string }) => item.name === current.className && item.status !== "Nonaktif")?._id || "" });
      } catch (error) {
        if (cancelled) return;
        console.error("Gagal memuat daftar kelas siswa:", error);
        setClassesError(error instanceof Error ? error.message : "Gagal memuat daftar kelas.");
      } finally {
        if (!cancelled) setClassesLoading(false);
      }
    }

    loadClasses();
    return () => { cancelled = true; };
  }, [active]);

  const filteredAssignments = useMemo(() => assignments.filter((assignment) => {
    if (assignmentFilter === "Belum Selesai") return assignment.status === "Belum Dikumpulkan" || assignment.status === "Mendatang";
    if (assignmentFilter === "Menunggu Nilai") return assignment.status === "Menunggu Nilai";
    if (assignmentFilter === "Selesai") return assignment.status === "Selesai";
    return true;
  }), [assignments, assignmentFilter]);

  function logout() {
    window.location.href = "/login";
  }

  function updateNotifications(key: keyof typeof defaultNotifications, checked: boolean) {
    const next = { ...notifications, [key]: checked };
    setNotifications(next);
    try {
      window.localStorage.setItem("citra-negara-murid-notifications", JSON.stringify(next));
    } catch (error) {
      console.error("Gagal menyimpan pengaturan notifikasi siswa:", error);
      window.alert("Pengaturan notifikasi tidak dapat disimpan di browser ini.");
    }
  }

  async function saveProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setProfileLoading(true);
    setProfileError("");
    try {
      const response = await fetch("/api/murid/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profile),
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Gagal menyimpan profil siswa.");
      setProfile(result.data);
      setProfileSaved(true);
    } catch (error) {
      console.error("Gagal menyimpan profil siswa:", error);
      setProfileError(error instanceof Error ? error.message : "Profil tidak dapat disimpan.");
    } finally {
      setProfileLoading(false);
    }
  }

  function handleAssignmentFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    const id = uploadTarget;
    if (!file || !id) return;
    if (file.size > 10 * 1024 * 1024) {
      window.alert("Ukuran file maksimal 10 MB.");
      event.target.value = "";
      return;
    }
    setAssignments((current) => current.map((assignment) => assignment.id === id
      ? { ...assignment, status: "Menunggu Nilai", fileName: file.name, description: "Jawaban sudah dikumpulkan. Menunggu pemeriksaan guru." }
      : assignment));
    event.target.value = "";
    setUploadTarget(null);
  }

  function openUpload(id: string) {
    setUploadTarget(id);
  }

  function downloadReport() {
    const rows = [
      ["Mata Pelajaran", "Tugas", "UTS", "UAS", "Nilai Akhir"],
      ...gradeRows.map((row) => [row.name, row.task, row.midterm, row.final, row.grade]),
    ];
    const csv = rows.map((row) => row.map((field) => `"${String(field).replaceAll('"', '""')}"`).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "laporan-akademik-budi-santoso.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  function openTaskList() {
    setActive("Tugas & Ujian");
    setAssignmentFilter("Belum Selesai");
  }

  function renderDashboard() {
    return (
      <>
        <div className="murid-dashboard-heading">
          <div><h1>Halo, {profile.name.split(" ")[0]}!</h1><p>Ayo selesaikan target belajarmu hari ini.</p></div>
        </div>
        <section className="murid-hero">
          <span>AKTIF SEKARANG</span>
          <h2>Try Out UN Semester 1</h2>
          <p>Uji kemampuanmu menghadapi ujian nasional. Sisa waktu pendaftaran 2 jam lagi.</p>
          <button onClick={openTaskList}>Mulai Assessment <b>→</b></button>
        </section>
        <div className="murid-dashboard-grid">
          <section className="murid-dashboard-schedule">
            <div className="murid-section-heading"><h2>Jadwal Hari Ini</h2><button onClick={() => setActive("Kelas Saya")}>Lihat Semua</button></div>
            <div className="murid-schedule-list">
              <article><span className="murid-subject-icon blue">▣</span><div><b>Matematika Wajib</b><small>08:00 - 09:30 • Ruang 104</small></div><i className="murid-pill">Selesai</i></article>
              <article className="current"><span className="murid-subject-icon purple">⚗</span><div><b>Fisika</b><small>10:00 - 11:30 • Lab Fisika</small></div><i className="murid-pill blue-pill">Sedang Berlangsung</i></article>
              <article><span className="murid-subject-icon teal">◉</span><div><b>Bahasa Inggris</b><small>13:00 - 14:30 • Ruang 202</small></div><i className="murid-pill">Mendatang</i></article>
            </div>
          </section>
          <div className="murid-dashboard-right">
            <section>
              <div className="murid-section-heading"><h2>Tenggat Tugas</h2></div>
              <div className="murid-due-list">
                <article><div><b>Tugas Logaritma</b><small className="urgent">Hari ini, 23:59</small></div><button onClick={() => openUpload("assignment-1")}>Upload</button></article>
                <article><div><b>Laporan Lab Termodinamika</b><small>2 Hari lagi</small></div><button onClick={() => openUpload("assignment-2")}>Upload</button></article>
              </div>
            </section>
            <section>
              <div className="murid-section-heading"><h2>Nilai Terakhir</h2></div>
              <div className="murid-latest-grades"><article><small>Sejarah</small><b>92</b><i>+4 pts</i></article><article><small>Aljabar</small><b className="purple-text">85</b><i>Rata-rata</i></article></div>
            </section>
          </div>
        </div>
        <section className="murid-dashboard-classes">
          <div className="murid-section-heading"><h2>Kelas Saya</h2><button onClick={() => setActive("Kelas Saya")}>Lihat Semua Kelas</button></div>
          <div className="murid-dashboard-class-grid">
            {subjects.slice(0, 3).map((subject) => (
              <article className="murid-dashboard-class" key={subject.name}>
                <div className="murid-cover-placeholder" />
                <div className="murid-dashboard-class-body">
                  <b>{subject.name}</b><small>{subject.teacher}</small>
                  <div className="murid-progress-label"><span>PROGRES</span><b>{subject.progress}%</b></div>
                  <div className="murid-progress"><i className={subject.color} style={{ width: `${subject.progress}%` }} /></div>
                  <button onClick={() => setSelectedSubject(subject)}>{subject.progress === 100 ? "Selesai ⊙" : "Lihat Materi"}</button>
                </div>
              </article>
            ))}
            <button className="murid-add-class" onClick={() => setActive("Kelas Saya")}><span>＋</span><b>Tambah Kelas</b></button>
          </div>
        </section>
      </>
    );
  }

  function renderClasses() {
    return (
      <>
        <div className="murid-page-heading">
          <div className="murid-eyebrow">Siswa <span>• Kelas 10-A</span></div>
          <h1>Kelas Saya</h1>
          <p>Kelola materi dan pantau progres pembelajaran Anda di semester ini.</p>
        </div>
        <div className="murid-class-overview">
          <article className="murid-progress-overview">
            <small>KESELURUHAN PROGRES</small>
            <h2>78% Materi Selesai</h2>
            <div className="murid-progress"><i className="blue" style={{ width: "78%" }} /></div>
            <p>Bagus! Kamu telah menyelesaikan 24 dari 32 topik minggu ini.</p>
          </article>
          <button className="murid-upcoming-card" onClick={openTaskList}>
            <span>▣</span><small>Tugas Mendatang</small><b>4 Tugas</b><i>Lihat Tugas&nbsp; →</i>
          </button>
        </div>
        <section className="murid-classes-section">
          <h2>Mata Pelajaran</h2>
          <div className="murid-class-grid">
            {subjects.map((subject) => (
              <article className="murid-class-card" key={subject.name}>
                <div className="murid-class-cover" />
                <div className="murid-teacher">{subject.teacher}</div>
                <div className="murid-class-card-body">
                  <h3>{subject.name}</h3>
                  <p>{subject.detail}</p>
                  <div className="murid-progress-label"><span>Progres Belajar</span><b>{subject.progress}%</b></div>
                  <div className="murid-progress"><i className={subject.color} style={{ width: `${subject.progress}%` }} /></div>
                  <button className={subject.progress === 100 ? "complete" : ""} onClick={() => setSelectedSubject(subject)}>
                    {subject.progress === 100 ? "Selesai ⊙" : "Lihat Materi ▣"}
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      </>
    );
  }

  function renderAssignments() {
    return (
      <>
        <div className="murid-page-heading murid-task-heading">
          <div><h1>Tugas &amp; Ujian</h1><p>Kelola tugas akademik dan jadwal ujianmu.</p></div>
          <span className="murid-student-tag">Siswa</span>
        </div>
        <div className="murid-task-stats">
          <article><span className="blue">▣</span><small>Tugas Aktif</small><b>{assignments.filter((item) => item.status === "Belum Dikumpulkan").length}</b></article>
          <article><span className="purple">⇥</span><small>Ujian Terdekat</small><b className="purple-text">{assignments.filter((item) => item.kind === "UJIAN AKHIR" && item.status === "Mendatang").length}</b></article>
        </div>
        <div className="murid-task-filters" role="tablist" aria-label="Filter tugas">
          {(["Semua", "Belum Selesai", "Menunggu Nilai", "Selesai"] as const).map((filter) => (
            <button type="button" role="tab" aria-selected={assignmentFilter === filter} className={assignmentFilter === filter ? "selected" : ""} key={filter} onClick={() => setAssignmentFilter(filter)}>{filter}</button>
          ))}
        </div>
        <section className="murid-assignment-list">
          {filteredAssignments.map((assignment) => (
            <article className="murid-assignment-card" key={assignment.id}>
              <header><span className={assignment.kind === "UJIAN AKHIR" ? "purple-text" : ""}>{assignment.subject}</span><b className={`murid-assignment-status ${assignment.status.toLowerCase().replaceAll(" ", "-")}`}>{assignment.status}</b></header>
              <h2>{assignment.title}</h2>
              <p>{assignment.description}</p>
              {assignment.status === "Belum Dikumpulkan" && <div className="murid-assignment-meta"><span className="urgent">◷ &nbsp;{assignment.due}</span><span>☆ &nbsp;100 Poin</span></div>}
              {assignment.status === "Mendatang" && <div className="murid-assignment-schedule"><div><small>JADWAL</small><b>{assignment.due}</b></div><button onClick={() => setSelectedSubject(subjects.find((subject) => subject.name === "Fisika") ?? null)}>Lihat Detail</button></div>}
              {assignment.status === "Menunggu Nilai" && assignment.fileName && <div className="murid-submitted-file"><span>▤ &nbsp;{assignment.fileName}</span><b>⊙</b></div>}
              {assignment.status === "Selesai" && <strong className="murid-assignment-score">{assignment.score}</strong>}
              {assignment.status === "Belum Dikumpulkan" && <button className="murid-upload-button" onClick={() => openUpload(assignment.id)}>⇧ &nbsp;Kirim Jawaban</button>}
            </article>
          ))}
          {filteredAssignments.length === 0 && <p className="murid-no-assignments">Tidak ada tugas pada kategori ini.</p>}
        </section>
      </>
    );
  }

  function renderGrades() {
    return (
      <>
        <div className="murid-grade-page-heading">
          <div><div className="murid-eyebrow blue-text">HASIL STUDI</div><h1>Semester Ganjil 2026</h1></div>
          <button className="murid-primary-button" onClick={downloadReport}>⇩ &nbsp;Unduh Rapor</button>
        </div>
        <div className="murid-grade-overview">
          <article className="murid-average-card">
            <div><h2>Rata-rata Nilai</h2><p>Tren perkembangan nilai 4 periode terakhir</p></div>
            <div className="murid-average-score"><b>89,4</b><small>+2,1 dari periode lalu</small></div>
            <div className="murid-grade-chart">
              {[34, 48, 57, 68].map((height, index) => <div key={index}><i className={index === 3 ? "current" : ""} style={{ height: `${height}%` }} /><small>{["Triwulan 1", "Triwulan 2", "Triwulan 3", "Semester 1"][index]}</small></div>)}
            </div>
          </article>
          <div className="murid-grade-highlights">
            <article><small>Mata Pelajaran Diambil</small><b>12</b><i><span /></i></article>
            <article><small>Peringkat Kelas</small><b>05<small>/32</small></b><span>Top 15% Prestasi Akademik</span></article>
          </div>
        </div>
        <section className="murid-card murid-grade-card">
          <div className="murid-panel-head"><h2>Detail Nilai Mata Pelajaran</h2><button className="murid-sort-button" onClick={() => setGradesAscending((ascending) => !ascending)}>☷ &nbsp;{gradesAscending ? "Nilai Terendah" : "Urutkan"}</button></div>
          <div className="murid-grade-table">
            <div className="murid-grade-row header"><div>MATA PELAJARAN</div><div>TUGAS</div><div>UTS</div><div>UAS</div><div>NILAI AKHIR</div></div>
            {[...gradeRows].sort((a, b) => gradesAscending ? a.final - b.final : b.final - a.final).map((row) => (
              <div className="murid-grade-row" key={row.name}>
                <div className="murid-subject"><span className={`murid-subject-icon ${row.tone}`}>{row.icon}</span><span><b>{row.name}</b><small>{row.teacher} • {row.credits}</small></span></div>
                <div>{row.task}</div><div>{row.midterm}</div><div>{row.final}</div><div><b className={`murid-grade-letter ${row.grade === "B+" ? "neutral" : ""}`}>{row.grade}</b></div>
              </div>
            ))}
          </div>
          <button className="murid-view-all" onClick={downloadReport}>Lihat Semua Riwayat Nilai</button>
        </section>
        <div className="murid-quick-links">
          <button onClick={() => window.alert("Hubungi guru pengampu atau wali kelas untuk mengajukan peninjauan nilai.")}><span>ⓘ</span><span><b>Butuh Klarifikasi Nilai?</b><small>Hubungi guru pengampu atau ajukan peninjauan nilai melalui wali kelas.</small></span></button>
          <button onClick={downloadReport}><span>▧</span><span><b>Transkrip Akademik</b><small>Akses rekap nilai lengkap dari semester pertama hingga saat ini.</small></span></button>
        </div>
      </>
    );
  }

  function renderSettings() {
    return (
      <>
        <div className="murid-page-heading murid-settings-heading"><h1>Pengaturan Akun</h1><p>Kelola informasi profil siswa, preferensi notifikasi, dan keamanan akun.</p></div>
        <form className="murid-settings-profile murid-card" onSubmit={saveProfile}>
          <div className="murid-profile-summary"><div className="murid-profile-avatar" /><div><b>{profile.name}</b><small>Siswa Kelas {profile.className || "Belum dipilih"} • NIS 202610042</small></div></div>
          <div className="murid-profile-fields">
            <label>Nama Lengkap<input value={profile.name} required onChange={(event) => { setProfile({ ...profile, name: event.target.value }); setProfileSaved(false); }} /></label>
            <label>Email Sekolah<input type="email" value={profile.email} required onChange={(event) => { setProfile({ ...profile, email: event.target.value }); setProfileSaved(false); }} /></label>
            <label>Kelas
              <select value={profile.classId || classes.find((classRecord) => classRecord.name === profile.className)?.id || ""} onChange={(event) => {
                const selectedClass = classes.find((classRecord) => classRecord.id === event.target.value);
                setProfile({ ...profile, classId: event.target.value, className: selectedClass?.name || "" });
                setProfileSaved(false);
              }} disabled={!profileAuthenticated || classesLoading || classes.length === 0}>
                <option value="">Pilih kelas aktif</option>
                {classes.map((classRecord) => <option key={classRecord.id} value={classRecord.id}>{classRecord.name}</option>)}
              </select>
              {classesLoading && <small className="murid-class-help">Memuat daftar kelas…</small>}
              {!classesLoading && classesError && <small className="murid-class-error">{classesError}</small>}
              {!classesLoading && !classesError && classes.length === 0 && <small className="murid-class-help">Belum ada kelas aktif di Data Master.</small>}
            </label>
            <label>Nomor WhatsApp<input value={profile.phone} onChange={(event) => { setProfile({ ...profile, phone: event.target.value }); setProfileSaved(false); }} /></label>
          </div>
        </form>
        <section className="murid-settings-notifications murid-card">
          <h2>Preferensi Notifikasi</h2>
          <label><span><b>Pengingat Tenggat Tugas</b><small>Kirim pengingat 24 jam sebelum batas pengumpulan tugas.</small></span><input type="checkbox" checked={notifications.assignmentReminders} onChange={(event) => updateNotifications("assignmentReminders", event.target.checked)} /></label>
          <label><span><b>Publikasi Nilai Baru</b><small>Dapatkan notifikasi saat guru mengunggah nilai tugas atau ujian.</small></span><input type="checkbox" checked={notifications.newGrades} onChange={(event) => updateNotifications("newGrades", event.target.checked)} /></label>
          <label><span><b>Pengumuman Wali Kelas</b><small>Terima pemberitahuan agenda sekolah dan jadwal ujian terbaru.</small></span><input type="checkbox" checked={notifications.announcements} onChange={(event) => updateNotifications("announcements", event.target.checked)} /></label>
        </section>
        <section className="murid-settings-security murid-card">
          <div><h2>Keamanan Akun</h2><p>Kata sandi terakhir diperbarui 3 bulan yang lalu.</p></div>
          <div><button type="button" className="murid-secondary-button" onClick={() => setSecurityDialog(true)}>Ubah Kata Sandi</button><button type="button" className="murid-primary-button" onClick={(event) => {
            const form = event.currentTarget.closest(".murid-content")?.querySelector<HTMLFormElement>(".murid-settings-profile");
            form?.requestSubmit();
          }} disabled={profileLoading || !profileAuthenticated}>{profileLoading ? "Menyimpan…" : profileAuthenticated ? "Simpan Perubahan" : "Masuk untuk menyimpan"}</button></div>
        </section>
        {profileError && <p className="murid-profile-error" role="alert">{profileError} {profileError.includes("Silakan masuk") && <a href="/login">Masuk ke akun siswa</a>}</p>}
        {profileSaved && <p className="murid-save-message" role="status">Profil dan kelas tersimpan di database, serta terlihat oleh role lain.</p>}
      </>
    );
  }

  return (
    <main className="murid-app">
      <aside className="murid-desktop-sidebar">
        <div className="murid-sidebar-user">
          <div className="murid-sidebar-avatar">{profile.name.split(" ").map((part) => part[0]).slice(0, 2).join("")}</div>
          <div><strong>{profile.name}</strong><small>Siswa Kelas {profile.className || "—"}</small></div>
        </div>
        <nav className="murid-side-nav" aria-label="Menu siswa">
          {menu.map((item) => (
            <button type="button" key={item} className={active === item ? "active" : ""} onClick={() => setActive(item)}>
              <span className="symbol">{icons[item]}</span>{item}
            </button>
          ))}
        </nav>
        <button type="button" className="murid-logout" onClick={logout}>↪ &nbsp;Keluar</button>
        <div className="murid-sidebar-foot">EDUMANAGE PRO V1.0.4</div>
      </aside>

      <section className="murid-main">
        <header className="murid-header">
          <div className="murid-header-inner">
            <div className="murid-brand">LMS Citra Negara <span>• {active === "Dashboard" ? "Dashboard Akademik" : active}</span></div>
            <div className="murid-actions">
              <button type="button" className="murid-notification-button" aria-label="Notifikasi" onClick={() => setNotificationOpen((open) => !open)}>♧<i /></button>
              <div className="murid-header-avatar">{profile.name.split(" ").map((part) => part[0]).slice(0, 2).join("")}</div>
              {notificationOpen && <div className="murid-notification-popover"><b>Notifikasi</b><p>{assignments.filter((item) => item.status === "Belum Dikumpulkan").length} tugas menunggu dikumpulkan.</p><button onClick={() => { setNotificationOpen(false); openTaskList(); }}>Lihat Tugas →</button></div>}
            </div>
          </div>
        </header>

        <div className={`murid-content murid-page-${active.toLowerCase().replaceAll(" ", "-").replace("&", "dan")}`}>
          {active === "Dashboard" && renderDashboard()}
          {active === "Kelas Saya" && renderClasses()}
          {active === "Tugas & Ujian" && renderAssignments()}
          {active === "Nilai Akademik" && renderGrades()}
          {active === "Pengaturan" && renderSettings()}
        </div>
        <footer className="murid-footer">© 2026 EduManage Pro. All rights reserved Academic System.</footer>
      </section>

      <nav className="murid-mobile-nav" aria-label="Menu siswa">
        {menu.map((item) => (
          <button type="button" key={item} className={active === item ? "active" : ""} onClick={() => setActive(item)}>
            <span className="murid-nav-symbol">{icons[item]}</span><span>{item === "Tugas & Ujian" ? "Tugas" : item === "Nilai Akademik" ? "Nilai" : item}</span>
          </button>
        ))}
      </nav>

      {uploadTarget && (
        <div className="murid-modal-overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) setUploadTarget(null); }}>
          <section className="murid-modal">
            <header><h2>Kirim Jawaban</h2><button type="button" aria-label="Tutup" onClick={() => setUploadTarget(null)}>×</button></header>
            <p>Pilih file jawaban (PDF, DOC, atau gambar; maksimal 10 MB).</p>
            <input className="murid-answer-file" type="file" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png" onChange={handleAssignmentFile} />
            <button type="button" className="murid-secondary-button" onClick={() => setUploadTarget(null)}>Batal</button>
          </section>
        </div>
      )}

      {selectedSubject && (
        <div className="murid-modal-overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedSubject(null); }}>
          <section className="murid-modal">
            <header><h2>{selectedSubject.name}</h2><button type="button" aria-label="Tutup" onClick={() => setSelectedSubject(null)}>×</button></header>
            <p>Pengajar: {selectedSubject.teacher}</p>
            <p>{selectedSubject.detail}</p>
            <div className="murid-modal-material"><b>Materi pembelajaran</b><span>Modul pembelajaran {selectedSubject.name}</span><span>Latihan dan rangkuman semester</span></div>
            <button type="button" className="murid-primary-button" onClick={() => setSelectedSubject(null)}>Tutup</button>
          </section>
        </div>
      )}

      {securityDialog && (
        <div className="murid-modal-overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) setSecurityDialog(false); }}>
          <section className="murid-modal">
            <header><h2>Ubah Kata Sandi</h2><button type="button" aria-label="Tutup" onClick={() => setSecurityDialog(false)}>×</button></header>
            <p>Perubahan kata sandi perlu diproses melalui autentikasi akun sekolah.</p>
            <button type="button" className="murid-primary-button" onClick={() => setSecurityDialog(false)}>Mengerti</button>
          </section>
        </div>
      )}
    </main>
  );
}
