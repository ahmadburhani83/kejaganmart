'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ShoppingCart,
  Search,
  MapPin,
  Truck,
  Star,
  LogIn,
  SlidersHorizontal,
  Home,
  Grid,
  User,
  ShieldCheck,
  CheckCircle2,
  LogOut,
  X,
  Sparkles,
  Camera,
  MessageCircle,
  Zap,
  Ticket,
  Store,
  ChevronRight,
  Flame,
  BadgePercent,
  TrendingUp,
  Tag,
  ArrowRight,
  Bell,
  Clock,
  AlertCircle,
  FileCheck
} from 'lucide-react';
import {
  getCurrentSession,
  clearCurrentSession,
  canUserShop,
  UserSession
} from '@/lib/auth';
import {
  getVillageDusuns,
  getAdminWhatsApp,
  getKilatDesaSchedule,
  getKilatDesaItems,
  KilatDesaItem,
  KilatDesaSchedule
} from '@/lib/villageSettings';

interface Product {
  id: number;
  title: string;
  price: number;
  originalPrice?: number;
  shop: string;
  dusun: string;
  category: string;
  icon: string;
  rating: number;
  sold: number;
  isFlashSale?: boolean;
  tag?: string;
}

const INITIAL_PRODUCTS: Product[] = [
  {
    id: 1,
    title: 'Beras Rojolele Asli Kemasan 5 Kg',
    price: 68000,
    originalPrice: 75000,
    shop: 'Toko Pak Budi',
    dusun: 'Dusun Krajan',
    category: 'sembako',
    icon: '🌾',
    rating: 4.9,
    sold: 142,
    isFlashSale: true,
    tag: 'Terlaris'
  },
  {
    id: 2,
    title: 'Sambal Pecel Madiun Khas Desa 500g',
    price: 25000,
    originalPrice: 30000,
    shop: 'Warung Bu Slamet',
    dusun: 'Dusun Kulon',
    category: 'makanan',
    icon: '🥘',
    rating: 4.8,
    sold: 98,
    isFlashSale: true,
    tag: 'Khas Desa'
  },
  {
    id: 3,
    title: 'Telur Ayam Kampung Segar 1 Kg',
    price: 32000,
    originalPrice: 35000,
    shop: 'Peternakan Kang Asep',
    dusun: 'Dusun Krajan',
    category: 'tani',
    icon: '🥚',
    rating: 5.0,
    sold: 64,
    tag: 'Organik'
  },
  {
    id: 4,
    title: 'Kripik Tempe Renyah Gurih Gurih 250g',
    price: 12000,
    originalPrice: 15000,
    shop: 'Warung Bu Slamet',
    dusun: 'Dusun Kulon',
    category: 'makanan',
    icon: '🥟',
    rating: 4.9,
    sold: 110,
    tag: 'Camilan'
  },
  {
    id: 5,
    title: 'Minyak Goreng Sawit Murni 2 Liter',
    price: 34000,
    originalPrice: 38000,
    shop: 'Toko Pak Budi',
    dusun: 'Dusun Krajan',
    category: 'sembako',
    icon: '🌻',
    rating: 4.7,
    sold: 215,
    tag: 'Sembako'
  },
  {
    id: 6,
    title: 'Sayur Bayam & Kangkung Segar Panen Pagi',
    price: 5000,
    originalPrice: 7000,
    shop: 'Petani Kebun Krajan',
    dusun: 'Dusun Krajan',
    category: 'tani',
    icon: '🥬',
    rating: 5.0,
    sold: 48,
    isFlashSale: true,
    tag: 'Panen Baru'
  },
  {
    id: 7,
    title: 'Gula Pasir Kristal Putih 1 Kg',
    price: 17500,
    originalPrice: 19000,
    shop: 'Toko Bu Siti',
    dusun: 'Dusun Kejagan',
    category: 'sembako',
    icon: '🍚',
    rating: 4.9,
    sold: 88,
    tag: 'Sembako'
  },
  {
    id: 8,
    title: 'Kopi Bubuk Robusta Sangrai Tradisional 250g',
    price: 20000,
    originalPrice: 24000,
    shop: 'Kopi Desa Kejagan',
    dusun: 'Dusun Kejagan',
    category: 'makanan',
    icon: '☕',
    rating: 5.0,
    sold: 53,
    tag: 'Kopi Asli'
  },
];

const DUSUN_LIST = [
  { id: 'Semua Dusun', label: 'Semua Dusun', desc: 'Seluruh Wilayah Desa Kejagan' },
  { id: 'Dusun Kejagan', label: 'Dusun Kejagan', desc: 'Pusat Balai Desa & Sekitarnya' },
  { id: 'Dusun Krajan', label: 'Dusun Krajan', desc: 'Wilayah Krajan & Pertanian Timur' },
  { id: 'Dusun Kulon', label: 'Dusun Kulon', desc: 'Wilayah Kulon & Sentra Olahan' },
];

// Quick Action Matrix ala Shopee (Bulatan Menu)
const SHOPEE_MENU_ICONS = [
  { id: 'sembako', name: 'Sembako', icon: '🌾', bg: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  { id: 'tani', name: 'Sayur & Buah', icon: '🥬', bg: 'bg-green-50 text-green-700 border-green-200' },
  { id: 'makanan', name: 'Kuliner', icon: '🥘', bg: 'bg-teal-50 text-teal-700 border-teal-200' },
  { id: 'ternak', name: 'Telur & Ternak', icon: '🥚', bg: 'bg-lime-50 text-lime-700 border-lime-200' },
  { id: 'flash', name: 'Kilat Desa', icon: '⚡', bg: 'bg-amber-50 text-amber-700 border-amber-200' },
  { id: 'cod', name: 'COD Tetangga', icon: '🚚', bg: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  { id: 'verifikasi', name: 'Status KYC', icon: '🛡️', bg: 'bg-amber-100 text-amber-800 border-amber-300' },
  { id: 'dusun', name: 'Pilih Dusun', icon: '📍', bg: 'bg-emerald-100 text-emerald-800 border-emerald-300' },
];

export default function HomePage() {
  const router = useRouter();

  // Filter & Search State
  const [selectedDusun, setSelectedDusun] = useState('Semua Dusun');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'rekomendasi' | 'terlaris' | 'terdekat' | 'segar'>('rekomendasi');

  // Modals & Panels State
  const [isDusunModalOpen, setIsDusunModalOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isLoginRequiredModalOpen, setIsLoginRequiredModalOpen] = useState(false);
  const [isKYCBlockedModalOpen, setIsKYCBlockedModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);

  // Cart & Order State
  const [cart, setCart] = useState<Product[]>([]);
  const [deliveryMethod, setDeliveryMethod] = useState<'cod' | 'pickup'>('cod');
  const [activeBottomNav, setActiveBottomNav] = useState<'home' | 'mall' | 'live' | 'cart' | 'profile'>('home');

  // User Auth Session State
  const [currentUser, setCurrentUser] = useState<UserSession | null>(null);

  // Countdown Flash Sale Timer (Simulasi Shopee)
  const [timeLeft, setTimeLeft] = useState({ hours: '02', minutes: '45', seconds: '18' });

  // Master Dusun & Kilat Desa Dinamis
  const [dusuns, setDusuns] = useState<string[]>(['Dusun Kejagan', 'Dusun Krajan', 'Dusun Kulon']);
  const [kilatSchedule, setKilatSchedule] = useState<KilatDesaSchedule>(getKilatDesaSchedule());
  const [customKilatItems, setCustomKilatItems] = useState<KilatDesaItem[]>([]);

  useEffect(() => {
    const session = getCurrentSession();
    setCurrentUser(session);
    setDusuns(getVillageDusuns());
    setKilatSchedule(getKilatDesaSchedule());
    setCustomKilatItems(getKilatDesaItems());

    // Timer countdown flash sale
    const timer = setInterval(() => {
      const now = new Date();
      const secs = (60 - now.getSeconds()).toString().padStart(2, '0');
      const mins = (59 - now.getMinutes()).toString().padStart(2, '0');
      setTimeLeft({ hours: '01', minutes: mins, seconds: secs });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Filter Produk
  const filteredProducts = INITIAL_PRODUCTS.filter((p) => {
    const matchDusun = selectedDusun === 'Semua Dusun' || p.dusun === selectedDusun;
    const matchCat = selectedCategory === 'all' || p.category === selectedCategory;
    const matchSearch =
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.shop.toLowerCase().includes(searchQuery.toLowerCase());

    if (activeTab === 'terlaris') {
      return matchDusun && matchCat && matchSearch && p.sold >= 80;
    }
    if (activeTab === 'segar') {
      return matchDusun && matchCat && matchSearch && (p.category === 'tani' || p.category === 'sembako');
    }
    return matchDusun && matchCat && matchSearch;
  });

  const flashSaleProducts = INITIAL_PRODUCTS.filter((p) => p.isFlashSale);

  // Handler Tambah Keranjang dengan Penegakan Ketat Wajib Verifikasi Admin
  const handleAddToCart = (product: Product) => {
    const check = canUserShop(currentUser);
    if (!check.allowed) {
      if (check.code === 'NOT_LOGGED_IN') {
        setIsLoginRequiredModalOpen(true);
      } else {
        // Belum lengkap atau pending admin
        setIsKYCBlockedModalOpen(true);
      }
      return;
    }
    setCart((prev) => [...prev, product]);
  };

  const removeFromCart = (index: number) => {
    setCart((prev) => prev.filter((_, i) => i !== index));
  };

  const subtotal = cart.reduce((sum, item) => sum + item.price, 0);

  // Checkout WhatsApp dengan Penegakan Ketat Wajib Verifikasi Admin
  const handleCheckoutWhatsApp = () => {
    const check = canUserShop(currentUser);
    if (!check.allowed) {
      setIsCartOpen(false);
      if (check.code === 'NOT_LOGGED_IN') {
        setIsLoginRequiredModalOpen(true);
      } else {
        setIsKYCBlockedModalOpen(true);
      }
      return;
    }

    if (cart.length === 0) return;

    const itemsList = cart.map((i) => `- ${i.title} (Rp ${i.price.toLocaleString('id-ID')})`).join('\n');
    const methodDesc =
      deliveryMethod === 'cod'
        ? 'Diantar ke Rumah (COD)\nBiaya Ongkir Toko: Menunggu penetapan oleh toko sesuai RT/RW'
        : 'Ambil Mandiri di Toko (Ongkir Rp 0 - Gratis)';

    const message = `*PESANAN BARU KEJAGAN MART (TERVERIFIKASI RESMI)*\nID Order: #KM-${Date.now().toString().slice(-6)}\nPembeli: ${currentUser?.name} (${currentUser?.roleLabel})\nNIK: ${currentUser?.nik || '-'}\nWilayah: ${currentUser?.dusun || 'Desa Kejagan'}, RT/RW: ${currentUser?.rtRw || '-'}\nNo. WA: +62 ${currentUser?.identifier}\nStatus Verifikasi: Terverifikasi oleh Pemerintah Desa Kejagan ✓\n\nRincian Pesanan:\n${itemsList}\n\nSubtotal: Rp ${subtotal.toLocaleString('id-ID')}\nMetode: ${methodDesc}\n----------------------------------\n*ESTIMASI TAGIHAN: Rp ${subtotal.toLocaleString('id-ID')} (+ Ongkir Toko)*\n\nMohon penjual segera mengonfirmasi pesanan. Terima kasih!`;

    const encoded = encodeURIComponent(message);
    const rawPhone = getAdminWhatsApp();
    const cleanPhone = rawPhone.replace(/^0/, '').replace(/^\+?62/, '');
    const targetWA = `62${cleanPhone}`;
    window.open(`https://wa.me/${targetWA}?text=${encoded}`, '_blank');
    setCart([]);
    setIsCartOpen(false);
  };

  const handleLogout = () => {
    clearCurrentSession();
    setCurrentUser(null);
    setIsProfileModalOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#f5f5f5] text-slate-900 flex justify-center selection:bg-emerald-500 selection:text-white">
      {/* MOBILE APP CONTAINER */}
      <div className="w-full max-w-md bg-[#f5f5f5] min-h-screen flex flex-col relative shadow-2xl border-x border-slate-200/70 pb-20">
        
        {/* ========================================================= */}
        {/* TOP APP BAR HIJAU-PUTIH KHAS APLIKASI SHOPEE              */}
        {/* ========================================================= */}
        <header className="sticky top-0 z-40 bg-gradient-to-r from-emerald-600 via-emerald-700 to-green-700 text-white pt-2.5 pb-2.5 px-3 shadow-md">
          {/* BARIS 1: SEARCH BAR + ICON CHAT + ICON CART */}
          <div className="flex items-center gap-2">
            {/* Search Pill Input Shopee */}
            <div className="flex-1 relative flex items-center bg-white rounded-full px-3 py-1.5 shadow-inner">
              <Search className="w-4 h-4 text-emerald-700 mr-2 flex-shrink-0" />
              <input
                type="text"
                placeholder="Beras rojolele, sambal pecel..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-transparent text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => alert('Fitur kamera pencarian produk desa segera aktif!')}
                className="text-slate-400 hover:text-emerald-700 ml-1.5"
                title="Pencarian Kamera"
              >
                <Camera className="w-4 h-4" />
              </button>
            </div>

            {/* Icon Keranjang Khas Shopee */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative p-2 text-white hover:text-emerald-100 transition active:scale-95"
              aria-label="Keranjang"
            >
              <ShoppingCart className="w-5 h-5" />
              {cart.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-amber-400 text-slate-950 font-black text-[9px] rounded-full flex items-center justify-center border-2 border-emerald-700 shadow">
                  {cart.length}
                </span>
              )}
            </button>

            {/* Tombol Panel Admin Khusus Aparatur / Kades */}
            {currentUser && (currentUser.role === 'admin' || currentUser.role === 'superadmin') && (
              <Link
                href="/admin"
                className="px-2 py-1 rounded-xl bg-lime-300 hover:bg-lime-200 text-emerald-950 font-black text-[10px] flex items-center gap-1 shadow-sm transition active:scale-95"
                title="Buka Panel Admin Desa"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-800" />
                <span>Admin</span>
              </Link>
            )}

            {/* Icon Profil / Masuk */}
            {currentUser ? (
              <button
                onClick={() => setIsProfileModalOpen(true)}
                className="relative p-2 text-white hover:text-emerald-100 transition active:scale-95"
                aria-label="Profil Akun"
              >
                <User className="w-5 h-5" />
                <span
                  className={`absolute top-1 right-1 w-2.5 h-2.5 rounded-full border border-emerald-800 ${
                    currentUser.verificationStatus === 'verified' ? 'bg-lime-400' : 'bg-amber-400'
                  }`}
                ></span>
              </button>
            ) : (
              <Link
                href="/login"
                className="p-2 text-white hover:text-emerald-100 transition active:scale-95"
                aria-label="Masuk Akun"
              >
                <LogIn className="w-5 h-5" />
              </Link>
            )}
          </div>

          {/* BARIS 2: LOKASI DUSUN PENGANTARAN (DROPDOWN KHAS SHOPEE) */}
          <div className="flex items-center justify-between mt-2 pt-1.5 border-t border-emerald-500/50 text-[11px]">
            <button
              onClick={() => setIsDusunModalOpen(true)}
              className="flex items-center gap-1.5 text-emerald-50 hover:text-white font-medium truncate max-w-[280px]"
            >
              <MapPin className="w-3.5 h-3.5 text-lime-300 flex-shrink-0" />
              <span className="text-[10px] text-emerald-100">Dikirim ke:</span>
              <span className="font-bold underline decoration-lime-300 underline-offset-2">
                {selectedDusun}
              </span>
              <span className="text-[9px]">▾</span>
            </button>

            <span className="text-[9px] bg-emerald-800/80 text-lime-300 px-2 py-0.5 rounded-full font-bold border border-emerald-500/60">
              COD Se-Desa
            </span>
          </div>
        </header>

        {/* ========================================================= */}
        {/* BANNER STATUS VERIFIKASI (JIKA BELUM DIVERIFIKASI ADMIN)  */}
        {/* ========================================================= */}
        {currentUser && currentUser.verificationStatus !== 'verified' && (
          <div className="mx-3 mt-2.5 p-2.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-950 flex items-center justify-between shadow-2xs text-[11px]">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-amber-600 flex-shrink-0" />
              <div className="leading-tight">
                <p className="font-bold text-[10px] text-amber-900">Menunggu Verifikasi Admin Desa</p>
                <p className="text-[9px] text-amber-700">Wajib verifikasi KTP sebelum belanja & jualan.</p>
              </div>
            </div>
            <Link
              href="/verifikasi"
              className="px-2.5 py-1 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-[9px] whitespace-nowrap ml-2 shadow-xs"
            >
              Cek & Upload Dokumen
            </Link>
          </div>
        )}

        {/* ========================================================= */}
        {/* BANNER PROMO UTAMA (SLIDER CAROUSEL SHOPEE HIJAU PUTIH)   */}
        {/* ========================================================= */}
        <section className="px-3 pt-2.5">
          <div className="relative rounded-2xl overflow-hidden shadow-sm bg-gradient-to-r from-emerald-700 via-green-600 to-teal-700 text-white p-4">
            <div className="absolute -right-6 -bottom-6 w-28 h-28 bg-white/10 rounded-full blur-xl pointer-events-none"></div>
            
            <div className="relative z-10 space-y-1">
              <div className="inline-flex items-center gap-1 bg-lime-400 text-emerald-950 font-black text-[9px] uppercase px-2 py-0.5 rounded-full shadow-xs">
                <span>⚡</span> Pasar Mandiri Kejagan
              </div>
              <h2 className="text-base font-black tracking-tight leading-snug">
                Belanja Dari Tetangga,<br />
                <span className="text-lime-300">Bayar COD di Rumah!</span>
              </h2>
              <p className="text-[10px] text-emerald-100">
                Kecamatan Trowulan, Kabupaten Mojokerto
              </p>
            </div>

            {/* Indicator Dots Carousel */}
            <div className="flex gap-1 justify-center mt-2.5">
              <span className="w-4 h-1 bg-white rounded-full"></span>
              <span className="w-1.5 h-1 bg-white/50 rounded-full"></span>
              <span className="w-1.5 h-1 bg-white/50 rounded-full"></span>
            </div>
          </div>
        </section>

        {/* ========================================================= */}
        {/* SHOPEE QUICK-ACTION ICON MATRIX (8 BULATAN MENU HP)       */}
        {/* ========================================================= */}
        <section className="px-2 pt-3">
          <div className="bg-white rounded-2xl p-3 shadow-2xs border border-slate-100">
            <div className="grid grid-cols-4 gap-y-3 gap-x-1 text-center">
              {SHOPEE_MENU_ICONS.map((menu) => (
                <button
                  key={menu.id}
                  onClick={() => {
                    if (menu.id === 'dusun') {
                      setIsDusunModalOpen(true);
                    } else if (menu.id === 'verifikasi') {
                      router.push('/verifikasi');
                    } else if (menu.id === 'flash') {
                      const el = document.getElementById('flash-sale-section');
                      el?.scrollIntoView({ behavior: 'smooth' });
                    } else if (menu.id === 'sembako' || menu.id === 'tani' || menu.id === 'makanan') {
                      setSelectedCategory(menu.id);
                    } else {
                      setSelectedCategory('all');
                    }
                  }}
                  className="flex flex-col items-center group active:scale-95 transition"
                >
                  <div
                    className={`w-11 h-11 rounded-2xl border flex items-center justify-center text-xl shadow-2xs transition group-hover:scale-105 ${menu.bg}`}
                  >
                    <span>{menu.icon}</span>
                  </div>
                  <span className="text-[10px] font-semibold text-slate-700 mt-1 line-clamp-1 leading-tight">
                    {menu.name}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* ========================================================= */}
        {/* FLASH SALE KILAT DESA SECTION (PENGATURAN ADMIN AKTIF)     */}
        {/* ========================================================= */}
        {kilatSchedule.isActive && (
          <section id="flash-sale-section" className="px-3 pt-3">
            <div className="bg-white rounded-2xl p-3 shadow-2xs border border-amber-200/80 space-y-2.5">
              {/* Flash Sale Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="px-2 py-0.5 rounded-md bg-gradient-to-r from-amber-500 to-emerald-600 text-white text-[10px] font-black flex items-center gap-1 shadow-2xs">
                    <Zap className="w-3 h-3 fill-amber-300 text-amber-300" /> {kilatSchedule.title || 'KILAT DESA'}
                  </span>
                  
                  {/* Jam Sesi */}
                  <span className="text-[10px] text-slate-500 font-bold hidden sm:inline">
                    ({kilatSchedule.startTime} - {kilatSchedule.endTime})
                  </span>

                  {/* Countdown Timer Boxes */}
                  <div className="flex items-center gap-1 text-[10px] font-mono font-bold text-white">
                    <span className="bg-slate-900 px-1 py-0.5 rounded">{timeLeft.hours}</span>
                    <span className="text-slate-900">:</span>
                    <span className="bg-slate-900 px-1 py-0.5 rounded">{timeLeft.minutes}</span>
                    <span className="text-slate-900">:</span>
                    <span className="bg-slate-900 px-1 py-0.5 rounded">{timeLeft.seconds}</span>
                  </div>
                </div>

                <button
                  onClick={() => {
                    setSelectedCategory('all');
                    setActiveTab('terlaris');
                  }}
                  className="text-[10px] font-bold text-emerald-700 hover:text-emerald-800 flex items-center"
                >
                  Lihat Semua <ChevronRight className="w-3 h-3" />
                </button>
              </div>

              {/* Horizontal Scroll Flash Sale Cards (Daftar Barang Kilat Desa Dinamis) */}
              <div className="flex gap-2.5 overflow-x-auto pb-1 no-scrollbar">
                {(customKilatItems.filter((i) => i.isActive).length > 0
                  ? customKilatItems.filter((i) => i.isActive)
                  : flashSaleProducts.map((p) => ({
                      id: `default-${p.id}`,
                      name: p.title,
                      category: p.category,
                      originalPrice: p.originalPrice || p.price * 1.2,
                      discountPercentage: p.originalPrice
                        ? Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100)
                        : 20,
                      flashPrice: p.price,
                      quota: 30,
                      soldCount: p.sold,
                      sellerName: p.shop,
                      dusun: p.dusun,
                      icon: p.icon,
                      isActive: true,
                    }))
                ).map((item) => (
                  <div
                    key={item.id}
                    className="w-28 flex-shrink-0 bg-slate-50 border border-amber-200/70 rounded-xl p-2 flex flex-col justify-between hover:border-emerald-400 transition"
                  >
                    <div className="relative aspect-square w-full bg-white rounded-lg flex items-center justify-center text-3xl mb-1 shadow-2xs">
                      <span>{item.icon}</span>
                      <span className="absolute top-0 right-0 bg-amber-400 text-slate-950 font-black text-[8px] px-1 rounded-bl-md">
                        -{item.discountPercentage}%
                      </span>
                    </div>

                    <div className="space-y-0.5 text-center">
                      <p className="text-[10px] font-bold text-slate-800 line-clamp-1">
                        {item.name}
                      </p>
                      <p className="text-xs font-black text-emerald-700 font-mono">
                        Rp {item.flashPrice.toLocaleString('id-ID')}
                      </p>
                      
                      {/* Progress Bar Kuota */}
                      <div className="w-full bg-emerald-100 rounded-full h-1.5 mt-1 relative overflow-hidden">
                        <div
                          className="bg-emerald-600 h-full rounded-full"
                          style={{ width: `${Math.min(100, (item.soldCount / (item.quota || 30)) * 100)}%` }}
                        ></div>
                      </div>
                      <p className="text-[8px] text-slate-500 font-semibold uppercase">
                        Sisa {Math.max(0, item.quota - item.soldCount)}
                      </p>

                      <button
                        onClick={() =>
                          handleAddToCart({
                            id: Number(item.id.replace(/\D/g, '')) || Date.now(),
                            title: item.name,
                            price: item.flashPrice,
                            originalPrice: item.originalPrice,
                            shop: item.sellerName,
                            dusun: item.dusun,
                            category: item.category,
                            icon: item.icon,
                            rating: 5.0,
                            sold: item.soldCount,
                            isFlashSale: true,
                            tag: 'Kilat Desa',
                          })
                        }
                        className="w-full mt-1 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[9px] active:scale-95 transition"
                      >
                        + Beli
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ========================================================= */}
        {/* SHOPEE FEED TABS (STICKY TAB HEADER: REKOMENDASI/TERLARIS)*/}
        {/* ========================================================= */}
        <section className="sticky top-[86px] z-30 bg-white border-y border-slate-200/90 shadow-2xs mt-3">
          <div className="flex items-center text-xs font-bold text-center">
            {[
              { id: 'rekomendasi', label: 'Rekomendasi', icon: <Flame className="w-3.5 h-3.5" /> },
              { id: 'terlaris', label: 'Paling Laris', icon: <TrendingUp className="w-3.5 h-3.5" /> },
              { id: 'segar', label: 'Segar Tani', icon: <Tag className="w-3.5 h-3.5" /> },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex-1 py-2.5 flex items-center justify-center gap-1 transition ${
                  activeTab === tab.id
                    ? 'text-emerald-700 border-b-2 border-emerald-600 bg-emerald-50/40 font-extrabold'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {tab.icon}
                <span className="text-[11px]">{tab.label}</span>
              </button>
            ))}
          </div>
        </section>

        {/* ========================================================= */}
        {/* SHOPEE 2-COLUMN MASONRY PRODUCT GRID (HIJAU & PUTIH)      */}
        {/* ========================================================= */}
        <main className="p-2 space-y-2">
          {filteredProducts.length === 0 ? (
            <div className="p-10 text-center bg-white rounded-2xl border border-slate-200 text-slate-500 space-y-2 my-2 shadow-2xs">
              <span className="text-3xl">🛒</span>
              <p className="text-xs">Tidak ada produk yang cocok dengan pencarian di {selectedDusun}.</p>
              <button
                onClick={() => {
                  setSelectedDusun('Semua Dusun');
                  setSelectedCategory('all');
                  setSearchQuery('');
                  setActiveTab('rekomendasi');
                }}
                className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white font-bold text-xs shadow-xs"
              >
                Tampilkan Semua Produk
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              {filteredProducts.map((p) => {
                const discount = p.originalPrice
                  ? Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100)
                  : null;

                return (
                  <div
                    key={p.id}
                    className="bg-white rounded-xl overflow-hidden border border-slate-200/80 shadow-2xs hover:border-emerald-400 transition flex flex-col justify-between group"
                  >
                    {/* Gambar Kotak 1:1 dengan Badge Shopee */}
                    <div className="relative aspect-square w-full bg-slate-100 flex items-center justify-center text-5xl border-b border-slate-100">
                      <span>{p.icon}</span>

                      {/* Badge COD Kiri Atas Khas Shopee */}
                      <span className="absolute top-1.5 left-1.5 px-1 py-0.5 rounded bg-amber-500 text-slate-950 text-[8px] font-black tracking-tight shadow">
                        COD
                      </span>

                      {/* Badge Diskon Kanan Atas */}
                      {discount && (
                        <span className="absolute top-0 right-0 px-1 py-0.5 rounded-bl-lg bg-emerald-600 text-white text-[8px] font-black">
                          -{discount}%
                        </span>
                      )}

                      {/* Tag Toko Desa */}
                      <span className="absolute bottom-1.5 left-1.5 px-1.5 py-0.5 rounded-full bg-white/95 backdrop-blur-xs text-emerald-800 border border-emerald-200 text-[8px] font-bold">
                        {p.dusun.replace('Dusun ', '')}
                      </span>
                    </div>

                    {/* Rincian Produk */}
                    <div className="p-2.5 flex-1 flex flex-col justify-between space-y-1.5">
                      <div>
                        {/* Judul 2 Baris */}
                        <h3 className="text-xs font-semibold text-slate-800 line-clamp-2 leading-snug group-hover:text-emerald-700 transition">
                          {p.title}
                        </h3>

                        {/* Tag Promo / Mall Toko Warga */}
                        <div className="mt-1 flex items-center gap-1">
                          <span className="text-[8px] px-1 py-0.5 rounded bg-emerald-50 text-emerald-700 font-bold border border-emerald-200">
                            Gratis Ongkir Toko
                          </span>
                        </div>

                        {/* Harga Besar Hijau Emerald */}
                        <div className="mt-1 flex items-baseline gap-1">
                          <span className="text-xs font-black text-emerald-700 font-mono">
                            Rp {p.price.toLocaleString('id-ID')}
                          </span>
                          {p.originalPrice && (
                            <span className="text-[9px] text-slate-400 line-through">
                              Rp {p.originalPrice.toLocaleString('id-ID')}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Rating & Terjual Khas Shopee */}
                      <div className="pt-1.5 border-t border-slate-100 space-y-1">
                        <div className="flex items-center justify-between text-[9px] text-slate-500">
                          <div className="flex items-center gap-0.5 text-amber-600 font-bold">
                            <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-400" />
                            <span>{p.rating}</span>
                          </div>
                          <span>Terjual {p.sold}+</span>
                        </div>

                        <button
                          onClick={() => handleAddToCart(p)}
                          className="w-full py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px] transition flex items-center justify-center gap-1 active:scale-95 shadow-xs"
                        >
                          <ShoppingCart className="w-3 h-3" /> + Keranjang
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </main>

        {/* ========================================================= */}
        {/* FOOTER INFORMASI DESA (@2026 Ahmad Burhani)               */}
        {/* ========================================================= */}
        <footer className="px-4 py-6 bg-white border-t border-slate-200/90 text-[11px] text-slate-500 space-y-3">
          <div className="flex justify-between items-center">
            <div>
              <p className="font-extrabold text-slate-800 flex items-center gap-1">
                <span>🏪</span> Kejagan Mart
              </p>
              <p className="text-[10px] text-slate-500">
                Aplikasi Belanja Warga Se-Desa Kejagan, Trowulan, Mojokerto.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 text-[10px] font-bold text-emerald-800 border-t border-slate-100 pt-2">
            <Link href="/verifikasi" className="hover:underline flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> Status KYC
            </Link>
            <span>•</span>
            <Link href="/privacy" className="hover:underline">Kebijakan Privasi</Link>
            <span>•</span>
            <Link href="/terms" className="hover:underline">Syarat & Ketentuan</Link>
            <span>•</span>
            <Link href="/delete-account" className="hover:underline text-red-600">Hapus Akun</Link>
          </div>

          <p className="text-[10px] text-slate-400 pt-1">
            @2026 Ahmad Burhani
          </p>
        </footer>

        {/* ========================================================= */}
        {/* FIXED SHOPEE BOTTOM NAVIGATION BAR (5 IKON HP)             */}
        {/* ========================================================= */}
        <nav className="fixed bottom-0 max-w-md w-full z-40 bg-white/98 backdrop-blur-md border-t border-slate-200 py-1.5 px-3 flex items-center justify-around shadow-2xl">
          {/* 1. Beranda */}
          <button
            onClick={() => {
              window.scrollTo({ top: 0, behavior: 'smooth' });
              setActiveBottomNav('home');
            }}
            className={`flex flex-col items-center py-1 transition flex-1 ${
              activeBottomNav === 'home' ? 'text-emerald-700 font-bold' : 'text-slate-500'
            }`}
          >
            <Home className="w-5 h-5" />
            <span className="text-[9px] mt-0.5">Beranda</span>
          </button>

          {/* 2. Mall / Kategori */}
          <button
            onClick={() => {
              const el = document.getElementById('flash-sale-section');
              el?.scrollIntoView({ behavior: 'smooth' });
              setActiveBottomNav('mall');
            }}
            className={`flex flex-col items-center py-1 transition flex-1 ${
              activeBottomNav === 'mall' ? 'text-emerald-700 font-bold' : 'text-slate-500'
            }`}
          >
            <Store className="w-5 h-5" />
            <span className="text-[9px] mt-0.5">Mall Desa</span>
          </button>

          {/* 3. Dusun Filter */}
          <button
            onClick={() => {
              setIsDusunModalOpen(true);
              setActiveBottomNav('live');
            }}
            className={`flex flex-col items-center py-1 transition flex-1 ${
              selectedDusun !== 'Semua Dusun' ? 'text-emerald-700 font-bold' : 'text-slate-500'
            }`}
          >
            <div className="relative">
              <SlidersHorizontal className="w-5 h-5" />
              {selectedDusun !== 'Semua Dusun' && (
                <span className="w-2 h-2 rounded-full bg-emerald-600 absolute -top-0.5 -right-0.5"></span>
              )}
            </div>
            <span className="text-[9px] mt-0.5">Dusun</span>
          </button>

          {/* 4. Keranjang Belanja */}
          <button
            onClick={() => {
              setIsCartOpen(true);
              setActiveBottomNav('cart');
            }}
            className={`flex flex-col items-center py-1 transition flex-1 relative ${
              activeBottomNav === 'cart' ? 'text-emerald-700 font-bold' : 'text-slate-500'
            }`}
          >
            <div className="relative">
              <ShoppingCart className="w-5 h-5" />
              {cart.length > 0 && (
                <span className="absolute -top-1 -right-2 w-4 h-4 rounded-full bg-amber-500 text-slate-950 font-black text-[8px] flex items-center justify-center shadow">
                  {cart.length}
                </span>
              )}
            </div>
            <span className="text-[9px] mt-0.5">Keranjang</span>
          </button>

          {/* 5. Akun Saya */}
          <button
            onClick={() => {
              if (currentUser) {
                setIsProfileModalOpen(true);
              } else {
                router.push('/login');
              }
              setActiveBottomNav('profile');
            }}
            className={`flex flex-col items-center py-1 transition flex-1 ${
              currentUser || activeBottomNav === 'profile' ? 'text-emerald-700 font-bold' : 'text-slate-500'
            }`}
          >
            <User className="w-5 h-5" />
            <span className="text-[9px] mt-0.5">Saya</span>
          </button>
        </nav>

        {/* ========================================================= */}
        {/* MODAL 1: PILIH DUSUN (POPUP LIST DUSUN)                   */}
        {/* ========================================================= */}
        {isDusunModalOpen && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
            <div className="w-full max-w-sm bg-white border border-slate-200 rounded-t-3xl sm:rounded-3xl p-5 space-y-4 text-xs text-slate-800 shadow-2xl">
              <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-emerald-600" /> Pilih Dusun di Desa Kejagan
                  </h3>
                  <p className="text-[10px] text-slate-500">Filter toko & produk terdekat</p>
                </div>
                <button
                  onClick={() => setIsDusunModalOpen(false)}
                  className="text-slate-400 hover:text-slate-700 text-base font-bold p-1"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-2 max-h-64 overflow-y-auto">
                {/* 1. Opsi Semua Dusun */}
                <button
                  onClick={() => {
                    setSelectedDusun('Semua Dusun');
                    setIsDusunModalOpen(false);
                  }}
                  className={`w-full p-3 rounded-2xl border text-left transition flex items-center justify-between ${
                    selectedDusun === 'Semua Dusun'
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-950 font-bold shadow-xs'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-emerald-300 hover:bg-slate-50'
                  }`}
                >
                  <div>
                    <p className="font-bold text-xs">Semua Dusun</p>
                    <p className="text-[10px] text-slate-500 mt-0.5">Seluruh Wilayah Desa Kejagan</p>
                  </div>
                  {selectedDusun === 'Semua Dusun' && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  )}
                </button>

                {/* 2. Daftar Dusun Dinamis dari Master Dusun */}
                {dusuns.map((dusunName) => (
                  <button
                    key={dusunName}
                    onClick={() => {
                      setSelectedDusun(dusunName);
                      setIsDusunModalOpen(false);
                    }}
                    className={`w-full p-3 rounded-2xl border text-left transition flex items-center justify-between ${
                      selectedDusun === dusunName
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-950 font-bold shadow-xs'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-emerald-300 hover:bg-slate-50'
                    }`}
                  >
                    <div>
                      <p className="font-bold text-xs">{dusunName}</p>
                      <p className="text-[10px] text-slate-500 mt-0.5">Wilayah Desa Kejagan</p>
                    </div>
                    {selectedDusun === dusunName && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                    )}
                  </button>
                ))}
              </div>

              <div className="pt-2 border-t border-slate-100">
                <button
                  onClick={() => setIsDusunModalOpen(false)}
                  className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition shadow-sm"
                >
                  Terapkan Pilihan Dusun
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* MODAL 2: WAJIB LOGIN DULU SEBELUM PESAN BARANG            */}
        {/* ========================================================= */}
        {isLoginRequiredModalOpen && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <div className="w-full max-w-sm bg-white border border-slate-200 rounded-3xl p-6 space-y-4 text-xs text-slate-800 shadow-2xl text-center">
              <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto shadow-inner">
                <LogIn className="w-7 h-7" />
              </div>

              <div className="space-y-1.5">
                <h3 className="text-base font-black text-slate-900">
                  Wajib Masuk Terlebih Dahulu
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Untuk keamanan transaksi warga di <strong>Desa Kejagan</strong>, silakan masuk ke akun atau daftar mandiri sebelum memesan barang.
                </p>
              </div>

              <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-[11px] text-emerald-800 text-left space-y-1">
                <p className="font-bold">✨ Belum punya akun?</p>
                <p className="text-[10px] text-emerald-700">
                  Pembeli maupun penjual dapat <strong>daftar mandiri secara instan</strong> dengan melampirkan berkas KTP & foto rumah.
                </p>
              </div>

              <div className="space-y-2 pt-1">
                <Link
                  href="/login"
                  className="w-full py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/25"
                >
                  <LogIn className="w-4 h-4" /> Masuk Akun Sekarang
                </Link>
                <Link
                  href="/login?tab=register"
                  className="w-full py-2.5 rounded-2xl bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-bold text-xs transition flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-4 h-4 text-emerald-600" /> Daftar Warga Baru (Lengkap KTP)
                </Link>
                <button
                  onClick={() => setIsLoginRequiredModalOpen(false)}
                  className="text-[11px] text-slate-400 hover:text-slate-600 pt-1"
                >
                  Tutup & Lanjut Lihat Katalog
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* MODAL 2B: BELUM DIVERIFIKASI ADMIN (TIDAK BISA BELANJA)   */}
        {/* ========================================================= */}
        {isKYCBlockedModalOpen && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <div className="w-full max-w-sm bg-white border border-slate-200 rounded-3xl p-6 space-y-4 text-xs text-slate-800 shadow-2xl text-center">
              <div className="w-14 h-14 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center mx-auto shadow-inner">
                <ShieldCheck className="w-8 h-8" />
              </div>

              <div className="space-y-1.5">
                <h3 className="text-base font-black text-slate-900">
                  Belum Dapat Memesan Barang
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Sesuai regulasi resmi Desa Kejagan, warga dan toko <strong>belum bisa berbelanja</strong> sebelum berkas pendaftaran (KTP & foto rumah/toko) diverifikasi dan disetujui oleh <strong>Admin Desa</strong>.
                </p>
              </div>

              {/* Status Box */}
              <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200 text-left space-y-1.5 text-[11px]">
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Nama Pendaftar:</span>
                  <span className="font-bold text-slate-900">{currentUser?.name}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Status Akun:</span>
                  <span className="px-2 py-0.5 rounded font-bold bg-amber-200 text-amber-900 text-[10px]">
                    Menunggu Verifikasi Admin
                  </span>
                </div>
                <div className="flex justify-between items-center text-[10px] text-slate-600 pt-1 border-t border-amber-200">
                  <span>Berkas Kependudukan:</span>
                  <span className="text-emerald-700 font-bold">KTP & Foto Rumah Terlampir ✓</span>
                </div>
              </div>

              <div className="space-y-2 pt-1">
                <Link
                  href="/verifikasi"
                  className="w-full py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition flex items-center justify-center gap-1.5 shadow-md shadow-emerald-600/20"
                >
                  <FileCheck className="w-4 h-4" /> Cek & Upload Ulang Dokumen Persyaratan
                </Link>
                <button
                  onClick={() => setIsKYCBlockedModalOpen(false)}
                  className="w-full py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition"
                >
                  Tutup & Lanjut Lihat-Lihat
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* MODAL 3: PROFIL USER & STATUS VERIFIKASI                  */}
        {/* ========================================================= */}
        {isProfileModalOpen && currentUser && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <div className="w-full max-w-sm bg-white border border-slate-200 rounded-3xl p-6 space-y-4 text-xs text-slate-800 shadow-2xl">
              <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                  <User className="w-4 h-4 text-emerald-600" /> Profil Akun Warga
                </h3>
                <button
                  onClick={() => setIsProfileModalOpen(false)}
                  className="text-slate-400 hover:text-slate-700 text-base font-bold p-1"
                >
                  ✕
                </button>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 text-[11px]">Nama Lengkap:</span>
                  <span className="font-bold text-slate-900">{currentUser.name}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 text-[11px]">No. WhatsApp:</span>
                  <span className="font-mono font-bold text-slate-900">+62 {currentUser.identifier}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 text-[11px]">Peran Akun:</span>
                  <span className="font-bold px-2 py-0.5 rounded-lg bg-emerald-100 text-emerald-800 text-[10px]">
                    {currentUser.roleLabel}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 text-[11px]">Wilayah:</span>
                  <span className="text-slate-700 font-medium">{currentUser.dusun} (RT/RW: {currentUser.rtRw || '-'})</span>
                </div>
                <div className="flex items-center justify-between pt-1 border-t border-slate-200/80">
                  <span className="text-slate-500 text-[11px]">Verifikasi Admin Desa:</span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${
                      currentUser.verificationStatus === 'verified'
                        ? 'text-emerald-800 bg-emerald-100 border-emerald-300'
                        : 'text-amber-800 bg-amber-100 border-amber-300'
                    }`}
                  >
                    {currentUser.verificationStatus === 'verified' ? '✓ Disetujui' : 'Menunggu Verifikasi'}
                  </span>
                </div>
              </div>

              {/* TAUTAN MENU VERIFIKASI & PANEL ADMIN */}
              <div className="space-y-2">
                {(currentUser.role === 'admin' || currentUser.role === 'superadmin') && (
                  <Link
                    href="/admin"
                    className="w-full py-2.5 rounded-2xl bg-gradient-to-r from-emerald-700 to-green-700 hover:from-emerald-800 hover:to-green-800 text-white font-black text-xs flex items-center justify-center gap-1.5 shadow-sm transition"
                  >
                    <ShieldCheck className="w-4 h-4 text-lime-300" /> Buka Panel Kendali Admin Desa (/admin)
                  </Link>
                )}

                <Link
                  href="/verifikasi"
                  className="w-full py-2.5 rounded-2xl bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-200 font-bold text-xs flex items-center justify-center gap-1.5 transition"
                >
                  <ShieldCheck className="w-4 h-4 text-emerald-700" />
                  {currentUser.role === 'admin' || currentUser.role === 'superadmin'
                    ? '🛡️ Antrean Verifikasi Dokumen Warga'
                    : 'Lihat Status Berkas & KYC Anda'}
                </Link>

                <button
                  onClick={handleLogout}
                  className="w-full py-2.5 rounded-2xl bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 font-bold text-xs transition flex items-center justify-center gap-1.5"
                >
                  <LogOut className="w-4 h-4" /> Keluar dari Akun (Logout)
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* MODAL 4: KERANJANG BELANJA & CHECKOUT WHATSAPP            */}
        {/* ========================================================= */}
        {isCartOpen && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-end justify-center p-0">
            <div className="w-full max-w-md bg-white border-t border-slate-200 rounded-t-3xl p-5 space-y-4 text-xs text-slate-800 shadow-2xl">
              <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <ShoppingCart className="w-4 h-4 text-emerald-600" /> Keranjang Belanja Warga
                </h3>
                <button
                  onClick={() => setIsCartOpen(false)}
                  className="text-slate-400 hover:text-slate-700 text-base font-bold p-1"
                >
                  ✕
                </button>
              </div>

              {/* Daftar Barang */}
              <div className="space-y-2 max-h-52 overflow-y-auto">
                {cart.length === 0 ? (
                  <p className="text-center text-slate-400 py-6">Keranjang Anda masih kosong.</p>
                ) : (
                  cart.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex justify-between items-center p-2.5 rounded-xl bg-slate-50 border border-slate-200/80"
                    >
                      <div>
                        <p className="font-bold text-slate-800 line-clamp-1">{item.title}</p>
                        <p className="text-[10px] text-slate-500">{item.shop} • COD Se-Desa</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-emerald-700 font-mono">
                          Rp {item.price.toLocaleString('id-ID')}
                        </span>
                        <button
                          onClick={() => removeFromCart(idx)}
                          className="text-slate-400 hover:text-red-500 p-1"
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Pilihan Metode Pengantaran */}
              <div className="space-y-1.5 pt-2 border-t border-slate-100 text-[11px]">
                <label className="font-bold text-slate-700">Metode Pengantaran:</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setDeliveryMethod('cod')}
                    className={`p-2.5 rounded-xl border text-left transition flex flex-col ${
                      deliveryMethod === 'cod'
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-950 font-bold'
                        : 'border-slate-200 bg-slate-50 text-slate-700'
                    }`}
                  >
                    <span className="font-bold">COD Diantar ke Rumah</span>
                    <span className="text-[9px] text-emerald-700 font-semibold">Ongkir Ditetapkan Toko</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeliveryMethod('pickup')}
                    className={`p-2.5 rounded-xl border text-left transition flex flex-col ${
                      deliveryMethod === 'pickup'
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-950 font-bold'
                        : 'border-slate-200 bg-slate-50 text-slate-700'
                    }`}
                  >
                    <span className="font-bold">Ambil Sendiri di Toko</span>
                    <span className="text-[9px] text-slate-500">Ongkir Rp 0 (Gratis)</span>
                  </button>
                </div>
              </div>

              {/* Rincian Tagihan */}
              <div className="pt-2 border-t border-slate-100 space-y-1.5">
                <div className="flex justify-between items-center text-slate-600">
                  <span>Subtotal:</span>
                  <span className="text-slate-900 font-mono font-bold">
                    Rp {subtotal.toLocaleString('id-ID')}
                  </span>
                </div>
                <div className="flex justify-between items-center text-slate-600">
                  <span>Biaya Ongkir Toko:</span>
                  <span className="text-amber-700 font-mono font-semibold">
                    {deliveryMethod === 'cod' ? 'Sesuai Jarak RT/RW' : 'Rp 0'}
                  </span>
                </div>
                <div className="border-t border-slate-100 pt-1 flex justify-between items-center text-sm font-bold">
                  <span>Estimasi Total:</span>
                  <span className="text-emerald-700 font-mono text-base font-black">
                    Rp {subtotal.toLocaleString('id-ID')} {deliveryMethod === 'cod' && '(+ Ongkir)'}
                  </span>
                </div>

                {!currentUser ? (
                  <button
                    disabled={cart.length === 0}
                    onClick={() => {
                      setIsCartOpen(false);
                      setIsLoginRequiredModalOpen(true);
                    }}
                    className="w-full py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20 mt-2 disabled:opacity-50"
                  >
                    <LogIn className="w-4 h-4" /> Masuk Akun Dulu untuk Memesan
                  </button>
                ) : currentUser.verificationStatus !== 'verified' ? (
                  <button
                    onClick={() => {
                      setIsCartOpen(false);
                      setIsKYCBlockedModalOpen(true);
                    }}
                    className="w-full py-3 rounded-2xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs transition flex items-center justify-center gap-2 shadow-lg shadow-amber-600/20 mt-2"
                  >
                    <ShieldCheck className="w-4 h-4" /> Akun Menunggu Verifikasi Admin
                  </button>
                ) : (
                  <button
                    disabled={cart.length === 0}
                    onClick={handleCheckoutWhatsApp}
                    className="w-full py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20 mt-2 disabled:opacity-50"
                  >
                    <span>💬</span> Pesan Sekarang via WhatsApp Toko
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
