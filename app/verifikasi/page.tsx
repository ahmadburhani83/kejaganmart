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
  Camera
} from 'lucide-react';
import {
  getCurrentSession,
  getRegisteredUsers,
  updateAccountVerification,
  saveRegisteredUser,
  setCurrentSession,
  UserSession
} from '@/lib/auth';
import LivenessBlinkModal from '@/components/LivenessBlinkModal';

export default function VerificationPage() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<UserSession | null>(null);
  const [allUsers, setAllUsers] = useState<UserSession[]>([]);
  const [feedback, setFeedback] = useState('');
  const [isLivenessModalOpen, setIsLivenessModalOpen] = useState(false);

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

  const isAdmin = currentUser?.role === 'admin' || currentUser?.role === 'superadmin';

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
                Verifikasi Kependudukan Desa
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
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] text-slate-500 font-bold uppercase tracking-wider">
                  Status Akun Anda
                </span>
                {currentUser.verificationStatus === 'verified' ? (
                  <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px] flex items-center gap-1 border border-emerald-300">
                    <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Terverifikasi Resmi
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold text-[10px] flex items-center gap-1 border border-amber-300">
                    <Clock className="w-3 h-3 text-amber-600" /> Menunggu Verifikasi Admin
                  </span>
                )}
              </div>

              {/* RINCIAN DATA PENDAFTARAN */}
              <div className="space-y-1.5 text-[11px] border-t border-slate-200/80 pt-2">
                <div className="flex justify-between">
                  <span className="text-slate-500">Nama Pendaftar:</span>
                  <span className="font-bold text-slate-900">{currentUser.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Nomor WhatsApp:</span>
                  <span className="font-mono font-bold text-slate-900">+62 {currentUser.identifier}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Peran:</span>
                  <span className="font-bold text-emerald-800">{currentUser.roleLabel}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Wilayah:</span>
                  <span className="text-slate-800">{currentUser.dusun} (RT/RW: {currentUser.rtRw || '-'})</span>
                </div>
                {currentUser.nik && (
                  <div className="flex justify-between">
                    <span className="text-slate-500">NIK e-KTP:</span>
                    <span className="font-mono font-bold text-slate-900">{currentUser.nik}</span>
                  </div>
                )}
                {currentUser.shopName && (
                  <div className="flex justify-between">
                    <span className="text-slate-500">Nama Toko:</span>
                    <span className="font-bold text-blue-900">{currentUser.shopName}</span>
                  </div>
                )}
              </div>

              {/* DOKUMEN TERLAMPIR & BIOMETRIK */}
              <div className="p-3 rounded-2xl bg-white border border-slate-200 text-[10px] space-y-2">
                <p className="font-bold text-slate-700">Berkas Persyaratan yang Diserahkan:</p>
                <div className="grid grid-cols-2 gap-1.5 pt-1">
                  <div className="flex items-center gap-1 text-emerald-700">
                    <FileCheck className="w-3.5 h-3.5" />
                    <span>Foto e-KTP (Terlampir)</span>
                  </div>
                  <div className="flex items-center gap-1 text-emerald-700">
                    <Home className="w-3.5 h-3.5" />
                    <span>Foto Rumah (Terlampir)</span>
                  </div>
                  {currentUser.role === 'penjual' && (
                    <div className="flex items-center gap-1 text-blue-700 col-span-2">
                      <Building2 className="w-3.5 h-3.5" />
                      <span>Foto Tempat Usaha / Toko (Terlampir)</span>
                    </div>
                  )}
                </div>

                {/* SELFIE BAWA KTP DENGAN KEDIP MATA */}
                <div className="pt-2 border-t border-slate-100 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800 flex items-center gap-1">
                      <Eye className="w-3.5 h-3.5 text-emerald-600" />
                      Selfie Bawa KTP (Liveness Kedip Mata):
                    </span>
                    {currentUser.selfieKtpImage || currentUser.livenessBlinkPassed ? (
                      <span className="text-[9px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
                        ✓ Kedip Valid
                      </span>
                    ) : (
                      <span className="text-[9px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full">
                        Belum Diambil
                      </span>
                    )}
                  </div>

                  {currentUser.selfieKtpImage ? (
                    <div className="flex items-center justify-between p-2 rounded-xl bg-emerald-50 border border-emerald-200">
                      <div className="flex items-center gap-2">
                        <img
                          src={currentUser.selfieKtpImage}
                          alt="Selfie KTP"
                          className="w-10 h-10 rounded-lg object-cover border border-emerald-400 shadow-2xs"
                        />
                        <div>
                          <p className="font-bold text-emerald-950">Foto Selfie KTP Terverifikasi</p>
                          <p className="text-[9px] text-emerald-700">Kedipan mata terdeteksi otomatis</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setIsLivenessModalOpen(true)}
                        className="px-2 py-1 rounded-lg bg-white border border-emerald-300 text-emerald-800 text-[10px] font-bold"
                      >
                        Foto Ulang
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setIsLivenessModalOpen(true)}
                      className="w-full py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition shadow-xs"
                    >
                      <Camera className="w-4 h-4" /> Buka Kamera & Scan Kedip Mata
                    </button>
                  )}
                </div>
              </div>

              {/* HAK AKSES BELANJA / JUALAN */}
              {currentUser.verificationStatus === 'verified' ? (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 space-y-1">
                  <p className="font-bold flex items-center gap-1 text-[11px]">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Anda Siap Berbelanja & Bertransaksi!
                  </p>
                  <p className="text-[10px] text-emerald-800 leading-relaxed">
                    Identitas kependudukan Anda telah diverifikasi oleh Pemerintah Desa Kejagan. Anda dapat memesan barang langsung via WhatsApp.
                  </p>
                  <Link
                    href="/"
                    className="mt-2 w-full py-2 rounded-xl bg-emerald-600 text-white font-bold text-xs flex items-center justify-center gap-1 shadow-xs"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" /> Mulai Belanja Sekarang
                  </Link>
                </div>
              ) : (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 space-y-1">
                  <p className="font-bold flex items-center gap-1 text-[11px] text-amber-900">
                    <Clock className="w-4 h-4 text-amber-600" /> Akses Belanja Belum Aktif
                  </p>
                  <p className="text-[10px] text-amber-800 leading-relaxed">
                    Sesuai aturan Desa Kejagan, warga belum bisa memesan barang dan toko belum bisa berjualan sebelum berkas disetujui Admin Desa. Verifikasi dilakukan berkala 1x24 jam.
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="p-6 text-center bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
              <User className="w-8 h-8 text-slate-400 mx-auto" />
              <p className="font-bold text-slate-800">Anda Belum Masuk Akun</p>
              <p className="text-[11px] text-slate-500">
                Silakan masuk atau daftar terlebih dahulu untuk melihat status verifikasi Anda.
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
          {/* PANEL KHUSUS ADMIN DESA (UNTUK MENYETUJUI / APPROVE WARGA)*/}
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
                  .map((u) => (
                    <div
                      key={u.id}
                      className="p-3 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-2"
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

                      <div className="flex items-center gap-1.5 text-[10px] text-slate-500 bg-slate-50 p-1.5 rounded-lg">
                        <span>NIK: <strong>{u.nik || '351601xxxxxxxx'}</strong></span>
                        <span>•</span>
                        <span>KTP: ✓</span>
                        <span>•</span>
                        <span>Rumah: ✓</span>
                        {u.shopName && <span>• Toko: {u.shopName}</span>}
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
                  ))}
              </div>
            </div>
          )}

          {/* PETUNJUK PENGUJIAN */}
          <div className="p-3 rounded-2xl bg-slate-100 border border-slate-200 text-[10px] text-slate-600 space-y-1">
            <p className="font-bold text-slate-800">💡 Alur Pengujian Sistem:</p>
            <ol className="list-decimal list-inside space-y-0.5 text-slate-500">
              <li>Daftar akun warga baru di menu <strong>Daftar Warga/Toko</strong>.</li>
              <li>Akun baru berstatus <em>Menunggu Verifikasi</em> dan <strong>belum bisa belanja</strong>.</li>
              <li>Masuk sebagai <code>admin</code> (sandi bebas) untuk menyetujui akun tersebut.</li>
              <li>Setelah disetujui, akun langsung berstatus <em>Terverifikasi</em> dan dapat berbelanja!</li>
            </ol>
          </div>
        </div>

        {/* FOOTER */}
        <footer className="p-3 border-t border-slate-200 text-center text-[10px] text-slate-400">
          @2026 Ahmad Burhani • Desa Kejagan
        </footer>
      </div>

      {/* MODAL SCAN KEDIP MATA BIOMETRIK */}
      <LivenessBlinkModal
        isOpen={isLivenessModalOpen}
        onClose={() => setIsLivenessModalOpen(false)}
        onCaptureSuccess={(photoUrl) => {
          if (currentUser) {
            const updated = {
              ...currentUser,
              selfieKtpUploaded: true,
              selfieKtpImage: photoUrl,
              livenessBlinkPassed: true,
            };
            setCurrentUser(updated);
            saveRegisteredUser(updated);
            setCurrentSession(updated);
            refreshData();
            setFeedback('Foto selfie memegang KTP & kedipan mata berhasil disimpan!');
            setTimeout(() => setFeedback(''), 4000);
          }
        }}
      />
    </div>
  );
}
