'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const res = await fetch('/api/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });

    if (res.ok) {
      router.push('/admin');
    } else {
      setError('Password salah!');
    }
  };

  return (
    <main className="min-h-screen bg-[#0F172A] flex items-center justify-center px-4">
      <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-8 max-w-md w-full">
        <div className="text-center mb-8">
          <h1 className="font-playfair text-3xl text-[#F59E0B]">Admin Panel</h1>
          <p className="font-poppins text-white/60 text-sm mt-2">SDN Cipetir 1</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="font-poppins text-white/80 text-sm block mb-2">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white font-poppins focus:outline-none focus:border-[#F59E0B] transition"
              placeholder="Masukkan password..."
              required
            />
          </div>

          {error && (
            <p className="font-poppins text-red-400 text-sm text-center">{error}</p>
          )}

          <button
            type="submit"
            className="w-full bg-[#F59E0B] hover:bg-[#d97706] text-[#0F172A] font-poppins font-bold py-3 rounded-xl transition hover:scale-105"
          >
            Login
          </button>
        </form>

        <p className="font-poppins text-white/30 text-xs text-center mt-6">
          Default password: <span className="text-[#F59E0B]">admin123</span>
        </p>
      </div>
    </main>
  );
}