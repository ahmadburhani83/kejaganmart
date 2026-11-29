'use client';

export type UserRole = 'pembeli' | 'penjual' | 'admin' | 'superadmin';
export type VerificationStatus = 'verified' | 'pending_admin' | 'incomplete' | 'rejected';

export interface UserSession {
  id: string;
  name: string;
  identifier: string; // no WA or username
  role: UserRole;
  roleLabel: string;
  dusun?: string;
  rtRw?: string;
  nik?: string; // 16 digit NIK KTP
  ktpUploaded?: boolean;
  kkUploaded?: boolean;
  houseUploaded?: boolean;
  selfieKtpUploaded?: boolean; // Foto selfie pegang KTP (tanpa kedip mata)
  selfieKtpImage?: string;
  selfieBlinkUploaded?: boolean; // Foto selfie (kedip mata / liveness)
  selfieBlinkImage?: string;
  livenessBlinkPassed?: boolean; // Lolos verifikasi kedipan mata
  shopName?: string;
  shopCategory?: string;
  shopPhotoUploaded?: boolean;
  verificationStatus: VerificationStatus;
  rejectionReason?: string;
  verifiedAt?: string;
  verifiedBy?: string;
  createdAt: string;
}

export const SESSION_STORAGE_KEY = 'kejagan_user_session';
export const USERS_STORAGE_KEY = 'kejagan_registered_users';

export const INITIAL_USERS: UserSession[] = [
  {
    id: 'user-1',
    name: 'Budi Santoso',
    identifier: '81234567890',
    role: 'pembeli',
    roleLabel: 'Pembeli (Warga Desa)',
    dusun: 'Dusun Krajan',
    rtRw: '01/02',
    nik: '3516012304900001',
    ktpUploaded: true,
    kkUploaded: true,
    houseUploaded: true,
    selfieKtpUploaded: true,
    selfieBlinkUploaded: true,
    livenessBlinkPassed: true,
    verificationStatus: 'verified',
    verifiedAt: '2026-01-10T08:00:00Z',
    verifiedBy: 'Admin Desa Kejagan',
    createdAt: '2026-01-10T08:00:00Z',
  },
  {
    id: 'user-2',
    name: 'Bu Slamet',
    identifier: '81298765432',
    role: 'penjual',
    roleLabel: 'Penjual (Toko UMKM Desa)',
    dusun: 'Dusun Kulon',
    rtRw: '03/01',
    nik: '3516015508850002',
    ktpUploaded: true,
    kkUploaded: true,
    houseUploaded: true,
    selfieKtpUploaded: true,
    selfieBlinkUploaded: true,
    livenessBlinkPassed: true,
    shopName: 'Warung Bu Slamet',
    shopCategory: 'Makanan & Olahan',
    shopPhotoUploaded: true,
    verificationStatus: 'verified',
    verifiedAt: '2026-01-12T09:00:00Z',
    verifiedBy: 'Admin Desa Kejagan',
    createdAt: '2026-01-12T09:00:00Z',
  },
  {
    id: 'user-3',
    name: 'Petugas Verifikasi Desa',
    identifier: 'admin',
    role: 'admin',
    roleLabel: 'Admin (Aparatur Desa)',
    dusun: 'Kantor Balai Desa',
    rtRw: '00/00',
    verificationStatus: 'verified',
    createdAt: '2026-01-01T00:00:00Z',
  },
  {
    id: 'user-4',
    name: 'Kepala Desa Kejagan',
    identifier: 'kades',
    role: 'superadmin',
    roleLabel: 'Superadmin (Kepala Desa)',
    dusun: 'Dusun Kejagan',
    rtRw: '01/01',
    verificationStatus: 'verified',
    createdAt: '2026-01-01T00:00:00Z',
  },
  {
    id: 'user-5',
    name: 'Ahmad Fauzi',
    identifier: '81333444555',
    role: 'pembeli',
    roleLabel: 'Pembeli (Warga Desa)',
    dusun: 'Dusun Krajan',
    rtRw: '02/03',
    nik: '3516011205930003',
    ktpUploaded: true,
    kkUploaded: true,
    houseUploaded: true,
    selfieKtpUploaded: true,
    selfieBlinkUploaded: true,
    livenessBlinkPassed: true,
    verificationStatus: 'pending_admin',
    createdAt: '2026-02-01T10:00:00Z',
  },
  {
    id: 'user-6',
    name: 'Siti Aminah',
    identifier: '85777888999',
    role: 'penjual',
    roleLabel: 'Penjual (Toko UMKM Desa)',
    dusun: 'Dusun Kejagan',
    rtRw: '01/02',
    nik: '3516015509920004',
    ktpUploaded: true,
    kkUploaded: true,
    houseUploaded: true,
    selfieKtpUploaded: true,
    selfieBlinkUploaded: true,
    livenessBlinkPassed: true,
    shopName: 'Toko Berkah Krajan',
    shopCategory: 'Sembako & Kebutuhan Harian',
    shopPhotoUploaded: true,
    verificationStatus: 'pending_admin',
    createdAt: '2026-02-02T11:00:00Z',
  },
];

/**
 * Mendapatkan daftar user tersimpan dari localStorage atau default
 */
export function getRegisteredUsers(): UserSession[] {
  if (typeof window === 'undefined') return INITIAL_USERS;
  try {
    const raw = localStorage.getItem(USERS_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(INITIAL_USERS));
      return INITIAL_USERS;
    }
    return JSON.parse(raw);
  } catch {
    return INITIAL_USERS;
  }
}

/**
 * Menyimpan user baru ke localStorage
 */
export function saveRegisteredUser(newUser: UserSession): void {
  if (typeof window === 'undefined') return;
  const current = getRegisteredUsers();
  const existsIndex = current.findIndex((u) => u.identifier === newUser.identifier);
  let updated: UserSession[];
  if (existsIndex >= 0) {
    updated = [...current];
    updated[existsIndex] = newUser;
  } else {
    updated = [newUser, ...current];
  }
  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(updated));
}

export interface DocumentItemStatus {
  id: 'ktp' | 'kk' | 'house' | 'selfie_ktp' | 'selfie_blink' | 'shop';
  name: string;
  subtitle?: string;
  isUploaded: boolean;
  previewUrl?: string;
  required: boolean;
}

/**
 * Mendapatkan status checklist setiap dokumen kependudukan (5 Syarat Kependudukan Warga)
 */
export function getUserDocumentChecklist(user: UserSession): {
  items: DocumentItemStatus[];
  totalRequired: number;
  totalUploaded: number;
  percentage: number;
  isAllComplete: boolean;
} {
  const isSeller = user.role === 'penjual';

  const items: DocumentItemStatus[] = [
    {
      id: 'ktp',
      name: 'Foto e-KTP',
      subtitle: 'KTP fisik asli',
      isUploaded: Boolean(user.ktpUploaded),
      required: true,
    },
    {
      id: 'kk',
      name: 'Foto KK (Kartu Keluarga)',
      subtitle: 'Kartu Keluarga warga Kejagan',
      isUploaded: Boolean(user.kkUploaded),
      required: true,
    },
    {
      id: 'house',
      name: 'Foto Rumah Tampak Depan',
      subtitle: 'Bukti domisili tempat tinggal',
      isUploaded: Boolean(user.houseUploaded),
      required: true,
    },
    {
      id: 'selfie_ktp',
      name: 'Foto Selfie Bawa KTP (Tanpa Kedip Mata)',
      subtitle: 'Pegang KTP di depan dada',
      isUploaded: Boolean(user.selfieKtpUploaded),
      previewUrl: user.selfieKtpImage,
      required: true,
    },
    {
      id: 'selfie_blink',
      name: 'Foto Selfie (Kedip Mata)',
      subtitle: 'Tersimpan otomatis saat kedip mata',
      isUploaded: Boolean(
        user.selfieBlinkUploaded ||
          (user.livenessBlinkPassed && (user.selfieBlinkImage || user.selfieKtpImage))
      ),
      previewUrl:
        user.selfieBlinkImage ||
        (user.livenessBlinkPassed ? user.selfieKtpImage : undefined),
      required: true,
    },
  ];

  if (isSeller) {
    items.push({
      id: 'shop',
      name: 'Foto Tempat Usaha / Toko',
      subtitle: 'Tempat usaha UMKM',
      isUploaded: Boolean(user.shopPhotoUploaded),
      required: true,
    });
  }

  const requiredItems = items.filter((i) => i.required);
  const uploadedCount = requiredItems.filter((i) => i.isUploaded).length;
  const percentage = Math.round((uploadedCount / requiredItems.length) * 100);

  return {
    items,
    totalRequired: requiredItems.length,
    totalUploaded: uploadedCount,
    percentage,
    isAllComplete: uploadedCount === requiredItems.length,
  };
}

/**
 * Mengunggah ulang dokumen tertentu untuk pengguna
 */
export function updateUserDocument(
  identifier: string,
  docType: 'ktp' | 'kk' | 'house' | 'selfie_ktp' | 'selfie_blink' | 'shop' | 'selfie',
  data?: { previewUrl?: string }
): void {
  if (typeof window === 'undefined') return;
  const current = getRegisteredUsers();
  const userIndex = current.findIndex(
    (u) => u.identifier.toLowerCase() === identifier.toLowerCase()
  );

  if (userIndex >= 0) {
    const user = current[userIndex];
    if (docType === 'ktp') {
      user.ktpUploaded = true;
    } else if (docType === 'kk') {
      user.kkUploaded = true;
    } else if (docType === 'house') {
      user.houseUploaded = true;
    } else if (docType === 'selfie_ktp') {
      user.selfieKtpUploaded = true;
      if (data?.previewUrl) {
        user.selfieKtpImage = data.previewUrl;
      }
    } else if (docType === 'selfie_blink' || docType === 'selfie') {
      user.selfieBlinkUploaded = true;
      user.livenessBlinkPassed = true;
      if (data?.previewUrl) {
        user.selfieBlinkImage = data.previewUrl;
      }
    } else if (docType === 'shop') {
      user.shopPhotoUploaded = true;
    }

    // Periksa apakah status harus diset ke pending_admin jika sebelumnya incomplete
    const checklist = getUserDocumentChecklist(user);
    if (checklist.isAllComplete && user.verificationStatus === 'incomplete') {
      user.verificationStatus = 'pending_admin';
    }

    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(current));

    const active = getCurrentSession();
    if (active && active.identifier.toLowerCase() === identifier.toLowerCase()) {
      Object.assign(active, user);
      setCurrentSession(active);
    }
  }
}

/**
 * Update verifikasi akun warga/toko oleh Admin Desa (Setujui atau Tolak dengan Alasan)
 */
export function updateAccountVerification(
  identifier: string,
  newStatus: VerificationStatus,
  adminName: string = 'Admin Desa Kejagan',
  rejectionReason?: string
): void {
  if (typeof window === 'undefined') return;
  const current = getRegisteredUsers();
  const userIndex = current.findIndex(
    (u) => u.identifier.toLowerCase() === identifier.toLowerCase()
  );

  if (userIndex >= 0) {
    current[userIndex].verificationStatus = newStatus;
    if (newStatus === 'verified') {
      current[userIndex].verifiedAt = new Date().toISOString();
      current[userIndex].verifiedBy = adminName;
      current[userIndex].rejectionReason = undefined;
    } else if (newStatus === 'rejected') {
      current[userIndex].rejectionReason =
        rejectionReason || 'Berkas belum memenuhi syarat kependudukan Desa Kejagan.';
    } else {
      current[userIndex].rejectionReason = undefined;
    }
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(current));

    // Jika yang diupdate adalah user yang sedang aktif login, perbarui sesinya juga
    const active = getCurrentSession();
    if (active && active.identifier.toLowerCase() === identifier.toLowerCase()) {
      active.verificationStatus = newStatus;
      active.rejectionReason = current[userIndex].rejectionReason;
      if (newStatus === 'verified') {
        active.verifiedAt = new Date().toISOString();
        active.verifiedBy = adminName;
      }
      setCurrentSession(active);
    }
  }
}

/**
 * Deteksi peran otomatis berdasarkan identifier (nomor WA atau username)
 */
export function detectUserRole(identifier: string): {
  role: UserRole;
  roleLabel: string;
  badgeColor: string;
} {
  const clean = identifier.trim().toLowerCase();

  // 1. Cek dari database user terdaftar
  const users = getRegisteredUsers();
  const found = users.find(
    (u) =>
      u.identifier.toLowerCase() === clean ||
      u.identifier.replace(/^0/, '') === clean.replace(/^0/, '').replace(/^\+62/, '')
  );

  if (found) {
    switch (found.role) {
      case 'superadmin':
        return { role: 'superadmin', roleLabel: 'Superadmin (Kepala Desa)', badgeColor: 'bg-purple-100 text-purple-800 border-purple-200' };
      case 'admin':
        return { role: 'admin', roleLabel: 'Admin (Aparatur Verifikator Desa)', badgeColor: 'bg-amber-100 text-amber-800 border-amber-200' };
      case 'penjual':
        return { role: 'penjual', roleLabel: 'Penjual (Mitra Toko UMKM Desa)', badgeColor: 'bg-blue-100 text-blue-800 border-blue-200' };
      default:
        return { role: 'pembeli', roleLabel: 'Pembeli (Warga Desa)', badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-200' };
    }
  }

  // 2. Deteksi otomatis berdasar kata kunci username
  if (clean.includes('kades') || clean.includes('superadmin') || clean.includes('lurah')) {
    return { role: 'superadmin', roleLabel: 'Superadmin (Kepala Desa)', badgeColor: 'bg-purple-100 text-purple-800 border-purple-200' };
  }

  if (clean.includes('admin') || clean.includes('petugas') || clean.includes('aparatur') || clean.includes('perangkat')) {
    return { role: 'admin', roleLabel: 'Admin (Aparatur Desa)', badgeColor: 'bg-amber-100 text-amber-800 border-amber-200' };
  }

  if (clean.includes('toko') || clean.includes('warung') || clean.includes('penjual') || clean.includes('seller')) {
    return { role: 'penjual', roleLabel: 'Penjual (Toko UMKM Desa)', badgeColor: 'bg-blue-100 text-blue-800 border-blue-200' };
  }

  // 3. Jika nomor WA atau warga biasa
  return { role: 'pembeli', roleLabel: 'Pembeli (Warga Desa)', badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-200' };
}

/**
 * Validasi apakah pengguna boleh belanja
 */
export function canUserShop(user: UserSession | null): {
  allowed: boolean;
  code: 'NOT_LOGGED_IN' | 'INCOMPLETE_DOCS' | 'PENDING_ADMIN' | 'ALLOWED';
  message: string;
} {
  if (!user) {
    return {
      allowed: false,
      code: 'NOT_LOGGED_IN',
      message: 'Anda wajib masuk ke akun warga sebelum memesan barang.'
    };
  }

  // Admin dan Superadmin memiliki akses pengujian penuh
  if (user.role === 'admin' || user.role === 'superadmin') {
    return {
      allowed: true,
      code: 'ALLOWED',
      message: 'Akses Aparatur Desa aktif.'
    };
  }

  if (user.verificationStatus === 'incomplete') {
    return {
      allowed: false,
      code: 'INCOMPLETE_DOCS',
      message: 'Syarat pendaftaran (KTP & Foto Rumah) belum lengkap. Silakan lengkapi berkas kependudukan Anda.'
    };
  }

  if (user.verificationStatus === 'pending_admin') {
    return {
      allowed: false,
      code: 'PENDING_ADMIN',
      message: 'Akun Anda sedang menunggu verifikasi oleh Admin Desa Kejagan. Belanja dapat dilakukan setelah berkas disetujui.'
    };
  }

  return {
    allowed: true,
    code: 'ALLOWED',
    message: 'Akun terverifikasi resmi oleh Pemerintah Desa Kejagan.'
  };
}

/**
 * Ambil sesi login aktif saat ini
 */
export function getCurrentSession(): UserSession | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

/**
 * Simpan sesi login aktif
 */
export function setCurrentSession(session: UserSession): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
}

/**
 * Logout
 */
export function clearCurrentSession(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(SESSION_STORAGE_KEY);
}
