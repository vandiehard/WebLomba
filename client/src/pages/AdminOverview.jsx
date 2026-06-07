import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Users, Trophy, CheckCircle, Clock, Search, Filter, FileSpreadsheet, Eye, Trash2, ShieldCheck, ChevronLeft, ChevronRight 
} from 'lucide-react';
import confetti from 'canvas-confetti';

const API_BASE = 'http://localhost:5000/api';

export default function AdminOverview() {
  const [participants, setParticipants] = useState([]);
  const [contests, setContests] = useState([]);
  const [search, setSearch] = useState('');
  const [filterContest, setFilterContest] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [metrics, setMetrics] = useState({
    totalPeserta: 0,
    totalLomba: 0,
    pendaftaran: 0,
    belumVerifikasi: 0
  });

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const token = localStorage.getItem('adminToken');
  const headers = { Authorization: `Bearer ${token}` };

  const loadData = async () => {
    try {
      // Fetch contests
      const contestsRes = await axios.get(`${API_BASE}/contests`);
      setContests(contestsRes.data);

      // Fetch participants (admin, needs auth headers)
      const participantsRes = await axios.get(`${API_BASE}/participants`, { headers });
      const pts = participantsRes.data;
      setParticipants(pts);

      // Calculate metrics
      const verified = pts.filter(p => p.status === 'verified').length;
      const pending = pts.filter(p => p.status === 'pending').length;
      setMetrics({
        totalPeserta: pts.length,
        totalLomba: contestsRes.data.length,
        pendaftaran: verified,
        belumVerifikasi: pending
      });
    } catch (err) {
      console.error('Failed to load data:', err);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleVerify = async (id) => {
    try {
      await axios.put(`${API_BASE}/participants/${id}/verify`, {}, { headers });
      loadData();
      
      // Fire confetti for verification success!
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.8 }
      });
    } catch (err) {
      console.error('Failed to verify participant:', err);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Apakah Anda yakin ingin menghapus peserta "${name}"?`)) {
      return;
    }
    try {
      await axios.delete(`${API_BASE}/participants/${id}`, { headers });
      loadData();
    } catch (err) {
      console.error('Failed to delete participant:', err);
    }
  };

  const handleExportExcel = () => {
    window.open(`${API_BASE}/participants/export?token=${token}`, '_blank');
  };

  // Filter & Search logic
  const filteredParticipants = participants.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) || 
                          p.contest_name.toLowerCase().includes(search.toLowerCase());
    const matchesContest = filterContest === '' || p.contest_id === parseInt(filterContest);
    const matchesStatus = filterStatus === '' || p.status === filterStatus;
    return matchesSearch && matchesContest && matchesStatus;
  });

  // Pagination logic
  const totalPages = Math.ceil(filteredParticipants.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredParticipants.slice(indexOfFirstItem, indexOfLastItem);

  const paginate = (pageNumber) => {
    if (pageNumber > 0 && pageNumber <= totalPages) {
      setCurrentPage(pageNumber);
    }
  };

  return (
    <div className="space-y-8">
      {/* 4 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Peserta */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex items-center space-x-5 hover:shadow-md transition-shadow">
          <div className="bg-red-50 text-brand-red p-4 rounded-2xl">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Total Peserta</p>
            <h3 className="text-2xl font-black text-slate-800 mt-1">{metrics.totalPeserta}</h3>
            <p className="text-xs font-semibold text-slate-400 mt-0.5">Orang terdaftar</p>
          </div>
        </div>

        {/* Total Lomba */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex items-center space-x-5 hover:shadow-md transition-shadow">
          <div className="bg-amber-50 text-amber-600 p-4 rounded-2xl">
            <Trophy className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Total Lomba</p>
            <h3 className="text-2xl font-black text-slate-800 mt-1">{metrics.totalLomba}</h3>
            <p className="text-xs font-semibold text-slate-400 mt-0.5">Jenis kompetisi</p>
          </div>
        </div>

        {/* Pendaftaran Terverifikasi */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex items-center space-x-5 hover:shadow-md transition-shadow">
          <div className="bg-green-50 text-green-600 p-4 rounded-2xl">
            <CheckCircle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Pendaftaran</p>
            <h3 className="text-2xl font-black text-slate-800 mt-1">{metrics.pendaftaran}</h3>
            <p className="text-xs font-semibold text-green-600 mt-0.5">Telah diverifikasi</p>
          </div>
        </div>

        {/* Belum Verifikasi */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex items-center space-x-5 hover:shadow-md transition-shadow">
          <div className="bg-blue-50 text-blue-600 p-4 rounded-2xl">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Belum Verifikasi</p>
            <h3 className="text-2xl font-black text-slate-800 mt-1">{metrics.belumVerifikasi}</h3>
            <p className="text-xs font-semibold text-amber-500 mt-0.5">Butuh konfirmasi</p>
          </div>
        </div>
      </div>

      {/* Data Table Card */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 md:p-8">
        {/* Table Filters header */}
        <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4 mb-6">
          <div className="flex items-center space-x-2.5">
            <Users className="w-5 h-5 text-slate-700" />
            <h3 className="text-lg font-extrabold text-slate-800">Daftar Peserta Lomba</h3>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Search */}
            <div className="relative flex-1 sm:flex-initial min-w-[200px] sm:min-w-[240px]">
              <Search className="absolute left-3.5 top-1/2 transform -translate-y-1/2 text-slate-400 w-4.5 h-4.5" />
              <input
                type="text"
                value={search}
                onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
                placeholder="Cari nama atau lomba..."
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm placeholder-slate-400 focus:bg-white focus:border-brand-red focus:ring-4 focus:ring-red-100 outline-none transition-all font-semibold"
              />
            </div>

            {/* Filter Lomba */}
            <div className="relative">
              <Filter className="absolute left-3.5 top-1/2 transform -translate-y-1/2 text-slate-400 w-4.5 h-4.5" />
              <select
                value={filterContest}
                onChange={(e) => { setFilterContest(e.target.value); setCurrentPage(1); }}
                className="pl-10 pr-8 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm text-slate-700 font-semibold focus:bg-white focus:border-brand-red outline-none transition-all appearance-none"
              >
                <option value="">Semua Lomba</option>
                {contests.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            {/* Filter Status */}
            <select
              value={filterStatus}
              onChange={(e) => { setFilterStatus(e.target.value); setCurrentPage(1); }}
              className="px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm text-slate-700 font-semibold focus:bg-white focus:border-brand-red outline-none transition-all"
            >
              <option value="">Semua Status</option>
              <option value="verified">Verified</option>
              <option value="pending">Pending</option>
            </select>

            {/* Export Excel Button */}
            <button
              onClick={handleExportExcel}
              className="flex items-center space-x-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-bold text-sm shadow-md shadow-emerald-900/10 active:scale-95 transition-all outline-none cursor-pointer"
            >
              <FileSpreadsheet className="w-4.5 h-4.5" />
              <span>Export Excel</span>
            </button>
          </div>
        </div>

        {/* The Table */}
        <div className="overflow-x-auto border border-slate-100 rounded-2xl">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-400 text-xs font-bold uppercase border-b border-slate-100">
                <th className="py-4 px-6 text-center w-12">No</th>
                <th className="py-4 px-6">Nama</th>
                <th className="py-4 px-6 text-center">Umur</th>
                <th className="py-4 px-6 text-center">RT/RW</th>
                <th className="py-4 px-6">Lomba</th>
                <th className="py-4 px-6">Tanggal Daftar</th>
                <th className="py-4 px-6 text-center">Status</th>
                <th className="py-4 px-6 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm font-semibold text-slate-700">
              {currentItems.length > 0 ? (
                currentItems.map((p, idx) => (
                  <tr key={p.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-4 px-6 text-center text-slate-400 font-bold">
                      {indexOfFirstItem + idx + 1}
                    </td>
                    <td className="py-4 px-6 text-slate-900 font-bold">
                      {p.name}
                    </td>
                    <td className="py-4 px-6 text-center">
                      {p.age} Tahun
                    </td>
                    <td className="py-4 px-6 text-center font-mono text-xs">
                      {p.rt_rw}
                    </td>
                    <td className="py-4 px-6 text-slate-900">
                      {p.contest_name}
                    </td>
                    <td className="py-4 px-6 text-slate-400 text-xs font-medium">
                      {new Date(p.created_at).toLocaleString('id-ID', {
                        day: '2-digit', month: '2-digit', year: 'numeric',
                        hour: '2-digit', minute: '2-digit'
                      })}
                    </td>
                    <td className="py-4 px-6 text-center">
                      <span className={`inline-flex items-center space-x-1 px-3 py-1 rounded-full text-xs font-extrabold ${
                        p.status === 'verified' 
                          ? 'bg-green-50 text-green-700 border border-green-100' 
                          : 'bg-amber-50 text-amber-700 border border-amber-100'
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
                          p.status === 'verified' ? 'bg-green-500' : 'bg-amber-500'
                        }`}></span>
                        {p.status === 'verified' ? 'Terverifikasi' : 'Belum Verifikasi'}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center justify-center space-x-2">
                        {p.status === 'pending' && (
                          <button
                            onClick={() => handleVerify(p.id)}
                            title="Verifikasi Peserta"
                            className="p-2 bg-green-50 hover:bg-green-100 text-green-600 rounded-xl transition-colors cursor-pointer"
                          >
                            <ShieldCheck className="w-4.5 h-4.5" />
                          </button>
                        )}
                        <button
                          onClick={() => handleDelete(p.id, p.name)}
                          title="Hapus Peserta"
                          className="p-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4.5 h-4.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" className="py-10 text-center text-slate-400 font-bold">
                    Tidak ada data peserta ditemukan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Table Footer with Pagination matching reference styling */}
        {filteredParticipants.length > 0 && (
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mt-6">
            <span className="text-xs font-bold text-slate-400">
              Menampilkan {indexOfFirstItem + 1} sampai {Math.min(indexOfLastItem, filteredParticipants.length)} dari {filteredParticipants.length} data
            </span>

            {/* Pagination Controls */}
            <div className="flex items-center space-x-1.5">
              <button
                onClick={() => paginate(currentPage - 1)}
                disabled={currentPage === 1}
                className="p-2 bg-slate-50 border border-slate-200 text-slate-600 rounded-xl disabled:opacity-50 hover:bg-slate-100 transition-all cursor-pointer"
              >
                <ChevronLeft className="w-4.5 h-4.5" />
              </button>

              {[...Array(totalPages)].map((_, i) => (
                <button
                  key={i}
                  onClick={() => paginate(i + 1)}
                  className={`w-9.5 h-9.5 flex items-center justify-center text-sm font-bold rounded-xl border transition-all cursor-pointer ${
                    currentPage === i + 1
                      ? 'bg-brand-red border-brand-red text-white'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {i + 1}
                </button>
              ))}

              <button
                onClick={() => paginate(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="p-2 bg-slate-50 border border-slate-200 text-slate-600 rounded-xl disabled:opacity-50 hover:bg-slate-100 transition-all cursor-pointer"
              >
                <ChevronRight className="w-4.5 h-4.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
