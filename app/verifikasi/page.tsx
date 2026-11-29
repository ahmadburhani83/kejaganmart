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

  const handleAdminReject = (identifier: string) => {
    updateAccountVerification(identifier, 'pending_admin', currentUser?.name || 'Petugas Admin Desa');
    setFeedback(`Status verifikasi akun (${identifier}) dikembalikan ke menunggu.`);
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
                {currentUser.verificationStatus === 'verified' ? (
                  <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px] flex items-center gap-1 border border-emerald-300 shadow-2xs">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Terverifikasi Resmi
                  </span>
                ) : (
                  <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 font-bold text-[10px] flex items-center gap-1 border border-amber-300 shadow-2xs">
                    <Clock className="w-3.5 h-3.5 text-amber-600" /> Menunggu Verifikasi Admin
                  </span>
                )}
              </div>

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

                  <p className="text-[10px] text-slate-500 leading-relaxed">
                    {checklist.isAllComplete
                      ? '✓ Seluruh berkas persyaratan telah terupload lengkap. Tinggal menunggu konfirmasi persetujuan dari Admin Desa.'
                      : '⚠️ Masih ada dokumen yang belum terupload. Silakan unggah dokumen di bawah agar verifikasi dapat diproses.'}
                  </p>
                </div>
              )}

              {/* ======================================================= */}
              {/* CHECKLIST STATUS MASING-MASING DOKUMEN (BISA UPLOAD ULANG) */}
              {/* ======================================================= */}
              <div className="space-y-2">
                <div className="flex justify-between items-center text-[11px]">
                  <h3 className="font-black text-slate-800 uppercase tracking-wider">
                    Daftar Pengecekan Berkas
                  </h3>
                  <span className="text-[10px] text-slate-400">Status & Aksi</span>
                </div>

                <div className="space-y-2">
                  {checklist?.items.map((doc) => (
                    <div
                      key={doc.id}
                      className={`p-3 rounded-2xl border transition flex flex-col justify-between gap-2 ${
                        doc.isUploaded
                          ? 'bg-white border-emerald-200/90 shadow-2xs'
                          : 'bg-amber-50/50 border-amber-300'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2.5">
                          <div
                            className={`p-2 rounded-xl mt-0.5 ${
                              doc.isUploaded
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {doc.id === 'ktp' && <CreditCard className="w-4 h-4" />}
                            {doc.id === 'house' && <Home className="w-4 h-4" />}
                            {doc.id === 'selfie' && <Eye className="w-4 h-4" />}
                            {doc.id === 'shop' && <Store className="w-4 h-4" />}
                          </div>

                          <div className="space-y-0.5">
                            <p className="font-bold text-xs text-slate-900">{doc.name}</p>
                            <p className="text-[10px] text-slate-500 leading-snug">{doc.description}</p>
                          </div>
                        </div>

                        {/* BADGE SUDAH / BELUM TERUPLOAD */}
                        {doc.isUploaded ? (
                          <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 font-bold text-[9px] flex items-center gap-1 border border-emerald-300 whitespace-nowrap">
                            <Check className="w-3 h-3 text-emerald-600" /> Sudah Terupload
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-800 font-bold text-[9px] flex items-center gap-1 border border-amber-300 whitespace-nowrap">
                            <AlertCircle className="w-3 h-3 text-amber-600" /> Belum Terupload
                          </span>
                        )}
                      </div>

                      {/* JIKA ADA PREVIEW FOTO SELFIE */}
                      {doc.id === 'selfie' && doc.previewUrl && (
                        <div className="flex items-center gap-2 p-1.5 rounded-xl bg-slate-50 border border-slate-200">
                          <img
                            src={doc.previewUrl}
                            alt="Selfie KTP"
                            className="w-9 h-9 rounded-lg object-cover border border-emerald-400"
                          />
                          <span className="text-[9px] text-emerald-800 font-bold">
                            Terekam Biometrik (Kedipan Mata Valid ✓)
                          </span>
                        </div>
                      )}

                      {/* TOMBOL AKSI UPLOAD / UPLOAD ULANG */}
                      <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                        <span className="text-[9px] text-slate-400">
                          {doc.isUploaded ? 'Ingin mengganti foto?' : 'Wajib diunggah pendaftar'}
                        </span>

                        {doc.id === 'selfie' ? (
                          <button
                            type="button"
                            onClick={() => setIsLivenessModalOpen(true)}
                            className={`px-3 py-1.5 rounded-xl font-bold text-[10px] flex items-center gap-1 transition shadow-xs ${
                              doc.isUploaded
                                ? 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                                : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                            }`}
                          >
                            <Camera className="w-3 h-3" />
                            <span>{doc.isUploaded ? 'Scan Ulang Kedip Mata' : 'Buka Kamera & Scan'}</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setUploadModalDoc(doc);
                              setSelectedFileName(`${doc.id}-kejagan-baru.jpg`);
                            }}
                            className={`px-3 py-1.5 rounded-xl font-bold text-[10px] flex items-center gap-1 transition shadow-xs ${
                              doc.isUploaded
                                ? 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                                : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                            }`}
                          >
                            <Upload className="w-3 h-3" />
                            <span>{doc.isUploaded ? 'Upload Ulang Berkas' : 'Upload Sekarang'}</span>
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
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-700" /> Antrean Verifikasi Desa
                  </h2>
                  <p className="text-[10px] text-slate-500">Panel khusus Aparatur & Admin Desa Kejagan</p>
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
                                : 'bg-amber-100 text-amber-800 border-amber-300'
                            }`}
                          >
                            {u.verificationStatus === 'verified' ? 'Disetujui' : 'Menunggu'}
                          </span>
                        </div>

                        {/* STATUS CHECKLIST DOKUMEN DI SISI ADMIN */}
                        <div className="p-2 rounded-xl bg-slate-50 border border-slate-200 space-y-1 text-[10px]">
                          <p className="font-bold text-slate-700">Status Dokumen Pendaftar:</p>
                          <div className="grid grid-cols-2 gap-1 text-[9px]">
                            <span className={u.ktpUploaded ? 'text-emerald-700 font-bold' : 'text-amber-700'}>
                              {u.ktpUploaded ? '✓ KTP: Terupload' : '✕ KTP: Belum'}
                            </span>
                            <span className={u.houseUploaded ? 'text-emerald-700 font-bold' : 'text-amber-700'}>
                              {u.houseUploaded ? '✓ Rumah: Terupload' : '✕ Rumah: Belum'}
                            </span>
                            <span className={u.selfieKtpUploaded ? 'text-emerald-700 font-bold' : 'text-amber-700'}>
                              {u.selfieKtpUploaded ? '✓ Selfie Kedip: Terupload' : '✕ Selfie: Belum'}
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
                              onClick={() => handleAdminReject(u.identifier)}
                              className="flex-1 py-1.5 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-[10px] flex items-center justify-center gap-1 transition"
                            >
                              <X className="w-3.5 h-3.5" /> Batalkan Persetujuan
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
            updateUserDocument(currentUser.identifier, 'selfie', { previewUrl: photoUrl });
            refreshData();
            setFeedback('Foto selfie memegang KTP & kedipan mata berhasil diunggah ulang dan disimpan!');
            setTimeout(() => setFeedback(''), 4000);
          }
        }}
      />
    </div>
  );
}
