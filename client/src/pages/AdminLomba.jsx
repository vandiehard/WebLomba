import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Trophy, Plus, Edit2, Trash2, X, FileText, FolderOpen } from 'lucide-react';

const API_BASE = 'http://localhost:5000/api';

export default function AdminLomba() {
  const [contests, setContests] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState({ id: null, name: '', description: '', category: 'Umum' });
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const token = localStorage.getItem('adminToken');
  const headers = { Authorization: `Bearer ${token}` };

  const loadContests = async () => {
    try {
      const res = await axios.get(`${API_BASE}/contests`);
      setContests(res.data);
    } catch (err) {
      console.error('Failed to load contests:', err);
    }
  };

  useEffect(() => {
    loadContests();
  }, []);

  const handleOpenAdd = () => {
    setFormData({ id: null, name: '', description: '', category: 'Umum' });
    setErrorMessage('');
    setModalOpen(true);
  };

  const handleOpenEdit = (contest) => {
    setFormData({
      id: contest.id,
      name: contest.name,
      description: contest.description || '',
      category: contest.category
    });
    setErrorMessage('');
    setModalOpen(true);
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Menghapus lomba "${name}" juga akan menghapus data pendaftar dan bagan tanding yang berkaitan. Lanjutkan?`)) {
      return;
    }

    try {
      await axios.delete(`${API_BASE}/contests/${id}`, { headers });
      loadContests();
    } catch (err) {
      console.error('Failed to delete contest:', err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.category) {
      setErrorMessage('Nama lomba dan Kategori wajib diisi');
      return;
    }

    setLoading(true);
    setErrorMessage('');

    try {
      if (formData.id) {
        // Edit Contest
        await axios.put(`${API_BASE}/contests/${formData.id}`, formData, { headers });
      } else {
        // Add Contest
        await axios.post(`${API_BASE}/contests`, formData, { headers });
      }
      setModalOpen(false);
      loadContests();
    } catch (err) {
      console.error(err);
      setErrorMessage(err.response?.data?.message || 'Gagal menyimpan data lomba.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex justify-between items-center bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
        <div className="flex items-center space-x-3.5">
          <div className="bg-red-50 text-brand-red p-3.5 rounded-2xl">
            <Trophy className="w-5.5 h-5.5" />
          </div>
          <div>
            <h3 className="text-lg font-extrabold text-slate-800">Manajemen Lomba</h3>
            <p className="text-xs text-slate-400 font-semibold mt-0.5">Tambah atau perbarui jenis lomba kemerdekaan</p>
          </div>
        </div>

        <button
          onClick={handleOpenAdd}
          className="flex items-center space-x-2 px-5 py-3 bg-brand-red hover:bg-brand-red-dark text-white rounded-2xl font-bold text-sm shadow-lg shadow-red-200 hover:shadow-red-300 transform active:scale-95 transition-all outline-none cursor-pointer"
        >
          <Plus className="w-4.5 h-4.5" />
          <span>Tambah Lomba</span>
        </button>
      </div>

      {/* Grid Contests */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {contests.length > 0 ? (
          contests.map((contest) => (
            <div key={contest.id} className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 hover:shadow-md transition-shadow flex flex-col justify-between h-56">
              <div>
                <div className="flex justify-between items-start">
                  <span className={`inline-block text-xs font-extrabold px-3 py-1 rounded-full ${
                    contest.category === 'Anak-anak'
                      ? 'bg-sky-50 text-sky-600 border border-sky-100'
                      : contest.category === 'Dewasa'
                      ? 'bg-purple-50 text-purple-600 border border-purple-100'
                      : 'bg-emerald-50 text-emerald-600 border border-emerald-100'
                  }`}>
                    {contest.category}
                  </span>
                  <div className="flex space-x-1">
                    <button
                      onClick={() => handleOpenEdit(contest)}
                      className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-xl transition-all cursor-pointer"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(contest.id, contest.name)}
                      className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <h4 className="text-lg font-black text-slate-800 mt-4 leading-tight">
                  {contest.name}
                </h4>
                <p className="text-slate-400 text-xs font-bold tracking-wide mt-1">ID Lomba: #{contest.id}</p>
                
                <p className="text-slate-500 text-sm leading-relaxed mt-3 line-clamp-2">
                  {contest.description || 'Tidak ada deskripsi perlombaan.'}
                </p>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full bg-white py-12 text-center rounded-3xl border border-slate-200 text-slate-400 font-bold flex flex-col items-center justify-center space-y-3">
            <FolderOpen className="w-10 h-10 text-slate-300" />
            <span>Belum ada lomba terdaftar.</span>
          </div>
        )}
      </div>

      {/* CRUD Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-100 w-full max-w-lg overflow-hidden transform transition-all">
            {/* Modal Header */}
            <div className="bg-slate-50 border-b border-slate-100 py-5 px-6 flex justify-between items-center">
              <div className="flex items-center space-x-2.5">
                <FileText className="w-5 h-5 text-brand-red" />
                <h3 className="font-extrabold text-slate-800 text-base">
                  {formData.id ? 'Perbarui Data Lomba' : 'Tambah Lomba Baru'}
                </h3>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              {errorMessage && (
                <div className="p-3.5 bg-red-50 border border-red-150 text-red-700 text-sm font-semibold rounded-2xl">
                  {errorMessage}
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Nama Lomba</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Contoh: Makan Kerupuk"
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm placeholder-slate-400 focus:bg-white focus:border-brand-red focus:ring-4 focus:ring-red-100 outline-none transition-all font-semibold"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Kategori Umur</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm text-slate-700 font-semibold focus:bg-white focus:border-brand-red outline-none transition-all"
                  required
                >
                  <option value="Anak-anak">Anak-anak</option>
                  <option value="Dewasa">Dewasa</option>
                  <option value="Umum">Umum</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Deskripsi Perlombaan</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Keterangan cara bermain, lokasi, dll."
                  rows="4"
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm placeholder-slate-400 focus:bg-white focus:border-brand-red focus:ring-4 focus:ring-red-100 outline-none transition-all font-semibold resize-none"
                />
              </div>

              {/* Modal Footer Buttons */}
              <div className="flex space-x-3 pt-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-2xl text-sm transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 py-3 bg-brand-red hover:bg-brand-red-dark text-white font-bold rounded-2xl text-sm shadow-md shadow-red-200 transition-colors cursor-pointer"
                >
                  {loading ? 'Menyimpan...' : 'Simpan Lomba'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
