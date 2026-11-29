'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Lock,
  User,
  ShieldCheck,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  ShoppingBag,
  Store,
  UserCheck,
  Clock,
  Eye,
  EyeOff,
  UploadCloud,
  FileCheck,
  Home,
  CreditCard,
  Building2,
  Camera,
  FileText
} from 'lucide-react';
import {
  detectUserRole,
  saveRegisteredUser,
  setCurrentSession,
  getRegisteredUsers,
  UserSession
} from '@/lib/auth';
import { getVillageDusuns } from '@/lib/villageSettings';
import LivenessBlinkModal from '@/components/LivenessBlinkModal';

export default function LoginPage() {
  const router = useRouter();

  // Mode: 'login' (Masuk Otomatis) atau 'register' (Daftar Mandiri Warga/Toko)
  const [mode, setMode] = useState<'login' | 'register'>('login');

  // Login Form States
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Register Form States (Warga & Toko)
  const [regRole, setRegRole] = useState<'pembeli' | 'penjual'>('pembeli');
  const [regName, setRegName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regNik, setRegNik] = useState('');
  const [availableDusuns, setAvailableDusuns] = useState<string[]>(['Dusun Kejagan', 'Dusun Krajan', 'Dusun Kulon']);
  const [regDusun, setRegDusun] = useState('Dusun Kejagan');
  const [regRtRw, setRegRtRw] = useState('');
  const [regPassword, setRegPassword] = useState('');

  // 5 Dokumen Syarat Kependudukan Warga (KTP, KK, Rumah, Selfie Bawa KTP, Selfie Kedip)
  const [ktpFileName, setKtpFileName] = useState('');
  const [kkFileName, setKkFileName] = useState('');
  const [houseFileName, setHouseFileName] = useState('');
  const [selfieKtpFileName, setSelfieKtpFileName] = useState('');
  const [selfieBlinkDataUrl, setSelfieBlinkDataUrl] = useState<string>('');
  const [isLivenessModalOpen, setIsLivenessModalOpen] = useState(false);

  // Dokumen Syarat Toko (Nama Toko, Kategori, Foto Warung)
  const [shopName, setShopName] = useState('');
  const [shopCategory, setShopCategory] = useState('Sembako & Kebutuhan Harian');
  const [shopPhotoFileName, setShopPhotoFileName] = useState('');

  // UI Feedback States
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Live Detected Role for Login
  const detected = identifier.trim() ? detectUserRole(identifier) : null;

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const dusunList = getVillageDusuns();
      setAvailableDusuns(dusunList);
      if (dusunList.length > 0) setRegDusun(dusunList[0]);

      const params = new URLSearchParams(window.location.search);
      if (params.get('tab') === 'register') {
        setMode('register');
      }
    }
  }, []);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');
    setIsLoading(true);

    setTimeout(() => {
      setIsLoading(false);
      const cleanId = identifier.trim();

      if (!cleanId || !password) {
        setErrorMessage('Nomor WhatsApp / Username dan Kata Sandi wajib diisi.');
        return;
      }

      // Cari di data tersimpan atau buat sesi otomatis
      const users = getRegisteredUsers();
      const existing = users.find(
        (u) =>
          u.identifier.toLowerCase() === cleanId.toLowerCase() ||
          u.identifier.replace(/^0/, '') === cleanId.replace(/^0/, '').replace(/^\+62/, '')
      );

      const detection = detectUserRole(cleanId);
      const sessionUser: UserSession = existing || {
        id: `user-${Date.now()}`,
        name: cleanId.includes('kades')
          ? 'Kepala Desa Kejagan'
          : cleanId.includes('admin')
          ? 'Petugas Admin Desa'
          : `Warga (${cleanId})`,
        identifier: cleanId,
        role: detection.role,
        roleLabel: detection.roleLabel,
        dusun: 'Desa Kejagan',
        verificationStatus:
          detection.role === 'admin' || detection.role === 'superadmin'
            ? 'verified'
            : 'pending_admin',
        createdAt: new Date().toISOString(),
      };

      setCurrentSession(sessionUser);
      setSuccessMessage(
        `Login berhasil! Terdeteksi sebagai: ${sessionUser.roleLabel}. Mengalihkan...`
      );

      setTimeout(() => {
        router.push('/');
      }, 1000);
    }, 600);
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');
    setIsLoading(true);

    setTimeout(() => {
      setIsLoading(false);
      const cleanPhone = regPhone.trim().replace(/^0/, '').replace(/^\+62/, '');
      const cleanNik = regNik.trim();

      // Validasi Dasar
      if (!regName.trim() || !cleanPhone || !regPassword) {
        setErrorMessage('Mohon lengkapi Nama Lengkap, Nomor WhatsApp, dan Kata Sandi.');
        return;
      }

      // Validasi Wajib NIK KTP
      if (cleanNik.length < 16) {
        setErrorMessage('NIK KTP wajib 16 digit angka kependudukan yang sah.');
        return;
      }

      // Validasi 5 Dokumen Persyaratan Kependudukan
      if (!ktpFileName || !kkFileName || !houseFileName || !selfieKtpFileName) {
        setErrorMessage(
          'Wajib melengkapi Foto e-KTP, KK, Rumah Tampak Depan, dan Selfie Bawa KTP.'
        );
        return;
      }

      // Validasi Wajib Selfie Kedip Mata (Liveness Biometrik)
      if (!selfieBlinkDataUrl) {
        setErrorMessage('Wajib melakukan Scan Foto Selfie dengan Kedip Mata.');
        return;
      }

      // Validasi Khusus Toko (Penjual)
      if (regRole === 'penjual' && (!shopName.trim() || !shopPhotoFileName)) {
        setErrorMessage('Pendaftaran Toko wajib menyertakan Nama Toko dan Foto Tempat Usaha.');
        return;
      }

      const roleLabel =
        regRole === 'penjual'
          ? 'Penjual (Toko UMKM Desa)'
          : 'Pembeli (Warga Desa)';

      const newUser: UserSession = {
        id: `user-${Date.now()}`,
        name: regName.trim(),
        identifier: cleanPhone,
        role: regRole,
        roleLabel,
        dusun: regDusun,
        rtRw: regRtRw.trim() || '01/01',
        nik: cleanNik,
        ktpUploaded: true,
        kkUploaded: true,
        houseUploaded: true,
        selfieKtpUploaded: true,
        selfieKtpImage: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><rect width="100" height="100" fill="%23064e3b"/><circle cx="50" cy="40" r="22" fill="%23fde047"/><rect x="30" y="65" width="40" height="25" fill="%230284c7"/><text x="50" y="80" font-size="8" fill="white" text-anchor="middle">KTP</text></svg>',
        selfieBlinkUploaded: true,
        selfieBlinkImage: selfieBlinkDataUrl,
        livenessBlinkPassed: true,
        shopName: regRole === 'penjual' ? shopName.trim() : undefined,
        shopCategory: regRole === 'penjual' ? shopCategory : undefined,
        shopPhotoUploaded: regRole === 'penjual' ? true : undefined,
        verificationStatus: 'pending_admin', // Wajib verifikasi admin sebelum bisa belanja/jualan
        createdAt: new Date().toISOString(),
      };

      saveRegisteredUser(newUser);
      setCurrentSession(newUser);

      setSuccessMessage(
        `Pendaftaran ${roleLabel} berhasil dikirim! Berkas KTP & Foto sedang dalam antrean verifikasi Admin Desa Kejagan. Anda dapat login untuk memantau status.`
      );

      setTimeout(() => {
        router.push('/verifikasi');
      }, 1500);
    }, 700);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50/70 via-slate-50 to-emerald-50/50 flex flex-col justify-center py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full mx-auto space-y-5">
        {/* BRANDING & BACK LINK */}
        <div className="text-center space-y-1.5">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:text-emerald-800 bg-white hover:bg-emerald-50 border border-emerald-200 px-3.5 py-1.5 rounded-full transition shadow-xs"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Katalog Belanja
          </Link>

          <div className="flex items-center justify-center gap-2 pt-1">
            <span className="text-3xl">🏪</span>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">Kejagan Mart</h1>
          </div>
          <p className="text-xs text-slate-600">
            Sistem Kependudukan Desa Kejagan, Kec. Trowulan, Kab. Mojokerto
          </p>
        </div>

        {/* CARD CONTAINER */}
        <div className="bg-white border border-slate-200/90 rounded-3xl p-5 sm:p-7 shadow-xl shadow-emerald-950/5 space-y-4">
          {/* MODE TOGGLE: MASUK vs DAFTAR LENGKAP */}
          <div className="flex p-1 bg-slate-100 rounded-2xl border border-slate-200 text-xs font-bold">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setErrorMessage('');
                setSuccessMessage('');
              }}
              className={`flex-1 py-2 rounded-xl transition flex items-center justify-center gap-1.5 ${
                mode === 'login'
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <UserCheck className="w-4 h-4" />
              <span>Masuk Akun</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setErrorMessage('');
                setSuccessMessage('');
              }}
              className={`flex-1 py-2 rounded-xl transition flex items-center justify-center gap-1.5 ${
                mode === 'register'
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Daftar Warga / Toko</span>
            </button>
          </div>

          {/* FEEDBACK NOTIFICATIONS */}
          {successMessage && (
            <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-start gap-2.5 font-medium leading-relaxed">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
              <span>{successMessage}</span>
            </div>
          )}

          {errorMessage && (
            <div className="p-3 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2.5 font-medium">
              <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* TAB 1: FORM MASUK OTOMATIS */}
          {mode === 'login' && (
            <form onSubmit={handleLoginSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-slate-700 font-bold mb-1">
                  Nomor WhatsApp atau Username:
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    required
                    placeholder="081234567890 atau admin / kades"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-2xl py-2 pl-9 pr-3 text-slate-900 text-xs font-semibold focus:outline-none focus:border-emerald-600 focus:bg-white transition"
                  />
                </div>

                {/* DETEKSI PERAN REALTIME */}
                {detected && (
                  <div className="mt-1.5 flex items-center gap-1.5 p-1.5 px-2 rounded-xl bg-slate-50 border border-slate-200 text-[10px]">
                    <Sparkles className="w-3 h-3 text-emerald-600 flex-shrink-0" />
                    <span className="text-slate-600 font-medium">Peran Terdeteksi:</span>
                    <span className={`px-1.5 py-0.5 rounded font-bold border ${detected.badgeColor}`}>
                      {detected.roleLabel}
                    </span>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">
                  Kata Sandi:
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-2xl py-2 pl-9 pr-9 text-slate-900 text-xs focus:outline-none focus:border-emerald-600 focus:bg-white transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-700"
                  >
                    {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition shadow-md shadow-emerald-600/20 flex items-center justify-center gap-1.5 disabled:opacity-50 active:scale-98"
              >
                {isLoading ? (
                  <span>Memverifikasi Akses...</span>
                ) : (
                  <>
                    <UserCheck className="w-4 h-4" /> Masuk ke Kejagan Mart
                  </>
                )}
              </button>

              <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200 text-[10px] text-amber-900 space-y-1">
                <p className="font-bold flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-amber-700" /> Aturan Belanja & Jualan Desa:
                </p>
                <p className="leading-relaxed text-amber-800">
                  Warga dan Toko yang baru mendaftar wajib melengkapi syarat KTP & domisili dan disetujui Admin Desa sebelum fitur pemesanan dapat digunakan.
                </p>
              </div>
            </form>
          )}

          {/* TAB 2: FORM DAFTAR LENGKAP DENGAN SYARAT KTP & DOMISILI */}
          {mode === 'register' && (
            <form onSubmit={handleRegisterSubmit} className="space-y-3 text-xs">
              {/* BANNER SYARAT WAJIB */}
              <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-[11px] text-emerald-950 space-y-1">
                <p className="font-bold flex items-center gap-1.5 text-emerald-900">
                  <Clock className="w-4 h-4 text-emerald-700" /> Syarat Wajib Pendaftaran Warga & Toko
                </p>
                <p className="text-[10px] text-emerald-800 leading-relaxed">
                  Untuk keamanan transaksi, warga wajib melampirkan <strong>NIK, Foto KTP, dan Foto Rumah</strong>. Toko wajib melampirkan <strong>Foto Warung/Usaha</strong>. Belanja dan berjualan aktif setelah verifikasi admin desa disetujui.
                </p>
              </div>

              {/* PILIHAN JENIS PENDAFTARAN */}
              <div>
                <label className="block text-slate-700 font-bold mb-1">
                  Jenis Pendaftaran:
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setRegRole('pembeli')}
                    className={`p-2 rounded-xl border text-left transition flex items-center gap-2 ${
                      regRole === 'pembeli'
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-950 font-bold shadow-xs'
                        : 'border-slate-200 bg-slate-50 text-slate-600'
                    }`}
                  >
                    <ShoppingBag className="w-4 h-4 text-emerald-600" />
                    <div>
                      <p className="text-[11px] font-bold">Warga (Pembeli)</p>
                      <p className="text-[9px] text-slate-500">Belanja kebutuhan</p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setRegRole('penjual')}
                    className={`p-2 rounded-xl border text-left transition flex items-center gap-2 ${
                      regRole === 'penjual'
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-950 font-bold shadow-xs'
                        : 'border-slate-200 bg-slate-50 text-slate-600'
                    }`}
                  >
                    <Store className="w-4 h-4 text-emerald-600" />
                    <div>
                      <p className="text-[11px] font-bold">Toko / UMKM</p>
                      <p className="text-[9px] text-slate-500">Jualan & belanja</p>
                    </div>
                  </button>
                </div>
              </div>

              {/* IDENTITAS PRIBADI */}
              <div className="space-y-2 pt-1 border-t border-slate-100">
                <div>
                  <label className="block text-slate-700 font-bold mb-0.5">
                    Nama Lengkap (Sesuai KTP):
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Budi Santoso"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl py-1.5 px-3 text-slate-900 text-xs font-semibold focus:outline-none focus:border-emerald-600 focus:bg-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-slate-700 font-bold mb-0.5">
                      Nomor WhatsApp:
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="081234567890"
                      value={regPhone}
                      onChange={(e) => setRegPhone(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl py-1.5 px-2.5 text-slate-900 text-xs font-mono font-bold focus:outline-none focus:border-emerald-600 focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-700 font-bold mb-0.5">
                      NIK KTP (16 Digit):
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={16}
                      placeholder="351601xxxxxxxxxx"
                      value={regNik}
                      onChange={(e) => setRegNik(e.target.value.replace(/\D/g, ''))}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl py-1.5 px-2.5 text-slate-900 text-xs font-mono font-bold focus:outline-none focus:border-emerald-600 focus:bg-white"
                    />
                  </div>
                </div>

                {/* WILAYAH DUSUN */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-slate-700 font-bold mb-0.5">
                      Dusun di Kejagan:
                    </label>
                    <select
                      value={regDusun}
                      onChange={(e) => setRegDusun(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl py-1.5 px-2 text-slate-900 text-xs font-semibold focus:outline-none focus:border-emerald-600 focus:bg-white"
                    >
                      {availableDusuns.map((d) => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-700 font-bold mb-0.5">
                      RT / RW:
                    </label>
                    <input
                      type="text"
                      placeholder="Contoh: 02/03"
                      value={regRtRw}
                      onChange={(e) => setRegRtRw(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl py-1.5 px-2.5 text-slate-900 text-xs font-semibold focus:outline-none focus:border-emerald-600 focus:bg-white"
                    />
                  </div>
                </div>
              </div>

              {/* KHUSUS PENDAFTARAN TOKO */}
              {regRole === 'penjual' && (
                <div className="p-3 rounded-2xl bg-blue-50/70 border border-blue-200 space-y-2">
                  <p className="font-bold text-[11px] text-blue-900 flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-blue-700" /> Data Warung / Toko UMKM
                  </p>

                  <div>
                    <label className="block text-slate-700 font-bold mb-0.5 text-[10px]">
                      Nama Warung / Toko:
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Contoh: Toko Berkah Krajan"
                      value={shopName}
                      onChange={(e) => setShopName(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-xl py-1 px-2.5 text-slate-900 text-xs font-semibold focus:outline-none focus:border-blue-600"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-700 font-bold mb-0.5 text-[10px]">
                      Kategori Usaha:
                    </label>
                    <select
                      value={shopCategory}
                      onChange={(e) => setShopCategory(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-xl py-1 px-2 text-slate-900 text-xs font-semibold focus:outline-none focus:border-blue-600"
                    >
                      <option value="Sembako & Kebutuhan Harian">Sembako & Kebutuhan Harian</option>
                      <option value="Makanan & Kuliner Olahan">Makanan & Kuliner Olahan</option>
                      <option value="Sayur & Hasil Tani">Sayur & Hasil Tani</option>
                      <option value="Ternak & Perikanan">Ternak & Perikanan</option>
                      <option value="Jasa & Kerajinan">Jasa & Kerajinan</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-700 font-bold mb-0.5 text-[10px]">
                      Unggah Foto Tempat Usaha / Warung:
                    </label>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setShopPhotoFileName('foto-toko-terunggah.jpg')}
                        className={`flex-1 py-1.5 px-2 rounded-xl border border-dashed flex items-center justify-center gap-1 text-[10px] font-bold transition ${
                          shopPhotoFileName
                            ? 'bg-blue-100 border-blue-400 text-blue-900'
                            : 'bg-white border-slate-300 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <Camera className="w-3.5 h-3.5 text-blue-600" />
                        <span>{shopPhotoFileName ? '✓ Foto Toko Terlampir' : 'Ambil/Unggah Foto Toko'}</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* UNGGAH 5 SYARAT DOKUMEN KEPENDUDUKAN (RESPONSIF & RAMPING) */}
              <div className="space-y-2 pt-1 border-t border-slate-100">
                <div className="flex items-center justify-between">
                  <label className="block text-slate-800 font-bold text-xs">
                    5 Syarat Dokumen Pendaftaran:
                  </label>
                  <span className="text-[10px] text-slate-500 font-medium">Wajib Lengkap</span>
                </div>

                {/* Grid 2 Kolom untuk Berkas Dokumen Fisik */}
                <div className="grid grid-cols-2 gap-2">
                  {/* 1. KTP */}
                  <button
                    type="button"
                    onClick={() => setKtpFileName('ktp-kejagan.jpg')}
                    className={`py-2 px-2 rounded-xl border border-dashed flex items-center justify-center gap-1.5 text-xs font-bold transition ${
                      ktpFileName
                        ? 'bg-emerald-50 border-emerald-400 text-emerald-800'
                        : 'bg-slate-50 border-slate-300 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <CreditCard className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                    <span className="truncate">{ktpFileName ? '✓ e-KTP' : '+ Foto e-KTP'}</span>
                  </button>

                  {/* 2. KK */}
                  <button
                    type="button"
                    onClick={() => setKkFileName('kk-kejagan.jpg')}
                    className={`py-2 px-2 rounded-xl border border-dashed flex items-center justify-center gap-1.5 text-xs font-bold transition ${
                      kkFileName
                        ? 'bg-emerald-50 border-emerald-400 text-emerald-800'
                        : 'bg-slate-50 border-slate-300 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <FileText className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                    <span className="truncate">{kkFileName ? '✓ KK' : '+ Foto KK'}</span>
                  </button>

                  {/* 3. Foto Rumah Tampak Depan */}
                  <button
                    type="button"
                    onClick={() => setHouseFileName('rumah-kejagan.jpg')}
                    className={`py-2 px-2 rounded-xl border border-dashed flex items-center justify-center gap-1.5 text-xs font-bold transition ${
                      houseFileName
                        ? 'bg-emerald-50 border-emerald-400 text-emerald-800'
                        : 'bg-slate-50 border-slate-300 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <Home className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                    <span className="truncate">{houseFileName ? '✓ Rumah Depan' : '+ Foto Rumah'}</span>
                  </button>

                  {/* 4. Foto Selfie Bawa KTP (Tanpa Kedip Mata) */}
                  <button
                    type="button"
                    onClick={() => setSelfieKtpFileName('selfie-ktp-biasa.jpg')}
                    className={`py-2 px-2 rounded-xl border border-dashed flex items-center justify-center gap-1.5 text-xs font-bold transition ${
                      selfieKtpFileName
                        ? 'bg-emerald-50 border-emerald-400 text-emerald-800'
                        : 'bg-slate-50 border-slate-300 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <Camera className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                    <span className="truncate">{selfieKtpFileName ? '✓ Selfie Bawa KTP' : '+ Selfie Bawa KTP'}</span>
                  </button>
                </div>

                {/* 5. Foto Selfie (Kedip Mata) - Liveness Biometrik */}
                {!selfieBlinkDataUrl ? (
                  <button
                    type="button"
                    onClick={() => setIsLivenessModalOpen(true)}
                    className="w-full py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm active:scale-98 transition"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>+ Foto Selfie (Kedip Mata - Auto Simpan)</span>
                  </button>
                ) : (
                  <div className="flex items-center justify-between p-1.5 px-2.5 rounded-xl bg-emerald-50 border border-emerald-300">
                    <div className="flex items-center gap-2">
                      <img
                        src={selfieBlinkDataUrl}
                        alt="Selfie Kedip"
                        className="w-7 h-7 rounded-lg object-cover border border-emerald-400"
                      />
                      <span className="text-xs font-bold text-emerald-900">
                        ✓ Foto Selfie Kedip Mata Valid
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsLivenessModalOpen(true)}
                      className="px-2 py-0.5 rounded-lg bg-white border border-emerald-300 text-emerald-800 text-[10px] font-bold hover:bg-emerald-100 transition"
                    >
                      Ulang
                    </button>
                  </div>
                )}
              </div>

              {/* KATA SANDI */}
              <div>
                <label className="block text-slate-700 font-bold mb-0.5">
                  Buat Kata Sandi:
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-2 w-3.5 h-3.5 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="Minimal 6 karakter"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl py-1.5 pl-8 pr-8 text-slate-900 text-xs focus:outline-none focus:border-emerald-600 focus:bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-700"
                  >
                    {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition shadow-md shadow-emerald-600/20 flex items-center justify-center gap-1.5 disabled:opacity-50 active:scale-98"
              >
                {isLoading ? (
                  <span>Mengirim Berkas Pendaftaran...</span>
                ) : (
                  <>
                    <FileCheck className="w-4 h-4" /> Ajukan Pendaftaran & Berkas KYC
                  </>
                )}
              </button>
            </form>
          )}
        </div>

        {/* FOOTER BADGES */}
        <div className="text-center space-y-1.5 text-[11px] text-slate-500">
          <p className="flex items-center justify-center gap-1.5 font-medium">
            <span className="text-emerald-600 font-bold">🛡️ Verifikasi Resmi Kependudukan</span> • Desa Kejagan
          </p>
          <div className="flex justify-center gap-4 text-xs font-semibold text-emerald-800 pt-0.5">
            <Link href="/privacy" className="hover:underline">Kebijakan Privasi</Link>
            <span>•</span>
            <Link href="/terms" className="hover:underline">Syarat & Ketentuan</Link>
          </div>
          <p className="text-[10px] text-slate-400 pt-1">@2026 Ahmad Burhani</p>
        </div>
      </div>

      {/* MODAL SCAN WAJAH & KEDIP MATA BIOMETRIK */}
      <LivenessBlinkModal
        isOpen={isLivenessModalOpen}
        onClose={() => setIsLivenessModalOpen(false)}
        onCaptureSuccess={(photoUrl) => {
          setSelfieBlinkDataUrl(photoUrl);
        }}
      />
    </div>
  );
}
