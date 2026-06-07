import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { 
  LayoutDashboard, Users, Trophy, GitFork, Award, LogOut, Menu, User, ShieldAlert 
} from 'lucide-react';
import AdminOverview from './AdminOverview';
import AdminLomba from './AdminLomba';
import AdminBracket from './AdminBracket';
import AdminCertificate from './AdminCertificate';

const API_BASE = 'http://localhost:5000/api';

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('overview');
  const [adminUser, setAdminUser] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const navigate = useNavigate();

  // Validate session on load
  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    const userStr = localStorage.getItem('adminUser');
    
    if (!token || !userStr) {
      navigate('/admin/login');
      return;
    }

    setAdminUser(JSON.parse(userStr));

    // Verify token validity with backend
    axios.get(`${API_BASE}/auth/me`, {
      headers: { Authorization: `Bearer ${token}` }
    }).catch(err => {
      console.error('Session validation failed:', err);
      localStorage.removeItem('adminToken');
      localStorage.removeItem('adminUser');
      navigate('/admin/login');
    });
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminUser');
    navigate('/admin/login');
  };

  if (!adminUser) return null;

  return (
    <div className="min-h-screen bg-slate-100 flex font-sans">
      {/* Sidebar - Dark theme matching reference screenshot */}
      <aside className={`bg-[#1E293B] text-slate-300 w-64 fixed inset-y-0 left-0 z-30 transform ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      } lg:translate-x-0 lg:static transition-transform duration-300 flex flex-col justify-between border-r border-slate-800`}>
        
        <div>
          {/* Logo Section */}
          <div className="bg-brand-red py-5 px-6 flex items-center space-x-3 shadow-md">
            <div className="w-8 h-5.5 bg-white border border-slate-700 flex flex-col rounded overflow-hidden shadow-sm">
              <div className="h-1/2 bg-[#DE2027]"></div>
              <div className="h-1/2 bg-white"></div>
            </div>
            <div>
              <h1 className="font-extrabold text-sm tracking-widest text-white leading-none">PANITIA LOMBA</h1>
              <p className="text-[10px] text-red-100 font-bold tracking-wider">RT/RW 02/05</p>
            </div>
          </div>

          {/* User Profile */}
          <div className="p-6 border-b border-slate-800 flex items-center space-x-3">
            <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center border-2 border-slate-600 text-white font-bold">
              {adminUser.username.substring(0, 2).toUpperCase()}
            </div>
            <div>
              <p className="text-sm font-bold text-white capitalize">{adminUser.username}</p>
              <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Panitia Utama</p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="p-4 space-y-1.5">
            <button
              onClick={() => setActiveTab('overview')}
              className={`w-full flex items-center space-x-3.5 px-4 py-3.5 rounded-2xl text-sm font-semibold transition-all cursor-pointer ${
                activeTab === 'overview' 
                  ? 'bg-brand-red text-white shadow-md shadow-red-950/20' 
                  : 'hover:bg-slate-800 hover:text-white'
              }`}
            >
              <LayoutDashboard className="w-5 h-5" />
              <span>Dashboard</span>
            </button>

            <button
              onClick={() => setActiveTab('lomba')}
              className={`w-full flex items-center space-x-3.5 px-4 py-3.5 rounded-2xl text-sm font-semibold transition-all cursor-pointer ${
                activeTab === 'lomba' 
                  ? 'bg-brand-red text-white shadow-md shadow-red-950/20' 
                  : 'hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Trophy className="w-5 h-5" />
              <span>Kelola Lomba</span>
            </button>

            <button
              onClick={() => setActiveTab('bracket')}
              className={`w-full flex items-center space-x-3.5 px-4 py-3.5 rounded-2xl text-sm font-semibold transition-all cursor-pointer ${
                activeTab === 'bracket' 
                  ? 'bg-brand-red text-white shadow-md shadow-red-950/20' 
                  : 'hover:bg-slate-800 hover:text-white'
              }`}
            >
              <GitFork className="w-5 h-5" />
              <span>Bagan Tanding</span>
            </button>

            <button
              onClick={() => setActiveTab('certificate')}
              className={`w-full flex items-center space-x-3.5 px-4 py-3.5 rounded-2xl text-sm font-semibold transition-all cursor-pointer ${
                activeTab === 'certificate' 
                  ? 'bg-brand-red text-white shadow-md shadow-red-950/20' 
                  : 'hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Award className="w-5 h-5" />
              <span>Sertifikat Juara</span>
            </button>
          </nav>
        </div>

        {/* Logout Section */}
        <div className="p-4 border-t border-slate-800">
          <button
            onClick={handleLogout}
            className="w-full flex items-center space-x-3.5 px-4 py-3.5 rounded-2xl text-sm font-semibold text-slate-400 hover:bg-red-500/10 hover:text-red-400 transition-all cursor-pointer"
          >
            <LogOut className="w-5 h-5" />
            <span>Keluar Sesi</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {/* Top Navbar */}
        <header className="bg-white border-b border-slate-200 py-4 px-6 md:px-8 flex justify-between items-center shadow-sm">
          <div className="flex items-center space-x-4">
            <button 
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg lg:hidden"
            >
              <Menu className="w-6 h-6" />
            </button>
            <h2 className="text-xl font-extrabold text-slate-800 tracking-wide capitalize">
              {activeTab === 'overview' && 'Dashboard Overview'}
              {activeTab === 'lomba' && 'Kelola Kompetisi'}
              {activeTab === 'bracket' && 'Bagan Tanding Eliminasi Tunggal'}
              {activeTab === 'certificate' && 'Pembuat Sertifikat Juara'}
            </h2>
          </div>

          <div className="flex items-center space-x-3 text-sm font-bold text-slate-700 bg-slate-50 border border-slate-200 px-4 py-2 rounded-2xl">
            <User className="w-4 h-4 text-brand-red" />
            <span className="capitalize">{adminUser.username}</span>
          </div>
        </header>

        {/* Panel Content */}
        <main className="p-6 md:p-8 flex-1">
          {activeTab === 'overview' && <AdminOverview />}
          {activeTab === 'lomba' && <AdminLomba />}
          {activeTab === 'bracket' && <AdminBracket />}
          {activeTab === 'certificate' && <AdminCertificate />}
        </main>
      </div>
    </div>
  );
}
