'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { createClient } from '@/lib/supabase/client';

interface Teacher {
  id: string;
  name: string;
  position: string;
  photo: string;
  category: 'kepsek' | 'wakil' | 'walikelas' | 'gurumapel' | 'stafftu' | 'penjaga';
  status: string;
  order: number;
}

export default function AdminPage() {
  const router = useRouter();
  const supabase = createClient();
  const [activeMenu, setActiveMenu] = useState('dashboard');
  const [loading, setLoading] = useState(false);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const fotoKepsekInputRef = useRef<HTMLInputElement>(null);

  const [data, setData] = useState({
    sambutan: '',
    sejarah: '',
    visi: '',
    misi: '',
    alamat: '',
    telepon: '',
    email: '',
    youtube: '',
    tiktok: '',
    maps_embed: '',
    google_maps_link: '',
    foto_kepsek: '',
    nama_kepsek: '',
    hero_background: '',
  });

  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [editingTeacher, setEditingTeacher] = useState<Teacher | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState<Teacher | null>(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  const menus = [
    { id: 'dashboard', label: 'Dashboard', icon: '📊' },
    { id: 'sambutan', label: 'Sambutan & Hero', icon: '📝' },
    { id: 'profil', label: 'Profil', icon: '📖' },
    { id: 'kontak', label: 'Kontak', icon: '📞' },
    { id: 'guru', label: 'Data Guru', icon: '👨‍🏫' },
  ];

  // ============================================================
  // UPLOAD FOTO KE SUPABASE STORAGE
  // ============================================================
  const uploadPhoto = async (file: File, folder: string): Promise<string | null> => {
    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}.${fileExt}`;
    const filePath = `${folder}/${fileName}`;

    const { error } = await supabase.storage
      .from('sdn-images')
      .upload(filePath, file);

    if (error) {
      console.error('Upload error:', error);
      showNotification('error', 'Gagal upload foto!');
      return null;
    }

    const { data: urlData } = supabase.storage
      .from('sdn-images')
      .getPublicUrl(filePath);

    return urlData.publicUrl;
  };

  // ============================================================
  // LOAD DATA
  // ============================================================
  const loadData = async () => {
    // Load settings
    const { data: settings } = await supabase
      .from('sdn_settings')
      .select('key, value');

    const settingMap: Record<string, string> = {};
    settings?.forEach((s: any) => {
      settingMap[s.key] = s.value;
    });

    setData({
      sambutan: settingMap.sambutan || '',
      sejarah: settingMap.sejarah || '',
      visi: settingMap.visi || '',
      misi: settingMap.misi || '',
      alamat: settingMap.alamat || '',
      telepon: settingMap.telepon || '',
      email: settingMap.email || '',
      youtube: settingMap.youtube || '',
      tiktok: settingMap.tiktok || '',
      maps_embed: settingMap.maps_embed || '',
      google_maps_link: settingMap.google_maps_link || '',
      foto_kepsek: settingMap.foto_kepsek || '',
      nama_kepsek: settingMap.nama_kepsek || '',
      hero_background: settingMap.hero_background || '',
    });

    // Load teachers
    const { data: teachersData } = await supabase
      .from('sdn_teachers')
      .select('*')
      .order('order', { ascending: true });

    setTeachers(teachersData || []);
  };

  useEffect(() => {
    loadData();
  }, []);

  // ============================================================
  // FUNCTIONS
  // ============================================================
  const showNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleSave = async () => {
    setLoading(true);

    const updates = [
      { key: 'sambutan', value: data.sambutan },
      { key: 'sejarah', value: data.sejarah },
      { key: 'visi', value: data.visi },
      { key: 'misi', value: data.misi },
      { key: 'alamat', value: data.alamat },
      { key: 'telepon', value: data.telepon },
      { key: 'email', value: data.email },
      { key: 'youtube', value: data.youtube },
      { key: 'tiktok', value: data.tiktok },
      { key: 'maps_embed', value: data.maps_embed },
      { key: 'google_maps_link', value: data.google_maps_link },
      { key: 'foto_kepsek', value: data.foto_kepsek },
      { key: 'nama_kepsek', value: data.nama_kepsek },
      { key: 'hero_background', value: data.hero_background },
    ];

    for (const item of updates) {
      await supabase
        .from('sdn_settings')
        .update({ value: item.value })
        .eq('key', item.key);
    }

    showNotification('success', 'Semua data berhasil disimpan!');
    setLoading(false);
  };

  const handleLogout = async () => {
    await fetch('/api/auth', { method: 'DELETE' });
    router.push('/admin/login');
  };

  const handleAddTeacher = () => {
    const newTeacher: Teacher = {
      id: '',
      name: '',
      position: '',
      photo: '',
      category: 'walikelas',
      status: 'Honorer',
      order: teachers.length,
    };
    setEditingTeacher(newTeacher);
  };

  const handleDeleteTeacher = (teacher: Teacher) => {
    setShowDeleteModal(teacher);
  };

  const confirmDelete = async () => {
    if (showDeleteModal) {
      // Hapus foto dari storage
      if (showDeleteModal.photo) {
        const path = showDeleteModal.photo.split('/').pop();
        if (path) {
          await supabase.storage
            .from('sdn-images')
            .remove([`teachers/${path}`]);
        }
      }

      await supabase
        .from('sdn_teachers')
        .delete()
        .eq('id', showDeleteModal.id);

      setTeachers(teachers.filter((t) => t.id !== showDeleteModal.id));
      setShowDeleteModal(null);
      showNotification('success', 'Guru berhasil dihapus!');
    }
  };

  // Upload foto Kepsek
  const handleFotoKepsekUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingPhoto(true);
    const url = await uploadPhoto(file, 'kepsek');
    if (url) {
      setData({ ...data, foto_kepsek: url });
      showNotification('success', 'Foto Kepsek berhasil diupload!');
    }
    setUploadingPhoto(false);
  };

  // Upload foto Guru
  const handleTeacherPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingTeacher) return;

    setUploadingPhoto(true);
    const url = await uploadPhoto(file, 'teachers');
    if (url) {
      setEditingTeacher({ ...editingTeacher, photo: url });
      showNotification('success', 'Foto guru berhasil diupload!');
    }
    setUploadingPhoto(false);
  };

  const saveTeacher = async () => {
    if (!editingTeacher?.name || !editingTeacher?.position) {
      showNotification('error', 'Nama dan Jabatan harus diisi!');
      return;
    }

    setLoading(true);

    if (editingTeacher.id) {
      // Update
      await supabase
        .from('sdn_teachers')
        .update({
          name: editingTeacher.name,
          position: editingTeacher.position,
          photo: editingTeacher.photo,
          category: editingTeacher.category,
          status: editingTeacher.status,
        })
        .eq('id', editingTeacher.id);

      setTeachers(teachers.map((t) => (t.id === editingTeacher.id ? editingTeacher : t)));
    } else {
      // Insert
      const { data: newTeacher } = await supabase
        .from('sdn_teachers')
        .insert({
          name: editingTeacher.name,
          position: editingTeacher.position,
          photo: editingTeacher.photo,
          category: editingTeacher.category,
          status: editingTeacher.status,
          order: teachers.length,
        })
        .select()
        .single();

      if (newTeacher) {
        setTeachers([...teachers, newTeacher]);
      }
    }

    setEditingTeacher(null);
    showNotification('success', 'Data guru berhasil disimpan!');
    setLoading(false);
  };

  // Upload Hero Background
  const handleHeroBackgroundUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingPhoto(true);
    const url = await uploadPhoto(file, 'hero');
    if (url) {
      setData({ ...data, hero_background: url });
      showNotification('success', 'Background Hero berhasil diupload!');
    }
    setUploadingPhoto(false);
  };

  // ============================================================
  // RENDER
  // ============================================================
  return (
    <main className="min-h-screen bg-[#0F172A] text-white flex">

      {/* SIDEBAR - DESKTOP */}
      <aside className="hidden md:flex md:flex-col w-64 bg-[#1a2332] border-r border-[#F59E0B]/20 min-h-screen sticky top-0">
        <div className="p-6 border-b border-[#F59E0B]/20">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#F59E0B]/20 flex items-center justify-center text-[#F59E0B] text-xl">
              🏫
            </div>
            <div>
              <h1 className="font-playfair text-lg text-[#F59E0B] leading-tight">Admin Panel</h1>
              <p className="font-poppins text-white/40 text-xs">SDN Cipetir 1</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1.5">
          {menus.map((menu) => (
            <button
              key={menu.id}
              onClick={() => setActiveMenu(menu.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-poppins text-sm transition-all ${
                activeMenu === menu.id
                  ? 'bg-[#F59E0B] text-[#0F172A] font-semibold shadow-lg shadow-[#F59E0B]/20'
                  : 'text-white/60 hover:text-white hover:bg-white/5'
              }`}
            >
              <span className="text-lg">{menu.icon}</span>
              {menu.label}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-[#F59E0B]/20">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl font-poppins text-sm text-red-400 hover:text-red-300 hover:bg-red-400/10 transition-all"
          >
            <span className="text-lg">🚪</span>
            Logout
          </button>
        </div>
      </aside>

      {/* MOBILE BOTTOM NAV */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-[#1a2332] border-t border-[#F59E0B]/20 z-50">
        <div className="flex justify-around px-2 py-2">
          {menus.map((menu) => (
            <button
              key={menu.id}
              onClick={() => setActiveMenu(menu.id)}
              className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-all ${
                activeMenu === menu.id ? 'text-[#F59E0B]' : 'text-white/40 hover:text-white'
              }`}
            >
              <span className="text-xl">{menu.icon}</span>
              <span className="font-poppins text-[8px] leading-tight">{menu.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* MAIN CONTENT */}
      <div className="flex-1 min-h-screen pb-20 md:pb-0">
        <header className="md:hidden bg-[#1a2332] border-b border-[#F59E0B]/20 px-4 py-3 sticky top-0 z-40 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-[#F59E0B]/20 flex items-center justify-center text-[#F59E0B] text-sm">
              🏫
            </div>
            <span className="font-playfair text-sm text-[#F59E0B]">Admin</span>
          </div>
          <button onClick={handleLogout} className="text-white/40 text-sm">🚪</button>
        </header>

        {notification && (
          <div className={`fixed top-4 left-1/2 -translate-x-1/2 z-50 px-4 py-3 rounded-xl font-poppins text-sm font-semibold shadow-2xl transition-all max-w-[90%] ${
            notification.type === 'success' ? 'bg-green-500/90 text-white' : 'bg-red-500/90 text-white'
          }`}>
            {notification.message}
          </div>
        )}

        <div className="p-4 md:p-8 max-w-5xl mx-auto">

          {/* DASHBOARD */}
          {activeMenu === 'dashboard' && (
            <div className="space-y-6">
              <div>
                <h2 className="font-playfair text-2xl md:text-3xl text-[#F59E0B]">📊 Dashboard</h2>
                <p className="font-poppins text-white/40 text-sm">Panel admin SDN Cipetir 1</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-gradient-to-br from-blue-500 to-blue-700 rounded-xl p-6 text-white shadow-lg">
                  <div className="text-4xl">👨‍🏫</div>
                  <div className="font-playfair text-3xl font-bold mt-2">{teachers.length}</div>
                  <div className="font-poppins text-sm opacity-80">Total Guru & Staff</div>
                </div>
              </div>

              <div className="bg-white/5 border border-white/10 rounded-xl p-4 md:p-6">
                <h3 className="font-poppins font-semibold text-white/80 text-sm mb-4">📋 Kategori</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {[
                    { label: '👑 Kepala Sekolah', count: teachers.filter((t) => t.category === 'kepsek').length },
                    { label: '⭐ Wakil Kepsek', count: teachers.filter((t) => t.category === 'wakil').length },
                    { label: '📚 Wali Kelas', count: teachers.filter((t) => t.category === 'walikelas').length },
                    { label: '🎯 Guru Mapel', count: teachers.filter((t) => t.category === 'gurumapel').length },
                    { label: '📋 Staff TU', count: teachers.filter((t) => t.category === 'stafftu').length },
                    { label: '🔐 Penjaga', count: teachers.filter((t) => t.category === 'penjaga').length },
                  ].map((item, index) => (
                    <div key={index} className="bg-white/5 border border-white/10 rounded-lg p-3 text-center">
                      <div className="font-poppins text-white font-semibold text-lg">{item.count}</div>
                      <div className="font-poppins text-white/40 text-xs">{item.label}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white/5 border border-white/10 rounded-xl p-4 md:p-6">
                <h3 className="font-poppins font-semibold text-white/80 text-sm mb-4">⚡ Aksi Cepat</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-3">
                  {[
                    { id: 'sambutan', icon: '📝', label: 'Sambutan' },
                    { id: 'profil', icon: '📖', label: 'Profil' },
                    { id: 'kontak', icon: '📞', label: 'Kontak' },
                    { id: 'guru', icon: '👨‍🏫', label: 'Guru' },
                  ].map((item) => (
                    <button
                      key={item.id}
                      onClick={() => setActiveMenu(item.id)}
                      className="bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl p-3 text-center transition"
                    >
                      <div className="text-2xl">{item.icon}</div>
                      <span className="font-poppins text-[10px] md:text-xs text-white/60">{item.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* SAMBUTAN & HERO */}
          {activeMenu === 'sambutan' && (
            <div className="space-y-4 md:space-y-6">
              <h2 className="font-playfair text-xl md:text-2xl text-[#F59E0B]">📝 Sambutan &amp; Hero</h2>

              {/* Hero Background */}
              <div className="bg-white/5 border border-white/10 rounded-xl p-4 md:p-6">
                <label className="font-poppins text-white/80 text-sm block mb-3">🖼️ Background Hero</label>
                <div className="flex flex-col sm:flex-row items-center gap-4">
                  {data.hero_background && (
                    <div className="relative w-32 h-20 rounded-lg overflow-hidden border border-white/10 flex-shrink-0">
                      <Image src={data.hero_background} alt="Hero Background" fill className="object-cover" />
                    </div>
                  )}
                  <div className="flex-1 w-full">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleHeroBackgroundUpload}
                      disabled={uploadingPhoto}
                      className="w-full text-white/60 text-xs md:text-sm font-poppins file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-[#F59E0B] file:text-[#0F172A] file:font-semibold hover:file:bg-[#d97706] transition disabled:opacity-50"
                    />
                    {uploadingPhoto && <p className="font-poppins text-[#F59E0B] text-xs mt-2">⏳ Uploading...</p>}
                    <p className="font-poppins text-white/30 text-[10px] mt-2">Format: JPG, PNG. Maks: 2MB</p>
                  </div>
                </div>
              </div>

              {/* Foto Kepsek */}
              <div className="bg-white/5 border border-white/10 rounded-xl p-4 md:p-6">
                <label className="font-poppins text-white/80 text-sm block mb-3">Foto Kepala Sekolah</label>
                <div className="flex flex-col sm:flex-row items-center gap-4">
                  <div className="relative w-24 h-24 md:w-32 md:h-32 rounded-full overflow-hidden border-2 border-[#F59E0B] flex-shrink-0">
                    {data.foto_kepsek ? (
                      <Image src={data.foto_kepsek} alt="Kepala Sekolah" fill className="object-cover" />
                    ) : (
                      <div className="w-full h-full bg-[#1a2332] flex items-center justify-center text-4xl">👤</div>
                    )}
                  </div>
                  <div className="flex-1 w-full">
                    <input
                      ref={fotoKepsekInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleFotoKepsekUpload}
                      disabled={uploadingPhoto}
                      className="w-full text-white/60 text-xs md:text-sm font-poppins file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-[#F59E0B] file:text-[#0F172A] file:font-semibold hover:file:bg-[#d97706] transition disabled:opacity-50"
                    />
                    {uploadingPhoto && <p className="font-poppins text-[#F59E0B] text-xs mt-2">⏳ Uploading...</p>}
                    <p className="font-poppins text-white/30 text-[10px] mt-2">Format: JPG, PNG. Maks: 2MB</p>
                  </div>
                </div>
              </div>

              {/* Nama Kepsek */}
              <div>
                <label className="font-poppins text-white/80 text-sm block mb-2">Nama Kepala Sekolah</label>
                <input
                  type="text"
                  value={data.nama_kepsek}
                  onChange={(e) => setData({ ...data, nama_kepsek: e.target.value })}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white font-poppins text-sm focus:outline-none focus:border-[#F59E0B] transition"
                  placeholder="Nama Kepala Sekolah"
                />
              </div>

              {/* Sambutan */}
              <div>
                <label className="font-poppins text-white/80 text-sm block mb-2">Teks Sambutan</label>
                <textarea
                  value={data.sambutan}
                  onChange={(e) => setData({ ...data, sambutan: e.target.value })}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white font-poppins text-sm focus:outline-none focus:border-[#F59E0B] transition min-h-[120px] md:min-h-[150px]"
                />
              </div>

              <button
                onClick={handleSave}
                disabled={loading}
                className="w-full md:w-auto bg-[#F59E0B] hover:bg-[#d97706] text-[#0F172A] font-poppins font-bold px-6 md:px-8 py-2.5 md:py-3 rounded-xl transition hover:scale-105 disabled:opacity-50 text-sm md:text-base"
              >
                {loading ? '⏳ Menyimpan...' : '💾 Simpan Sambutan'}
              </button>
            </div>
          )}

          {/* PROFIL */}
          {activeMenu === 'profil' && (
            <div className="space-y-4 md:space-y-6">
              <h2 className="font-playfair text-xl md:text-2xl text-[#F59E0B]">📖 Profil Sekolah</h2>

              <div>
                <label className="font-poppins text-white/80 text-sm block mb-2">Sejarah Sekolah</label>
                <textarea
                  value={data.sejarah}
                  onChange={(e) => setData({ ...data, sejarah: e.target.value })}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white font-poppins text-sm focus:outline-none focus:border-[#F59E0B] transition min-h-[100px]"
                />
              </div>

              <div>
                <label className="font-poppins text-white/80 text-sm block mb-2">Visi Sekolah</label>
                <input
                  type="text"
                  value={data.visi}
                  onChange={(e) => setData({ ...data, visi: e.target.value })}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white font-poppins text-sm focus:outline-none focus:border-[#F59E0B] transition"
                />
              </div>

              <div>
                <label className="font-poppins text-white/80 text-sm block mb-2">Misi Sekolah</label>
                <textarea
                  value={data.misi}
                  onChange={(e) => setData({ ...data, misi: e.target.value })}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white font-poppins text-sm focus:outline-none focus:border-[#F59E0B] transition min-h-[100px]"
                />
              </div>

              <button
                onClick={handleSave}
                disabled={loading}
                className="w-full md:w-auto bg-[#F59E0B] hover:bg-[#d97706] text-[#0F172A] font-poppins font-bold px-6 md:px-8 py-2.5 md:py-3 rounded-xl transition hover:scale-105 disabled:opacity-50 text-sm md:text-base"
              >
                {loading ? '⏳ Menyimpan...' : '💾 Simpan Profil'}
              </button>
            </div>
          )}

          {/* KONTAK */}
          {activeMenu === 'kontak' && (
            <div className="space-y-4 md:space-y-6">
              <h2 className="font-playfair text-xl md:text-2xl text-[#F59E0B]">📞 Kontak &amp; Sosmed</h2>

              {[
                { key: 'alamat', label: '📍 Alamat', type: 'text' },
                { key: 'telepon', label: '📞 Telepon', type: 'text' },
                { key: 'email', label: '✉️ Email', type: 'email' },
                { key: 'youtube', label: '▶️ Link YouTube', type: 'url' },
                { key: 'tiktok', label: '♪ Link TikTok', type: 'url' },
              ].map((field) => (
                <div key={field.key}>
                  <label className="font-poppins text-white/80 text-sm block mb-2">{field.label}</label>
                  <input
                    type={field.type}
                    value={data[field.key as keyof typeof data] as string}
                    onChange={(e) => setData({ ...data, [field.key]: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white font-poppins text-sm focus:outline-none focus:border-[#F59E0B] transition"
                  />
                </div>
              ))}

              <div>
                <label className="font-poppins text-white/80 text-sm block mb-2">🗺️ Embed Google Maps</label>
                <textarea
                  value={data.maps_embed}
                  onChange={(e) => setData({ ...data, maps_embed: e.target.value })}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white font-poppins text-sm focus:outline-none focus:border-[#F59E0B] transition min-h-[80px]"
                  placeholder="<iframe src='https://www.google.com/maps/embed?...'></iframe>"
                />
              </div>

              <div>
                <label className="font-poppins text-white/80 text-sm block mb-2">📍 Link Google Maps (Short URL)</label>
                <input
                  type="url"
                  value={data.google_maps_link}
                  onChange={(e) => setData({ ...data, google_maps_link: e.target.value })}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white font-poppins text-sm focus:outline-none focus:border-[#F59E0B] transition"
                  placeholder="https://maps.app.goo.gl/..."
                />
                <p className="font-poppins text-white/30 text-[10px] mt-1">Masukkan link dari tombol bagikan Google Maps</p>
              </div>

              <button
                onClick={handleSave}
                disabled={loading}
                className="w-full md:w-auto bg-[#F59E0B] hover:bg-[#d97706] text-[#0F172A] font-poppins font-bold px-6 md:px-8 py-2.5 md:py-3 rounded-xl transition hover:scale-105 disabled:opacity-50 text-sm md:text-base"
              >
                {loading ? '⏳ Menyimpan...' : '💾 Simpan Kontak'}
              </button>
            </div>
          )}

          {/* DATA GURU */}
          {activeMenu === 'guru' && (
            <div className="space-y-4 md:space-y-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <h2 className="font-playfair text-xl md:text-2xl text-[#F59E0B]">👨‍🏫 Data Guru</h2>
                <button
                  onClick={handleAddTeacher}
                  className="bg-[#F59E0B] hover:bg-[#d97706] text-[#0F172A] font-poppins font-bold px-4 md:px-6 py-2 rounded-xl transition text-sm md:text-base w-full sm:w-auto"
                >
                  + Tambah Guru
                </button>
              </div>

              {editingTeacher && (
                <div className="bg-white/5 border border-[#F59E0B]/30 rounded-xl p-4 md:p-6">
                  <h3 className="font-poppins text-[#F59E0B] font-semibold text-sm md:text-base mb-4">
                    {editingTeacher.id ? '✏️ Edit Guru' : '➕ Tambah Guru Baru'}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
                    <div>
                      <label className="font-poppins text-white/60 text-xs block mb-1">Nama Lengkap</label>
                      <input
                        type="text"
                        value={editingTeacher.name}
                        onChange={(e) => setEditingTeacher({ ...editingTeacher, name: e.target.value })}
                        className="w-full bg-[#0F172A] border border-white/10 rounded-lg px-3 py-2 text-white font-poppins text-sm focus:outline-none focus:border-[#F59E0B] transition"
                        placeholder="Nama Guru"
                      />
                    </div>
                    <div>
                      <label className="font-poppins text-white/60 text-xs block mb-1">Jabatan</label>
                      <input
                        type="text"
                        value={editingTeacher.position}
                        onChange={(e) => setEditingTeacher({ ...editingTeacher, position: e.target.value })}
                        className="w-full bg-[#0F172A] border border-white/10 rounded-lg px-3 py-2 text-white font-poppins text-sm focus:outline-none focus:border-[#F59E0B] transition"
                        placeholder="Contoh: Wali Kelas 6A"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="font-poppins text-white/60 text-xs block mb-1">Kategori</label>
                      <select
                        value={editingTeacher.category}
                        onChange={(e) =>
                          setEditingTeacher({ ...editingTeacher, category: e.target.value as Teacher['category'] })
                        }
                        className="w-full bg-[#0F172A] border border-white/10 rounded-lg px-3 py-2 text-white font-poppins text-sm focus:outline-none focus:border-[#F59E0B] transition [&>option]:bg-[#0F172A] [&>option]:text-white"
                      >
                        <option value="kepsek" className="bg-[#0F172A] text-white">👑 Kepala Sekolah</option>
                        <option value="wakil" className="bg-[#0F172A] text-white">⭐ Wakil Kepala Sekolah</option>
                        <option value="walikelas" className="bg-[#0F172A] text-white">📚 Wali Kelas</option>
                        <option value="gurumapel" className="bg-[#0F172A] text-white">🎯 Guru Mapel</option>
                        <option value="stafftu" className="bg-[#0F172A] text-white">📋 Staff TU</option>
                        <option value="penjaga" className="bg-[#0F172A] text-white">🔐 Penjaga Sekolah</option>
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <label className="font-poppins text-white/60 text-xs block mb-1">Status</label>
                      <select
                        value={editingTeacher.status || 'Honorer'}
                        onChange={(e) =>
                          setEditingTeacher({ ...editingTeacher, status: e.target.value })
                        }
                        className="w-full bg-[#0F172A] border border-white/10 rounded-lg px-3 py-2 text-white font-poppins text-sm focus:outline-none focus:border-[#F59E0B] transition [&>option]:bg-[#0F172A] [&>option]:text-white"
                      >
                        <option value="PNS" className="bg-[#0F172A] text-white">🟢 PNS</option>
                        <option value="PPPK" className="bg-[#0F172A] text-white">🔵 PPPK</option>
                        <option value="Honorer" className="bg-[#0F172A] text-white">🟡 Honorer</option>
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <label className="font-poppins text-white/60 text-xs block mb-1">Foto</label>
                      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                        {editingTeacher.photo ? (
                          <div className="relative w-16 h-16 rounded-full overflow-hidden border border-[#F59E0B]">
                            <Image src={editingTeacher.photo} alt={editingTeacher.name} fill className="object-cover" />
                          </div>
                        ) : (
                          <div className="w-16 h-16 rounded-full bg-[#1a2332] border border-white/10 flex items-center justify-center text-2xl">👤</div>
                        )}
                        <div className="flex-1">
                          <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            onChange={handleTeacherPhotoUpload}
                            disabled={uploadingPhoto}
                            className="text-white/60 text-xs font-poppins file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-[#F59E0B] file:text-[#0F172A] file:font-semibold hover:file:bg-[#d97706] transition disabled:opacity-50"
                          />
                          {uploadingPhoto && <p className="font-poppins text-[#F59E0B] text-xs mt-1">⏳ Uploading...</p>}
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-4">
                    <button
                      onClick={saveTeacher}
                      disabled={loading}
                      className="bg-[#F59E0B] hover:bg-[#d97706] text-[#0F172A] font-poppins font-semibold px-4 py-2 rounded-lg transition text-sm disabled:opacity-50"
                    >
                      {loading ? '⏳ Menyimpan...' : '💾 Simpan'}
                    </button>
                    <button
                      onClick={() => setEditingTeacher(null)}
                      className="text-white/60 hover:text-white font-poppins px-4 py-2 rounded-lg border border-white/10 hover:border-white/30 transition text-sm"
                    >
                      Batal
                    </button>
                  </div>
                </div>
              )}

              <div className="space-y-2">
                {teachers.length === 0 ? (
                  <div className="text-center py-8 text-white/40 font-poppins text-sm">
                    Belum ada data guru. Klik "Tambah Guru" untuk menambahkan.
                  </div>
                ) : (
                  teachers.map((teacher) => (
                    <div
                      key={teacher.id}
                      className="flex flex-wrap items-center justify-between gap-2 bg-white/5 border border-white/10 rounded-xl px-3 md:px-4 py-2.5 md:py-3"
                    >
                      <div className="flex items-center gap-3 min-w-[150px] flex-1">
                        <div className="relative w-10 h-10 rounded-full overflow-hidden border border-[#F59E0B]/30">
                          {teacher.photo ? (
                            <Image src={teacher.photo} alt={teacher.name} fill className="object-cover" />
                          ) : (
                            <div className="w-full h-full bg-[#1a2332] flex items-center justify-center text-sm">👤</div>
                          )}
                        </div>
                        <div>
                          <p className="font-poppins text-white font-semibold text-xs md:text-sm">{teacher.name}</p>
                          <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                            <span className="font-poppins text-white/60 text-[10px] md:text-xs">{teacher.position}</span>
                            <span className={`text-[8px] px-1.5 py-0.5 rounded-full ${
                              teacher.status === 'PNS' ? 'bg-green-500/20 text-green-400' :
                              teacher.status === 'PPPK' ? 'bg-blue-500/20 text-blue-400' :
                              'bg-yellow-500/20 text-yellow-400'
                            }`}>
                              {teacher.status || 'Honorer'}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-1.5 md:gap-2">
                        <button
                          onClick={() => setEditingTeacher(teacher)}
                          className="text-[#F59E0B] hover:text-[#d97706] text-xs md:text-sm font-poppins px-2 md:px-3 py-1 border border-[#F59E0B]/30 rounded-lg hover:bg-[#F59E0B]/10 transition"
                        >
                          ✏️
                        </button>
                        <button
                          onClick={() => handleDeleteTeacher(teacher)}
                          className="text-red-400 hover:text-red-300 text-xs md:text-sm font-poppins px-2 md:px-3 py-1 border border-red-400/30 rounded-lg hover:bg-red-400/10 transition"
                        >
                          🗑️
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <p className="font-poppins text-white/30 text-xs text-center">Total: {teachers.length} guru</p>
            </div>
          )}
        </div>
      </div>

      {/* MODAL KONFIRMASI HAPUS */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 px-4">
          <div className="bg-[#1a2332] border border-red-500/30 rounded-2xl p-6 max-w-sm w-full">
            <h3 className="font-playfair text-xl text-red-400 text-center">⚠️ Hapus Guru?</h3>
            <p className="font-poppins text-white/60 text-sm text-center mt-2">
              Apakah kamu yakin ingin menghapus <br />
              <span className="text-white font-semibold">{showDeleteModal.name}</span>?
            </p>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowDeleteModal(null)}
                className="flex-1 font-poppins text-white/60 hover:text-white px-4 py-2 rounded-lg border border-white/10 hover:border-white/30 transition text-sm"
              >
                Batal
              </button>
              <button
                onClick={confirmDelete}
                className="flex-1 bg-red-500 hover:bg-red-600 text-white font-poppins font-bold px-4 py-2 rounded-lg transition text-sm"
              >
                Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}