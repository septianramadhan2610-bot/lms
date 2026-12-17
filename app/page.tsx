import Image from "next/image";
import Link from "next/link";

function Icon({ type }: { type: "book" | "users" | "chart" | "calendar" | "check" | "shield" | "arrow" }) {
  const paths = {
    book: <><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z"/><path d="M8 7h8M8 11h6"/></>,
    users: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></>,
    chart: <><path d="M3 3v18h18"/><path d="m7 16 4-4 3 3 5-7"/></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/><path d="M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01"/></>,
    check: <><circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/></>,
    shield: <><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/></>,
    arrow: <><path d="M5 12h14M13 6l6 6-6 6"/></>,
  };
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[type]}</svg>;
}

export default function Home() {
  return (
    <main className="landing">
      <nav className="nav-wrap" aria-label="Navigasi utama">
        <div className="container nav">
          <Link href="/" className="brand" aria-label="Beranda LMS Citra Negara">
            <span className="brand-mark"><span>CN</span></span>
            <span className="brand-text"><strong>Citra Negara</strong><small>Learning Portal</small></span>
          </Link>
          <div className="nav-links">
            <Link href="#fitur">Fitur</Link>
            <Link href="#tentang">Tentang</Link>
            <Link href="#peran">Untuk Siapa</Link>
            <Link href="#kontak">Kontak</Link>
          </div>
          <Link href="/login" className="nav-login">Masuk <Icon type="arrow" /></Link>
        </div>
      </nav>

      <section className="hero">
        <div className="hero-orb hero-orb-one" />
        <div className="hero-orb hero-orb-two" />
        <div className="container hero-grid">
          <div className="hero-copy">
            <div className="eyebrow"><span /> Portal Pendidikan Terintegrasi</div>
            <h1>Belajar Lebih Mudah,<br/><em>Berkembang Lebih Jauh.</em></h1>
            <p className="hero-lead">Satu ruang belajar untuk menghubungkan guru, siswa, orang tua, dan sekolah dalam pengalaman pendidikan yang lebih terarah.</p>
            <div className="hero-actions">
              <Link href="/login" className="button-primary">Mulai Belajar <Icon type="arrow" /></Link>
              <Link href="#fitur" className="button-secondary">Lihat Fitur <span>↓</span></Link>
            </div>
            <div className="trust-row">
              <div className="avatars"><span>A</span><span>R</span><span>D</span><b>+</b></div>
              <p><strong>Dipercaya 1.200+ siswa</strong><br/>sebagai mitra belajar digital</p>
            </div>
          </div>

          <div className="hero-visual">
            <div className="dashboard-card">
              <aside className="mock-sidebar">
                <div className="mock-logo">CN</div>
                <span className="active">▦</span><span>▣</span><span>▤</span><span>◫</span>
              </aside>
              <div className="mock-main">
                <div className="mock-header"><div><small>Selamat datang kembali,</small><b>Rania Putri</b></div><div className="mock-avatar">RP</div></div>
                <div className="mock-stats">
                  <article><span className="stat-icon blue">▣</span><div><small>Kelas Aktif</small><strong>8</strong></div></article>
                  <article><span className="stat-icon green">✓</span><div><small>Tugas Selesai</small><strong>24</strong></div></article>
                  <article><span className="stat-icon orange">◷</span><div><small>Progres</small><strong>86%</strong></div></article>
                </div>
                <div className="mock-content">
                  <div className="course-panel">
                    <div className="panel-title"><b>Kelas Mendatang</b><small>Lihat semua</small></div>
                    <div className="course-row"><span className="course-icon">ƒ</span><div><strong>Matematika</strong><small>Bab 5 · Fungsi Kuadrat</small></div><b>08:30</b></div>
                    <div className="course-row"><span className="course-icon purple">A</span><div><strong>Bahasa Indonesia</strong><small>Teks Argumentasi</small></div><b>10:15</b></div>
                  </div>
                  <div className="progress-panel"><b>Progres Mingguan</b><div className="ring"><span>86<small>%</small></span></div><small className="ring-label">Sangat baik!</small></div>
                </div>
              </div>
            </div>
            <div className="float-card float-task"><span className="float-check">✓</span><div><small>Tugas terbaru</small><strong>14 selesai</strong></div></div>
            <div className="float-card float-grade"><div className="grade-badge">A</div><div><small>Nilai rata-rata</small><strong>91.5</strong></div></div>
          </div>
        </div>
      </section>

      <section className="partners">
        <div className="container partner-row">
          <p>Terintegrasi untuk<br/><strong>seluruh ekosistem sekolah</strong></p>
          <div className="partner-item"><span>AD</span><b>Admin</b></div>
          <div className="partner-item"><span>GR</span><b>Guru</b></div>
          <div className="partner-item"><span>KR</span><b>Kurikulum</b></div>
          <div className="partner-item"><span>KS</span><b>Kepala Sekolah</b></div>
          <div className="partner-item"><span>SW</span><b>Siswa</b></div>
        </div>
      </section>

      <section className="features" id="fitur">
        <div className="container">
          <div className="section-heading">
            <div><span className="section-kicker">Fitur Utama</span><h2>Semua yang dibutuhkan,<br/><em>ada dalam satu platform.</em></h2></div>
            <p>Dari materi hingga penilaian, kelola aktivitas pembelajaran dengan mudah dan transparan.</p>
          </div>
          <div className="feature-grid">
            <article><div className="feature-icon blue"><Icon type="book" /></div><h3>Ruang Kelas Digital</h3><p>Akses materi, tugas, dan diskusi kelas dalam satu tempat yang mudah digunakan.</p><Link href="/login">Pelajari lebih lanjut <span>→</span></Link></article>
            <article><div className="feature-icon green"><Icon type="users" /></div><h3>Kolaborasi Aktif</h3><p>Guru dan siswa dapat berinteraksi secara real-time melalui forum dan notifikasi.</p><Link href="/login">Pelajari lebih lanjut <span>→</span></Link></article>
            <article><div className="feature-icon orange"><Icon type="chart" /></div><h3>Pemantauan Progres</h3><p>Pantau perkembangan belajar dengan laporan dan statistik yang mudah dipahami.</p><Link href="/login">Pelajari lebih lanjut <span>→</span></Link></article>
            <article><div className="feature-icon purple"><Icon type="calendar" /></div><h3>Penjadwalan Fleksibel</h3><p>Atur jadwal, tenggat tugas, dan agenda sekolah tanpa perlu pencatatan manual.</p><Link href="/login">Pelajari lebih lanjut <span>→</span></Link></article>
          </div>
        </div>
      </section>

      <section className="about" id="tentang">
        <div className="container about-grid">
          <div className="photo-wrap"><Image src="/school.jpg" alt="Lingkungan belajar sekolah" fill sizes="(max-width: 800px) 100vw, 50vw"/><div className="photo-stat"><strong>98%</strong><span>Tingkat kehadiran<br/>aktivitas digital</span></div></div>
          <div className="about-copy"><span className="section-kicker">Tentang LMS</span><h2>Belajar menjadi lebih terhubung.</h2><p>Portal Citra Negara dirancang untuk mendukung kegiatan belajar mengajar secara menyeluruh. Informasi tetap tertata, komunikasi lancar, dan proses akademik dapat dipantau dari mana saja.</p><ul><li><span><Icon type="check" /></span><div><strong>Terpusat &amp; Aman</strong><small>Data akademik terlindungi dalam satu sistem.</small></div></li><li><span><Icon type="shield" /></span><div><strong>Mudah untuk Semua</strong><small>Antarmuka sederhana bagi setiap role pengguna.</small></div></li></ul><Link href="/login" className="text-link">Jelajahi portal <Icon type="arrow" /></Link></div>
        </div>
      </section>

      <section className="roles" id="peran"><div className="container"><div className="role-header"><div><span className="section-kicker">Satu Portal, Banyak Peran</span><h2>Dirancang untuk<br/><em>setiap pengguna.</em></h2></div><Link href="/login" className="button-primary">Masuk ke Portal <Icon type="arrow" /></Link></div><div className="role-grid"><article><span>01</span><h3>Siswa</h3><p>Ikuti kelas, kerjakan tugas, dan pantau perkembangan nilai.</p></article><article><span>02</span><h3>Guru</h3><p>Kelola materi, nilai, kehadiran, dan interaksi kelas.</p></article><article><span>03</span><h3>Manajemen</h3><p>Dapatkan laporan terintegrasi untuk pengambilan keputusan.</p></article></div></div></section>

      <footer id="kontak"><div className="container footer-grid"><div><Link href="/" className="brand footer-brand"><span className="brand-mark"><span>CN</span></span><span className="brand-text"><strong>Citra Negara</strong><small>Learning Portal</small></span></Link><p>Membangun ekosistem pendidikan yang lebih terhubung, transparan, dan efektif.</p></div><div><strong>Platform</strong><Link href="#fitur">Fitur</Link><Link href="#tentang">Tentang LMS</Link><Link href="/login">Masuk</Link></div><div><strong>Pusat Bantuan</strong><a href="mailto:bantuan@citranegara.sch.id">bantuan@citranegara.sch.id</a><a href="tel:+622112345678">(021) 1234-5678</a></div></div><div className="container footer-bottom"><span>© 2026 Citra Negara. Semua hak dilindungi.</span><div><a href="#">Privasi</a><a href="#">Syarat Layanan</a></div></div></footer>
    </main>
  );
}
