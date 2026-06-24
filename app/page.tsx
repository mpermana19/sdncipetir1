'use client';

import Image from "next/image";
import { getSettings, getTeachers } from "@/app/actions/actions";
import { useState, useEffect } from "react";

// ============================================================
// FUNGSI EKSTRAK URL EMBED DARI IFRAME
// ============================================================
function extractEmbedUrl(input: string): string {
  if (!input) return '';

  // Coba ambil dari atribut src di iframe
  const iframeMatch = input.match(/src=["']([^"']+)["']/);
  if (iframeMatch) {
    return iframeMatch[1];
  }

  // Kalau langsung URL embed
  if (input.startsWith('https://www.google.com/maps/embed?')) {
    return input;
  }

  // Kalau link pendek goo.gl (buat tombol)
  return input;
}

export default function Home() {
  const [settings, setSettings] = useState<any[]>([]);
  const [teachers, setTeachers] = useState<any[]>([]);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      const [settingsData, teachersData] = await Promise.all([
        getSettings(),
        getTeachers(),
      ]);
      setSettings(settingsData || []);
      setTeachers(teachersData || []);
    };
    loadData();
  }, []);

  const settingMap: Record<string, string> = {};
  settings?.forEach((s: any) => {
    settingMap[s.key] = s.value;
  });

  const kepalaSekolah = teachers?.find((t: any) => t.category === 'kepsek');
  const wakilKepalaSekolah = teachers?.find((t: any) => t.category === 'wakil');
  const waliKelas = teachers?.filter((t: any) => t.category === 'walikelas') || [];
  const guruMapel = teachers?.filter((t: any) => t.category === 'gurumapel') || [];
  const staffTU = teachers?.filter((t: any) => t.category === 'stafftu') || [];
  const penjagaSekolah = teachers?.filter((t: any) => t.category === 'penjaga') || [];

  const heroBackground = settingMap.hero_background || '/images/school-bg.jpg';

  // Proses input Google Maps
  const rawMapsInput = settingMap.maps_embed || settingMap.google_maps_link || '';
  const embedUrl = extractEmbedUrl(rawMapsInput);
  const isEmbed = embedUrl.startsWith('https://www.google.com/maps/embed?');
  const isLink = rawMapsInput.includes('goo.gl') || rawMapsInput.includes('google.com/maps');

  return (
    <main className="min-h-screen bg-[#0F172A] text-white">

      {/* ============================================================ */}
      {/* NAVBAR */}
      {/* ============================================================ */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[#0F172A]/80 backdrop-blur-md border-b border-[#F59E0B]/20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <span className="text-2xl">🏫</span>
              <span className="font-playfair text-[#F59E0B] font-bold text-lg hidden sm:block">
                SDN CIPETIR 1
              </span>
              <span className="font-playfair text-[#F59E0B] font-bold text-base sm:hidden">
                SDN 1
              </span>
            </div>

            <div className="hidden md:flex items-center gap-6">
              <a href="#" className="font-poppins text-white hover:text-[#F59E0B] transition text-sm">Beranda</a>
              <a href="#profil" className="font-poppins text-white/70 hover:text-white transition text-sm">Profil</a>
              <a href="#guru" className="font-poppins text-white/70 hover:text-white transition text-sm">Guru</a>
              <a href="#kontak" className="font-poppins text-white/70 hover:text-white transition text-sm">Kontak</a>
            </div>

            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden text-white p-2 hover:bg-white/10 rounded-lg transition"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {isMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>

          {isMenuOpen && (
            <div className="md:hidden py-4 border-t border-[#F59E0B]/20">
              <a href="#" className="block py-2 font-poppins text-white hover:text-[#F59E0B] transition">Beranda</a>
              <a href="#profil" className="block py-2 font-poppins text-white/70 hover:text-white transition">Profil</a>
              <a href="#guru" className="block py-2 font-poppins text-white/70 hover:text-white transition">Guru</a>
              <a href="#kontak" className="block py-2 font-poppins text-white/70 hover:text-white transition">Kontak</a>
            </div>
          )}
        </div>
      </nav>

      {/* ============================================================ */}
      {/* HERO */}
      {/* ============================================================ */}
      <section className="relative min-h-screen flex items-center justify-center px-4 py-12 pt-20 overflow-hidden">
        <div className="absolute inset-0">
          <Image
            src={heroBackground}
            alt="SDN Cipetir 1"
            fill
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0F172A]/70 via-[#0F172A]/50 to-[#0F172A]/90"></div>
        </div>

        <div className="relative z-10 max-w-5xl mx-auto w-full px-4">
          <div className="flex justify-center mb-6">
            <span className="bg-[#F59E0B]/20 text-[#F59E0B] text-xs font-poppins font-semibold px-5 py-1.5 rounded-full border border-[#F59E0B]/30 backdrop-blur-sm">
              ✦ Website Resmi
            </span>
          </div>

          <div className="text-center mb-10">
            <h1 className="font-playfair text-5xl md:text-7xl lg:text-8xl font-bold text-white tracking-wide drop-shadow-2xl">
              SDN CIPETIR 1
            </h1>
            <p className="font-poppins text-[#F59E0B] text-base md:text-xl lg:text-2xl mt-3 tracking-wider font-light">
              ✦ Mencetak Generasi Berkarakter &amp; Berprestasi ✦
            </p>
            <div className="w-20 h-1 bg-gradient-to-r from-transparent via-[#F59E0B] to-transparent mx-auto mt-4 rounded-full"></div>
          </div>

          <div className="max-w-4xl mx-auto">
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 md:p-8 border border-white/20 shadow-2xl">
              <div className="flex flex-col md:flex-row items-center gap-6 md:gap-8">
                <div className="flex-shrink-0">
                  <div className="relative w-28 h-28 md:w-36 md:h-36 rounded-full overflow-hidden border-4 border-[#F59E0B] shadow-2xl shadow-[#F59E0B]/30 bg-[#1a2332]">
                    {settingMap.foto_kepsek ? (
                      <Image
                        src={settingMap.foto_kepsek}
                        alt="Kepala Sekolah"
                        fill
                        className="object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-5xl">👤</div>
                    )}
                  </div>
                </div>

                <div className="flex-1 text-center md:text-left">
                  <h2 className="font-playfair text-xl md:text-2xl text-[#F59E0B] mb-2">
                    Sambutan Kepala Sekolah
                  </h2>
                  <p className="font-poppins text-white/90 text-sm md:text-base leading-relaxed">
                    {settingMap.sambutan || 'Sambutan Kepala Sekolah'}
                  </p>
                  <p className="font-poppins text-[#F59E0B] font-semibold mt-3 text-sm">
                    — {settingMap.nama_kepsek || kepalaSekolah?.name || 'Kepala Sekolah'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row justify-center gap-4 mt-10">
            <a
              href={settingMap.youtube || '#'}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-3 bg-red-600 hover:bg-red-700 text-white font-poppins font-semibold px-8 py-3.5 rounded-xl text-base transition-all duration-300 hover:scale-105 shadow-lg shadow-red-600/40"
            >
              <span className="text-xl">▶</span> YouTube
            </a>
            <a
              href={settingMap.tiktok || '#'}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-3 bg-black hover:bg-gray-900 text-white font-poppins font-semibold px-8 py-3.5 rounded-xl text-base transition-all duration-300 hover:scale-105 shadow-lg shadow-black/50 border border-white/10"
            >
              <span className="text-xl">♪</span> TikTok
            </a>
          </div>
        </div>

        
      </section>

      {/* ============================================================ */}
      {/* PROFIL */}
      {/* ============================================================ */}
      <section id="profil" className="py-16 md:py-20 px-4 bg-white text-[#0F172A]">
        <div className="max-w-5xl mx-auto">
          <div className="grid md:grid-cols-2 gap-10 md:gap-14">
            <div>
              <h2 className="font-playfair text-3xl md:text-4xl text-[#0F172A] border-b-4 border-[#F59E0B] pb-3 inline-block">
                📖 Sejarah
              </h2>
              <p className="font-poppins text-gray-700 mt-5 leading-relaxed text-base md:text-lg">
                {settingMap.sejarah || 'Sejarah Sekolah'}
              </p>
            </div>
            <div>
              <h2 className="font-playfair text-3xl md:text-4xl text-[#0F172A] border-b-4 border-[#F59E0B] pb-3 inline-block">
                🎯 Visi &amp; Misi
              </h2>
              <div className="mt-5">
                <h3 className="font-poppins font-bold text-[#0F172A] text-base md:text-lg">Visi:</h3>
                <p className="font-poppins text-gray-700 mb-5 text-base md:text-lg leading-relaxed">
                  {settingMap.visi || 'Visi Sekolah'}
                </p>
                <h3 className="font-poppins font-bold text-[#0F172A] text-base md:text-lg">Misi:</h3>
                <p className="font-poppins text-gray-700 whitespace-pre-line text-base md:text-lg leading-relaxed">
                  {settingMap.misi || 'Misi Sekolah'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* BAGAN STRUKTUR GURU */}
      {/* ============================================================ */}
      <section id="guru" className="py-16 md:py-20 px-4 bg-gradient-to-b from-[#0F172A] to-[#1a2332]">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12 md:mb-16">
            <h2 className="font-playfair text-3xl md:text-5xl text-[#F59E0B]">
              👨‍🏫 Struktur Guru &amp; Staff
            </h2>
            <div className="w-20 h-1 bg-[#F59E0B] mx-auto mt-3 rounded-full"></div>
            <p className="font-poppins text-white/60 mt-3 text-sm md:text-base">
              Hierarki kepemimpinan dan tenaga pendidik SDN Cipetir 1
            </p>
          </div>

          {/* LEVEL 1: KEPALA SEKOLAH */}
          {kepalaSekolah && (
            <div className="flex justify-center mb-1">
              <div className="w-64">
                <BaganCard {...kepalaSekolah} isLeader={true} level="top" />
              </div>
            </div>
          )}

          <div className="flex justify-center">
            <div className="w-0.5 h-6 bg-[#F59E0B]/30"></div>
          </div>

          {/* LEVEL 2: WAKIL KEPALA SEKOLAH */}
          {wakilKepalaSekolah && (
            <div className="flex justify-center mb-1">
              <div className="w-64">
                <BaganCard {...wakilKepalaSekolah} isLeader={false} level="middle" />
              </div>
            </div>
          )}

          <div className="flex justify-center">
            <div className="w-0.5 h-6 bg-[#F59E0B]/30"></div>
          </div>

          <div className="flex justify-center">
            <div className="w-[90%] max-w-4xl h-0.5 bg-[#F59E0B]/30"></div>
          </div>
          <div className="flex justify-around w-[90%] max-w-4xl mx-auto">
            <div className="w-0.5 h-4 bg-[#F59E0B]/30"></div>
            <div className="w-0.5 h-4 bg-[#F59E0B]/30"></div>
            <div className="w-0.5 h-4 bg-[#F59E0B]/30"></div>
          </div>

          {/* LEVEL 3: 3 CABANG UTAMA */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 mt-2">
            
            {/* CABANG 1: WALI KELAS */}
            <div className="bg-white/5 border border-[#F59E0B]/20 rounded-xl p-4">
              <div className="text-center mb-3">
                <span className="text-2xl">📚</span>
                <h3 className="font-poppins font-semibold text-[#F59E0B] text-sm">Wali Kelas</h3>
                <p className="font-poppins text-white/40 text-xs">{waliKelas.length} Guru</p>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                {waliKelas.map((teacher: any, index: number) => {
                  const kelas = teacher.position.match(/\d+/)?.[0] || '0';
                  const color = getKelasColor(parseInt(kelas));
                  return (
                    <div key={index} className="h-full">
                      <BaganCard {...teacher} isLeader={false} level="leaf" borderColor={color} />
                    </div>
                  );
                })}
              </div>
            </div>

            {/* CABANG 2: GURU MAPEL */}
            <div className="bg-white/5 border border-[#3B82F6]/20 rounded-xl p-4">
              <div className="text-center mb-3">
                <span className="text-2xl">🎯</span>
                <h3 className="font-poppins font-semibold text-[#3B82F6] text-sm">Guru Mapel</h3>
                <p className="font-poppins text-white/40 text-xs">{guruMapel.length} Guru</p>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {guruMapel.map((teacher: any, index: number) => (
                  <div key={index}>
                    <BaganCard {...teacher} isLeader={false} level="leaf" />
                  </div>
                ))}
              </div>
            </div>

            {/* CABANG 3: STAFF (TU + PENJAGA) */}
            <div className="bg-white/5 border border-[#A855F7]/20 rounded-xl p-4">
              <div className="text-center mb-3">
                <span className="text-2xl">📋</span>
                <h3 className="font-poppins font-semibold text-[#A855F7] text-sm">Staff &amp; Penjaga</h3>
                <p className="font-poppins text-white/40 text-xs">{staffTU.length + penjagaSekolah.length} Orang</p>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {staffTU.map((teacher: any, index: number) => (
                  <div key={`tu-${index}`}>
                    <BaganCard {...teacher} isLeader={false} level="leaf" />
                  </div>
                ))}
                {penjagaSekolah.map((teacher: any, index: number) => (
                  <div key={`ps-${index}`}>
                    <BaganCard {...teacher} isLeader={false} level="leaf" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* KONTAK - DENGAN MAPS */}
      {/* ============================================================ */}
      <section id="kontak" className="py-16 md:py-20 px-4 bg-white text-[#0F172A]">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-10 md:mb-12">
            <h2 className="font-playfair text-3xl md:text-5xl text-[#0F172A]">
              📞 Kontak &amp; Lokasi
            </h2>
            <div className="w-20 h-1 bg-[#F59E0B] mx-auto mt-3 rounded-full"></div>
          </div>

          <div className="grid md:grid-cols-2 gap-8 md:gap-10">
            <div className="space-y-5">
              <ContactItem icon="📍" title="Alamat" text={settingMap.alamat || 'Alamat Sekolah'} />
              <ContactItem icon="📞" title="Telepon" text={settingMap.telepon || 'Telepon Sekolah'} />
              <ContactItem icon="✉️" title="Email" text={settingMap.email || 'Email Sekolah'} />
              <div className="flex items-start gap-4 bg-gray-50 p-5 rounded-xl hover:shadow-lg transition-shadow border border-gray-100">
                <span className="text-3xl">🌐</span>
                <div>
                  <h3 className="font-poppins font-bold text-[#0F172A] text-sm md:text-base">Media Sosial</h3>
                  <div className="flex flex-wrap gap-3 mt-2">
                    <a
                      href={settingMap.youtube || '#'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-red-600 hover:bg-red-700 text-white px-5 py-2 rounded-lg text-sm font-poppins font-semibold transition-all hover:scale-105"
                    >
                      ▶ YouTube
                    </a>
                    <a
                      href={settingMap.tiktok || '#'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-black hover:bg-gray-900 text-white px-5 py-2 rounded-lg text-sm font-poppins font-semibold transition-all hover:scale-105 border border-white/20"
                    >
                      ♪ TikTok
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* MAPS */}
            <div className="h-60 md:h-auto bg-gray-200 rounded-xl overflow-hidden shadow-lg border border-gray-200">
              {isEmbed ? (
                <iframe
                  src={embedUrl}
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="w-full h-full"
                ></iframe>
              ) : isLink || rawMapsInput ? (
                <div className="w-full h-full flex flex-col items-center justify-center bg-gray-50 p-6">
                  <span className="text-6xl mb-4">📍</span>
                  <p className="font-poppins text-gray-700 text-sm md:text-base text-center mb-4">
                    {settingMap.alamat || 'Jl. Citarum Lama Cipetir No.19, Haurwangi, Kec. Haurwangi, Kabupaten Cianjur, Jawa Barat 43283'}
                  </p>
                  <a
                    href={rawMapsInput}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-poppins font-semibold transition hover:scale-105"
                  >
                    📍 Buka di Google Maps
                  </a>
                </div>
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-500 font-poppins text-sm">
                  📍 Lokasi tidak tersedia
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* FOOTER */}
      {/* ============================================================ */}
      <footer className="py-5 px-4 bg-[#0F172A] border-t border-[#F59E0B]/20">
        <div className="max-w-6xl mx-auto text-center">
          <p className="font-poppins text-white/40 text-xs md:text-sm">
            © {new Date().getFullYear()} SDN Cipetir 1 — Dibangun dengan ❤️ oleh alumni untuk almamater
          </p>
        </div>
      </footer>
    </main>
  );
}

// ============================================================
// KOMPONEN CONTACT ITEM
// ============================================================
function ContactItem({ icon, title, text }: { icon: string; title: string; text: string }) {
  return (
    <div className="flex items-start gap-4 bg-gray-50 p-5 rounded-xl hover:shadow-lg transition-shadow border border-gray-100">
      <span className="text-3xl">{icon}</span>
      <div>
        <h3 className="font-poppins font-bold text-[#0F172A] text-sm md:text-base">{title}</h3>
        <p className="font-poppins text-gray-700 text-sm md:text-base">{text}</p>
      </div>
    </div>
  );
}

// ============================================================
// FUNGSI WARNA PER KELAS
// ============================================================
function getKelasColor(kelas: number): string {
  const colors: Record<number, string> = {
    1: '#22C55E',
    2: '#3B82F6',
    3: '#EAB308',
    4: '#A855F7',
    5: '#F97316',
    6: '#EF4444',
  };
  return colors[kelas] || '#64748B';
}

// ============================================================
// KOMPONEN BAGAN CARD
// ============================================================
function BaganCard({
  name,
  position,
  photo,
  status,
  isLeader = false,
  level = 'leaf',
  borderColor
}: any) {

  const sizes = {
    top: {
      img: 'w-20 h-20 md:w-24 md:h-24',
      text: 'text-sm md:text-base',
      pos: 'text-xs md:text-sm',
      pad: 'p-4',
      border: 'border-[#F59E0B]',
      shadow: 'shadow-[#F59E0B]/20'
    },
    middle: {
      img: 'w-16 h-16 md:w-20 md:h-20',
      text: 'text-xs md:text-sm',
      pos: 'text-[10px] md:text-xs',
      pad: 'p-3',
      border: 'border-[#94A3B8]',
      shadow: 'shadow-[#94A3B8]/20'
    },
    leaf: {
      img: 'w-12 h-12 md:w-14 md:h-14',
      text: 'text-[10px] md:text-xs',
      pos: 'text-[8px] md:text-[10px]',
      pad: 'p-2',
      border: 'border-white/20',
      shadow: 'shadow-transparent'
    }
  };

  const style = sizes[level as keyof typeof sizes] || sizes.leaf;
  const isPimpinan = level === 'top' || level === 'middle';
  const borderClass = borderColor ? `border-[${borderColor}]` : style.border;

  return (
    <div className={`bg-white/5 backdrop-blur-sm border rounded-xl ${style.pad} text-center hover:bg-white/10 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg group h-full flex flex-col items-center ${borderClass} ${style.shadow}`}>
      
      <div className={`relative ${style.img} rounded-full overflow-hidden mx-auto mb-1.5 border-2 ${borderClass} group-hover:border-4 transition-all bg-[#1a2332] flex-shrink-0`}>
        {photo ? (
          <Image src={photo} alt={name} fill className="object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-xl">👤</div>
        )}
      </div>

      <h3 className={`font-poppins font-semibold text-white ${style.text} line-clamp-2 text-center`}>
        {name}
      </h3>

      <p className={`font-poppins ${style.pos} mt-0.5 text-white/60 text-center`}>
        {position}
      </p>

      {isPimpinan && status && (
        <span className={`inline-block mt-1 text-[8px] px-2 py-0.5 rounded-full ${status === 'PNS' ? 'bg-green-500/20 text-green-400' : status === 'PPPK' ? 'bg-blue-500/20 text-blue-400' : 'bg-yellow-500/20 text-yellow-400'}`}>
          {status}
        </span>
      )}

      {isLeader && (
        <div className="mt-1.5 flex justify-center gap-1">
          <span className="w-1 h-1 rounded-full bg-[#F59E0B]"></span>
          <span className="w-1 h-1 rounded-full bg-[#F59E0B]"></span>
          <span className="w-1 h-1 rounded-full bg-[#F59E0B]"></span>
        </div>
      )}
    </div>
  );
}