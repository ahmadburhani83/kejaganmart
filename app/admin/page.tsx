'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ShieldCheck,
  CheckCircle2,
  Clock,
  AlertCircle,
  ArrowLeft,
  User,
  Store,
  CreditCard,
  Home,
  Building2,
  FileCheck,
  Check,
  X,
  RefreshCw,
  ShoppingBag,
  Eye,
  Camera,
  Upload,
  FileText,
  Zap,
  MapPin,
  Phone,
  Plus,
  Trash2,
  Edit2,
  Save,
  Sliders,
  ExternalLink,
  Search,
  Filter
} from 'lucide-react';
import {
  getCurrentSession,
  getRegisteredUsers,
  updateAccountVerification,
  getUserDocumentChecklist,
  UserSession,
  DocumentItemStatus
} from '@/lib/auth';
import {
  getVillageDusuns,
  addVillageDusun,
  editVillageDusun,
  deleteVillageDusun,
  getAdminWhatsApp,
  saveAdminWhatsApp,
  getKilatDesaSchedule,
  saveKilatDesaSchedule,
  getKilatDesaItems,
  addKilatDesaItem,
  updateKilatDesaItem,
  deleteKilatDesaItem,
  KilatDesaItem,
  KilatDesaSchedule
} from '@/lib/villageSettings';

export default function AdminPage() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<UserSession | null>(null);
  const [allUsers, setAllUsers] = useState<UserSession[]>([]);
  const [feedback, setFeedback] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // Active Tab: 'verifikasi' | 'kilat' | 'dusun' | 'settings'
  const [activeTab, setActiveTab] = useState<'verifikasi' | 'kilat' | 'dusun' | 'settings'>('verifikasi');

  // ==========================================
  // TAB 1: VERIFIKASI WARGA STATES
  // ==========================================
  const [userFilter, setUserFilter] = useState<'all' | 'pending' | 'verified' | 'rejected'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUserForDetail, setSelectedUserForDetail] = useState<UserSession | null>(null);

  // Modal Penolakan
  const [rejectingUser, setRejectingUser] = useState<UserSession | null>(null);
  const [selectedPresetReason, setSelectedPresetReason] = useState<string>('');
  const [customRejectReason, setCustomRejectReason] = useState<string>('');

  // ==========================================
  // TAB 2: KILAT DESA STATES
  // ==========================================
  const [kilatSchedule, setKilatSchedule] = useState<KilatDesaSchedule>(getKilatDesaSchedule());
  const [kilatItems, setKilatItems] = useState<KilatDesaItem[]>([]);

  // Form Tambah Barang Kilat
  const [newKilatName, setNewKilatName] = useState('');
  const [newKilatCategory, setNewKilatCategory] = useState('sembako');
  const [newKilatOriginalPrice, setNewKilatOriginalPrice] = useState<number>(30000);
  const [newKilatDiscount, setNewKilatDiscount] = useState<number>(20);
  const [newKilatQuota, setNewKilatQuota] = useState<number>(20);
  const [newKilatSeller, setNewKilatSeller] = useState('');
  const [newKilatDusun, setNewKilatDusun] = useState('');
  const [newKilatIcon, setNewKilatIcon] = useState('⚡');

  // ==========================================
  // TAB 3: MASTER DUSUN STATES
  // ==========================================
  const [dusuns, setDusuns] = useState<string[]>([]);
  const [newDusunInput, setNewDusunInput] = useState('');
  const [editingDusunOriginal, setEditingDusunOriginal] = useState<string | null>(null);
  const [editingDusunValue, setEditingDusunValue] = useState('');

  // ==========================================
  // TAB 4: NO WA ADMIN STATES
  // ==========================================
  const [adminPhone, setAdminPhone] = useState(getAdminWhatsApp());

  // Inisialisasi Data
  const loadData = () => {
    const session = getCurrentSession();
    setCurrentUser(session);
    setAllUsers(getRegisteredUsers());
    setDusuns(getVillageDusuns());
    setKilatSchedule(getKilatDesaSchedule());
    setKilatItems(getKilatDesaItems());
    setAdminPhone(getAdminWhatsApp());

    if (!newKilatDusun) {
      const currentDusuns = getVillageDusuns();
      if (currentDusuns.length > 0) setNewKilatDusun(currentDusuns[0]);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setFeedback({ message, type });
    setTimeout(() => setFeedback(null), 4000);
  };

  // ==========================================
  // HANDLERS TAB 1: VERIFIKASI & PENOLAKAN
  // ==========================================
  const handleApproveUser = (identifier: string) => {
    updateAccountVerification(identifier, 'verified', currentUser?.name || 'Petugas Admin Desa');
    showToast(`Akun (${identifier}) berhasil disetujui! Pengguna kini dapat langsung belanja / jualan.`);
    loadData();
    if (selectedUserForDetail?.identifier === identifier) {
      setSelectedUserForDetail(null);
    }
  };

  const handleOpenRejectModal = (user: UserSession) => {
    setRejectingUser(user);
    setSelectedPresetReason('Foto KTP buram atau NIK 16 digit tidak terbaca jelas.');
    setCustomRejectReason('');
  };

  const handleConfirmReject = () => {
    if (!rejectingUser) return;
    const finalReason = customRejectReason.trim() || selectedPresetReason;
    if (!finalReason) {
      showToast('Mohon pilih atau masukkan alasan penolakan berkas.', 'error');
      return;
    }

    updateAccountVerification(
      rejectingUser.identifier,
      'rejected',
      currentUser?.name || 'Petugas Admin Desa',
      finalReason
    );

    showToast(`Pendaftaran (${rejectingUser.name}) telah ditolak dengan alasan: "${finalReason}"`);
    setRejectingUser(null);
    setSelectedPresetReason('');
    setCustomRejectReason('');
    loadData();
    if (selectedUserForDetail?.identifier === rejectingUser.identifier) {
      setSelectedUserForDetail(null);
    }
  };

  // ==========================================
  // HANDLERS TAB 2: KILAT DESA
  // ==========================================
  const handleSaveKilatSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    saveKilatDesaSchedule(kilatSchedule);
    showToast('Jadwal & status Kilat Desa berhasil disimpan!');
    loadData();
  };

  const handleAddKilatItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newKilatName.trim()) {
      showToast('Nama barang wajib diisi.', 'error');
      return;
    }

    const res = addKilatDesaItem({
      name: newKilatName.trim(),
      category: newKilatCategory,
      originalPrice: Number(newKilatOriginalPrice) || 10000,
      discountPercentage: Number(newKilatDiscount) || 10,
      quota: Number(newKilatQuota) || 10,
      soldCount: 0,
      sellerName: newKilatSeller.trim() || 'Warga Desa Kejagan',
      dusun: newKilatDusun || dusuns[0] || 'Dusun Kejagan',
      icon: newKilatIcon || '⚡',
      isActive: true,
    });

    if (res.success) {
      showToast(res.message);
      setNewKilatName('');
      setNewKilatOriginalPrice(30000);
      setNewKilatDiscount(20);
      setNewKilatQuota(20);
      setNewKilatSeller('');
      loadData();
    } else {
      showToast(res.message, 'error');
    }
  };

  const handleToggleKilatItem = (item: KilatDesaItem) => {
    const updated = { ...item, isActive: !item.isActive };
    updateKilatDesaItem(updated);
    showToast(`Status barang "${item.name}" diubah ke ${updated.isActive ? 'Aktif' : 'Nonaktif'}.`);
    loadData();
  };

  const handleDeleteKilatItem = (id: string) => {
    deleteKilatDesaItem(id);
    showToast('Barang berhasil dihapus dari Kilat Desa.');
    loadData();
  };

  // ==========================================
  // HANDLERS TAB 3: MASTER DUSUN
  // ==========================================
  const handleAddDusun = (e: React.FormEvent) => {
    e.preventDefault();
    const res = addVillageDusun(newDusunInput);
    if (res.success) {
      showToast(res.message);
      setNewDusunInput('');
      loadData();
    } else {
      showToast(res.message, 'error');
    }
  };

  const handleStartEditDusun = (dusun: string) => {
    setEditingDusunOriginal(dusun);
    setEditingDusunValue(dusun.replace(/^Dusun\s+/i, ''));
  };

  const handleSaveEditDusun = () => {
    if (!editingDusunOriginal || !editingDusunValue.trim()) return;
    const res = editVillageDusun(editingDusunOriginal, editingDusunValue);
    if (res.success) {
      showToast(res.message);
      setEditingDusunOriginal(null);
      setEditingDusunValue('');
      loadData();
    } else {
      showToast(res.message, 'error');
    }
  };

  const handleDeleteDusun = (dusun: string) => {
    if (confirm(`Yakin ingin menghapus ${dusun}?`)) {
      const res = deleteVillageDusun(dusun);
      if (res.success) {
        showToast(res.message);
        loadData();
      } else {
        showToast(res.message, 'error');
      }
    }
  };

  // ==========================================
  // HANDLERS TAB 4: NO WA ADMIN
  // ==========================================
  const handleSaveAdminPhone = (e: React.FormEvent) => {
    e.preventDefault();
    const res = saveAdminWhatsApp(adminPhone);
    if (res.success) {
      showToast(res.message);
      loadData();
    } else {
      showToast(res.message, 'error');
    }
  };

  // Filter Users
  const filteredUsers = allUsers
    .filter((u) => u.role === 'pembeli' || u.role === 'penjual')
    .filter((u) => {
      if (userFilter === 'pending') return u.verificationStatus === 'pending_admin' || u.verificationStatus === 'incomplete';
      if (userFilter === 'verified') return u.verificationStatus === 'verified';
      if (userFilter === 'rejected') return u.verificationStatus === 'rejected';
      return true;
    })
    .filter((u) => {
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        u.name.toLowerCase().includes(q) ||
        u.identifier.includes(q) ||
        (u.dusun && u.dusun.toLowerCase().includes(q)) ||
        (u.shopName && u.shopName.toLowerCase().includes(q))
      );
    });

  const calculatedFlashPrice = Math.round(
    (newKilatOriginalPrice || 0) * (1 - (newKilatDiscount || 0) / 100)
  );

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 pb-16">
      {/* HEADER UTAMA ADMIN */}
      <header className="bg-gradient-to-r from-emerald-800 via-emerald-700 to-green-700 text-white shadow-lg sticky top-0 z-30">
        <div className="max-w-4xl mx-auto px-4 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition flex items-center justify-center"
              title="Kembali ke Beranda Belanja"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-lime-300" />
                <h1 className="text-base font-black tracking-tight leading-tight">
                  Panel Kendali Admin Desa
                </h1>
              </div>
              <p className="text-[11px] text-emerald-100">
                Desa Kejagan, Kec. Trowulan, Kab. Mojokerto
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/verifikasi"
              className="px-2.5 py-1.5 rounded-xl bg-emerald-900/60 hover:bg-emerald-900 text-white font-bold text-xs flex items-center gap-1 border border-emerald-500/40"
            >
              <FileCheck className="w-3.5 h-3.5 text-lime-300" />
              <span className="hidden sm:inline">Cek Berkas</span>
            </Link>
            <button
              onClick={loadData}
              className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition"
              title="Muat Ulang Data"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* TAB NAVIGATION (4 FITUR UTAMA ADMIN) */}
        <div className="max-w-4xl mx-auto px-4 pt-1 flex gap-1 overflow-x-auto text-xs font-bold scrollbar-none border-t border-emerald-600/50">
          <button
            onClick={() => setActiveTab('verifikasi')}
            className={`py-2 px-3 border-b-2 flex items-center gap-1.5 whitespace-nowrap transition ${
              activeTab === 'verifikasi'
                ? 'border-lime-300 text-lime-300 bg-emerald-900/40'
                : 'border-transparent text-emerald-100 hover:text-white'
            }`}
          >
            <User className="w-4 h-4" />
            <span>1. Verifikasi Warga</span>
            {allUsers.filter((u) => u.verificationStatus === 'pending_admin').length > 0 && (
              <span className="w-4 h-4 rounded-full bg-amber-400 text-slate-900 text-[10px] flex items-center justify-center font-black">
                {allUsers.filter((u) => u.verificationStatus === 'pending_admin').length}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('kilat')}
            className={`py-2 px-3 border-b-2 flex items-center gap-1.5 whitespace-nowrap transition ${
              activeTab === 'kilat'
                ? 'border-lime-300 text-lime-300 bg-emerald-900/40'
                : 'border-transparent text-emerald-100 hover:text-white'
            }`}
          >
            <Zap className="w-4 h-4 text-amber-300" />
            <span>2. Kilat Desa</span>
          </button>

          <button
            onClick={() => setActiveTab('dusun')}
            className={`py-2 px-3 border-b-2 flex items-center gap-1.5 whitespace-nowrap transition ${
              activeTab === 'dusun'
                ? 'border-lime-300 text-lime-300 bg-emerald-900/40'
                : 'border-transparent text-emerald-100 hover:text-white'
            }`}
          >
            <MapPin className="w-4 h-4" />
            <span>3. Master Dusun</span>
          </button>

          <button
            onClick={() => setActiveTab('settings')}
            className={`py-2 px-3 border-b-2 flex items-center gap-1.5 whitespace-nowrap transition ${
              activeTab === 'settings'
                ? 'border-lime-300 text-lime-300 bg-emerald-900/40'
                : 'border-transparent text-emerald-100 hover:text-white'
            }`}
          >
            <Phone className="w-4 h-4" />
            <span>4. No WA Admin</span>
          </button>
        </div>
      </header>

      {/* BODY KONTEN */}
      <main className="max-w-4xl mx-auto px-3 sm:px-4 pt-4 space-y-4">
        {/* TOAST FEEDBACK NOTIFIKASI */}
        {feedback && (
          <div
            className={`p-3 rounded-2xl border text-xs flex items-center gap-2 font-medium shadow-md transition-all ${
              feedback.type === 'success'
                ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                : 'bg-rose-50 border-rose-300 text-rose-900'
            }`}
          >
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
        )}

        {/* ================================================================ */}
        {/* TAB 1: VERIFIKASI PEMBELI & PENJUAL DENGAN ALASAN PENOLAKAN      */}
        {/* ================================================================ */}
        {activeTab === 'verifikasi' && (
          <div className="space-y-4">
            {/* Header Tab & Filter Status */}
            <div className="bg-white p-4 rounded-3xl border border-slate-200 shadow-sm space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-black text-slate-900 uppercase tracking-wide flex items-center gap-1.5">
                    <User className="w-4 h-4 text-emerald-600" />
                    Pengecekan Dokumen & Verifikasi Warga
                  </h2>
                  <p className="text-xs text-slate-500">
                    Periksa 5 dokumen pendaftaran warga dan beri persetujuan / penolakan dengan alasan.
                  </p>
                </div>

                {/* Filter Pills */}
                <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-2xl text-[11px] font-bold">
                  <button
                    onClick={() => setUserFilter('all')}
                    className={`px-2.5 py-1 rounded-xl transition ${
                      userFilter === 'all' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600'
                    }`}
                  >
                    Semua ({allUsers.filter((u) => u.role !== 'admin' && u.role !== 'superadmin').length})
                  </button>
                  <button
                    onClick={() => setUserFilter('pending')}
                    className={`px-2.5 py-1 rounded-xl transition ${
                      userFilter === 'pending' ? 'bg-amber-500 text-white shadow-2xs' : 'text-slate-600'
                    }`}
                  >
                    Menunggu ({allUsers.filter((u) => u.verificationStatus === 'pending_admin').length})
                  </button>
                  <button
                    onClick={() => setUserFilter('verified')}
                    className={`px-2.5 py-1 rounded-xl transition ${
                      userFilter === 'verified' ? 'bg-emerald-600 text-white shadow-2xs' : 'text-slate-600'
                    }`}
                  >
                    Disetujui ({allUsers.filter((u) => u.verificationStatus === 'verified' && u.role !== 'admin' && u.role !== 'superadmin').length})
                  </button>
                  <button
                    onClick={() => setUserFilter('rejected')}
                    className={`px-2.5 py-1 rounded-xl transition ${
                      userFilter === 'rejected' ? 'bg-rose-600 text-white shadow-2xs' : 'text-slate-600'
                    }`}
                  >
                    Ditolak ({allUsers.filter((u) => u.verificationStatus === 'rejected').length})
                  </button>
                </div>
              </div>

              {/* Search Bar Warga */}
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Cari nama warga, NIK, nomor WhatsApp, atau dusun..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-2xl py-2 pl-9 pr-3 text-xs text-slate-900 focus:outline-none focus:border-emerald-600 focus:bg-white"
                />
              </div>
            </div>

            {/* List Kartu Warga */}
            <div className="space-y-3">
              {filteredUsers.length === 0 ? (
                <div className="p-8 text-center bg-white rounded-3xl border border-slate-200 space-y-1">
                  <User className="w-8 h-8 text-slate-300 mx-auto" />
                  <p className="text-xs font-bold text-slate-700">Tidak ada data pendaftar yang sesuai</p>
                  <p className="text-[11px] text-slate-400">Silakan ubah filter atau kata kunci pencarian Anda.</p>
                </div>
              ) : (
                filteredUsers.map((u) => {
                  const checklist = getUserDocumentChecklist(u);

                  return (
                    <div
                      key={u.id}
                      className={`p-4 rounded-3xl border transition shadow-sm space-y-3 ${
                        u.verificationStatus === 'verified'
                          ? 'bg-white border-emerald-200'
                          : u.verificationStatus === 'rejected'
                          ? 'bg-rose-50/50 border-rose-200'
                          : 'bg-amber-50/40 border-amber-300'
                      }`}
                    >
                      {/* Baris 1: Header Warga & Status Badge */}
                      <div className="flex items-start justify-between gap-2">
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-black text-sm text-slate-900">{u.name}</span>
                            <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-slate-100 text-slate-700 border border-slate-200">
                              {u.roleLabel}
                            </span>
                          </div>
                          <p className="text-xs text-slate-600 font-mono">
                            NIK: {u.nik || '351601xxxxxxxxxx'} • WA: +62 {u.identifier}
                          </p>
                          <p className="text-xs text-slate-600">
                            Wilayah: <strong>{u.dusun || 'Desa Kejagan'}</strong> (RT/RW: {u.rtRw || '01/01'})
                            {u.shopName && (
                              <span className="text-emerald-800 font-bold ml-1">
                                • Toko: {u.shopName} ({u.shopCategory})
                              </span>
                            )}
                          </p>
                        </div>

                        {/* Status Badge */}
                        <div className="flex-shrink-0">
                          {u.verificationStatus === 'verified' && (
                            <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 font-bold text-xs flex items-center gap-1 border border-emerald-300">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Terverifikasi
                            </span>
                          )}
                          {u.verificationStatus === 'pending_admin' && (
                            <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-900 font-bold text-xs flex items-center gap-1 border border-amber-300">
                              <Clock className="w-3.5 h-3.5 text-amber-600" /> Menunggu Verifikasi
                            </span>
                          )}
                          {u.verificationStatus === 'rejected' && (
                            <span className="px-2.5 py-1 rounded-full bg-rose-100 text-rose-900 font-bold text-xs flex items-center gap-1 border border-rose-300">
                              <X className="w-3.5 h-3.5 text-rose-600" /> Ditolak
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Notifikasi Alasan Penolakan Jika Ada */}
                      {u.verificationStatus === 'rejected' && u.rejectionReason && (
                        <div className="p-2.5 rounded-2xl bg-rose-100/70 border border-rose-300 text-rose-950 text-xs flex items-start gap-2">
                          <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
                          <div>
                            <span className="font-bold block">Alasan Penolakan Admin:</span>
                            <span className="text-rose-900">{u.rejectionReason}</span>
                          </div>
                        </div>
                      )}

                      {/* Status Checklist 5 Dokumen yang Terunggah */}
                      <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-800 flex items-center gap-1">
                            <FileCheck className="w-3.5 h-3.5 text-emerald-700" />
                            Kelengkapan 5 Dokumen ({checklist.totalUploaded}/{checklist.totalRequired}):
                          </span>
                          <button
                            type="button"
                            onClick={() => setSelectedUserForDetail(u)}
                            className="text-emerald-700 hover:text-emerald-900 font-bold text-[11px] flex items-center gap-1 underline"
                          >
                            <Eye className="w-3.5 h-3.5" /> Pratinjau Dokumen Asli
                          </button>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 text-[11px]">
                          <span className={u.ktpUploaded ? 'text-emerald-700 font-bold' : 'text-amber-700 font-semibold'}>
                            {u.ktpUploaded ? '✓ 1. e-KTP: Ada' : '✕ 1. e-KTP: Belum'}
                          </span>
                          <span className={u.kkUploaded ? 'text-emerald-700 font-bold' : 'text-amber-700 font-semibold'}>
                            {u.kkUploaded ? '✓ 2. KK: Ada' : '✕ 2. KK: Belum'}
                          </span>
                          <span className={u.houseUploaded ? 'text-emerald-700 font-bold' : 'text-amber-700 font-semibold'}>
                            {u.houseUploaded ? '✓ 3. Rumah: Ada' : '✕ 3. Rumah: Belum'}
                          </span>
                          <span className={u.selfieKtpUploaded ? 'text-emerald-700 font-bold' : 'text-amber-700 font-semibold'}>
                            {u.selfieKtpUploaded ? '✓ 4. Selfie KTP: Ada' : '✕ 4. Selfie KTP: Belum'}
                          </span>
                          <span className={u.selfieBlinkUploaded || u.livenessBlinkPassed ? 'text-emerald-700 font-bold' : 'text-amber-700 font-semibold'}>
                            {u.selfieBlinkUploaded || u.livenessBlinkPassed ? '✓ 5. Selfie Kedip: Valid' : '✕ 5. Selfie Kedip: Belum'}
                          </span>
                          {u.role === 'penjual' && (
                            <span className={u.shopPhotoUploaded ? 'text-emerald-700 font-bold' : 'text-amber-700 font-semibold'}>
                              {u.shopPhotoUploaded ? '✓ Toko: Ada' : '✕ Toko: Belum'}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Baris Tombol Aksi Verifikasi / Tolak */}
                      <div className="flex gap-2 pt-1 border-t border-slate-200">
                        {u.verificationStatus !== 'verified' ? (
                          <button
                            type="button"
                            onClick={() => handleApproveUser(u.identifier)}
                            className="flex-1 py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm active:scale-98 transition"
                          >
                            <Check className="w-4 h-4" /> Setujui Pendaftaran (Approve)
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleOpenRejectModal(u)}
                            className="py-2 px-3 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-xs flex items-center justify-center gap-1 transition"
                          >
                            Tinjau Ulang / Batalkan
                          </button>
                        )}

                        {u.verificationStatus !== 'rejected' && (
                          <button
                            type="button"
                            onClick={() => handleOpenRejectModal(u)}
                            className="py-2 px-3 rounded-xl bg-rose-100 hover:bg-rose-200 text-rose-800 font-bold text-xs flex items-center justify-center gap-1 transition shadow-xs"
                          >
                            <X className="w-4 h-4 text-rose-600" /> Tolak & Beri Alasan
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* ================================================================ */}
        {/* TAB 2: MENGATUR KILAT DESA (JADWAL, BARANG, HARGA & DISKON)      */}
        {/* ================================================================ */}
        {activeTab === 'kilat' && (
          <div className="space-y-4">
            {/* 1. Pengaturan Jadwal Sesi Kilat Desa */}
            <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-xl bg-amber-100 text-amber-800">
                    <Zap className="w-5 h-5 text-amber-600" />
                  </div>
                  <div>
                    <h2 className="text-sm font-black text-slate-900">Jadwal & Jam Tayang Kilat Desa</h2>
                    <p className="text-xs text-slate-500">Atur jam mulai dan jam selesai promo kilat untuk warga se-desa.</p>
                  </div>
                </div>

                {/* Status Aktif Toggle */}
                <label className="flex items-center gap-2 cursor-pointer">
                  <span className="text-xs font-bold text-slate-700">
                    {kilatSchedule.isActive ? '⚡ Status: Aktif' : 'Status: Nonaktif'}
                  </span>
                  <input
                    type="checkbox"
                    checked={kilatSchedule.isActive}
                    onChange={(e) => setKilatSchedule({ ...kilatSchedule, isActive: e.target.checked })}
                    className="w-4 h-4 text-emerald-600 rounded"
                  />
                </label>
              </div>

              <form onSubmit={handleSaveKilatSchedule} className="space-y-3 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-slate-700 font-bold mb-1">Judul Sesi Kilat:</label>
                    <input
                      type="text"
                      value={kilatSchedule.title}
                      onChange={(e) => setKilatSchedule({ ...kilatSchedule, title: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl py-1.5 px-3 font-bold text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-700 font-bold mb-1">Jam Mulai Tayang:</label>
                    <input
                      type="time"
                      value={kilatSchedule.startTime}
                      onChange={(e) => setKilatSchedule({ ...kilatSchedule, startTime: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl py-1.5 px-3 font-mono font-bold text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-700 font-bold mb-1">Jam Berakhir:</label>
                    <input
                      type="time"
                      value={kilatSchedule.endTime}
                      onChange={(e) => setKilatSchedule({ ...kilatSchedule, endTime: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl py-1.5 px-3 font-mono font-bold text-slate-900"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">Catatan / Subjudul Sesi:</label>
                  <input
                    type="text"
                    value={kilatSchedule.sessionNote}
                    onChange={(e) => setKilatSchedule({ ...kilatSchedule, sessionNote: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl py-1.5 px-3 text-slate-900"
                  />
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    type="submit"
                    className="py-2 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm"
                  >
                    <Save className="w-4 h-4" /> Simpan Pengaturan Jadwal
                  </button>
                </div>
              </form>
            </div>

            {/* 2. Form Input Barang Masuk Kilat Desa */}
            <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-3">
              <h3 className="text-sm font-black text-slate-900 uppercase tracking-wide flex items-center gap-1.5">
                <Plus className="w-4 h-4 text-emerald-600" />
                Tambah Barang Masuk Kilat Desa
              </h3>

              <form onSubmit={handleAddKilatItem} className="space-y-3 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-700 font-bold mb-1">Nama Barang / Produk:</label>
                    <input
                      type="text"
                      required
                      placeholder="Contoh: Beras Rojolele Super 5kg"
                      value={newKilatName}
                      onChange={(e) => setNewKilatName(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl py-2 px-3 text-slate-900 font-semibold"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-slate-700 font-bold mb-1">Kategori:</label>
                      <select
                        value={newKilatCategory}
                        onChange={(e) => setNewKilatCategory(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-300 rounded-xl py-2 px-2 text-slate-900 font-semibold"
                      >
                        <option value="sembako">Sembako Harian</option>
                        <option value="tani">Hasil Tani / Kebun</option>
                        <option value="kuliner">Kuliner & Jajanan</option>
                        <option value="kerajinan">Kerajinan Desa</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-700 font-bold mb-1">Ikon / Emoji:</label>
                      <select
                        value={newKilatIcon}
                        onChange={(e) => setNewKilatIcon(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-300 rounded-xl py-2 px-2 text-slate-900 font-bold text-center"
                      >
                        <option value="🌾">🌾 Beras</option>
                        <option value="🥚">🥚 Telur</option>
                        <option value="🛢️">🛢️ Minyak</option>
                        <option value="🍘">🍘 Kerupuk</option>
                        <option value="🥬">🥬 Sayur</option>
                        <option value="🐟">🐟 Ikan</option>
                        <option value="🍗">🍗 Ayam</option>
                        <option value="⚡">⚡ Kilat</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Harga Asli & Prosentase Diskon -> Hitung Otomatis */}
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 p-3 rounded-2xl bg-amber-50/60 border border-amber-200">
                  <div>
                    <label className="block text-slate-700 font-bold mb-1">Harga Asli (Rp):</label>
                    <input
                      type="number"
                      min={1000}
                      step={500}
                      value={newKilatOriginalPrice}
                      onChange={(e) => setNewKilatOriginalPrice(Number(e.target.value))}
                      className="w-full bg-white border border-slate-300 rounded-xl py-1.5 px-2.5 font-mono font-bold text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-700 font-bold mb-1">Prosentase Diskon (%):</label>
                    <input
                      type="number"
                      min={1}
                      max={90}
                      value={newKilatDiscount}
                      onChange={(e) => setNewKilatDiscount(Number(e.target.value))}
                      className="w-full bg-white border border-slate-300 rounded-xl py-1.5 px-2.5 font-mono font-bold text-amber-700"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-700 font-bold mb-1">Harga Kilat (Otomatis):</label>
                    <div className="py-2 px-2.5 rounded-xl bg-white border border-emerald-300 font-mono font-black text-emerald-700 text-xs">
                      Rp {calculatedFlashPrice.toLocaleString('id-ID')}
                    </div>
                  </div>

                  <div>
                    <label className="block text-slate-700 font-bold mb-1">Stok / Kuota Kilat:</label>
                    <input
                      type="number"
                      min={1}
                      value={newKilatQuota}
                      onChange={(e) => setNewKilatQuota(Number(e.target.value))}
                      className="w-full bg-white border border-slate-300 rounded-xl py-1.5 px-2.5 font-mono font-bold text-slate-900"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-700 font-bold mb-1">Nama Toko / Penjual:</label>
                    <input
                      type="text"
                      placeholder="Contoh: Warung Bu Slamet"
                      value={newKilatSeller}
                      onChange={(e) => setNewKilatSeller(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl py-2 px-3 text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-700 font-bold mb-1">Dusun Asal Toko:</label>
                    <select
                      value={newKilatDusun}
                      onChange={(e) => setNewKilatDusun(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl py-2 px-3 text-slate-900 font-semibold"
                    >
                      {dusuns.map((d) => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 rounded-2xl bg-gradient-to-r from-amber-500 to-emerald-600 hover:from-amber-600 hover:to-emerald-700 text-white font-black text-xs shadow-md shadow-emerald-700/20 flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-4 h-4" /> Masukkan Barang ke Kilat Desa
                </button>
              </form>
            </div>

            {/* 3. Daftar Barang yang Sedang Masuk Kilat Desa */}
            <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-black text-slate-900 uppercase tracking-wide">
                  Daftar Barang Kilat Desa Aktif ({kilatItems.length} Produk)
                </h3>
                <span className="text-xs text-slate-500">Tampil langsung di katalog belanja</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {kilatItems.map((item) => (
                  <div
                    key={item.id}
                    className={`p-3.5 rounded-2xl border transition flex flex-col justify-between gap-2 ${
                      item.isActive ? 'bg-white border-amber-300 shadow-2xs' : 'bg-slate-50 border-slate-200 opacity-60'
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-2xl p-1 bg-amber-100 rounded-xl">{item.icon}</span>
                          <div>
                            <p className="font-bold text-xs text-slate-900 leading-tight">{item.name}</p>
                            <p className="text-[10px] text-slate-500 mt-0.5">
                              {item.sellerName} • {item.dusun}
                            </p>
                          </div>
                        </div>

                        <span className="px-2 py-0.5 rounded-md bg-rose-600 text-white font-black text-[10px]">
                          -{item.discountPercentage}%
                        </span>
                      </div>

                      {/* Harga Kilat & Kuota */}
                      <div className="flex items-baseline gap-2 mt-2">
                        <span className="text-xs font-mono font-bold line-through text-slate-400">
                          Rp {item.originalPrice.toLocaleString('id-ID')}
                        </span>
                        <span className="text-sm font-mono font-black text-emerald-700">
                          Rp {item.flashPrice.toLocaleString('id-ID')}
                        </span>
                      </div>

                      <div className="text-[10px] text-slate-600 mt-1 flex justify-between">
                        <span>Kuota: {item.quota} pack</span>
                        <span className="text-amber-800 font-bold">Terjual: {item.soldCount} pack</span>
                      </div>
                    </div>

                    {/* Tombol Aksi Item */}
                    <div className="flex items-center gap-2 pt-2 border-t border-slate-100 text-xs">
                      <button
                        type="button"
                        onClick={() => handleToggleKilatItem(item)}
                        className={`flex-1 py-1 rounded-xl font-bold text-[10px] border transition ${
                          item.isActive
                            ? 'bg-amber-100 border-amber-300 text-amber-900'
                            : 'bg-slate-200 border-slate-300 text-slate-700'
                        }`}
                      >
                        {item.isActive ? '⚡ Status: Aktif' : 'Nonaktif'}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteKilatItem(item.id)}
                        className="p-1.5 rounded-xl bg-rose-100 hover:bg-rose-200 text-rose-700 transition"
                        title="Hapus dari Kilat Desa"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ================================================================ */}
        {/* TAB 3: MASTER DUSUN (INPUT & KELOLA NAMA DUSUN DESA KEJAGAN)      */}
        {/* ================================================================ */}
        {activeTab === 'dusun' && (
          <div className="space-y-4">
            <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-4">
              <div>
                <h2 className="text-sm font-black text-slate-900 uppercase tracking-wide flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-emerald-600" />
                  Master Nama Dusun di Desa Kejagan
                </h2>
                <p className="text-xs text-slate-500">
                  Daftar dusun ini otomatis digunakan untuk filter belanja warga, alamat pengantaran, dan pilihan saat warga mendaftar.
                </p>
              </div>

              {/* Form Input Tambah Dusun Baru */}
              <form onSubmit={handleAddDusun} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Ketik nama dusun baru (contoh: Dusun Kedung, Dusun Lor)..."
                  value={newDusunInput}
                  onChange={(e) => setNewDusunInput(e.target.value)}
                  className="flex-1 bg-slate-50 border border-slate-300 rounded-2xl py-2 px-3 text-xs text-slate-900 font-semibold focus:outline-none focus:border-emerald-600 focus:bg-white"
                />
                <button
                  type="submit"
                  className="py-2 px-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1 shadow-sm transition"
                >
                  <Plus className="w-4 h-4" /> Tambah Dusun
                </button>
              </form>

              {/* List Kartu Dusun */}
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <p className="text-xs font-bold text-slate-700">Daftar Dusun Terdaftar ({dusuns.length} Dusun):</p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {dusuns.map((dusun) => {
                    const isEditing = editingDusunOriginal === dusun;
                    const countUsersInDusun = allUsers.filter((u) => u.dusun === dusun).length;

                    return (
                      <div
                        key={dusun}
                        className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2"
                      >
                        {isEditing ? (
                          <div className="flex items-center gap-1.5 flex-1">
                            <span className="text-xs font-bold text-slate-500">Dusun</span>
                            <input
                              type="text"
                              value={editingDusunValue}
                              onChange={(e) => setEditingDusunValue(e.target.value)}
                              className="flex-1 py-1 px-2 rounded-lg border border-emerald-400 bg-white text-xs font-bold text-slate-900"
                            />
                            <button
                              type="button"
                              onClick={handleSaveEditDusun}
                              className="p-1.5 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700"
                              title="Simpan Nama"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingDusunOriginal(null)}
                              className="p-1.5 rounded-lg bg-slate-200 text-slate-700"
                              title="Batal"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <>
                            <div className="flex items-center gap-2">
                              <div className="p-2 rounded-xl bg-emerald-100 text-emerald-800">
                                <MapPin className="w-4 h-4 text-emerald-700" />
                              </div>
                              <div>
                                <p className="font-bold text-xs text-slate-900">{dusun}</p>
                                <p className="text-[10px] text-slate-500">{countUsersInDusun} Warga Terdaftar</p>
                              </div>
                            </div>

                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => handleStartEditDusun(dusun)}
                                className="p-1.5 rounded-xl bg-white border border-slate-200 text-slate-600 hover:text-emerald-700 hover:bg-emerald-50 transition"
                                title="Ubah Nama Dusun"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteDusun(dusun)}
                                className="p-1.5 rounded-xl bg-white border border-slate-200 text-slate-600 hover:text-rose-700 hover:bg-rose-50 transition"
                                title="Hapus Dusun"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================================================================ */}
        {/* TAB 4: INPUT & PENGATURAN NO WA ADMIN DESA KEJAGAN              */}
        {/* ================================================================ */}
        {activeTab === 'settings' && (
          <div className="space-y-4">
            <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-4">
              <div>
                <h2 className="text-sm font-black text-slate-900 uppercase tracking-wide flex items-center gap-1.5">
                  <Phone className="w-4 h-4 text-emerald-600" />
                  Pengaturan Nomor WhatsApp Resmi Admin Desa
                </h2>
                <p className="text-xs text-slate-500">
                  Nomor ini digunakan untuk tombol bantuan warga, konfirmasi pesanan COD tetangga, serta pusat notifikasi desa.
                </p>
              </div>

              <form onSubmit={handleSaveAdminPhone} className="space-y-3 text-xs">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">
                    Nomor WhatsApp Admin Desa:
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-2.5 font-bold text-slate-400 font-mono">+62</span>
                    <input
                      type="tel"
                      required
                      placeholder="81234567890"
                      value={adminPhone.replace(/^0/, '').replace(/^\+?62/, '')}
                      onChange={(e) => setAdminPhone(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-300 rounded-2xl py-2 pl-12 pr-3 text-xs font-mono font-bold text-slate-900 focus:outline-none focus:border-emerald-600 focus:bg-white"
                    />
                  </div>
                  <p className="text-[10px] text-slate-500 mt-1">
                    *Masukkan nomor tanpa angka 0 di depan (contoh: 81234567890).
                  </p>
                </div>

                <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-1">
                  <span className="font-bold text-emerald-950 block">Uji Coba Tautan WhatsApp:</span>
                  <p className="text-[11px] text-emerald-800">
                    Warga akan diarahkan ke:{' '}
                    <a
                      href={`https://wa.me/62${adminPhone.replace(/^0/, '').replace(/^\+?62/, '')}`}
                      target="_blank"
                      rel="noreferrer"
                      className="font-mono font-bold underline inline-flex items-center gap-1"
                    >
                      https://wa.me/62{adminPhone.replace(/^0/, '').replace(/^\+?62/, '')}
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </p>
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    className="py-2.5 px-5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-emerald-700/20"
                  >
                    <Save className="w-4 h-4" /> Simpan Nomor WhatsApp Admin
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>

      {/* ================================================================ */}
      {/* MODAL 1: PRATINJAU DOKUMEN ASLI LENGKAP WARGA                    */}
      {/* ================================================================ */}
      {selectedUserForDetail && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="w-full max-w-lg bg-white rounded-3xl p-5 space-y-4 shadow-2xl border border-slate-200 my-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <div className="flex items-center gap-2">
                <FileCheck className="w-5 h-5 text-emerald-600" />
                <div>
                  <h3 className="font-black text-xs text-slate-900">
                    Pratinjau Dokumen Persyaratan
                  </h3>
                  <p className="text-[10px] text-slate-500">
                    {selectedUserForDetail.name} • NIK: {selectedUserForDetail.nik || '351601xxxxxxxxxx'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedUserForDetail(null)}
                className="text-slate-400 hover:text-slate-700 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Grid Kartu Dokumen Berukuran Jelas */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[60vh] overflow-y-auto pr-1 text-xs">
              {/* 1. KTP */}
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-800 flex items-center gap-1">
                    <CreditCard className="w-3.5 h-3.5 text-blue-600" /> 1. Foto e-KTP
                  </span>
                  <span className={selectedUserForDetail.ktpUploaded ? 'text-emerald-700 font-bold text-[10px]' : 'text-amber-700 text-[10px]'}>
                    {selectedUserForDetail.ktpUploaded ? '✓ Terlampir' : '✕ Belum'}
                  </span>
                </div>
                <div className="aspect-video bg-slate-200 rounded-xl overflow-hidden flex items-center justify-center border border-slate-300 relative">
                  <div className="w-full h-full bg-blue-900 text-white p-2.5 flex flex-col justify-between text-[10px]">
                    <div className="flex justify-between items-start">
                      <span className="font-black text-[9px]">REPUBLIK INDONESIA</span>
                      <span className="text-[8px] bg-blue-800 px-1 rounded">PROV. JAWA TIMUR</span>
                    </div>
                    <div>
                      <p className="font-bold text-[11px] font-mono">NIK: {selectedUserForDetail.nik || '3516012304900001'}</p>
                      <p className="uppercase">{selectedUserForDetail.name}</p>
                      <p className="text-[8px] text-blue-200">{selectedUserForDetail.dusun || 'Desa Kejagan'}, Kec. Trowulan</p>
                    </div>
                    <span className="text-[7px] text-right text-blue-300">BERLAKU SEUMUR HIDUP</span>
                  </div>
                </div>
              </div>

              {/* 2. KK */}
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-800 flex items-center gap-1">
                    <FileText className="w-3.5 h-3.5 text-emerald-600" /> 2. Foto KK
                  </span>
                  <span className={selectedUserForDetail.kkUploaded ? 'text-emerald-700 font-bold text-[10px]' : 'text-amber-700 text-[10px]'}>
                    {selectedUserForDetail.kkUploaded ? '✓ Terlampir' : '✕ Belum'}
                  </span>
                </div>
                <div className="aspect-video bg-emerald-950 text-white p-2.5 rounded-xl border border-emerald-800 flex flex-col justify-between text-[10px]">
                  <div className="text-center border-b border-emerald-800 pb-1">
                    <p className="font-black text-[9px] tracking-widest text-emerald-300">KARTU KELUARGA</p>
                    <p className="text-[8px] font-mono text-emerald-200">No. 3516010023450001</p>
                  </div>
                  <div className="text-[9px] space-y-0.5">
                    <p>Kepala Keluarga: {selectedUserForDetail.name}</p>
                    <p>Desa: Kejagan, Kec. Trowulan, Kab. Mojokerto</p>
                  </div>
                  <span className="text-[7px] text-emerald-400">Dukcapil Kab. Mojokerto Valid ✓</span>
                </div>
              </div>

              {/* 3. Foto Rumah Tampak Depan */}
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-800 flex items-center gap-1">
                    <Home className="w-3.5 h-3.5 text-amber-600" /> 3. Rumah Tampak Depan
                  </span>
                  <span className={selectedUserForDetail.houseUploaded ? 'text-emerald-700 font-bold text-[10px]' : 'text-amber-700 text-[10px]'}>
                    {selectedUserForDetail.houseUploaded ? '✓ Terlampir' : '✕ Belum'}
                  </span>
                </div>
                <div className="aspect-video bg-slate-800 text-white p-2.5 rounded-xl border border-slate-700 flex flex-col justify-between text-[10px]">
                  <div className="flex justify-between items-center text-[9px]">
                    <span className="font-bold text-amber-400">🏡 Bukti Domisili Rumah</span>
                    <span className="bg-slate-700 px-1 rounded text-[8px]">{selectedUserForDetail.dusun}</span>
                  </div>
                  <div className="text-center py-2">
                    <p className="text-2xl">🏠</p>
                    <p className="text-[9px] text-slate-300">Foto Tampak Depan Rumah Warga</p>
                  </div>
                  <span className="text-[8px] text-slate-400">RT {selectedUserForDetail.rtRw || '01/01'} Kejagan</span>
                </div>
              </div>

              {/* 4. Foto Selfie Bawa KTP (Tanpa Kedip) */}
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-800 flex items-center gap-1">
                    <Camera className="w-3.5 h-3.5 text-purple-600" /> 4. Selfie Bawa KTP
                  </span>
                  <span className={selectedUserForDetail.selfieKtpUploaded ? 'text-emerald-700 font-bold text-[10px]' : 'text-amber-700 text-[10px]'}>
                    {selectedUserForDetail.selfieKtpUploaded ? '✓ Terlampir' : '✕ Belum'}
                  </span>
                </div>
                <div className="aspect-video bg-purple-950 text-white p-2 rounded-xl border border-purple-800 flex flex-col justify-between text-[10px]">
                  <span className="text-[8px] text-purple-300 font-bold">Foto Fisik KTP di Depan Dada</span>
                  <div className="flex items-center justify-center gap-2">
                    <span className="text-xl">🤳</span>
                    <span className="text-xs font-bold text-purple-200">KTP Terpegang Jelas</span>
                  </div>
                  <span className="text-[8px] text-center text-purple-300">Tanpa Kedip Mata (Kamera Standar)</span>
                </div>
              </div>

              {/* 5. Foto Selfie Kedip Mata (Liveness Biometrik) */}
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5 sm:col-span-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-800 flex items-center gap-1">
                    <Eye className="w-3.5 h-3.5 text-emerald-600" /> 5. Foto Selfie (Kedip Mata / Liveness)
                  </span>
                  <span className={selectedUserForDetail.selfieBlinkUploaded || selectedUserForDetail.livenessBlinkPassed ? 'text-emerald-700 font-bold text-[10px]' : 'text-amber-700 text-[10px]'}>
                    {selectedUserForDetail.selfieBlinkUploaded || selectedUserForDetail.livenessBlinkPassed ? '✓ Liveness Valid' : '✕ Belum'}
                  </span>
                </div>
                <div className="p-3 bg-emerald-950 text-white rounded-xl border border-emerald-800 flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-3">
                    {selectedUserForDetail.selfieBlinkImage || selectedUserForDetail.selfieKtpImage ? (
                      <img
                        src={selectedUserForDetail.selfieBlinkImage || selectedUserForDetail.selfieKtpImage}
                        alt="Selfie Kedip"
                        className="w-14 h-14 rounded-xl object-cover border-2 border-emerald-400"
                      />
                    ) : (
                      <div className="w-14 h-14 rounded-xl bg-emerald-900 flex items-center justify-center text-2xl border border-emerald-700">
                        👁️
                      </div>
                    )}
                    <div>
                      <p className="font-black text-lime-300">Liveness Biometrik: VALID ✓</p>
                      <p className="text-[11px] text-emerald-100">Kedipan mata asli manusia terekam otomatis.</p>
                      <p className="text-[10px] text-emerald-300 font-mono mt-0.5">Watermark: DESA KEJAGAN RESMI</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Dokumen Toko jika Penjual */}
              {selectedUserForDetail.role === 'penjual' && (
                <div className="p-3 rounded-2xl bg-blue-50/70 border border-blue-200 space-y-1.5 sm:col-span-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-blue-900 flex items-center gap-1">
                      <Store className="w-3.5 h-3.5 text-blue-700" /> Foto Tempat Usaha / Toko UMKM
                    </span>
                    <span className="text-emerald-700 font-bold text-[10px]">✓ Terlampir</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-white border border-blue-200 flex items-center justify-between">
                    <div>
                      <p className="font-bold text-blue-950">{selectedUserForDetail.shopName}</p>
                      <p className="text-[10px] text-slate-500">{selectedUserForDetail.shopCategory} • {selectedUserForDetail.dusun}</p>
                    </div>
                    <span className="text-xl">🏪</span>
                  </div>
                </div>
              )}
            </div>

            {/* Footer Aksi Modal */}
            <div className="flex gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setSelectedUserForDetail(null)}
                className="flex-1 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs"
              >
                Tutup
              </button>
              {selectedUserForDetail.verificationStatus !== 'verified' && (
                <button
                  type="button"
                  onClick={() => handleApproveUser(selectedUserForDetail.identifier)}
                  className="flex-1 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-1"
                >
                  <Check className="w-4 h-4" /> Setujui Akun Ini
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ================================================================ */}
      {/* MODAL 2: TOLAK PENDAFTARAN DENGAN ALASAN JELAS                    */}
      {/* ================================================================ */}
      {rejectingUser && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-4">
          <div className="w-full max-w-md bg-white rounded-3xl p-5 space-y-4 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-rose-600" />
                <div>
                  <h3 className="font-black text-xs text-slate-900">
                    Tolak Pendaftaran Warga
                  </h3>
                  <p className="text-[10px] text-slate-500">{rejectingUser.name} ({rejectingUser.roleLabel})</p>
                </div>
              </div>
              <button
                onClick={() => setRejectingUser(null)}
                className="text-slate-400 hover:text-slate-700 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <p className="text-slate-600 leading-relaxed">
                Pilih atau tuliskan alasan penolakan berkas agar warga mengetahui dokumen mana yang harus diperbaiki dan diunggah ulang:
              </p>

              {/* Pilihan Alasan Cepat */}
              <div className="space-y-1.5">
                <label className="block text-slate-700 font-bold text-[11px]">
                  Pilihan Alasan Standar:
                </label>
                {[
                  'Foto KTP buram atau NIK 16 digit tidak terbaca jelas.',
                  'Foto KK terpotong / bukan KK sah warga Desa Kejagan.',
                  'Foto rumah tampak depan tidak mencantumkan nomor rumah / bukti domisili yang jelas.',
                  'Foto selfie tidak memegang fisik e-KTP asli.',
                  'Verifikasi kedipan mata biometrik belum valid.',
                ].map((reason) => (
                  <button
                    key={reason}
                    type="button"
                    onClick={() => {
                      setSelectedPresetReason(reason);
                      setCustomRejectReason('');
                    }}
                    className={`w-full text-left p-2 rounded-xl text-[11px] border transition flex items-center gap-2 ${
                      selectedPresetReason === reason && !customRejectReason
                        ? 'bg-rose-50 border-rose-400 text-rose-950 font-bold'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <span className="w-3 h-3 rounded-full border border-slate-400 flex items-center justify-center flex-shrink-0">
                      {selectedPresetReason === reason && !customRejectReason && (
                        <span className="w-1.5 h-1.5 rounded-full bg-rose-600"></span>
                      )}
                    </span>
                    <span>{reason}</span>
                  </button>
                ))}
              </div>

              {/* Alasan Khusus Kustom */}
              <div>
                <label className="block text-slate-700 font-bold text-[11px] mb-1">
                  Atau Tuliskan Alasan Khusus:
                </label>
                <textarea
                  rows={2}
                  placeholder="Ketik catatan tambahan untuk warga pendaftar..."
                  value={customRejectReason}
                  onChange={(e) => setCustomRejectReason(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs text-slate-900 focus:outline-none focus:border-rose-600 focus:bg-white"
                />
              </div>
            </div>

            <div className="flex gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setRejectingUser(null)}
                className="flex-1 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmReject}
                className="flex-1 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs flex items-center justify-center gap-1 shadow-sm"
              >
                <X className="w-4 h-4" /> Konfirmasi Penolakan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
