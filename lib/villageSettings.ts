'use client';

/**
 * Pengaturan Desa & Master Data untuk Admin Desa Kejagan
 * - Input/Kelola Nama Dusun
 * - Input/Pengaturan No WA Admin Desa
 * - Pengaturan Jadwal & Barang Kilat Desa (Flash Sale)
 */

export interface KilatDesaItem {
  id: string;
  name: string;
  category: string;
  originalPrice: number;
  discountPercentage: number;
  flashPrice: number;
  quota: number;
  soldCount: number;
  sellerName: string;
  dusun: string;
  icon: string;
  isActive: boolean;
}

export interface KilatDesaSchedule {
  isActive: boolean;
  title: string;
  startTime: string; // contoh: "07:00"
  endTime: string;   // contoh: "11:00"
  sessionNote: string;
}

const DUSUN_STORAGE_KEY = 'kejagan_master_dusuns';
const WA_ADMIN_STORAGE_KEY = 'kejagan_wa_admin';
const KILAT_SCHEDULE_STORAGE_KEY = 'kejagan_kilat_schedule';
const KILAT_ITEMS_STORAGE_KEY = 'kejagan_kilat_items';

// Default Dusun di Desa Kejagan
export const DEFAULT_DUSUNS: string[] = [
  'Dusun Kejagan',
  'Dusun Krajan',
  'Dusun Kulon',
];

// Default No WA Admin Resmi
export const DEFAULT_WA_ADMIN = '081234567890';

// Default Jadwal Kilat Desa
export const DEFAULT_KILAT_SCHEDULE: KilatDesaSchedule = {
  isActive: true,
  title: 'Kilat Desa Kejagan',
  startTime: '07:00',
  endTime: '12:00',
  sessionNote: 'Diskon Spesial Hasil Bumi & Sembako Tetangga',
};

// Default Barang Kilat Desa
export const DEFAULT_KILAT_ITEMS: KilatDesaItem[] = [
  {
    id: 'kilat-1',
    name: 'Beras Rojolele Super 5kg',
    category: 'sembako',
    originalPrice: 75000,
    discountPercentage: 20,
    flashPrice: 60000,
    quota: 25,
    soldCount: 18,
    sellerName: 'Warung Bu Slamet',
    dusun: 'Dusun Kulon',
    icon: '🌾',
    isActive: true,
  },
  {
    id: 'kilat-2',
    name: 'Telur Ayam Kampung Asli 1kg',
    category: 'tani',
    originalPrice: 32000,
    discountPercentage: 25,
    flashPrice: 24000,
    quota: 30,
    soldCount: 26,
    sellerName: 'Pakde Warno Ternak',
    dusun: 'Dusun Krajan',
    icon: '🥚',
    isActive: true,
  },
  {
    id: 'kilat-3',
    name: 'Minyak Goreng Sawit 2 Liter',
    category: 'sembako',
    originalPrice: 34000,
    discountPercentage: 15,
    flashPrice: 28900,
    quota: 40,
    soldCount: 35,
    sellerName: 'Toko Berkah Krajan',
    dusun: 'Dusun Krajan',
    icon: '🛢️',
    isActive: true,
  },
  {
    id: 'kilat-4',
    name: 'Kerupuk Samiler Gurih Khas Trowulan',
    category: 'kuliner',
    originalPrice: 15000,
    discountPercentage: 30,
    flashPrice: 10500,
    quota: 50,
    soldCount: 42,
    sellerName: 'Camilan Mak Siti',
    dusun: 'Dusun Kejagan',
    icon: '🍘',
    isActive: true,
  },
];

// ==========================================
// 1. FITUR MASTER NAMA DUSUN
// ==========================================

export function getVillageDusuns(): string[] {
  if (typeof window === 'undefined') return DEFAULT_DUSUNS;
  try {
    const raw = localStorage.getItem(DUSUN_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(DUSUN_STORAGE_KEY, JSON.stringify(DEFAULT_DUSUNS));
      return DEFAULT_DUSUNS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_DUSUNS;
  } catch {
    return DEFAULT_DUSUNS;
  }
}

export function saveVillageDusuns(dusuns: string[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(DUSUN_STORAGE_KEY, JSON.stringify(dusuns));
}

export function addVillageDusun(name: string): { success: boolean; message: string; dusuns: string[] } {
  const clean = name.trim();
  if (!clean) return { success: false, message: 'Nama dusun tidak boleh kosong.', dusuns: getVillageDusuns() };

  const current = getVillageDusuns();
  const formatted = clean.toLowerCase().startsWith('dusun ') ? clean : `Dusun ${clean}`;

  if (current.some((d) => d.toLowerCase() === formatted.toLowerCase())) {
    return { success: false, message: `"${formatted}" sudah ada dalam daftar.`, dusuns: current };
  }

  const updated = [...current, formatted];
  saveVillageDusuns(updated);
  return { success: true, message: `"${formatted}" berhasil ditambahkan!`, dusuns: updated };
}

export function editVillageDusun(oldName: string, newName: string): { success: boolean; message: string; dusuns: string[] } {
  const clean = newName.trim();
  if (!clean) return { success: false, message: 'Nama dusun baru tidak boleh kosong.', dusuns: getVillageDusuns() };

  const current = getVillageDusuns();
  const formatted = clean.toLowerCase().startsWith('dusun ') ? clean : `Dusun ${clean}`;

  const index = current.findIndex((d) => d.toLowerCase() === oldName.toLowerCase());
  if (index === -1) {
    return { success: false, message: 'Dusun tidak ditemukan.', dusuns: current };
  }

  current[index] = formatted;
  saveVillageDusuns(current);
  return { success: true, message: `Dusun berhasil diubah menjadi "${formatted}".`, dusuns: current };
}

export function deleteVillageDusun(name: string): { success: boolean; message: string; dusuns: string[] } {
  const current = getVillageDusuns();
  if (current.length <= 1) {
    return { success: false, message: 'Desa harus memiliki minimal satu dusun.', dusuns: current };
  }

  const updated = current.filter((d) => d.toLowerCase() !== name.toLowerCase());
  saveVillageDusuns(updated);
  return { success: true, message: `"${name}" berhasil dihapus.`, dusuns: updated };
}

// ==========================================
// 2. FITUR INPUT / PENGATURAN NO WA ADMIN
// ==========================================

export function getAdminWhatsApp(): string {
  if (typeof window === 'undefined') return DEFAULT_WA_ADMIN;
  try {
    const raw = localStorage.getItem(WA_ADMIN_STORAGE_KEY);
    return raw && raw.trim() ? raw.trim() : DEFAULT_WA_ADMIN;
  } catch {
    return DEFAULT_WA_ADMIN;
  }
}

export function saveAdminWhatsApp(phone: string): { success: boolean; message: string; phone: string } {
  const clean = phone.trim().replace(/[^0-9]/g, '');
  if (!clean || clean.length < 9) {
    return { success: false, message: 'Nomor WhatsApp minimal 9 digit angka.', phone: getAdminWhatsApp() };
  }

  // Standarisasi awalan 0 / 62
  let formatted = clean;
  if (formatted.startsWith('62')) {
    formatted = '0' + formatted.slice(2);
  }

  if (typeof window !== 'undefined') {
    localStorage.setItem(WA_ADMIN_STORAGE_KEY, formatted);
  }
  return { success: true, message: `Nomor WhatsApp Admin berhasil disimpan: ${formatted}`, phone: formatted };
}

// ==========================================
// 3. FITUR MENGATUR KILAT DESA (FLASH SALE)
// ==========================================

export function getKilatDesaSchedule(): KilatDesaSchedule {
  if (typeof window === 'undefined') return DEFAULT_KILAT_SCHEDULE;
  try {
    const raw = localStorage.getItem(KILAT_SCHEDULE_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(KILAT_SCHEDULE_STORAGE_KEY, JSON.stringify(DEFAULT_KILAT_SCHEDULE));
      return DEFAULT_KILAT_SCHEDULE;
    }
    return JSON.parse(raw);
  } catch {
    return DEFAULT_KILAT_SCHEDULE;
  }
}

export function saveKilatDesaSchedule(schedule: KilatDesaSchedule): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(KILAT_SCHEDULE_STORAGE_KEY, JSON.stringify(schedule));
}

export function getKilatDesaItems(): KilatDesaItem[] {
  if (typeof window === 'undefined') return DEFAULT_KILAT_ITEMS;
  try {
    const raw = localStorage.getItem(KILAT_ITEMS_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(KILAT_ITEMS_STORAGE_KEY, JSON.stringify(DEFAULT_KILAT_ITEMS));
      return DEFAULT_KILAT_ITEMS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_KILAT_ITEMS;
  } catch {
    return DEFAULT_KILAT_ITEMS;
  }
}

export function saveKilatDesaItems(items: KilatDesaItem[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(KILAT_ITEMS_STORAGE_KEY, JSON.stringify(items));
}

export function addKilatDesaItem(
  item: Omit<KilatDesaItem, 'id' | 'flashPrice'>
): { success: boolean; message: string; items: KilatDesaItem[] } {
  const current = getKilatDesaItems();
  const discount = Math.min(Math.max(item.discountPercentage, 1), 90);
  const flashPrice = Math.round(item.originalPrice * (1 - discount / 100));

  const newItem: KilatDesaItem = {
    ...item,
    id: `kilat-${Date.now()}`,
    discountPercentage: discount,
    flashPrice,
  };

  const updated = [newItem, ...current];
  saveKilatDesaItems(updated);
  return { success: true, message: `Barang "${item.name}" berhasil dimasukkan ke Kilat Desa!`, items: updated };
}

export function updateKilatDesaItem(
  updatedItem: KilatDesaItem
): { success: boolean; message: string; items: KilatDesaItem[] } {
  const current = getKilatDesaItems();
  const index = current.findIndex((i) => i.id === updatedItem.id);
  if (index === -1) {
    return { success: false, message: 'Barang Kilat Desa tidak ditemukan.', items: current };
  }

  const discount = Math.min(Math.max(updatedItem.discountPercentage, 1), 90);
  const flashPrice = Math.round(updatedItem.originalPrice * (1 - discount / 100));

  current[index] = {
    ...updatedItem,
    discountPercentage: discount,
    flashPrice,
  };

  saveKilatDesaItems(current);
  return { success: true, message: `Barang "${updatedItem.name}" berhasil diperbarui!`, items: current };
}

export function deleteKilatDesaItem(id: string): { success: boolean; message: string; items: KilatDesaItem[] } {
  const current = getKilatDesaItems();
  const updated = current.filter((i) => i.id !== id);
  saveKilatDesaItems(updated);
  return { success: true, message: 'Barang berhasil dihapus dari Kilat Desa.', items: updated };
}
