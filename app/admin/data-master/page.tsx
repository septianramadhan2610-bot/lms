
"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { recordAdminActivity } from "../../../lib/admin-activity";
import "../admin.css";
import "./data-master.css";

type Category = "Siswa" | "Guru" | "Kelas" | "Mata Pelajaran";

type RecordItem = {
  id: string;
  name: string;
  detail: string;
  status: "Aktif" | "Nonaktif";
};

const categoryIcons: Record<Category, string> = {
  Siswa: "♙",
  Guru: "♟",
  Kelas: "▦",
  "Mata Pelajaran": "▤",
};

const detailLabels: Record<Category, string> = {
  Siswa: "Kelas",
  Guru: "Mata Pelajaran",
  Kelas: "Wali Kelas",
  "Mata Pelajaran": "Kode Mata Pelajaran",
};

export default function DataMasterPage() {
  const [category, setCategory] = useState<Category>("Siswa");

  const [data, setData] = useState<Record<Category, RecordItem[]>>({
    Siswa: [],
    Guru: [],
    Kelas: [],
    "Mata Pelajaran": [],
  });

  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [form, setForm] = useState({
    name: "",
    detail: "",
    status: "Aktif" as "Aktif" | "Nonaktif",
  });

  const categories: Category[] = [
    "Siswa",
    "Guru",
    "Kelas",
    "Mata Pelajaran",
  ];

  useEffect(() => {
    const requestedCategory = new URLSearchParams(window.location.search).get("category");

    if (
      requestedCategory === "Siswa" ||
      requestedCategory === "Guru" ||
      requestedCategory === "Kelas" ||
      requestedCategory === "Mata Pelajaran"
    ) {
      setCategory(requestedCategory);
    }
  }, []);

  // MENGAMBIL DATA DARI MONGODB
  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);

        const response = await fetch(
          `/api/admin/data-master?category=${encodeURIComponent(category)}`
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Gagal mengambil data");
        }

        const formattedData: RecordItem[] = result.data.map(
          (item: any) => ({
            id: item._id,
            name: item.name,
            detail: item.detail,
            status: item.status,
          })
        );

        setData((previous) => ({
          ...previous,
          [category]: formattedData,
        }));
      } catch (error) {
        console.error("Fetch Data Error:", error);
        alert("Gagal mengambil data dari MongoDB");
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [category]);

  const currentData = data[category];

  const filteredData = useMemo(() => {
    return currentData.filter((item) =>
      `${item.name} ${item.detail} ${item.status}`
        .toLowerCase()
        .includes(search.toLowerCase())
    );
  }, [currentData, search]);

  const totalAktif = currentData.filter(
    (item) => item.status === "Aktif"
  ).length;

  // MODAL TAMBAH DATA
  function openAddModal() {
    setEditingId(null);

    setForm({
      name: "",
      detail: "",
      status: "Aktif",
    });

    setShowModal(true);
  }

  // MODAL EDIT DATA
  function openEditModal(item: RecordItem) {
    setEditingId(item.id);

    setForm({
      name: item.name,
      detail: item.detail,
      status: item.status,
    });

    setShowModal(true);
  }

  // HAPUS DATA DARI MONGODB
  async function handleDelete(id: string) {
    const deletedItem = currentData.find((item) => item.id === id);
    const confirmed = window.confirm(
      "Apakah kamu yakin ingin menghapus data ini?"
    );

    if (!confirmed) return;

    try {
      setLoading(true);

      const response = await fetch(
        `/api/admin/data-master?id=${id}`,
        {
          method: "DELETE",
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Gagal menghapus data");
      }

      setData((previous) => ({
        ...previous,
        [category]: previous[category].filter(
          (item) => item.id !== id
        ),
      }));
      recordAdminActivity(
        "Data master dihapus",
        `${category}: ${deletedItem?.name || id}`
      );

      alert("Data berhasil dihapus!");
    } catch (error) {
      console.error("Delete Data Error:", error);

      alert(
        error instanceof Error
          ? error.message
          : "Gagal menghapus data"
      );
    } finally {
      setLoading(false);
    }
  }

  // TAMBAH DAN EDIT DATA
  async function handleSubmit(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    if (!form.name.trim() || !form.detail.trim()) {
      alert("Semua kolom wajib diisi!");
      return;
    }

    try {
      setLoading(true);

      const payload = {
        category,
        name: form.name,
        detail: form.detail,
        status: form.status,
      };

      const response = await fetch(
        "/api/admin/data-master",
        {
          method: editingId !== null ? "PATCH" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(
            editingId !== null
              ? { id: editingId, ...payload }
              : payload
          ),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Gagal menyimpan data");
      }

      const savedItem: RecordItem = {
        id: result.data._id,
        name: result.data.name,
        detail: result.data.detail,
        status: result.data.status,
      };

      if (editingId !== null) {
        setData((previous) => ({
          ...previous,
          [category]: previous[category].map((item) =>
            item.id === editingId ? savedItem : item
          ),
        }));
        recordAdminActivity(
          "Data master diperbarui",
          `${category}: ${savedItem.name}`
        );

        alert("Data berhasil diperbarui!");
      } else {
        setData((previous) => ({
          ...previous,
          [category]: [savedItem, ...previous[category]],
        }));
        recordAdminActivity(
          "Data master ditambahkan",
          `${category}: ${savedItem.name}`
        );

        alert("Data berhasil ditambahkan!");
      }

      setShowModal(false);
    } catch (error) {
      console.error("Submit Data Error:", error);

      alert(
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan saat menyimpan data"
      );
    } finally {
      setLoading(false);
    }
  }

  // PINDAH KATEGORI
  function changeCategory(item: Category) {
    setCategory(item);
    setSearch("");
  }

  return (
    <div className="cn-app">

      {/* SIDEBAR */}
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
          <Link href="/admin" className="cn-nav-item">
            <span className="cn-icon">▦</span>
            Dashboard
          </Link>

          <Link
            href="/admin/data-master"
            className="cn-nav-item active"
          >
            <span className="cn-icon">▣</span>
            Data Master
          </Link>

          <Link
            href="/admin#kurikulum"
            className="cn-nav-item"
          >
            <span className="cn-icon">▤</span>
            Kurikulum
          </Link>

          <Link
            href="/admin#laporan"
            className="cn-nav-item"
          >
            <span className="cn-icon">▥</span>
            Laporan
          </Link>

          <Link
            href="/admin#pengaturan-peran"
            className="cn-nav-item"
          >
            <span className="cn-icon">⚙</span>
            Pengaturan
          </Link>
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
            onClick={() => (window.location.href = "/login")}
          >
            ↪ Keluar
          </button>

          <span className="cn-version">
            Citra Negara LMS v1.0
          </span>
        </div>
      </aside>

      {/* MAIN */}
      <main className="cn-main">

        {/* HEADER */}
        <header className="cn-header">
          <div className="cn-mobile-brand">
            <div className="cn-brand-mark">C</div>
            Citra Negara
          </div>

          <div className="cn-breadcrumb">
            Administrator <i>/</i> <b>Data Master</b>
          </div>

          <div className="cn-header-actions">
            <button className="cn-icon-button">ⓘ</button>

            <button className="cn-icon-button cn-notification">
              ♧<em />
            </button>

            <div className="cn-header-user">
              <div className="cn-avatar">A</div>
              <span>Admin User</span>
              <b>⌄</b>
            </div>
          </div>
        </header>

        <div className="cn-content">

          {/* TITLE */}
          <div className="cn-section-heading">
            <div>
              <h1>Data Master</h1>
              <p>
                Kelola seluruh data utama sistem informasi akademik sekolah.
              </p>
            </div>

            <div className="cn-action-row">
              <button className="cn-button light">
                ↓ Export Data
              </button>

              <button
                className="cn-button primary"
                onClick={openAddModal}
              >
                + Tambah Data
              </button>
            </div>
          </div>

          {/* STATISTICS */}
          <div className="cn-master-grid">
            {categories.map((item) => (
              <div
                key={item}
                className={`cn-master-card ${
                  item === "Guru"
                    ? "teal"
                    : item === "Kelas"
                      ? "blue"
                      : "purple"
                }`}
              >
                <div className="cn-master-top">
                  <div className="cn-master-icon">
                    {categoryIcons[item]}
                  </div>

                  <span className="cn-pill">
                    Data Master
                  </span>
                </div>

                <h3>Total {item}</h3>

                <strong>{data[item].length}</strong>

                <small>
                  {data[item].filter(
                    (entry) => entry.status === "Aktif"
                  ).length}{" "}
                  data aktif
                </small>

                <button onClick={() => changeCategory(item)}>
                  Lihat Data →
                </button>
              </div>
            ))}
          </div>

          {/* TABLE */}
          <section className="cn-panel cn-data-panel">

            <div className="cn-panel-head cn-data-panel-head">
              <div>
                <h2>Daftar Data {category}</h2>

                <p>
                  Kelola dan perbarui informasi{" "}
                  {category.toLowerCase()}.
                </p>
              </div>

              <div className="cn-data-count">
                {currentData.length} Total Data
              </div>
            </div>

            {/* CATEGORY TABS */}
            <div className="cn-data-tabs">
              {categories.map((item) => (
                <button
                  key={item}
                  onClick={() => changeCategory(item)}
                  className={
                    category === item ? "selected" : ""
                  }
                >
                  {categoryIcons[item]} {item}
                </button>
              ))}
            </div>

            {/* SEARCH */}
            <div className="cn-data-toolbar">
              <div className="cn-data-search">
                <span>⌕</span>

                <input
                  type="text"
                  placeholder={`Cari data ${category.toLowerCase()}...`}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <span className="cn-muted-small">
                {loading
                  ? "Memuat data..."
                  : `${filteredData.length} data ditemukan`}
              </span>
            </div>

            {/* TABLE */}
            <div className="cn-table-scroll">
              <table className="cn-table">
                <thead>
                  <tr>
                    <th>NO</th>
                    <th>NAMA</th>
                    <th>
                      {detailLabels[category].toUpperCase()}
                    </th>
                    <th>STATUS</th>
                    <th>AKSI</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredData.length > 0 ? (
                    filteredData.map((item, index) => (
                      <tr key={item.id}>
                        <td>{index + 1}</td>

                        <td>
                          <div className="cn-data-name">
                            <div className="cn-data-avatar">
                              {item.name.charAt(0).toUpperCase()}
                            </div>

                            <b>{item.name}</b>
                          </div>
                        </td>

                        <td>{item.detail}</td>

                        <td>
                          <span
                            className={`cn-status ${
                              item.status === "Aktif"
                                ? "active"
                                : "archived"
                            }`}
                          >
                            {item.status}
                          </span>
                        </td>

                        <td>
                          <button
                            className="cn-table-action"
                            title="Edit"
                            onClick={() => openEditModal(item)}
                          >
                            ✎
                          </button>

                          <button
                            className="cn-table-action cn-delete-action"
                            title="Hapus"
                            onClick={() => handleDelete(item.id)}
                          >
                            ♲
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="cn-empty">
                        <div>▤</div>
                        <b>
                          {loading
                            ? "Memuat data..."
                            : "Data tidak ditemukan"}
                        </b>

                        <p>
                          {loading
                            ? "Mohon tunggu sebentar."
                            : "Coba gunakan kata pencarian lain."}
                        </p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="cn-data-footer">
              <span>
                Menampilkan {filteredData.length} dari{" "}
                {currentData.length} data
              </span>

              <span className="cn-data-active">
                {totalAktif} data aktif
              </span>
            </div>

          </section>

          <footer className="cn-footer">
            © 2026 Citra Negara Education Management System.
            All rights reserved.
          </footer>
        </div>
      </main>

      {/* MODAL TAMBAH / EDIT */}
      {showModal && (
        <div
          className="cn-modal-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              setShowModal(false);
            }
          }}
        >
          <div className="cn-modal">
            <div className="cn-modal-header">
              <div>
                <h2>
                  {editingId !== null
                    ? "Edit Data"
                    : "Tambah Data Baru"}
                </h2>

                <p>
                  Masukkan informasi {category.toLowerCase()}.
                </p>
              </div>

              <button
                className="cn-modal-close"
                onClick={() => setShowModal(false)}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label className="cn-modal-label">
                Nama {category}

                <input
                  type="text"
                  placeholder={`Masukkan nama ${category.toLowerCase()}`}
                  value={form.name}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      name: e.target.value,
                    })
                  }
                  required
                />
              </label>

              <label className="cn-modal-label">
                {detailLabels[category]}

                <input
                  type="text"
                  placeholder={`Masukkan ${detailLabels[category].toLowerCase()}`}
                  value={form.detail}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      detail: e.target.value,
                    })
                  }
                  required
                />
              </label>

              <label className="cn-modal-label">
                Status

                <select
                  value={form.status}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      status: e.target.value as
                        | "Aktif"
                        | "Nonaktif",
                    })
                  }
                >
                  <option value="Aktif">Aktif</option>
                  <option value="Nonaktif">Nonaktif</option>
                </select>
              </label>

              <div className="cn-modal-actions">
                <button
                  type="button"
                  className="cn-button light"
                  onClick={() => setShowModal(false)}
                  disabled={loading}
                >
                  Batal
                </button>

                <button
                  type="submit"
                  className="cn-button primary"
                  disabled={loading}
                >
                  {loading
                    ? "Menyimpan..."
                    : editingId !== null
                      ? "Simpan Perubahan"
                      : "Simpan Data"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
