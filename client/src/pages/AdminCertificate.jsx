import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Award, Upload, Save, FileDown, CheckCircle2, User, RefreshCw, Move } from 'lucide-react';
import jsPDF from 'jspdf';

const API_BASE = 'http://localhost:5000/api';

export default function AdminCertificate() {
  const [contests, setContests] = useState([]);
  const [selectedContestId, setSelectedContestId] = useState('');
  const [template, setTemplate] = useState(null);
  const [participants, setParticipants] = useState([]);
  
  // Settings state
  const [settings, setSettings] = useState({
    name_x: 400,
    name_y: 300,
    name_font_size: 36,
    name_color: '#DE2027',
    contest_x: 400,
    contest_y: 400,
    contest_font_size: 28,
    contest_color: '#000000'
  });

  const [activeTarget, setActiveTarget] = useState('name'); // 'name' or 'contest'
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  
  // Real dimensions of the template image
  const [realDimensions, setRealDimensions] = useState({ width: 800, height: 600 });
  const previewContainerRef = useRef(null);

  const token = localStorage.getItem('adminToken');
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    // Load contests
    axios.get(`${API_BASE}/contests`)
      .then(res => {
        setContests(res.data);
        if (res.data.length > 0) {
          setSelectedContestId(res.data[0].id);
        }
      })
      .catch(err => console.error('Failed to load contests:', err));
  }, []);

  const loadTemplateAndWinners = async (contestId) => {
    if (!contestId) return;
    try {
      // 1. Fetch template settings
      const templateRes = await axios.get(`${API_BASE}/certificate/template/${contestId}`);
      const tData = templateRes.data;
      setTemplate(tData);
      
      setSettings({
        name_x: tData.name_x,
        name_y: tData.name_y,
        name_font_size: tData.name_font_size,
        name_color: tData.name_color,
        contest_x: tData.contest_x,
        contest_y: tData.contest_y,
        contest_font_size: tData.contest_font_size,
        contest_color: tData.contest_color
      });

      // If image exists, get real dimensions
      if (tData.image_path) {
        const img = new Image();
        img.src = `http://localhost:5000/${tData.image_path}`;
        img.onload = () => {
          setRealDimensions({ width: img.naturalWidth, height: img.naturalHeight });
        };
      }

      // 2. Fetch verified participants for this contest (to print certificate for them)
      const participantsRes = await axios.get(`${API_BASE}/participants?contest_id=${contestId}&status=verified`, { headers });
      setParticipants(participantsRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (selectedContestId) {
      loadTemplateAndWinners(selectedContestId);
    }
  }, [selectedContestId]);

  // Handle uploading background template image
  const handleUploadImage = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('contestId', selectedContestId);
    formData.append('template_image', file);

    setUploading(true);
    setMessage({ type: '', text: '' });

    try {
      const res = await axios.post(`${API_BASE}/certificate/upload-template`, formData, {
        headers: {
          ...headers,
          'Content-Type': 'multipart/form-data'
        }
      });
      setMessage({ type: 'success', text: res.data.message });
      loadTemplateAndWinners(selectedContestId);
    } catch (err) {
      console.error(err);
      setMessage({ type: 'error', text: err.response?.data?.message || 'Gagal mengunggah gambar template' });
    } finally {
      setUploading(false);
    }
  };

  // Click on preview to set coordinates dynamically
  const handlePreviewClick = (e) => {
    if (!previewContainerRef.current || !template?.image_path) return;

    const rect = previewContainerRef.current.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    // Calculate real coordinates based on scaling
    const realX = Math.round((clickX / rect.width) * realDimensions.width);
    const realY = Math.round((clickY / rect.height) * realDimensions.height);

    if (activeTarget === 'name') {
      setSettings(prev => ({ ...prev, name_x: realX, name_y: realY }));
    } else {
      setSettings(prev => ({ ...prev, contest_x: realX, contest_y: realY }));
    }
  };

  const handleSaveSettings = async () => {
    setSaving(true);
    setMessage({ type: '', text: '' });
    try {
      const res = await axios.post(`${API_BASE}/certificate/template/${selectedContestId}`, settings, { headers });
      setMessage({ type: 'success', text: res.data.message });
      loadTemplateAndWinners(selectedContestId);
    } catch (err) {
      console.error(err);
      setMessage({ type: 'error', text: err.response?.data?.message || 'Gagal menyimpan pengaturan' });
    } finally {
      setSaving(false);
    }
  };

  // Generate and Download PDF using jsPDF
  const handleDownloadPDF = (participantName, contestName) => {
    if (!template?.image_path) return;

    const img = new Image();
    img.crossOrigin = 'anonymous'; // Avoid CORS tainted canvas issues
    img.src = `http://localhost:5000/${template.image_path}`;
    
    img.onload = () => {
      // Create PDF landscape matching image size
      const doc = new jsPDF({
        orientation: 'landscape',
        unit: 'px',
        format: [realDimensions.width, realDimensions.height]
      });

      // Draw background image
      doc.addImage(img, 'JPEG', 0, 0, realDimensions.width, realDimensions.height);

      // Write Name
      doc.setFontSize(settings.name_font_size);
      doc.setTextColor(settings.name_color);
      doc.text(participantName, settings.name_x, settings.name_y, { align: 'center' });

      // Write Contest
      doc.setFontSize(settings.contest_font_size);
      doc.setTextColor(settings.contest_color);
      doc.text(contestName, settings.contest_x, settings.contest_y, { align: 'center' });

      // Save PDF
      doc.save(`Sertifikat_${participantName.replace(/\s+/g, '_')}_${contestName.replace(/\s+/g, '_')}.pdf`);
    };
  };

  // Compute scaled positions for UI preview rendering
  const getScaledPosition = (x, y) => {
    if (!previewContainerRef.current) return { left: 0, top: 0 };
    const width = previewContainerRef.current.clientWidth || 600;
    const height = previewContainerRef.current.clientHeight || 450;

    return {
      left: `${(x / realDimensions.width) * width}px`,
      top: `${(y / realDimensions.height) * height}px`
    };
  };

  // Convert HEX color to RGB color for text styles
  const getTextColorStyle = (hex) => ({ color: hex });

  return (
    <div className="space-y-6">
      {/* Contest Selection & Top info */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
        <div className="flex items-center space-x-3.5">
          <div className="bg-red-50 text-brand-red p-3.5 rounded-2xl">
            <Award className="w-5.5 h-5.5" />
          </div>
          <div>
            <h3 className="text-lg font-extrabold text-slate-800">Sertifikat Digital</h3>
            <p className="text-xs text-slate-400 font-semibold mt-0.5">Desain template sertifikat dan unduh hasil cetak</p>
          </div>
        </div>

        <select
          value={selectedContestId}
          onChange={(e) => setSelectedContestId(e.target.value)}
          className="px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm text-slate-700 font-bold focus:bg-white focus:border-brand-red outline-none transition-all min-w-[200px]"
        >
          {contests.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>

      {message.text && (
        <div className={`p-4 rounded-2xl text-sm font-semibold border ${
          message.type === 'success' ? 'bg-green-50 text-green-700 border-green-200' : 'bg-red-50 text-red-700 border-red-200'
        }`}>
          {message.text}
        </div>
      )}

      {/* Main Builder Area */}
      {!template?.image_path ? (
        /* Upload Backdrop State */
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-12 text-center flex flex-col items-center justify-center max-w-xl mx-auto space-y-6">
          <div className="bg-red-50 text-brand-red p-5 rounded-full">
            <Award className="w-10 h-10" />
          </div>
          <div>
            <h4 className="text-xl font-black text-slate-800">Background Sertifikat Belum Diunggah</h4>
            <p className="text-sm text-slate-400 font-semibold mt-2 px-4">
              Silakan unggah file gambar berformat PNG/JPG untuk dijadikan background template sertifikat juara pada lomba ini.
            </p>
          </div>

          <label className="w-full flex items-center justify-center space-x-2 py-4 bg-brand-red hover:bg-brand-red-dark text-white rounded-2xl font-bold shadow-lg shadow-red-200 hover:shadow-red-300 transition-colors cursor-pointer">
            <Upload className="w-5 h-5" />
            <span>{uploading ? 'Mengunggah...' : 'Pilih Gambar Template'}</span>
            <input
              type="file"
              accept="image/*"
              onChange={handleUploadImage}
              className="hidden"
              disabled={uploading}
            />
          </label>
        </div>
      ) : (
        /* Interactive Builder Views */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Controls Column */}
          <div className="lg:col-span-4 space-y-6">
            {/* Coordinates Selector Card */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-5">
              <h4 className="font-extrabold text-sm text-slate-800 uppercase tracking-widest border-b border-slate-100 pb-3">Konfigurasi Teks</h4>
              
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTarget('name')}
                  className={`py-3 rounded-xl font-bold text-xs border transition-all cursor-pointer ${
                    activeTarget === 'name' 
                      ? 'bg-brand-red border-brand-red text-white' 
                      : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  Atur Posisi Nama
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTarget('contest')}
                  className={`py-3 rounded-xl font-bold text-xs border transition-all cursor-pointer ${
                    activeTarget === 'contest' 
                      ? 'bg-brand-red border-brand-red text-white' 
                      : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  Atur Posisi Lomba
                </button>
              </div>

              <div className="bg-slate-50 border border-slate-200 p-3 rounded-2xl text-[11px] font-bold text-slate-500 flex items-center space-x-2">
                <Move className="w-4 h-4 text-brand-red flex-shrink-0" />
                <span>Klik di bagian manapun pada Gambar Preview untuk menempatkan letak teks yang dipilih.</span>
              </div>

              <div className="space-y-4">
                <div className="border-t border-slate-100 pt-4 space-y-3">
                  <h5 className="text-xs font-bold text-slate-700">Teks Nama Juara</h5>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <span className="text-[10px] font-bold text-slate-400">Font Size (px)</span>
                      <input 
                        type="number" 
                        value={settings.name_font_size} 
                        onChange={(e) => setSettings({ ...settings, name_font_size: parseInt(e.target.value) })}
                        className="w-full mt-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold focus:bg-white outline-none"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-slate-400">Warna Text (Hex)</span>
                      <input 
                        type="color" 
                        value={settings.name_color} 
                        onChange={(e) => setSettings({ ...settings, name_color: e.target.value })}
                        className="w-full h-8 mt-1 p-0.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white outline-none cursor-pointer"
                      />
                    </div>
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-4 space-y-3">
                  <h5 className="text-xs font-bold text-slate-700">Teks Kategori Lomba</h5>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <span className="text-[10px] font-bold text-slate-400">Font Size (px)</span>
                      <input 
                        type="number" 
                        value={settings.contest_font_size} 
                        onChange={(e) => setSettings({ ...settings, contest_font_size: parseInt(e.target.value) })}
                        className="w-full mt-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold focus:bg-white outline-none"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-slate-400">Warna Text (Hex)</span>
                      <input 
                        type="color" 
                        value={settings.contest_color} 
                        onChange={(e) => setSettings({ ...settings, contest_color: e.target.value })}
                        className="w-full h-8 mt-1 p-0.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white outline-none cursor-pointer"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex gap-2 border-t border-slate-100 pt-4">
                <label className="flex-1 flex justify-center items-center space-x-1 py-3 border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-2xl text-xs font-bold cursor-pointer transition-colors">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{uploading ? 'Upload...' : 'Ganti Gambar'}</span>
                  <input type="file" accept="image/*" onChange={handleUploadImage} className="hidden" disabled={uploading} />
                </label>

                <button
                  onClick={handleSaveSettings}
                  disabled={saving}
                  className="flex-1 flex justify-center items-center space-x-1.5 py-3 bg-brand-red hover:bg-brand-red-dark text-white rounded-2xl text-xs font-bold shadow-md shadow-red-200 active:scale-95 transition-all outline-none cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{saving ? 'Menyimpan...' : 'Simpan Layout'}</span>
                </button>
              </div>
            </div>

            {/* Print Certificates List */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
              <h4 className="font-extrabold text-sm text-slate-800 uppercase tracking-widest border-b border-slate-100 pb-3">Cetak Sertifikat</h4>
              
              <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                {participants.length > 0 ? (
                  participants.map((p) => (
                    <div key={p.id} className="flex justify-between items-center p-3.5 bg-slate-50 rounded-2xl border border-slate-200/60 hover:bg-slate-100/50 transition-colors">
                      <div className="flex items-center space-x-2.5 truncate">
                        <User className="w-4 h-4 text-slate-400 flex-shrink-0" />
                        <span className="text-xs font-extrabold text-slate-800 truncate">{p.name}</span>
                      </div>

                      <button
                        onClick={() => handleDownloadPDF(p.name, p.contest_name)}
                        className="flex items-center space-x-1 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-[10px] cursor-pointer shadow transition-colors"
                      >
                        <FileDown className="w-3.5 h-3.5" />
                        <span>PDF</span>
                      </button>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-slate-400 font-bold py-6 text-center">
                    Tidak ada peserta terverifikasi untuk mencetak sertifikat.
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Preview Canvas Column */}
          <div className="lg:col-span-8 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
            <h4 className="font-extrabold text-sm text-slate-800 uppercase tracking-widest border-b border-slate-100 pb-3">
              Preview Canvas ({realDimensions.width} x {realDimensions.height} px)
            </h4>

            {/* Render Preview Relative Container */}
            <div 
              ref={previewContainerRef}
              onClick={handlePreviewClick}
              className="relative w-full border border-slate-200 rounded-2xl overflow-hidden cursor-crosshair shadow bg-slate-100 select-none"
              style={{ aspectRatio: `${realDimensions.width}/${realDimensions.height}` }}
            >
              {/* Backdrop image */}
              <img 
                src={`http://localhost:5000/${template.image_path}`} 
                alt="Certificate Template Backdrop"
                className="w-full h-full object-cover pointer-events-none"
              />

              {/* Dynamic Overlay Winner Name */}
              <div 
                className="absolute transform -translate-x-1/2 -translate-y-1/2 font-bold pointer-events-none text-center whitespace-nowrap"
                style={{
                  ...getScaledPosition(settings.name_x, settings.name_y),
                  ...getTextColorStyle(settings.name_color),
                  fontSize: `calc(${settings.name_font_size}px * (100cqw / ${realDimensions.width}))` // scale dynamic font size with container width container query unit
                }}
              >
                [Nama Lengkap Juara]
              </div>

              {/* Dynamic Overlay Contest Category */}
              <div 
                className="absolute transform -translate-x-1/2 -translate-y-1/2 font-bold pointer-events-none text-center whitespace-nowrap"
                style={{
                  ...getScaledPosition(settings.contest_x, settings.contest_y),
                  ...getTextColorStyle(settings.contest_color),
                  fontSize: `calc(${settings.contest_font_size}px * (100cqw / ${realDimensions.width}))`
                }}
              >
                [Nama Perlombaan]
              </div>
            </div>
            
            <div className="flex justify-between items-center text-[10px] font-bold text-slate-400">
              <span>Rasio Tampilan: 100% responsif terhadap ukuran cetak asli.</span>
              <span className="uppercase text-brand-red">
                Target Aktif: {activeTarget === 'name' ? 'Teks Nama Juara' : 'Teks Kategori Lomba'}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
