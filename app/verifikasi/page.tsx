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
  UploadCloud,
  FileText,
  AlertTriangle
} from 'lucide-react';
import {
  getCurrentSession,
  getRegisteredUsers,
  updateAccountVerification,
  updateUserDocument,
  getUserDocumentChecklist,
  saveRegisteredUser,
  setCurrentSession,
  UserSession,
  DocumentItemStatus
} from '@/lib/auth';
import LivenessBlinkModal from '@/components/LivenessBlinkModal';

export default function VerificationPage() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<UserSession | null>(null);
  const [allUsers, setAllUsers] = useState<UserSession[]>([]);
  const [feedback, setFeedback] = useState('');
  const [isLivenessModalOpen, setIsLivenessModalOpen] = useState(false);

  // Modal Upload Ulang File KTP / Rumah / Toko
  const [uploadModalDoc, setUploadModalDoc] = useState<DocumentItemStatus | null>(null);
  const [selectedFileName, setSelectedFileName] = useState('');

  // Modal Penolakan Admin
  const [rejectingIdentifier, setRejectingIdentifier] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('Foto KTP buram atau NIK tidak terbaca jelas.');
  const [customRejectReason, setCustomRejectReason] = useState('');

  const refreshData = () => {
    const session = getCurrentSession();
    setCurrentUser(session);
    setAllUsers(getRegisteredUsers());
  };

  useEffect(() => {
    refreshData();
  }, []);

  const handleAdminApprove = (identifier: string) => {
    updateAccountVerification(identifier, 'verified', currentUser?.name || 'Petugas Admin Desa');
    setFeedback(`Akun (${identifier}) berhasil disetujui! Pengguna kini dapat langsung belanja / jualan.`);
    refreshData();
    setTimeout(() => setFeedback(''), 4000);
  };

  const handleConfirmAdminReject = () => {
    if (!rejectingIdentifier) return;
    const finalReason = customRejectReason.trim() || rejectReason;
    updateAccountVerification(
      rejectingIdentifier,
      'rejected',
      currentUser?.name || 'Petugas Admin Desa',
      finalReason
    );
    setFeedback(`Akun (${rejectingIdentifier}) telah ditolak dengan alasan: "${finalReason}"`);
    setRejectingIdentifier(null);
    setCustomRejectReason('');
    refreshData();
    setTimeout(() => setFeedback(''), 4000);
  };

  // Handler Upload Ulang Dokumen Biasa (KTP / Rumah / Toko)
  const handleConfirmDocUpload = () => {
    if (!uploadModalDoc || !currentUser) return;

    updateUserDocument(currentUser.identifier, uploadModalDoc.id);
    setFeedback(`Dokumen ${uploadModalDoc.name} berhasil diunggah ulang & diperbarui!`);
    setUploadModalDoc(null);
    setSelectedFileName('');
    refreshData();
    setTimeout(() => setFeedback(''), 4000);
  };

  const isAdmin = currentUser?.role === 'admin' || currentUser?.role === 'superadmin';
  const checklist = currentUser ? getUserDocumentChecklist(currentUser) : null;

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 flex justify-center py-6 px-3">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden flex flex-col min-h-[90vh]">
        {/* HEADER */}
        <header className="bg-gradient-to-r from-emerald-700 to-green-700 text-white p-4 space-y-2">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-100 hover:text-white"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Katalog
          </Link>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-lime-300" />
            <div>
              <h1 className="text-base font-black tracking-tight leading-snug">
                Pengecekan Dokumen Kependudukan
              </h1>
              <p className="text-[10px] text-emerald-100">
                Pemerintah Desa Kejagan, Kec. Trowulan, Mojokerto
              </p>
            </div>
          </div>
        </header>

        {/* BODY */}
        <div className="p-4 flex-1 space-y-4 text-xs">
          {/* FEEDBACK TOAST */}
          {feedback && (
            <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] flex items-center gap-2 font-medium">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              <span>{feedback}</span>
            </div>
          )}

          {/* STATUS USER LOGIN SAAT INI */}
          {currentUser ? (
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3.5">
              {/* Header Status Akun */}
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">
                    Status Akun Warga
                  </span>
                  <p className="text-xs font-bold text-slate-900">{currentUser.name}</p>
                </div>
                {currentUser.verificationStatus === 'verified' && (
                  <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px] flex items-center gap-1 border border-emerald-300 shadow-2xs">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Terverifikasi Resmi
                  </span>
                )}
                {currentUser.verificationStatus === 'pending_admin' && (
                  <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 font-bold text-[10px] flex items-center gap-1 border border-amber-300 shadow-2xs">
                    <Clock className="w-3.5 h-3.5 text-amber-600" /> Menunggu Verifikasi Admin
                  </span>
                )}
                {currentUser.verificationStatus === 'rejected' && (
                  <span className="px-2.5 py-1 rounded-full bg-rose-100 text-rose-800 font-bold text-[10px] flex items-center gap-1 border border-rose-300 shadow-2xs">
                    <X className="w-3.5 h-3.5 text-rose-600" /> Verifikasi Ditolak
                  </span>
                )}
              </div>

              {/* Banner Alasan Penolakan Jika Ada */}
              {currentUser.verificationStatus === 'rejected' && (
                <div className="p-3 rounded-2xl bg-rose-50 border border-rose-300 text-rose-950 space-y-1">
                  <p className="font-bold text-xs text-rose-900 flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 text-rose-600 flex-shrink-0" />
                    Pendaftaran Anda Ditolak oleh Admin Desa
                  </p>
                  <p className="text-[11px] text-rose-800">
                    Alasan: &ldquo;{currentUser.rejectionReason || 'Berkas belum memenuhi syarat kependudukan'}&rdquo;
                  </p>
                  <p className="text-[10px] text-rose-700">
                    Silakan unggah ulang dokumen yang dimaksud pada daftar di bawah agar segera diverifikasi ulang.
                  </p>
                </div>
              )}

              {/* PROGRESS BAR KELENGKAPAN DOKUMEN */}
              {checklist && (
                <div className="p-3 rounded-2xl bg-white border border-slate-200 space-y-2">
                  <div className="flex justify-between items-center text-[11px]">
                    <span className="font-bold text-slate-800 flex items-center gap-1">
                      <FileCheck className="w-4 h-4 text-emerald-600" /> Kelengkapan Berkas Pendaftaran:
                    </span>
                    <span className="font-mono font-bold text-emerald-700">
                      {checklist.totalUploaded} / {checklist.totalRequired} Berkas ({checklist.percentage}%)
                    </span>
                  </div>

                  {/* Progress Bar Visual */}
                  <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        checklist.isAllComplete ? 'bg-emerald-600' : 'bg-amber-500'
                      }`}
                      style={{ width: `${checklist.percentage}%` }}
                    ></div>
                  </div>

                  <p className="text-[10px] text-slate-500">
                    {checklist.isAllComplete
                      ? '✓ Berkas lengkap, menunggu persetujuan Admin Desa.'
                      : '⚠️ Unggah dokumen yang belum lengkap di bawah.'}
                  </p>
                </div>
              )}

              {/* ======================================================= */}
              {/* CHECKLIST STATUS MASING-MASING DOKUMEN (RESPONSIF KARTU)  */}
              {/* ======================================================= */}
              <div className="space-y-2">
                <div className="flex justify-between items-center text-[11px]">
                  <h3 className="font-black text-slate-800 uppercase tracking-wider">
                    5 Syarat Dokumen Pendaftaran
                  </h3>
                  <span className="text-[10px] text-slate-400">Status & Aksi</span>
                </div>

                <div className="space-y-2.5">
                  {checklist?.items.map((doc) => (
                    <div
                      key={doc.id}
                      className={`p-3 rounded-2xl border transition-all space-y-2 ${
                        doc.isUploaded
                          ? 'bg-white border-emerald-200/90 shadow-xs'
                          : 'bg-amber-50/40 border-amber-200/80'
                      }`}
                    >
                      {/* BARIS 1: IKON + NAMA DOKUMEN + STATUS BADGE (RESPONSIF PENUH) */}
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div
                            className={`p-2 rounded-xl flex-shrink-0 ${
                              doc.isUploaded
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {doc.id === 'ktp' && <CreditCard className="w-4 h-4" />}
                            {doc.id === 'kk' && <FileText className="w-4 h-4" />}
                            {doc.id === 'house' && <Home className="w-4 h-4" />}
                            {doc.id === 'selfie_ktp' && <Camera className="w-4 h-4" />}
                            {doc.id === 'selfie_blink' && <Eye className="w-4 h-4" />}
                            {doc.id === 'shop' && <Store className="w-4 h-4" />}
                          </div>

                          <div className="min-w-0">
                            <p className="font-bold text-xs text-slate-900 leading-snug break-words">
                              {doc.name}
                            </p>
                            {doc.subtitle && (
                              <p className="text-[10px] text-slate-500 leading-tight mt-0.5">
                                {doc.subtitle}
                              </p>
                            )}
                          </div>
                        </div>

                        {/* BADGE SUDAH / BELUM TERUPLOAD */}
                        <div className="flex-shrink-0 pt-0.5">
                          {doc.isUploaded ? (
                            <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px] flex items-center gap-1 border border-emerald-300 shadow-2xs whitespace-nowrap">
                              <Check className="w-3 h-3 text-emerald-600" /> Sudah
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold text-[10px] flex items-center gap-1 border border-amber-300 shadow-2xs whitespace-nowrap">
                              <AlertCircle className="w-3 h-3 text-amber-600" /> Belum
                            </span>
                          )}
                        </div>
                      </div>

                      {/* JIKA ADA PREVIEW FOTO SELFIE / DOKUMEN */}
                      {doc.previewUrl && (
                        <div className="flex items-center gap-2 p-1.5 rounded-xl bg-slate-50 border border-slate-200">
                          <img
                            src={doc.previewUrl}
                            alt={doc.name}
                            className="w-8 h-8 rounded-lg object-cover border border-emerald-400 flex-shrink-0"
                          />
                          <span className="text-[10px] text-emerald-800 font-semibold truncate">
                            ✓ Foto telah terlampir & siap verifikasi
                          </span>
                        </div>
                      )}

                      {/* BARIS 2: TOMBOL AKSI RESPONSIF (LEBAR PENUH DI HP AGAR MUDAH DITEKAN & TIDAK TERPOTONG) */}
                      <div>
                        {doc.id === 'selfie_blink' ? (
                          <button
                            type="button"
                            onClick={() => setIsLivenessModalOpen(true)}
                            className={`w-full py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition active:scale-98 shadow-xs ${
                              doc.isUploaded
                                ? 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200'
                                : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                            }`}
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>
                              {doc.isUploaded ? 'Scan Ulang Kedip Mata' : 'Buka Kamera (Scan Kedip Mata)'}
                            </span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setUploadModalDoc(doc);
                              setSelectedFileName(`${doc.id}-kejagan-baru.jpg`);
                            }}
                            className={`w-full py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition active:scale-98 shadow-xs ${
                              doc.isUploaded
                                ? 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200'
                                : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                            }`}
                          >
                            <Upload className="w-3.5 h-3.5" />
                            <span>
                              {doc.isUploaded ? `Upload Ulang ${doc.name}` : `Upload ${doc.name}`}
                            </span>
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* STATUS HAK BELANJA */}
              <div className="pt-1">
                {currentUser.verificationStatus === 'verified' ? (
                  <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-950 space-y-1">
                    <p className="font-bold flex items-center gap-1.5 text-xs text-emerald-900">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Akses Belanja & Toko Telah Aktif!
                    </p>
                    <p className="text-[10px] text-emerald-800 leading-relaxed">
                      Dokumen Anda telah diperiksa dan disetujui resmi oleh Admin Desa Kejagan. Anda bebas memesan barang dari tetangga se-desa.
                    </p>
                    <Link
                      href="/"
                      className="mt-2 w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm"
                    >
                      <ShoppingBag className="w-4 h-4" /> Mulai Belanja di Kejagan Mart
                    </Link>
                  </div>
                ) : (
                  <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200 text-amber-950 space-y-1">
                    <p className="font-bold flex items-center gap-1.5 text-xs text-amber-900">
                      <Clock className="w-4 h-4 text-amber-600" /> Belanja Belum Bisa Dilakukan
                    </p>
                    <p className="text-[10px] text-amber-800 leading-relaxed">
                      Setelah berkas di atas terupload lengkap, Admin Desa akan meninjau dan mengonfirmasi verifikasi Anda dalam 1x24 jam.
                    </p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="p-6 text-center bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
              <User className="w-8 h-8 text-slate-400 mx-auto" />
              <p className="font-bold text-slate-800">Anda Belum Masuk Akun</p>
              <p className="text-[11px] text-slate-500">
                Silakan masuk atau daftar terlebih dahulu untuk mengecek kelengkapan dokumen Anda.
              </p>
              <Link
                href="/login"
                className="inline-block px-4 py-2 rounded-xl bg-emerald-600 text-white font-bold text-xs"
              >
                Masuk / Daftar Akun
              </Link>
            </div>
          )}

          {/* ======================================================== */}
          {/* PANEL KHUSUS ADMIN DESA (PENGECEKAN SEMUA DOKUMEN WARGA) */}
          {/* ======================================================== */}
          {isAdmin && (
            <div className="space-y-3 pt-3 border-t border-slate-200">
              {/* Banner Shortcut ke /admin */}
              <div className="p-3 rounded-2xl bg-gradient-to-r from-emerald-800 to-green-700 text-white flex items-center justify-between gap-2 shadow-sm">
                <div>
                  <p className="font-black text-xs">Panel Kendali Admin Desa</p>
                  <p className="text-[10px] text-emerald-100">Atur Kilat Desa, Dusun, No WA & Berkas</p>
                </div>
                <Link
                  href="/admin"
                  className="px-3 py-1.5 rounded-xl bg-lime-300 hover:bg-lime-200 text-emerald-950 font-black text-[11px] transition shadow-xs whitespace-nowrap"
                >
                  Buka Panel Admin &rarr;
                </Link>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-700" /> Antrean Verifikasi Desa
                  </h2>
                  <p className="text-[10px] text-slate-500">Panel cepat Aparatur & Admin Desa Kejagan</p>
                </div>
                <button
                  onClick={refreshData}
                  className="p-1.5 rounded-lg bg-slate-200 text-slate-700 hover:bg-slate-300"
                  title="Refresh Data"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                {allUsers
                  .filter((u) => u.role === 'pembeli' || u.role === 'penjual')
                  .map((u) => {
                    const uChecklist = getUserDocumentChecklist(u);

                    return (
                      <div
                        key={u.id}
                        className="p-3 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-2.5"
                      >
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="font-bold text-xs text-slate-900">{u.name}</p>
                            <p className="text-[10px] text-slate-500 font-mono">WA: +62 {u.identifier}</p>
                            <p className="text-[10px] text-slate-600">{u.dusun} • {u.roleLabel}</p>
                          </div>
                          <span
                            className={`text-[9px] px-2 py-0.5 rounded-full font-bold border ${
                              u.verificationStatus === 'verified'
                                ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                                : u.verificationStatus === 'rejected'
                                ? 'bg-rose-100 text-rose-800 border-rose-300'
                                : 'bg-amber-100 text-amber-800 border-amber-300'
                            }`}
                          >
                            {u.verificationStatus === 'verified'
                              ? 'Disetujui'
                              : u.verificationStatus === 'rejected'
                              ? 'Ditolak'
                              : 'Menunggu'}
                          </span>
                        </div>

                        {/* STATUS CHECKLIST DOKUMEN DI SISI ADMIN */}
                        <div className="p-2 rounded-xl bg-slate-50 border border-slate-200 space-y-1 text-[10px]">
                          <p className="font-bold text-slate-700">Status 5 Dokumen Pendaftar:</p>
                          <div className="grid grid-cols-2 gap-1 text-[9px]">
                            <span className={u.ktpUploaded ? 'text-emerald-700 font-bold' : 'text-amber-700'}>
                              {u.ktpUploaded ? '✓ 1. KTP: Terupload' : '✕ 1. KTP: Belum'}
                            </span>
                            <span className={u.kkUploaded ? 'text-emerald-700 font-bold' : 'text-amber-700'}>
                              {u.kkUploaded ? '✓ 2. KK: Terupload' : '✕ 2. KK: Belum'}
                            </span>
                            <span className={u.houseUploaded ? 'text-emerald-700 font-bold' : 'text-amber-700'}>
                              {u.houseUploaded ? '✓ 3. Rumah: Terupload' : '✕ 3. Rumah: Belum'}
                            </span>
                            <span className={u.selfieKtpUploaded ? 'text-emerald-700 font-bold' : 'text-amber-700'}>
                              {u.selfieKtpUploaded ? '✓ 4. Selfie KTP: Terupload' : '✕ 4. Selfie KTP: Belum'}
                            </span>
                            <span className={u.selfieBlinkUploaded || u.livenessBlinkPassed ? 'text-emerald-700 font-bold' : 'text-amber-700'}>
                              {u.selfieBlinkUploaded || u.livenessBlinkPassed ? '✓ 5. Selfie Kedip: Valid' : '✕ 5. Selfie Kedip: Belum'}
                            </span>
                            {u.role === 'penjual' && (
                              <span className={u.shopPhotoUploaded ? 'text-emerald-700 font-bold' : 'text-amber-700'}>
                                {u.shopPhotoUploaded ? '✓ Toko: Terupload' : '✕ Toko: Belum'}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* TOMBOL AKSI ADMIN */}
                        <div className="flex gap-2 pt-1 border-t border-slate-100">
                          {u.verificationStatus !== 'verified' ? (
                            <button
                              onClick={() => handleAdminApprove(u.identifier)}
                              className="flex-1 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px] flex items-center justify-center gap-1 transition shadow-xs"
                            >
                              <Check className="w-3.5 h-3.5" /> Setujui Warga (Approve)
                            </button>
                          ) : (
                            <button
                              onClick={() => setRejectingIdentifier(u.identifier)}
                              className="flex-1 py-1.5 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-[10px] flex items-center justify-center gap-1 transition"
                            >
                              <X className="w-3.5 h-3.5" /> Batalkan Persetujuan
                            </button>
                          )}

                          {u.verificationStatus !== 'rejected' && (
                            <button
                              onClick={() => setRejectingIdentifier(u.identifier)}
                              className="py-1.5 px-3 rounded-xl bg-rose-100 hover:bg-rose-200 text-rose-800 font-bold text-[10px] flex items-center justify-center gap-1 transition shadow-xs"
                            >
                              <X className="w-3.5 h-3.5 text-rose-600" /> Tolak
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          )}
        </div>

        {/* FOOTER */}
        <footer className="p-3 border-t border-slate-200 text-center text-[10px] text-slate-400">
          @2026 Ahmad Burhani • Desa Kejagan
        </footer>
      </div>

      {/* =========================================================== */}
      {/* MODAL 1: UPLOAD ULANG FILE DOKUMEN (KTP / RUMAH / TOKO)     */}
      {/* =========================================================== */}
      {uploadModalDoc && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-white rounded-3xl p-5 space-y-4 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <div className="flex items-center gap-2">
                <UploadCloud className="w-5 h-5 text-emerald-600" />
                <h3 className="font-bold text-xs text-slate-900">
                  Upload Ulang {uploadModalDoc.name}
                </h3>
              </div>
              <button
                onClick={() => setUploadModalDoc(null)}
                className="text-slate-400 hover:text-slate-700 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <p className="text-[11px] text-slate-600">
                Pilih file foto baru dari galeri HP atau kamera Anda untuk mengganti berkas yang sudah ada.
              </p>

              {/* Area File Picker Simulator */}
              <div
                onClick={() => setSelectedFileName(`${uploadModalDoc.id}-foto-terpilih.jpg`)}
                className="p-4 rounded-2xl border-2 border-dashed border-emerald-400 bg-emerald-50/50 hover:bg-emerald-50 text-center cursor-pointer transition space-y-1.5"
              >
                <Camera className="w-6 h-6 text-emerald-600 mx-auto" />
                <p className="font-bold text-xs text-emerald-950">
                  {selectedFileName ? '✓ File Terpilih:' : 'Klik untuk Pilih / Ambil Foto Baru'}
                </p>
                <p className="text-[10px] text-emerald-700 font-mono">
                  {selectedFileName || 'Format JPG/PNG (Maks 5MB)'}
                </p>
              </div>
            </div>

            <div className="flex gap-2 pt-1 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setUploadModalDoc(null)}
                className="flex-1 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmDocUpload}
                className="flex-1 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition shadow-sm flex items-center justify-center gap-1"
              >
                <Check className="w-4 h-4" /> Simpan & Perbarui
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================== */}
      {/* MODAL 2: SCAN ULANG KEDIP MATA BIOMETRIK (SELFIE KTP)        */}
      {/* =========================================================== */}
      <LivenessBlinkModal
        isOpen={isLivenessModalOpen}
        onClose={() => setIsLivenessModalOpen(false)}
        onCaptureSuccess={(photoUrl) => {
          if (currentUser) {
            updateUserDocument(currentUser.identifier, 'selfie_blink', { previewUrl: photoUrl });
            refreshData();
            setFeedback('Foto selfie dengan kedipan mata valid berhasil diperbarui & disimpan!');
            setTimeout(() => setFeedback(''), 4000);
          }
        }}
      />

      {/* =========================================================== */}
      {/* MODAL 3: TOLAK PENDAFTARAN DENGAN ALASAN JELAS              */}
      {/* =========================================================== */}
      {rejectingIdentifier && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-white rounded-3xl p-5 space-y-4 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-rose-600" />
                <h3 className="font-black text-xs text-slate-900">
                  Tolak Pendaftaran Warga
                </h3>
              </div>
              <button
                onClick={() => setRejectingIdentifier(null)}
                className="text-slate-400 hover:text-slate-700 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <p className="text-slate-600 leading-relaxed text-[11px]">
                Pilih atau tuliskan alasan penolakan berkas:
              </p>

              <div className="space-y-1.5">
                {[
                  'Foto KTP buram atau NIK 16 digit tidak terbaca jelas.',
                  'Foto KK terpotong / bukan KK warga Desa Kejagan.',
                  'Foto rumah tidak mencantumkan bukti domisili yang jelas.',
                  'Foto selfie tidak memegang fisik e-KTP asli.',
                  'Verifikasi kedipan mata biometrik belum valid.',
                ].map((reason) => (
                  <button
                    key={reason}
                    type="button"
                    onClick={() => {
                      setRejectReason(reason);
                      setCustomRejectReason('');
                    }}
                    className={`w-full text-left p-2 rounded-xl text-[11px] border transition flex items-center gap-2 ${
                      rejectReason === reason && !customRejectReason
                        ? 'bg-rose-50 border-rose-400 text-rose-950 font-bold'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <span className="w-3 h-3 rounded-full border border-slate-400 flex items-center justify-center flex-shrink-0">
                      {rejectReason === reason && !customRejectReason && (
                        <span className="w-1.5 h-1.5 rounded-full bg-rose-600"></span>
                      )}
                    </span>
                    <span className="leading-tight">{reason}</span>
                  </button>
                ))}
              </div>

              <div>
                <label className="block text-slate-700 font-bold text-[10px] mb-1">
                  Atau Catatan Alasan Khusus:
                </label>
                <textarea
                  rows={2}
                  placeholder="Ketik catatan tambahan..."
                  value={customRejectReason}
                  onChange={(e) => setCustomRejectReason(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2 text-xs text-slate-900 focus:outline-none focus:border-rose-600"
                />
              </div>
            </div>

            <div className="flex gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setRejectingIdentifier(null)}
                className="flex-1 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmAdminReject}
                className="flex-1 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs flex items-center justify-center gap-1 shadow-sm"
              >
                <X className="w-4 h-4" /> Tolak Berkas
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
