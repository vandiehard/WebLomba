import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Lock, User, ShieldAlert, ArrowLeft } from 'lucide-react';

const API_BASE = 'http://localhost:5000/api';

export default function AdminLogin() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username || !password) {
      setError('Username dan password harus diisi');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await axios.post(`${API_BASE}/auth/login`, { username, password });
      localStorage.setItem('adminToken', res.data.token);
      localStorage.setItem('adminUser', JSON.stringify(res.data.admin));
      navigate('/admin');
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Login gagal. Periksa kembali username dan password Anda.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center bg-slate-900 overflow-hidden font-sans">
      {/* Decorative colored glow orbs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-red-600/20 blur-3xl -z-10"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full bg-amber-600/10 blur-3xl -z-10"></div>

      {/* Back button */}
      <button 
        onClick={() => navigate('/')}
        className="absolute top-6 left-6 flex items-center space-x-2 text-sm font-semibold text-slate-400 hover:text-white cursor-pointer transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Kembali ke Beranda</span>
      </button>

      {/* Login Card */}
      <div className="w-full max-w-md mx-4 p-8 rounded-3xl glassmorphism shadow-2xl border border-white/10 z-10">
        <div className="text-center mb-8">
          <div className="inline-flex w-16 h-10 bg-white/10 rounded-xl mb-4 border border-white/10 overflow-hidden shadow">
            <div className="h-1/2 w-full bg-[#DE2027]"></div>
            <div className="h-1/2 w-full bg-white"></div>
          </div>
          <h2 className="text-2xl font-black text-white tracking-wider uppercase">Admin Panel</h2>
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest mt-1">Lomba 17 Agustus</p>
        </div>

        {error && (
          <div className="p-4 mb-6 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-200 text-sm font-semibold flex items-center space-x-2.5">
            <ShieldAlert className="w-5 h-5 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-widest mb-2.5">Username</label>
            <div className="relative">
              <User className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full pl-12 pr-4 py-3.5 bg-slate-950/40 border border-white/10 rounded-2xl text-white placeholder-slate-500 focus:bg-slate-950/60 focus:border-red-500 focus:ring-4 focus:ring-red-500/20 outline-none transition-all font-medium"
                placeholder="Masukkan username"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-widest mb-2.5">Password</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-12 pr-4 py-3.5 bg-slate-950/40 border border-white/10 rounded-2xl text-white placeholder-slate-500 focus:bg-slate-950/60 focus:border-red-500 focus:ring-4 focus:ring-red-500/20 outline-none transition-all font-medium"
                placeholder="Masukkan password"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-brand-red hover:bg-brand-red-dark text-white rounded-2xl font-bold flex items-center justify-center space-x-2 shadow-lg shadow-red-950/50 hover:shadow-red-900/50 transform active:scale-95 transition-all outline-none cursor-pointer disabled:opacity-50"
          >
            <span>{loading ? 'Menghubungkan...' : 'Masuk Dashboard'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
