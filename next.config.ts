import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
  // Hapus baris "turbopack: false" karena tidak valid
  // Jika ingin konfigurasi Turbopack, gunakan objek, contoh:
  // turbopack: {
  //   // opsi konfigurasi di sini
  // },
};

export default nextConfig;