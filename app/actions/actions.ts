'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

export async function getSettings() {
  const supabase = await createClient();
  const { data } = await supabase.from('sdn_settings').select('key, value');
  return data;
}

export async function getTeachers() {
  const supabase = await createClient();
  const { data } = await supabase
    .from('sdn_teachers')
    .select('*')
    .order('order', { ascending: true });
  return data;
}

export async function saveSettings(formData: FormData) {
  const supabase = await createClient();

  const settings = {
    sambutan: formData.get('sambutan') as string,
    sejarah: formData.get('sejarah') as string,
    visi: formData.get('visi') as string,
    misi: formData.get('misi') as string,
    alamat: formData.get('alamat') as string,
    telepon: formData.get('telepon') as string,
    email: formData.get('email') as string,
    youtube: formData.get('youtube') as string,
    tiktok: formData.get('tiktok') as string,
    maps_embed: formData.get('maps_embed') as string,
    google_maps_link: formData.get('google_maps_link') as string,
    foto_kepsek: formData.get('foto_kepsek') as string,
    nama_kepsek: formData.get('nama_kepsek') as string,
    hero_background: formData.get('hero_background') as string,
  };

  for (const [key, value] of Object.entries(settings)) {
    if (value !== undefined && value !== null) {
      await supabase
        .from('sdn_settings')
        .update({ value })
        .eq('key', key);
    }
  }

  revalidatePath('/');
  revalidatePath('/admin');
  return { success: true };
}

export async function saveTeacher(data: {
  id?: string;
  name: string;
  position: string;
  photo: string;
  category: string;
  status: string;
}) {
  const supabase = await createClient();

  if (data.id) {
    await supabase
      .from('sdn_teachers')
      .update({
        name: data.name,
        position: data.position,
        photo: data.photo,
        category: data.category,
        status: data.status,
      })
      .eq('id', data.id);
  } else {
    await supabase
      .from('sdn_teachers')
      .insert({
        name: data.name,
        position: data.position,
        photo: data.photo,
        category: data.category,
        status: data.status,
        order: 0,
      });
  }

  revalidatePath('/');
  revalidatePath('/admin');
  return { success: true };
}

export async function deleteTeacher(id: string) {
  const supabase = await createClient();
  await supabase.from('sdn_teachers').delete().eq('id', id);

  revalidatePath('/');
  revalidatePath('/admin');
  return { success: true };
}