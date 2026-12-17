"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import "./guru.css";

type GuruPage = "Dashboard" | "Data Master" | "Curriculum" | "Reports" | "Settings";
type MasterTab = "Siswa" | "Kelas";
type Student = { id: string; name: string; detail: string; status: "Aktif" | "Nonaktif" };
type Material = {
  id: string;
  title: string;
  type: "VIDEO" | "PDF" | "SLIDE";
  subject: string;
  classroom: string;
  date: string;
  status: "Published" | "Draft";
  views: number;
  downloads: number;
  pages: number;
  fileName: string;
};
type Grade = { id: number; name: string; task: number; uts: number; uas: number };
type Assignment = { id: string; subject: string; title: string; description: string; status: "Belum Dikumpulkan"; due: string; kind: "TUGAS"; classroom: string };

const navigation: Array<{ name: GuruPage; icon: string }> = [
  { name: "Dashboard", icon: "▦" },
  { name: "Data Master", icon: "▤" },
  { name: "Curriculum", icon: "▣" },
  { name: "Reports", icon: "▥" },
  { name: "Settings", icon: "⚙" },
];

const seedGrades: Grade[] = [
  { id: 1, name: "Adi Nugraha", task: 85, uts: 80, uas: 88 },
  { id: 2, name: "Budi Setiawan", task: 95, uts: 92, uas: 96 },
  { id: 3, name: "Citra Kirana", task: 72, uts: 70, uas: 75 },
  { id: 4, name: "Dian Sastro", task: 60, uts: 65, uas: 62 },
  { id: 5, name: "Eka Saputra", task: 88, uts: 85, uas: 82 },
];

const schedule = [
  { time: "08:00", period: "AM", title: "Matematika Wajib", room: "Kelas 12-IPA | Lab Matematika", color: "blue" },
  { time: "10:30", period: "AM", title: "Fisika Dasar", room: "Kelas 10-B | Ruang 304", color: "purple" },
  { time: "12:00", period: "PM", title: "Istirahat", room: "Kantin Pusat", color: "gray" },
  { time: "01:30", period: "PM", title: "Matematika Wajib", room: "Kelas 11-IPA 3 | Ruang 202", color: "blue" },
];

function readStoredMaterials(): Material[] {
  try {
    const stored = window.localStorage.getItem("citra-negara-guru-materials");
    if (!stored) return [];
    const materials: unknown = JSON.parse(stored);
    if (!Array.isArray(materials)) throw new Error("Format data materi tidak valid.");
    return materials as Material[];
  } catch (error) {
    console.error("Gagal memuat materi guru:", error);
    return [];
  }
}

function scoreFor(grade: Grade) {
  return Number(((grade.task + grade.uts + grade.uas) / 3).toFixed(1));
}

function gradeLabel(score: number) {
  if (score >= 90) return "A+";
  if (score >= 80) return "A";
  if (score >= 70) return "B";
  return "C";
}

export default function GuruDashboard() {
  const [active, setActive] = useState<GuruPage>("Dashboard");
  const [students, setStudents] = useState<Student[]>([]);
  const [classes, setClasses] = useState<Student[]>([]);
  const [masterTab, setMasterTab] = useState<MasterTab>("Siswa");
  const [masterSearch, setMasterSearch] = useState("");
  const [classFilter, setClassFilter] = useState("Semua Kelas");
  const [masterLoading, setMasterLoading] = useState(false);
  const [masterError, setMasterError] = useState("");
  const [studentProfile, setStudentProfile] = useState<Student | null>(null);
  const [reportStudents, setReportStudents] = useState<Student[]>([]);
  const [reportLoading, setReportLoading] = useState(false);
  const [reportError, setReportError] = useState("");
  const [materials, setMaterials] = useState<Material[]>([]);
  const [materialSearch, setMaterialSearch] = useState("");
  const [subjectFilter, setSubjectFilter] = useState("Semua Mata Pelajaran");
  const [materialClassFilter, setMaterialClassFilter] = useState("Semua Kelas");
  const [statusFilter, setStatusFilter] = useState("Semua Status");
  const [materialModal, setMaterialModal] = useState(false);
  const [editingMaterial, setEditingMaterial] = useState<string | null>(null);
  const [materialForm, setMaterialForm] = useState({
    title: "",
    type: "PDF" as Material["type"],
    subject: "",
    classroom: "",
    status: "Draft" as Material["status"],
    fileName: "",
  });
  const [gradeSearch, setGradeSearch] = useState("");
  const [gradeDialog, setGradeDialog] = useState<Grade | null>(null);
  const [grades, setGrades] = useState(seedGrades);
  const [gradeClass, setGradeClass] = useState("Semua Kelas");
  const [gradeSubject, setGradeSubject] = useState("Matematika Wajib");
  const [semester, setSemester] = useState("Ganjil 2023/2024");
  const [profile, setProfile] = useState({
    name: "Budi Setiawan, M.Pd.",
    id: "19880421-201",
    email: "budi.setiawan@edumanage.id",
    phone: "+62 812-3456-7890",
    subject: "Matematika (Kelas 10, 11, 12)",
  });
  const [photo, setPhoto] = useState("");
  const [profileSaved, setProfileSaved] = useState(false);
  const [notifications, setNotifications] = useState({ tasks: true, curriculum: true });
  const [passwordDialog, setPasswordDialog] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState("");
  const [assignmentModal, setAssignmentModal] = useState(false);
  const [assignmentForm, setAssignmentForm] = useState({ title: "", subject: "", classroom: "", due: "", description: "" });
  const [assignmentClasses, setAssignmentClasses] = useState<Array<{ id: string; name: string }>>([]);
  const [assignmentClassesLoading, setAssignmentClassesLoading] = useState(false);
  const [assignmentSaving, setAssignmentSaving] = useState(false);
  const [assignmentError, setAssignmentError] = useState("");
  const [assignmentNotice, setAssignmentNotice] = useState("");

  useEffect(() => {
    setMaterials(readStoredMaterials());
    try {
      const savedProfile = window.localStorage.getItem("citra-negara-guru-account");
      if (savedProfile) setProfile((current) => ({ ...current, ...JSON.parse(savedProfile) }));
      const savedPhoto = window.localStorage.getItem("citra-negara-guru-photo");
      if (savedPhoto) setPhoto(savedPhoto);
      const savedNotifications = window.localStorage.getItem("citra-negara-guru-notifications");
      if (savedNotifications) setNotifications((current) => ({ ...current, ...JSON.parse(savedNotifications) }));
      const savedGrades = window.localStorage.getItem("citra-negara-guru-grades");
      if (savedGrades) setGrades(JSON.parse(savedGrades));
    } catch (error) {
      console.error("Gagal memuat pengaturan guru:", error);
    }
  }, []);

  useEffect(() => {
    if (active !== "Data Master") return;
    let cancelled = false;

    async function loadMasterData() {
      try {
        setMasterLoading(true);
        setMasterError("");
        const [studentResponse, classResponse] = await Promise.all([
          fetch("/api/admin/data-master?category=Siswa", { cache: "no-store" }),
          fetch("/api/admin/data-master?category=Kelas", { cache: "no-store" }),
        ]);
        const [studentResult, classResult] = await Promise.all([studentResponse.json(), classResponse.json()]);
        if (!studentResponse.ok || !studentResult.success) throw new Error(studentResult.message || "Gagal mengambil data siswa");
        if (!classResponse.ok || !classResult.success) throw new Error(classResult.message || "Gagal mengambil data kelas");
        if (cancelled) return;

        const mapRecords = (items: Array<{ _id: string; name: string; detail: string; status: string }>): Student[] =>
          items.map((item) => ({
            id: item._id,
            name: item.name,
            detail: item.detail,
            status: item.status === "Nonaktif" ? "Nonaktif" : "Aktif",
          }));
        setStudents(mapRecords(studentResult.data));
        setClasses(mapRecords(classResult.data));
      } catch (error) {
        if (cancelled) return;
        console.error("Load Guru Master Data Error:", error);
        setMasterError(error instanceof Error ? error.message : "Gagal mengambil data master");
      } finally {
        if (!cancelled) setMasterLoading(false);
      }
    }

    loadMasterData();
    return () => { cancelled = true; };
  }, [active]);

  useEffect(() => {
    if (active !== "Reports") return;
    let cancelled = false;

    async function loadReportStudents() {
      try {
        setReportLoading(true);
        setReportError("");
        const response = await fetch("/api/admin/data-master?category=Siswa", { cache: "no-store" });
        const result = await response.json();
        if (!response.ok || !result.success || !Array.isArray(result.data)) {
          throw new Error(result.message || "Gagal mengambil daftar siswa dari Data Master");
        }
        if (cancelled) return;
        setReportStudents(result.data.map((item: { _id: string; name: string; detail: string; status: string }) => ({
          id: item._id,
          name: item.name,
          detail: item.detail || "",
          status: item.status === "Nonaktif" ? "Nonaktif" : "Aktif",
        })));
      } catch (error) {
        if (cancelled) return;
        console.error("Load Report Students Error:", error);
        setReportError(error instanceof Error ? error.message : "Gagal mengambil daftar siswa");
      } finally {
        if (!cancelled) setReportLoading(false);
      }
    }

    loadReportStudents();
    return () => { cancelled = true; };
  }, [active]);

  const activeStudentCount = students.filter((student) => student.status === "Aktif").length;
  const studentClasses = Array.from(new Set(students.map((student) => student.detail).filter(Boolean)));
  const activeClassCount = classes.filter((item) => item.status === "Aktif").length;
  const visibleMasterRows = (masterTab === "Siswa" ? students : classes).filter((record) => {
    const matchesText = `${record.name} ${record.detail}`.toLowerCase().includes(masterSearch.toLowerCase());
    const matchesClass = masterTab !== "Siswa" || classFilter === "Semua Kelas" || record.detail === classFilter;
    return matchesText && matchesClass;
  });

  const visibleMaterials = useMemo(() => materials.filter((material) => {
    const matchesText = `${material.title} ${material.subject} ${material.classroom}`.toLowerCase().includes(materialSearch.toLowerCase());
    return matchesText
      && (subjectFilter === "Semua Mata Pelajaran" || material.subject === subjectFilter)
      && (materialClassFilter === "Semua Kelas" || material.classroom === materialClassFilter)
      && (statusFilter === "Semua Status" || material.status === statusFilter);
  }), [materials, materialSearch, subjectFilter, materialClassFilter, statusFilter]);
  const publishedCount = materials.filter((material) => material.status === "Published").length;
  const totalViews = materials.reduce((sum, material) => sum + material.views, 0);
  const totalDownloads = materials.reduce((sum, material) => sum + material.downloads, 0);
  const visibleReportStudents = reportStudents.filter((student) => {
    const matchesName = student.name.toLowerCase().includes(gradeSearch.toLowerCase());
    const matchesClass = gradeClass === "Semua Kelas" || student.detail === gradeClass;
    return matchesName && matchesClass;
  });
  const visibleGrades = visibleReportStudents.map((student) => ({
    student,
    grade: grades.find((grade) => grade.name.trim().toLowerCase() === student.name.trim().toLowerCase()),
  }));
  const reportGrades = visibleGrades.flatMap((row) => row.grade ? [row.grade] : []);
  const averageGrade = reportGrades.length
    ? (reportGrades.reduce((sum, grade) => sum + scoreFor(grade), 0) / reportGrades.length).toFixed(1)
    : "0.0";
  const passingCount = reportGrades.filter((grade) => scoreFor(grade) >= 75).length;

  function persistMaterials(nextMaterials: Material[]) {
    try {
      window.localStorage.setItem("citra-negara-guru-materials", JSON.stringify(nextMaterials));
      setMaterials(nextMaterials);
      return true;
    } catch (error) {
      console.error("Gagal menyimpan materi guru:", error);
      alert("Materi tidak dapat disimpan di browser ini.");
      return false;
    }
  }

  function openMaterialForm(material?: Material) {
    setEditingMaterial(material?.id ?? null);
    setMaterialForm(material
      ? {
          title: material.title,
          type: material.type,
          subject: material.subject,
          classroom: material.classroom,
          status: material.status,
          fileName: material.fileName,
        }
      : { title: "", type: "PDF", subject: "", classroom: "", status: "Draft", fileName: "" });
    setMaterialModal(true);
  }

  function saveMaterial(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const existing = materials.find((item) => item.id === editingMaterial);
    const material: Material = {
      id: editingMaterial ?? `${Date.now()}`,
      title: materialForm.title.trim(),
      type: materialForm.type,
      subject: materialForm.subject.trim().toUpperCase(),
      classroom: materialForm.classroom.trim(),
      date: new Intl.DateTimeFormat("id-ID", { day: "2-digit", month: "short", year: "numeric" }).format(new Date()),
      status: materialForm.status,
      views: existing?.views ?? 0,
      downloads: existing?.downloads ?? 0,
      pages: existing?.pages ?? 0,
      fileName: materialForm.fileName,
    };
    const next = editingMaterial
      ? materials.map((item) => item.id === editingMaterial ? material : item)
      : [material, ...materials];
    if (persistMaterials(next)) setMaterialModal(false);
  }

  function deleteMaterial(material: Material) {
    if (!window.confirm(`Hapus materi "${material.title}"?`)) return;
    persistMaterials(materials.filter((item) => item.id !== material.id));
  }

  async function openAssignmentForm() {
    setAssignmentForm({ title: "", subject: "", classroom: "Semua Kelas", due: "", description: "" });
    setAssignmentError("");
    setAssignmentModal(true);
    await loadAssignmentClasses();
  }

  async function loadAssignmentClasses() {
    try {
      setAssignmentClassesLoading(true);
      const response = await fetch("/api/admin/data-master?category=Kelas", { cache: "no-store" });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Gagal memuat daftar kelas");
      const activeClasses = (result.data as Array<{ _id: string; name: string; status: string }>)
        .filter((item) => item.status === "Aktif")
        .map((item) => ({ id: item._id, name: item.name }));
      setAssignmentClasses(activeClasses);
      setAssignmentForm((current) => ({
        ...current,
        classroom: current.classroom === "Semua Kelas" || activeClasses.some((item) => item.name === current.classroom)
          ? current.classroom
          : activeClasses[0]?.name || "Semua Kelas",
      }));
    } catch (error) {
      console.error("Gagal memuat kelas untuk tugas:", error);
      setAssignmentClasses([]);
    } finally {
      setAssignmentClassesLoading(false);
    }
  }

  async function saveAssignment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAssignmentSaving(true);
    setAssignmentError("");
    setAssignmentNotice("");
    const dueDate = new Date(`${assignmentForm.due}T23:59`);
    const assignment: Assignment = {
      id: `assignment-${Date.now()}`,
      subject: assignmentForm.subject.trim().toUpperCase(),
      title: assignmentForm.title.trim(),
      description: assignmentForm.description.trim(),
      status: "Belum Dikumpulkan",
      due: Number.isNaN(dueDate.getTime())
        ? assignmentForm.due
        : new Intl.DateTimeFormat("id-ID", { day: "2-digit", month: "short", year: "numeric" }).format(dueDate),
      kind: "TUGAS",
      classroom: assignmentForm.classroom.trim(),
    };

    try {
      const response = await fetch("/api/assignments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: assignment.title,
          subject: assignment.subject,
          classroom: assignment.classroom,
          description: assignment.description,
          dueDate: assignmentForm.due,
        }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Gagal mengirim tugas.");
      setAssignmentModal(false);
      setAssignmentNotice(`Tugas "${assignment.title}" berhasil tersimpan dan dikirim untuk ${assignment.classroom}.`);
    } catch (error) {
      console.error("Gagal mengirim tugas:", error);
      setAssignmentError(error instanceof Error ? error.message : "Tugas tidak dapat dikirim.");
    } finally {
      setAssignmentSaving(false);
    }
  }

  function saveAccount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      window.localStorage.setItem("citra-negara-guru-account", JSON.stringify(profile));
      setProfileSaved(true);
    } catch (error) {
      console.error("Gagal menyimpan profil guru:", error);
      alert("Profil tidak dapat disimpan di browser ini.");
    }
  }

  function saveNotifications(next: typeof notifications) {
    setNotifications(next);
    try {
      window.localStorage.setItem("citra-negara-guru-notifications", JSON.stringify(next));
    } catch (error) {
      console.error("Gagal menyimpan notifikasi guru:", error);
      alert("Preferensi notifikasi tidak dapat disimpan.");
    }
  }

  function uploadPhoto(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png"].includes(file.type) || file.size > 2 * 1024 * 1024) {
      alert("Foto harus JPG/PNG dengan ukuran maksimal 2 MB.");
      event.target.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const image = String(reader.result);
      setPhoto(image);
      try {
        window.localStorage.setItem("citra-negara-guru-photo", image);
      } catch (error) {
        console.error("Gagal menyimpan foto guru:", error);
        alert("Foto tidak dapat disimpan di browser ini.");
      }
    };
    reader.readAsDataURL(file);
  }

  function downloadGrades(format: "csv" | "pdf") {
    if (format === "pdf") {
      window.print();
      return;
    }
    const rows = [
      ["Nama Siswa", "Tugas", "UTS", "UAS", "Nilai Akhir", "Predikat"],
      ...reportGrades.map((grade) => [
        grade.name,
        grade.task,
        grade.uts,
        grade.uas,
        scoreFor(grade),
        gradeLabel(scoreFor(grade)),
      ]),
    ];
    const csv = rows.map((row) => row.map((field) => `"${String(field).replaceAll('"', '""')}"`).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "laporan-nilai-siswa.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  async function logout() {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      window.location.href = "/login";
    }
  }

  const title = active === "Dashboard"
    ? "Dashboard Guru"
    : active === "Data Master"
      ? "Data Master Guru"
      : active === "Curriculum"
        ? "Manajemen Materi"
        : active === "Reports"
          ? "Laporan Nilai Siswa"
          : "Pengaturan Akun";

  return (
    <main className="gm-shell">
      <aside className="gm-sidebar">
        <div className="gm-brand">EduManage Pro<small>Administrator Panel</small></div>
        <nav className="gm-nav" aria-label="Menu guru">
          {navigation.map((item) => (
            <button type="button" key={item.name} className={active === item.name ? "active" : ""} onClick={() => setActive(item.name)}>
              <span>{item.icon}</span>{item.name}
            </button>
          ))}
        </nav>
        <button type="button" className="gm-logout" onClick={logout}>⇥ &nbsp; Logout</button>
      </aside>

      <section className="gm-main">
        <header className="gm-topbar">
          <strong>{active === "Dashboard" ? "LMS Citra Negara" : title}</strong>
          <div className="gm-user">
            <button type="button" aria-label="Notifikasi" onClick={() => setActive("Settings")}>♧<i /></button>
            <span className="gm-user-photo">
              {photo ? <img src={photo} alt="Foto profil guru" /> : <b>BS</b>}
            </span>
            <span><b>{profile.name}</b><small>{profile.id}</small></span>
          </div>
        </header>

        <div className={`gm-content ${active === "Dashboard" ? "gm-dashboard-content" : ""}`}>
          {active === "Dashboard" && (
            <>
              <div className="gm-dashboard-heading">
                <div><h1>Selamat Pagi, {profile.name.split(",")[0]}</h1><p>Berikut adalah ringkasan kegiatan akademik Anda hari ini.</p></div>
                <button className="gm-primary" onClick={() => { setActive("Reports"); setGradeDialog(grades[0]); }}>✓ &nbsp;Quick Assessment</button>
              </div>
              <div className="gm-dashboard-grid">
                <div className="gm-dashboard-left">
                  <button className="gm-overdue-card" onClick={() => setActive("Reports")}>
                    <span className="gm-red-icon">♧</span><span className="gm-card-arrow">›</span>
                    <strong>12</strong><b>TUGAS BELUM DINILAI</b><small>3 Tugas Melewati Batas Waktu</small>
                  </button>
                  <section className="gm-card gm-academic-card">
                    <div className="gm-card-title"><h2>Academic Overview</h2><button onClick={() => setActive("Reports")}>Minggu Ini⌄</button></div>
                    <div className="gm-chart">
                      {[42, 70, 50, 90, 60, 75, 84].map((height, index) => <i key={index} style={{ height: `${height}%` }} />)}
                    </div>
                    <div className="gm-chart-caption"><strong>88%</strong><span>Rata-rata Kelas<br /><small>↑ 4.2% dari minggu lalu</small></span></div>
                  </section>
                  <section className="gm-card gm-active-classes">
                    <div className="gm-card-title"><h2>Daftar Kelas Aktif</h2><button onClick={() => setActive("Data Master")}>Lihat Semua Kelas</button></div>
                    <div className="gm-class-grid">
                      {([
                        ["Matematika Wajib", "XII IPA 1 • 36 Siswa", 78, "blue"],
                        ["Fisika Dasar", "X-B • 32 Siswa", 42, "purple"],
                      ] as const).map(([name, detail, progress, tone]) => (
                        <article className="gm-class-card" key={name}>
                          <div className={`gm-class-icon ${tone}`}>{tone === "blue" ? "Σ" : "⚗"}</div>
                          <h3>{name}</h3><p>{detail}</p>
                          <div className="gm-progress-caption"><span>Progress Kurikulum</span><b>{progress}%</b></div>
                          <div className="gm-progress-track"><i className={tone} style={{ width: `${progress}%` }} /></div>
                          <button onClick={() => setActive("Curriculum")}>Lihat Materi</button>
                        </article>
                      ))}
                    </div>
                  </section>
                </div>
                <div className="gm-dashboard-right">
                  <section className="gm-card gm-schedule-card">
                    <div className="gm-card-title"><h2>Jadwal Hari Ini</h2><button aria-label="Lihat jadwal">▦</button></div>
                    {schedule.map((item) => (
                      <article className={`gm-schedule-row ${item.color}`} key={`${item.time}-${item.title}`}>
                        <span><b>{item.time}</b><small>{item.period}</small></span>
                        <div><b>{item.title}</b><small>{item.room}</small></div>
                      </article>
                    ))}
                  </section>
                  <section className="gm-card gm-activity-card">
                    <div className="gm-card-title"><h2>Aktivitas Terakhir</h2></div>
                    <article><i className="blue" /><div><b>Andi Pratama mengumpulkan tugas &apos;Turunan Fungsi&apos;.</b><small>10 menit yang lalu</small></div></article>
                    <article><i className="teal" /><div><span>{materials[0] ? `Materi tersedia: ${materials[0].title} — ${materials[0].classroom}` : "Belum ada materi yang dibagikan."}</span><small>{materials[0] ? materials[0].date : "Unggah materi melalui Curriculum"}</small></div></article>
                    <article><i className="red" /><div><span>Batas waktu kuis &apos;Vektor&apos; telah berakhir.</span><small>4 jam yang lalu</small></div></article>
                    <button className="gm-activity-more" onClick={() => setActive("Reports")}>Tampilkan Lebih Banyak</button>
                  </section>
                </div>
              </div>
            </>
          )}

          {active === "Data Master" && (
            <>
              <div className="gm-page-heading"><h1>Data Master Guru</h1><p>Lihat dan telusuri data siswa serta kelas yang Anda ampu untuk mendukung proses belajar mengajar yang lebih terukur.</p></div>
              <div className="gm-master-summary">
                <article className="gm-summary-card"><span className="gm-summary-icon blue">♟</span><small>TOTAL SISWA</small><strong>{masterLoading ? "—" : students.length}</strong><b>↗ Tersebar di {studentClasses.length} kelas</b></article>
                <article className="gm-summary-card"><span className="gm-summary-icon purple">▣</span><small>KELAS AKTIF</small><strong>{masterLoading ? "—" : activeClassCount}</strong><b>Tahun Ajaran 2023/2024</b></article>
                <article className="gm-attendance-summary"><small>▦ &nbsp; RERATA KEHADIRAN</small><strong>96.8%</strong><span>Sangat Baik — Di atas rata-rata sekolah (92%)</span><i><b /></i></article>
              </div>
              <section className="gm-master-panel">
                <div className="gm-tabs">
                  <button className={masterTab === "Siswa" ? "selected" : ""} onClick={() => { setMasterTab("Siswa"); setClassFilter("Semua Kelas"); }}>♙ &nbsp;Daftar Siswa</button>
                  <button className={masterTab === "Kelas" ? "selected" : ""} onClick={() => setMasterTab("Kelas")}>✣ &nbsp;Daftar Kelas</button>
                </div>
                <div className="gm-master-toolbar">
                  <label className="gm-search"><span>⌕</span><input value={masterSearch} onChange={(event) => setMasterSearch(event.target.value)} placeholder={masterTab === "Siswa" ? "Cari nama atau NIS siswa..." : "Cari nama kelas..."} /></label>
                  {masterTab === "Siswa" && <select value={classFilter} onChange={(event) => setClassFilter(event.target.value)}><option>Semua Kelas</option>{studentClasses.map((item) => <option key={item}>{item}</option>)}</select>}
                  <button className="gm-filter-button" onClick={() => setClassFilter("Semua Kelas")}>☷ &nbsp;Filter</button>
                </div>
                {masterError && <p className="gm-error">{masterError}</p>}
                <div className="gm-table-scroll">
                  <table className="gm-table">
                    <thead><tr>{masterTab === "Siswa" ? <><th>NIS</th><th>NAMA LENGKAP</th><th>KELAS</th><th>STATUS</th><th>AKSI</th></> : <><th>NO</th><th>NAMA KELAS</th><th>WALI KELAS</th><th>STATUS</th><th>AKSI</th></>}</tr></thead>
                    <tbody>
                      {visibleMasterRows.map((item, index) => (
                        <tr key={item.id}>
                          <td>{masterTab === "Siswa" ? "—" : String(index + 1).padStart(2, "0")}</td>
                          <td><span className="gm-student-name"><i>{item.name.slice(0, 2).toUpperCase()}</i><b>{item.name}</b></span></td>
                          <td><span className="gm-class-tag">{item.detail || "—"}</span></td>
                          <td><span className={`gm-status ${item.status === "Aktif" ? "active" : "inactive"}`}>● &nbsp;{item.status}</span></td>
                          <td><button className="gm-profile-link" onClick={() => setStudentProfile(item)}>Lihat Profil ›</button></td>
                        </tr>
                      ))}
                      {masterLoading && <tr><td className="gm-empty" colSpan={5}>Memuat data...</td></tr>}
                      {!masterLoading && !visibleMasterRows.length && <tr><td className="gm-empty" colSpan={5}>{masterError ? "Data tidak dapat dimuat." : "Data belum tersedia."}</td></tr>}
                    </tbody>
                  </table>
                </div>
                <footer className="gm-table-footer">Menampilkan {visibleMasterRows.length} dari {masterTab === "Siswa" ? students.length : classes.length} data</footer>
              </section>
            </>
          )}

          {active === "Curriculum" && (
            <>
              {assignmentNotice && <p className="gm-assignment-feedback success" role="status">{assignmentNotice}</p>}
              <div className="gm-page-heading gm-heading-action"><div><h1>Manajemen Materi</h1><p>Kelola modul, video, dokumen, dan tugas pembelajaran kelas Anda.</p></div><div className="gm-heading-buttons"><button className="gm-secondary-action" onClick={openAssignmentForm}>＋ &nbsp;Buat Tugas</button><button className="gm-primary" onClick={() => openMaterialForm()}>⇧ &nbsp;Upload Materi Baru</button></div></div>
              <div className="gm-material-summary">
                <article className="gm-summary-card gm-views-card"><small>Total Views</small><strong>{totalViews.toLocaleString("id-ID")}</strong><b>↗ Ringkasan seluruh materi</b></article>
                <article className="gm-summary-card"><small>Materi Publish</small><strong>{publishedCount}</strong><i className="gm-summary-check">✓</i></article>
                <article className="gm-summary-card"><small>Total Download</small><strong>{totalDownloads.toLocaleString("id-ID")}</strong><i className="gm-summary-download">⇩</i></article>
              </div>
              <div className="gm-material-filters">
                <label className="gm-search"><span>⌕</span><input value={materialSearch} onChange={(event) => setMaterialSearch(event.target.value)} placeholder="Cari judul materi..." /></label>
                <select value={subjectFilter} onChange={(event) => setSubjectFilter(event.target.value)}><option>Semua Mata Pelajaran</option>{Array.from(new Set(materials.map((item) => item.subject))).filter(Boolean).map((item) => <option key={item}>{item}</option>)}</select>
                <select value={materialClassFilter} onChange={(event) => setMaterialClassFilter(event.target.value)}><option>Semua Kelas</option>{Array.from(new Set(materials.map((item) => item.classroom))).filter(Boolean).map((item) => <option key={item}>{item}</option>)}</select>
                <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option>Semua Status</option><option>Published</option><option>Draft</option></select>
              </div>
              <div className="gm-material-list">
                {visibleMaterials.map((material) => (
                  <article className="gm-material-row" key={material.id}>
                    <div className={`gm-material-icon ${material.type.toLowerCase()}`}>{material.type === "VIDEO" ? "▶" : material.type === "SLIDE" ? "▣" : "▤"}</div>
                    <div className="gm-material-info"><div className="gm-material-tags"><span className={material.type.toLowerCase()}>{material.type}</span><b>{material.subject}</b></div><strong>{material.title}</strong><small>{material.classroom} | Diupload: {material.date}</small>{material.fileName && <small>{material.fileName}</small>}</div>
                    <div className="gm-material-metric"><small>{material.type === "PDF" ? "Downloads" : "Views"}</small><b>{(material.type === "PDF" ? material.downloads : material.views).toLocaleString("id-ID")}</b></div>
                    <div className="gm-material-metric"><small>{material.type === "SLIDE" ? "Slides" : material.type === "PDF" ? "Pages" : "Filesize"}</small><b>{material.type === "VIDEO" ? "—" : material.type === "PDF" ? material.pages : material.pages}</b></div>
                    <span className={`gm-material-status ${material.status === "Published" ? "published" : "draft"}`}>● {material.status}</span>
                    <details className="gm-material-menu"><summary aria-label="Aksi materi">⋮</summary><button onClick={() => openMaterialForm(material)}>Edit</button><button onClick={() => deleteMaterial(material)}>Hapus</button></details>
                  </article>
                ))}
                {!visibleMaterials.length && <p className="gm-empty">Tidak ada materi yang cocok dengan pencarian atau filter.</p>}
              </div>
              {visibleMaterials.length > 3 && <button className="gm-load-more" onClick={() => setMaterialSearch("")}>Muat Lebih Banyak</button>}
            </>
          )}

          {active === "Reports" && (
            <>
              <h1 className="gm-report-title">Laporan Nilai Siswa</h1>
              <div className="gm-report-toolbar">
                <label><small>Kelas</small><select value={gradeClass} onChange={(event) => setGradeClass(event.target.value)}><option>Semua Kelas</option>{Array.from(new Set(reportStudents.map((student) => student.detail).filter(Boolean))).map((className) => <option key={className}>{className}</option>)}</select></label>
                <label><small>Mata Pelajaran</small><select value={gradeSubject} onChange={(event) => setGradeSubject(event.target.value)}><option>Matematika Wajib</option><option>Fisika Dasar</option><option>Statistika</option></select></label>
                <label><small>Semester</small><select value={semester} onChange={(event) => setSemester(event.target.value)}><option>Ganjil 2023/2024</option><option>Genap 2023/2024</option><option>Ganjil 2024/2025</option></select></label>
                <button className="gm-primary" onClick={() => setGradeSearch("")}>▽ &nbsp;Tampilkan Data</button>
                <div className="gm-export"><b>Export Nilai</b><div><button onClick={() => downloadGrades("csv")}>▤ CSV</button><button onClick={() => downloadGrades("pdf")}>▧ PDF</button></div></div>
              </div>
              <div className="gm-grade-kpis">
                <article><small>Rata-rata Kelas</small><strong>{reportGrades.length ? averageGrade : "—"}</strong><b>↗ Dari siswa yang memiliki nilai</b></article>
                <article><small>Nilai Tertinggi</small><strong className="purple">{reportGrades.length ? Math.max(...reportGrades.map(scoreFor)).toFixed(1) : "—"}</strong><b>{reportGrades.length ? reportGrades.slice().sort((a, b) => scoreFor(b) - scoreFor(a))[0]?.name : "Belum ada nilai"}</b></article>
                <article><small>Siswa Lulus KKM</small><strong className="teal">{passingCount}<span>/{reportGrades.length}</span></strong><i><b style={{ width: `${reportGrades.length ? (passingCount / reportGrades.length) * 100 : 0}%` }} /></i></article>
                <article><small>Status Laporan</small><strong className="draft-dot">● Draft</strong><button onClick={() => visibleReportStudents[0] && setGradeDialog(grades.find((grade) => grade.name.trim().toLowerCase() === visibleReportStudents[0].name.trim().toLowerCase()) ?? { id: Date.now(), name: visibleReportStudents[0].name, task: 0, uts: 0, uas: 0 })}>Lengkapi Data →</button></article>
              </div>
              <section className="gm-grades-panel">
                <div className="gm-grade-heading"><div><h2>Daftar Nilai Akhir</h2><p>Menampilkan data untuk {reportStudents.length} siswa dari Data Master</p></div><label className="gm-search"><span>⌕</span><input value={gradeSearch} onChange={(event) => setGradeSearch(event.target.value)} placeholder="Cari nama siswa..." /></label></div>
                <div className="gm-table-scroll"><table className="gm-table gm-grades-table"><thead><tr><th>NO</th><th>NAMA SISWA</th><th>TUGAS</th><th>UTS</th><th>UAS</th><th>NILAI AKHIR</th><th>PREDIKAT</th><th>AKSI</th></tr></thead><tbody>
                  {visibleGrades.map(({ student, grade }, index) => <tr key={student.id}><td>{String(index + 1).padStart(2, "0")}</td><td><b>{student.name}</b></td><td>{grade?.task ?? "—"}</td><td>{grade?.uts ?? "—"}</td><td>{grade?.uas ?? "—"}</td><td>{grade ? <strong className={`gm-score ${gradeLabel(scoreFor(grade)).startsWith("A") ? "good" : gradeLabel(scoreFor(grade)) === "B" ? "medium" : "low"}`}>{scoreFor(grade).toFixed(1)}</strong> : "—"}</td><td>{grade ? <span className="gm-grade-badge">{gradeLabel(scoreFor(grade))}</span> : "—"}</td><td><button className="gm-edit-grade" onClick={() => setGradeDialog(grade ?? { id: Date.now(), name: student.name, task: 0, uts: 0, uas: 0 })} aria-label={`${grade ? "Edit" : "Tambah"} nilai ${student.name}`}>☷</button></td></tr>)}
                  {reportLoading && <tr><td colSpan={8} className="gm-empty">Memuat daftar siswa...</td></tr>}
                  {!reportLoading && !visibleGrades.length && <tr><td colSpan={8} className="gm-empty">{reportError || "Siswa tidak ditemukan."}</td></tr>}
                </tbody></table></div>
                <footer className="gm-table-footer">Menampilkan {visibleGrades.length} dari {reportStudents.length} Siswa</footer>
              </section>
              <div className="gm-report-foot"><span>● &nbsp;Role: Guru Pengampu</span><span>● &nbsp;Tahun Ajaran: 2023/2024</span></div>
            </>
          )}

          {active === "Settings" && (
            <>
              <div className="gm-page-heading"><h1>Pengaturan Akun</h1><p>Kelola informasi profil, preferensi notifikasi, dan keamanan akun Anda.</p></div>
              <div className="gm-settings-layout">
                <aside className="gm-settings-tabs">
                  <button type="button" className="selected">♙ &nbsp;Profil Saya</button>
                  <button type="button" onClick={() => document.getElementById("gm-notifications")?.scrollIntoView({ behavior: "smooth" })}>♧ &nbsp;Notifikasi</button>
                  <button type="button" onClick={() => setPasswordDialog(true)}>⬟ &nbsp;Keamanan</button>
                </aside>
                <div className="gm-settings-main">
                  <section className="gm-settings-card">
                    <header><h2>Profil Saya</h2><span>Guru Aktif</span></header>
                    <form onSubmit={saveAccount}>
                      <div className="gm-photo-row"><div className="gm-photo">{photo ? <img src={photo} alt="Foto profil" /> : <b>BS</b>}</div><div><b>Foto Profil</b><small>Format JPG atau PNG. Maksimal 2MB.</small><input type="file" id="gm-photo-upload" accept="image/jpeg,image/png" hidden onChange={uploadPhoto} /><button type="button" onClick={() => document.getElementById("gm-photo-upload")?.click()}>Ganti Foto</button><button type="button" className="secondary" onClick={() => { setPhoto(""); window.localStorage.removeItem("citra-negara-guru-photo"); }}>Hapus</button></div></div>
                      <div className="gm-profile-fields">
                        <label>Nama Lengkap<input value={profile.name} onChange={(event) => { setProfile({ ...profile, name: event.target.value }); setProfileSaved(false); }} required /></label>
                        <label>NIP / ID Guru<input value={profile.id} disabled /></label>
                        <label>Email Institusi<input type="email" value={profile.email} onChange={(event) => { setProfile({ ...profile, email: event.target.value }); setProfileSaved(false); }} required /></label>
                        <label>No. Telepon<input value={profile.phone} onChange={(event) => { setProfile({ ...profile, phone: event.target.value }); setProfileSaved(false); }} /></label>
                        <label className="full">Mata Pelajaran Utama<input value={profile.subject} onChange={(event) => { setProfile({ ...profile, subject: event.target.value }); setProfileSaved(false); }} /></label>
                      </div>
                      <div className="gm-save-row"><span>{profileSaved ? "Perubahan tersimpan di browser ini." : ""}</span><button className="gm-primary">Simpan Perubahan</button></div>
                    </form>
                  </section>
                  <div className="gm-security-row">
                    <section className="gm-settings-card gm-preferences" id="gm-notifications"><h3>♧ &nbsp;Preferensi Notifikasi</h3><label>Tugas Baru Dikumpul<input type="checkbox" checked={notifications.tasks} onChange={(event) => saveNotifications({ ...notifications, tasks: event.target.checked })} /></label><label>Pengumuman Kurikulum<input type="checkbox" checked={notifications.curriculum} onChange={(event) => saveNotifications({ ...notifications, curriculum: event.target.checked })} /></label><button onClick={() => document.getElementById("gm-notifications")?.scrollIntoView({ behavior: "smooth" })}>Selengkapnya →</button></section>
                    <section className="gm-settings-card gm-security"><h3>♙ &nbsp;Keamanan Akun</h3><p>Jaga keamanan akun Anda dengan kata sandi yang kuat.</p><button onClick={() => setPasswordDialog(true)}>⚿ &nbsp;Ubah Kata Sandi</button><small>⬟ 2FA Aktif</small></section>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </section>

      {materialModal && (
        <div className="gm-modal-overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) setMaterialModal(false); }}>
          <form className="gm-modal" onSubmit={saveMaterial}>
            <header><h2>{editingMaterial ? "Edit Materi" : "Upload Materi Baru"}</h2><button type="button" onClick={() => setMaterialModal(false)}>×</button></header>
            <label>Judul Materi<input value={materialForm.title} onChange={(event) => setMaterialForm({ ...materialForm, title: event.target.value })} required /></label>
            <div className="gm-form-grid">
              <label>Jenis<select value={materialForm.type} onChange={(event) => setMaterialForm({ ...materialForm, type: event.target.value as Material["type"] })}><option>PDF</option><option>VIDEO</option><option>SLIDE</option></select></label>
              <label>Status<select value={materialForm.status} onChange={(event) => setMaterialForm({ ...materialForm, status: event.target.value as Material["status"] })}><option>Draft</option><option>Published</option></select></label>
              <label>Mata Pelajaran<input value={materialForm.subject} onChange={(event) => setMaterialForm({ ...materialForm, subject: event.target.value })} required /></label>
              <label>Kelas<input value={materialForm.classroom} onChange={(event) => setMaterialForm({ ...materialForm, classroom: event.target.value })} required /></label>
            </div>
            <label>Pilih File<input type="file" accept=".pdf,.ppt,.pptx,.mp4,.mov" onChange={(event) => setMaterialForm({ ...materialForm, fileName: event.target.files?.[0]?.name ?? "" })} /><small>File saat ini dicatat di browser; upload server belum dikonfigurasi.</small></label>
            <footer><button type="button" className="secondary" onClick={() => setMaterialModal(false)}>Batal</button><button className="gm-primary">Simpan Materi</button></footer>
          </form>
        </div>
      )}

      {assignmentModal && (
        <div className="gm-modal-overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) setAssignmentModal(false); }}>
          <form className="gm-modal" onSubmit={saveAssignment}>
            <header><h2>Buat &amp; Kirim Tugas</h2><button type="button" onClick={() => setAssignmentModal(false)}>×</button></header>
            {assignmentError && <p className="gm-assignment-feedback error" role="alert">{assignmentError}</p>}
            <label>Judul Tugas<input value={assignmentForm.title} onChange={(event) => setAssignmentForm({ ...assignmentForm, title: event.target.value })} required /></label>
            <div className="gm-form-grid">
              <label>Mata Pelajaran<input value={assignmentForm.subject} onChange={(event) => setAssignmentForm({ ...assignmentForm, subject: event.target.value })} placeholder="Contoh: Matematika" required /></label>
              <label>Kelas
                <select value={assignmentForm.classroom} onChange={(event) => setAssignmentForm({ ...assignmentForm, classroom: event.target.value })} required>
                  <option value="" disabled>{assignmentClassesLoading ? "Memuat kelas..." : "Pilih kelas"}</option>
                  <option value="Semua Kelas">Semua Kelas</option>
                  {assignmentClasses.map((classroom) => <option key={classroom.id} value={classroom.name}>{classroom.name}</option>)}
                </select>
                {assignmentClasses.length === 0 && !assignmentClassesLoading && <small>Tugas dapat dikirim ke Semua Kelas sementara Data Master belum memiliki kelas.</small>}
              </label>
              <label>Tenggat Pengumpulan<input type="date" value={assignmentForm.due} onChange={(event) => setAssignmentForm({ ...assignmentForm, due: event.target.value })} required /></label>
            </div>
            <label>Instruksi Tugas<textarea value={assignmentForm.description} onChange={(event) => setAssignmentForm({ ...assignmentForm, description: event.target.value })} rows={4} placeholder="Tuliskan instruksi atau materi yang harus dikerjakan siswa..." required /></label>
            <footer><button type="button" className="secondary" onClick={() => setAssignmentModal(false)}>Batal</button><button type="submit" className="gm-primary" disabled={assignmentSaving}>{assignmentSaving ? "Mengirim..." : "Kirim Tugas"}</button></footer>
          </form>
        </div>
      )}

      {studentProfile && (
        <div className="gm-modal-overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) setStudentProfile(null); }}>
          <section className="gm-modal"><header><h2>Profil Siswa</h2><button onClick={() => setStudentProfile(null)}>×</button></header><dl><dt>Nama Lengkap</dt><dd>{studentProfile.name}</dd><dt>Kelas</dt><dd>{studentProfile.detail || "Belum diisi"}</dd><dt>Status</dt><dd>{studentProfile.status}</dd><dt>NIS</dt><dd>Belum tersedia</dd></dl></section>
        </div>
      )}

      {gradeDialog && (
        <div className="gm-modal-overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) setGradeDialog(null); }}>
          <form className="gm-modal" onSubmit={(event) => {
            event.preventDefault();
            const existing = grades.some((item) => item.id === gradeDialog.id);
            const nextGrades = existing
              ? grades.map((item) => item.id === gradeDialog.id ? gradeDialog : item)
              : [...grades, gradeDialog];
            try {
              window.localStorage.setItem("citra-negara-guru-grades", JSON.stringify(nextGrades));
              setGrades(nextGrades);
              setGradeDialog(null);
            } catch (error) {
              console.error("Gagal menyimpan nilai:", error);
              alert("Nilai tidak dapat disimpan di browser ini.");
            }
          }}>
            <header><h2>Edit Nilai - {gradeDialog.name}</h2><button type="button" onClick={() => setGradeDialog(null)}>×</button></header>
            {(["task", "uts", "uas"] as const).map((key) => <label key={key}>{key === "task" ? "Nilai Tugas" : key.toUpperCase()}<input type="number" min="0" max="100" value={gradeDialog[key]} onChange={(event) => setGradeDialog({ ...gradeDialog, [key]: Number(event.target.value) })} required /></label>)}
            <footer><button type="button" className="secondary" onClick={() => setGradeDialog(null)}>Batal</button><button className="gm-primary">Simpan Nilai</button></footer>
          </form>
        </div>
      )}

      {passwordDialog && (
        <div className="gm-modal-overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) setPasswordDialog(false); }}>
          <form className="gm-modal" onSubmit={(event) => { event.preventDefault(); setPasswordMessage("Fitur ubah kata sandi perlu dihubungkan ke autentikasi akun."); }}>
            <header><h2>Ubah Kata Sandi</h2><button type="button" onClick={() => { setPasswordDialog(false); setPasswordMessage(""); }}>×</button></header>
            <label>Kata Sandi Saat Ini<input type="password" required /></label><label>Kata Sandi Baru<input type="password" minLength={8} required /></label>
            {passwordMessage && <p className="gm-form-message">{passwordMessage}</p>}
            <footer><button type="button" className="secondary" onClick={() => setPasswordDialog(false)}>Batal</button><button className="gm-primary">Lanjutkan</button></footer>
          </form>
        </div>
      )}
    </main>
  );
}
