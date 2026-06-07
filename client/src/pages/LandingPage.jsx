import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Trophy, User, Home, FileText, Send, ShieldCheck, Mail, Phone, Calendar, ArrowRight, Award } from 'lucide-react';
import confetti from 'canvas-confetti';

const API_BASE = 'http://localhost:5000/api';

export default function LandingPage() {
  const [contests, setContests] = useState([]);
  const [formData, setFormData] = useState({
    name: '',
    age: '',
    rt_rw: '',
    contest_id: ''
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  // Fetch contests list for dropdown
  useEffect(() => {
    axios.get(`${API_BASE}/contests`)
      .then(res => {
        setContests(res.data);
      })
      .catch(err => {
        console.error('Failed to load contests:', err);
      });
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.age || !formData.rt_rw || !formData.contest_id) {
      setMessage({ type: 'error', text: 'Semua kolom wajib diisi!' });
      return;
    }

    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const res = await axios.post(`${API_BASE}/participants/register`, formData);
      setMessage({ type: 'success', text: res.data.message });
      setFormData({ name: '', age: '', rt_rw: '', contest_id: '' });
      
      // Fire confetti celebration!
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
    } catch (err) {
      console.error(err);
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Terjadi kesalahan saat pendaftaran.'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* Red Navbar */}
      <nav className="bg-brand-red text-white py-4 px-6 md:px-12 flex flex-col md:flex-row justify-between items-center shadow-md z-10">
        <div className="flex items-center space-x-3 mb-4 md:mb-0">
          {/* Flag Icon */}
          <div className="w-10 h-7 bg-white border border-slate-200 flex flex-col rounded overflow-hidden shadow-sm">
            <div className="h-1/2 bg-[#DE2027]"></div>
            <div className="h-1/2 bg-white"></div>
          </div>
          <div>
            <h1 className="font-extrabold text-lg tracking-wider leading-none">LOMBA 17 AGUSTUS</h1>
            <p className="text-xs text-red-100 font-semibold tracking-wide">RT/RW 02/05</p>
          </div>
        </div>
        <div className="flex space-x-6 md:space-x-8 text-sm font-semibold">
          <a href="#beranda" className="hover:text-red-200 transition-colors">Beranda</a>
          <a href="#info-lomba" className="hover:text-red-200 transition-colors">Info Lomba</a>
          <a href="#pendaftaran" className="hover:text-red-200 transition-colors pb-1 border-b-2 border-white">Pendaftaran</a>
          <a href="#kontak" className="hover:text-red-200 transition-colors">Kontak</a>
        </div>
      </nav>

      {/* Hero Section */}
      <section id="beranda" className="relative bg-white pt-12 pb-20 px-6 md:px-12 flex flex-col lg:flex-row items-center justify-between gap-12 overflow-hidden">
        {/* Flag Garlands background decoration */}
        <div className="absolute top-0 left-0 right-0 flex justify-around opacity-20 pointer-events-none">
          {[...Array(10)].map((_, i) => (
            <div key={i} className="w-0 h-0 border-l-[15px] border-l-transparent border-r-[15px] border-r-transparent border-t-[30px] border-t-brand-red transform origin-top rotate-12"></div>
          ))}
        </div>

        {/* Hero Left Content */}
        <div className="flex-1 text-center lg:text-left z-10 max-w-xl">
          <span className="inline-block bg-red-100 text-brand-red font-bold text-xs px-3 py-1.5 rounded-full mb-4 uppercase tracking-wider">
            Dirgahayu Indonesia!
          </span>
          <h2 className="text-4xl md:text-5xl font-black text-slate-800 leading-tight mb-4">
            Pendaftaran Lomba <span className="text-brand-red">17 Agustus</span>
          </h2>
          <p className="text-slate-600 text-lg mb-8 leading-relaxed">
            Ayo daftar dan ikut meriahkan perlombaan di lingkungan kita! Mari pererat tali silaturahmi antar warga RT/RW 02/05 dalam semangat kemerdekaan.
          </p>

          {/* Premium Illustration SVG */}
          <div className="w-full max-w-md mx-auto lg:mx-0 p-4 rounded-2xl bg-gradient-to-tr from-red-50 to-orange-50 border border-red-100 shadow-sm">
            <svg viewBox="0 0 500 350" className="w-full h-auto drop-shadow-md">
              {/* Sky Background */}
              <defs>
                <linearGradient id="skyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#FFF5F5" />
                  <stop offset="100%" stopColor="#FFE3E3" />
                </linearGradient>
              </defs>
              <rect width="500" height="350" rx="15" fill="url(#skyGrad)" />
              
              {/* Flag Pole (Panjat Pinang / Flag) */}
              <line x1="80" y1="80" x2="80" y2="300" stroke="#78350F" strokeWidth="6" strokeLinecap="round" />
              <rect x="77" y="290" width="6" height="15" fill="#451A03" />
              {/* Banner / Flag */}
              <path d="M80 80 L140 80 L150 95 L140 110 L80 110 Z" fill="#DE2027" />
              <path d="M80 110 L140 110 L150 125 L140 140 L80 140 Z" fill="#FFFFFF" stroke="#F1F5F9" strokeWidth="1" />

              {/* Garlands string */}
              <path d="M 0 40 Q 125 100 250 40 Q 375 100 500 40" fill="none" stroke="#DE2027" strokeWidth="2" strokeDasharray="5,5" />
              {/* Garland flags */}
              <polygon points="60,54 75,75 90,58" fill="#DE2027" />
              <polygon points="120,64 135,85 150,68" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="0.5" />
              <polygon points="180,64 195,85 210,68" fill="#DE2027" />
              <polygon points="300,64 315,85 330,68" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="0.5" />
              <polygon points="360,64 375,85 390,68" fill="#DE2027" />
              <polygon points="420,54 435,75 450,58" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="0.5" />

              {/* Sun */}
              <circle cx="430" cy="80" r="30" fill="#FDBA74" opacity="0.8" />
              
              {/* Ground hills */}
              <path d="M0 260 Q 130 220 250 250 T 500 240 L 500 350 L 0 350 Z" fill="#22C55E" />
              <path d="M0 290 Q 180 250 350 280 T 500 280 L 500 350 L 0 350 Z" fill="#15803D" />

              {/* Tug of war children / sack race cartoon characters drawing */}
              {/* Kid 1 - Sack Race */}
              <circle cx="170" cy="220" r="15" fill="#FED7AA" /> {/* Head */}
              <path d="M165 215 A 2 2 0 0 0 169 215" stroke="#000" strokeWidth="1.5" fill="none" /> {/* Eye */}
              <path d="M173 215 A 2 2 0 0 0 177 215" stroke="#000" strokeWidth="1.5" fill="none" />
              <path d="M167 227 Q 170 232 173 227" stroke="#DE2027" strokeWidth="2" fill="none" /> {/* Smile */}
              <path d="M170 200 Q 170 205 160 208" fill="none" stroke="#DE2027" strokeWidth="3" /> {/* Red headband */}
              <rect x="155" y="235" width="30" height="40" rx="5" fill="#DE2027" /> {/* Shirt */}
              {/* Sack */}
              <path d="M150 265 C 150 255, 190 255, 190 265 L 185 315 C 185 320, 155 320, 155 315 Z" fill="#D97706" stroke="#B45309" strokeWidth="2" />
              <path d="M150 265 L 140 260" stroke="#FED7AA" strokeWidth="5" strokeLinecap="round" /> {/* Hand */}
              <path d="M190 265 L 200 260" stroke="#FED7AA" strokeWidth="5" strokeLinecap="round" />

              {/* Kid 2 - Tug of war (Left team) */}
              <circle cx="280" cy="210" r="14" fill="#FED7AA" /> {/* Head */}
              <path d="M275 221 Q 280 225 285 221" stroke="#000" strokeWidth="2" fill="none" />
              <path d="M280 192 Q 280 197 272 200" fill="none" stroke="#DE2027" strokeWidth="3" /> {/* Headband */}
              <path d="M266 224 L 294 224 L 290 265 L 270 265 Z" fill="#DE2027" /> {/* Body */}
              <path d="M266 230 L 245 235" stroke="#FED7AA" strokeWidth="5" strokeLinecap="round" /> {/* Arm pulling */}
              
              {/* Kid 3 - Tug of War (Right team) */}
              <circle cx="370" cy="205" r="14" fill="#FED7AA" /> {/* Head */}
              <path d="M365 216 Q 370 220 375 216" stroke="#000" strokeWidth="2" fill="none" />
              <path d="M370 187 Q 370 192 362 195" fill="none" stroke="#DE2027" strokeWidth="3" />
              <path d="M356 219 L 384 219 L 380 260 L 360 260 Z" fill="#1E293B" /> {/* Body (Blue team) */}
              <path d="M384 225 L 405 230" stroke="#FED7AA" strokeWidth="5" strokeLinecap="round" /> {/* Arm pulling */}

              {/* The Rope */}
              <path d="M 220 240 L 430 240" fill="none" stroke="#E2E8F0" strokeWidth="8" strokeLinecap="round" />
              <path d="M 220 240 L 430 240" fill="none" stroke="#D97706" strokeWidth="4" strokeLinecap="round" strokeDasharray="8,4" />
              {/* Red Ribbon in center of rope */}
              <rect x="323" y="232" width="6" height="16" fill="#DE2027" />
              <polygon points="323,232 315,225 323,225" fill="#DE2027" />
              <polygon points="329,232 337,225 329,225" fill="#DE2027" />
            </svg>
          </div>
        </div>

        {/* Hero Right: Pendaftaran Form */}
        <div id="pendaftaran" className="flex-1 w-full max-w-md z-10">
          <div className="bg-white rounded-3xl shadow-xl p-8 border border-slate-100 relative">
            <div className="absolute top-0 right-0 transform translate-x-3 -translate-y-3 w-16 h-16 bg-red-100 rounded-full flex items-center justify-center -z-10">
              <Trophy className="w-8 h-8 text-brand-red opacity-30" />
            </div>

            <div className="flex items-center space-x-3 mb-6">
              <div className="bg-brand-red text-white p-2.5 rounded-2xl">
                <FileText className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-800">Form Pendaftaran</h3>
                <p className="text-xs text-slate-500 font-medium">Lengkapi data diri Anda di bawah ini</p>
              </div>
            </div>

            {message.text && (
              <div className={`p-4 mb-6 rounded-2xl text-sm font-semibold border ${
                message.type === 'success' 
                  ? 'bg-green-50 text-green-700 border-green-200' 
                  : 'bg-red-50 text-red-700 border-red-200'
              }`}>
                {message.text}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Nama Lengkap</label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-slate-800 placeholder-slate-400 focus:bg-white focus:border-brand-red focus:ring-4 focus:ring-red-100 outline-none transition-all font-medium"
                    placeholder="Masukkan nama lengkap"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Umur (Tahun)</label>
                <div className="relative">
                  <Calendar className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
                  <input
                    type="number"
                    name="age"
                    value={formData.age}
                    onChange={handleChange}
                    min="1"
                    max="100"
                    className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-slate-800 placeholder-slate-400 focus:bg-white focus:border-brand-red focus:ring-4 focus:ring-red-100 outline-none transition-all font-medium"
                    placeholder="Masukkan umur"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">RT / RW</label>
                <div className="relative">
                  <Home className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
                  <input
                    type="text"
                    name="rt_rw"
                    value={formData.rt_rw}
                    onChange={handleChange}
                    className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-slate-800 placeholder-slate-400 focus:bg-white focus:border-brand-red focus:ring-4 focus:ring-red-100 outline-none transition-all font-medium"
                    placeholder="Contoh: 02/05"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Pilih Lomba</label>
                <div className="relative">
                  <Trophy className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
                  <select
                    name="contest_id"
                    value={formData.contest_id}
                    onChange={handleChange}
                    className="w-full pl-12 pr-10 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-slate-800 focus:bg-white focus:border-brand-red focus:ring-4 focus:ring-red-100 outline-none transition-all font-medium appearance-none"
                    required
                  >
                    <option value="">-- Pilih Lomba --</option>
                    {contests.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.category})
                      </option>
                    ))}
                  </select>
                  <div className="absolute right-4 top-1/2 transform -translate-y-1/2 pointer-events-none border-l-4 border-r-4 border-t-4 border-l-transparent border-r-transparent border-t-slate-500 w-0 h-0"></div>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 bg-brand-red hover:bg-brand-red-dark text-white rounded-2xl font-bold flex items-center justify-center space-x-2 shadow-lg shadow-red-200 hover:shadow-red-300 transform active:scale-95 transition-all outline-none cursor-pointer glow-btn disabled:opacity-50"
              >
                <Send className="w-5 h-5" />
                <span>{loading ? 'Mengirim...' : 'Daftar Sekarang'}</span>
              </button>
            </form>

            <div className="flex items-center justify-center space-x-2 mt-6 text-xs text-slate-400 font-semibold">
              <ShieldCheck className="w-4 h-4 text-green-500" />
              <span>Data aman dan hanya digunakan untuk keperluan lomba</span>
            </div>
          </div>
        </div>
      </section>

      {/* Info Lomba Section */}
      <section id="info-lomba" className="py-20 px-6 md:px-12 bg-slate-50">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl font-black text-slate-800 mb-4">Informasi Perlombaan</h2>
          <p className="text-slate-500 font-medium">Daftar lomba kemerdekaan yang dapat diikuti oleh seluruh warga lingkungan RT/RW 02/05</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {contests.map((contest) => (
            <div key={contest.id} className="bg-white p-8 rounded-3xl border border-slate-100 hover:border-red-100 shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all group flex flex-col justify-between">
              <div>
                <span className={`inline-block text-xs font-extrabold px-3 py-1 rounded-full mb-4 ${
                  contest.category === 'Anak-anak'
                    ? 'bg-sky-50 text-sky-600 border border-sky-100'
                    : contest.category === 'Dewasa'
                    ? 'bg-purple-50 text-purple-600 border border-purple-100'
                    : 'bg-emerald-50 text-emerald-600 border border-emerald-100'
                }`}>
                  {contest.category}
                </span>
                <h3 className="text-xl font-bold text-slate-800 mb-3 group-hover:text-brand-red transition-colors">
                  {contest.name}
                </h3>
                <p className="text-slate-500 text-sm leading-relaxed mb-6">
                  {contest.description || 'Tidak ada deskripsi perlombaan.'}
                </p>
              </div>
              <a 
                href="#pendaftaran" 
                onClick={() => setFormData(prev => ({ ...prev, contest_id: contest.id }))}
                className="flex items-center space-x-2 text-sm font-bold text-brand-red hover:text-brand-red-dark transition-colors group/link mt-auto self-start"
              >
                <span>Daftar Sekarang</span>
                <ArrowRight className="w-4 h-4 transform group-hover/link:translate-x-1.5 transition-transform" />
              </a>
            </div>
          ))}
        </div>
      </section>

      {/* Footer / Kontak */}
      <footer id="kontak" className="bg-slate-900 text-slate-400 pt-16 pb-8 px-6 md:px-12 mt-auto">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-10 mb-12">
          <div>
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-8 h-5.5 bg-white border border-slate-800 flex flex-col rounded overflow-hidden shadow-sm">
                <div className="h-1/2 bg-[#DE2027]"></div>
                <div className="h-1/2 bg-white"></div>
              </div>
              <h4 className="text-white font-extrabold text-lg tracking-wider">PANITIA 17 AGUSTUS</h4>
            </div>
            <p className="text-sm leading-relaxed text-slate-500">
              Sekretariat Panitia Pelaksana HUT RI RT/RW 02/05. Bersama kita meriahkan hari lahir kemerdekaan Republik Indonesia yang ke-81!
            </p>
          </div>

          <div>
            <h4 className="text-white font-bold text-base mb-4 tracking-wide uppercase">Hubungi Kami</h4>
            <div className="space-y-3 text-sm">
              <div className="flex items-center space-x-3">
                <Phone className="w-4 h-4 text-brand-red" />
                <span>+62 812-3456-7890 (Pak Budi - Ketua RT)</span>
              </div>
              <div className="flex items-center space-x-3">
                <Mail className="w-4 h-4 text-brand-red" />
                <span>panitia17.rw05@gmail.com</span>
              </div>
              <div className="flex items-center space-x-3">
                <Home className="w-4 h-4 text-brand-red" />
                <span>Pos Rapat RT 02 / RW 05</span>
              </div>
            </div>
          </div>

          <div>
            <h4 className="text-white font-bold text-base mb-4 tracking-wide uppercase">Informasi Tambahan</h4>
            <p className="text-sm leading-relaxed text-slate-500">
              Setiap pendaftar diharapkan melakukan konfirmasi ke ketua RT masing-masing setelah mendaftar online, dan memantau status pendaftaran di grup warga atau pos panitia.
            </p>
          </div>
        </div>

        <div className="max-w-6xl mx-auto border-t border-slate-800 pt-8 flex flex-col md:flex-row justify-between items-center text-xs font-semibold text-slate-500">
          <p>© 2026 Panitia 17 Agustus RT/RW 02/05. All rights reserved.</p>
          <div className="flex space-x-6 mt-4 md:mt-0">
            <a href="#" className="hover:text-white transition-colors">Instagram</a>
            <a href="#" className="hover:text-white transition-colors">Facebook</a>
            <a href="#" className="hover:text-white transition-colors">WhatsApp</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
