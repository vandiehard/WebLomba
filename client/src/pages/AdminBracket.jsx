import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { GitFork, Trophy, Shuffle, RefreshCw, AlertCircle, HelpCircle, User, Crown, ChevronRight } from 'lucide-react';
import confetti from 'canvas-confetti';

const API_BASE = 'http://localhost:5000/api';

export default function AdminBracket() {
  const [contests, setContests] = useState([]);
  const [selectedContestId, setSelectedContestId] = useState('');
  const [bracketData, setBracketData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');

  const token = localStorage.getItem('adminToken');
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    // Load contests list
    axios.get(`${API_BASE}/contests`)
      .then(res => {
        setContests(res.data);
        if (res.data.length > 0) {
          setSelectedContestId(res.data[0].id);
        }
      })
      .catch(err => console.error('Failed to load contests:', err));
  }, []);

  const loadBracket = async (contestId) => {
    if (!contestId) return;
    setLoading(true);
    setError('');
    try {
      const res = await axios.get(`${API_BASE}/bracket/${contestId}`);
      setBracketData(res.data);
    } catch (err) {
      console.error(err);
      setError('Gagal mengambil data bagan tanding.');
      setBracketData(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedContestId) {
      loadBracket(selectedContestId);
    }
  }, [selectedContestId]);

  const handleGenerateBracket = async () => {
    if (!selectedContestId) return;
    if (!window.confirm('Mengacak bagan tanding baru akan mereset semua hasil pertandingan saat ini untuk lomba ini. Lanjutkan?')) {
      return;
    }

    setGenerating(true);
    setError('');
    try {
      const res = await axios.post(`${API_BASE}/bracket/generate/${selectedContestId}`, {}, { headers });
      loadBracket(selectedContestId);
      
      confetti({
        particleCount: 80,
        spread: 80,
        origin: { y: 0.6 }
      });
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Gagal menghasilkan bagan tanding.');
    } finally {
      setGenerating(false);
    }
  };

  const handleSelectWinner = async (matchId, winnerId, winnerName) => {
    if (!window.confirm(`Simpan "${winnerName}" sebagai pemenang pertandingan ini?`)) {
      return;
    }

    try {
      await axios.put(`${API_BASE}/bracket/match/${matchId}/winner`, { winnerId }, { headers });
      loadBracket(selectedContestId);
      
      confetti({
        particleCount: 40,
        spread: 50,
        origin: { y: 0.8 }
      });
    } catch (err) {
      console.error('Failed to select winner:', err);
      alert(err.response?.data?.message || 'Gagal menyimpan pemenang');
    }
  };

  // Group matches by round for bracket columns
  const getRounds = () => {
    if (!bracketData || !bracketData.matches) return [];
    
    // Find total rounds
    const roundsMap = {};
    bracketData.matches.forEach(match => {
      if (!roundsMap[match.round]) {
        roundsMap[match.round] = [];
      }
      roundsMap[match.round].push(match);
    });

    return Object.keys(roundsMap).sort((a, b) => a - b).map(r => ({
      roundNum: parseInt(r),
      matches: roundsMap[r].sort((a, b) => a.match_number - b.match_number)
    }));
  };

  const rounds = getRounds();

  return (
    <div className="space-y-6">
      {/* Selection Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
        <div className="flex items-center space-x-3.5">
          <div className="bg-red-50 text-brand-red p-3.5 rounded-2xl">
            <GitFork className="w-5.5 h-5.5" />
          </div>
          <div>
            <h3 className="text-lg font-extrabold text-slate-800">Bagan Lomba</h3>
            <p className="text-xs text-slate-400 font-semibold mt-0.5">Atur jadwal dan pemenang babak penyisihan</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={selectedContestId}
            onChange={(e) => setSelectedContestId(e.target.value)}
            className="px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm text-slate-700 font-bold focus:bg-white focus:border-brand-red outline-none transition-all min-w-[200px]"
          >
            {contests.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>

          {bracketData && bracketData.matches && bracketData.matches.length > 0 && (
            <button
              onClick={handleGenerateBracket}
              disabled={generating}
              className="flex items-center space-x-2 px-5 py-3 bg-brand-red hover:bg-brand-red-dark text-white rounded-2xl font-bold text-sm shadow-lg shadow-red-200 hover:shadow-red-300 active:scale-95 transition-all outline-none cursor-pointer disabled:opacity-50"
            >
              <Shuffle className="w-4 h-4" />
              <span>Acak Ulang</span>
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 text-sm font-semibold rounded-2xl flex items-center space-x-2.5">
          <AlertCircle className="w-5 h-5" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="bg-white py-24 text-center rounded-3xl border border-slate-200 text-slate-400 font-bold flex flex-col items-center justify-center space-y-3">
          <RefreshCw className="w-10 h-10 animate-spin text-brand-red" />
          <span>Memuat bagan tanding...</span>
        </div>
      ) : bracketData && bracketData.matches && bracketData.matches.length > 0 ? (
        /* Tournament Bracket Layout */
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm overflow-x-auto min-h-[500px]">
          <div className="flex space-x-12 pb-6 min-w-[800px] justify-start items-center">
            {rounds.map((round, rIndex) => (
              <div 
                key={round.roundNum} 
                className="flex flex-col justify-around h-[480px] w-64 flex-shrink-0"
              >
                {/* Round Header */}
                <div className="text-center mb-4 pb-2 border-b border-slate-100">
                  <h4 className="font-extrabold text-sm text-slate-800 uppercase tracking-widest">
                    {round.roundNum === rounds.length ? 'Final' : `Babak ${round.roundNum}`}
                  </h4>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">
                    {round.matches.length} Pertandingan
                  </p>
                </div>

                {/* Round Matches List */}
                <div className="flex-1 flex flex-col justify-around">
                  {round.matches.map((match) => {
                    const hasBothPlayers = match.player1_id && match.player2_id;
                    const isCompleted = match.winner_id !== null;

                    return (
                      <div 
                        key={match.id} 
                        className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 shadow-sm relative group/match flex flex-col justify-between space-y-2.5"
                      >
                        {/* Match Indicator Label */}
                        <span className="absolute -top-2.5 left-4 px-2 py-0.5 bg-slate-200 text-slate-500 font-extrabold text-[8px] rounded-md tracking-wider border border-slate-300 uppercase">
                          Laga #{match.match_number}
                        </span>

                        {/* Player 1 */}
                        <div 
                          onClick={() => {
                            if (!isCompleted && hasBothPlayers) {
                              handleSelectWinner(match.id, match.player1_id, match.player1_name);
                            }
                          }}
                          className={`flex justify-between items-center px-3 py-2 rounded-xl border transition-all ${
                            isCompleted 
                              ? match.winner_id === match.player1_id 
                                ? 'bg-green-50 border-green-200 text-green-800 font-bold' 
                                : 'bg-slate-100 border-transparent text-slate-400 line-through'
                              : hasBothPlayers
                              ? 'bg-white border-slate-100 hover:border-brand-red cursor-pointer'
                              : 'bg-slate-100/60 border-dashed border-slate-200 text-slate-400'
                          }`}
                        >
                          <div className="flex items-center space-x-2 truncate">
                            <User className={`w-3.5 h-3.5 flex-shrink-0 ${
                              isCompleted && match.winner_id === match.player1_id ? 'text-green-600' : 'text-slate-400'
                            }`} />
                            <span className="truncate text-xs">
                              {match.player1_name || (match.player1_from_match_id ? 'Pemenang Laga #' + match.player1_from_match_id : 'TBD')}
                            </span>
                          </div>
                          {isCompleted && match.winner_id === match.player1_id && (
                            <Crown className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" />
                          )}
                          {!isCompleted && hasBothPlayers && (
                            <span className="text-[10px] text-brand-red opacity-0 group-hover/match:opacity-100 font-extrabold flex items-center transition-opacity">
                              Pilih <ChevronRight className="w-3 h-3" />
                            </span>
                          )}
                        </div>

                        {/* Divider */}
                        <div className="flex items-center justify-center my-1">
                          <span className="text-[9px] font-extrabold text-slate-400 uppercase tracking-widest bg-slate-200/80 px-2 py-0.5 rounded-full">VS</span>
                        </div>

                        {/* Player 2 */}
                        <div 
                          onClick={() => {
                            if (!isCompleted && hasBothPlayers) {
                              handleSelectWinner(match.id, match.player2_id, match.player2_name);
                            }
                          }}
                          className={`flex justify-between items-center px-3 py-2 rounded-xl border transition-all ${
                            isCompleted 
                              ? match.winner_id === match.player2_id 
                                ? 'bg-green-50 border-green-200 text-green-800 font-bold' 
                                : 'bg-slate-100 border-transparent text-slate-400 line-through'
                              : hasBothPlayers
                              ? 'bg-white border-slate-100 hover:border-brand-red cursor-pointer'
                              : match.player1_id && !match.player2_id && match.round === 1
                              ? 'bg-amber-50 border-amber-200 text-amber-700 font-bold' // BYE case
                              : 'bg-slate-100/60 border-dashed border-slate-200 text-slate-400'
                          }`}
                        >
                          <div className="flex items-center space-x-2 truncate">
                            <User className={`w-3.5 h-3.5 flex-shrink-0 ${
                              isCompleted && match.winner_id === match.player2_id ? 'text-green-600' : 'text-slate-400'
                            }`} />
                            <span className="truncate text-xs">
                              {match.player2_name || (
                                match.player1_id && !match.player2_id && match.round === 1 
                                  ? 'BYE (Lolos otomatis)' 
                                  : match.player2_from_match_id 
                                  ? 'Pemenang Laga #' + match.player2_from_match_id 
                                  : 'TBD'
                              )}
                            </span>
                          </div>
                          {isCompleted && match.winner_id === match.player2_id && (
                            <Crown className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" />
                          )}
                          {!isCompleted && hasBothPlayers && (
                            <span className="text-[10px] text-brand-red opacity-0 group-hover/match:opacity-100 font-extrabold flex items-center transition-opacity">
                              Pilih <ChevronRight className="w-3 h-3" />
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}

            {/* Display final winner badge */}
            {rounds.length > 0 && (
              <div className="flex flex-col justify-center items-center w-64 flex-shrink-0 h-[480px]">
                <div className="bg-gradient-to-tr from-amber-500 to-yellow-400 text-white rounded-3xl p-6 shadow-xl border-4 border-white text-center flex flex-col items-center space-y-3.5 glow-btn w-56 transform hover:scale-105 transition-transform">
                  <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
                    <Trophy className="w-9 h-9" />
                  </div>
                  <div>
                    <h5 className="font-extrabold text-xs uppercase tracking-widest text-amber-100">Juara 1</h5>
                    <h4 className="font-black text-lg truncate w-44 mt-0.5">
                      {bracketData.matches.find(m => m.round === rounds.length)?.winner_name || 'Menunggu Final'}
                    </h4>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Empty Bracket state */
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-12 text-center flex flex-col items-center justify-center max-w-xl mx-auto space-y-6">
          <div className="bg-red-50 text-brand-red p-5 rounded-full">
            <GitFork className="w-10 h-10" />
          </div>
          <div>
            <h4 className="text-xl font-black text-slate-800">Bagan Tanding Belum Dibuat</h4>
            <p className="text-sm text-slate-400 font-semibold mt-2 px-4">
              Bagan tanding acak otomatis akan membagi seluruh peserta yang berstatus **Terverifikasi** ke dalam pohon turnamen sistem gugur.
            </p>
          </div>
          <div className="bg-slate-50 border border-slate-200 p-4 rounded-2xl text-left w-full text-xs text-slate-500 space-y-1.5 font-semibold">
            <p className="font-bold text-slate-700">Syarat pembuatan bagan:</p>
            <p className="flex items-center space-x-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
              <span>Minimal ada 2 peserta terdaftar yang statusnya **Terverifikasi**.</span>
            </p>
            <p className="flex items-center space-x-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
              <span>Jumlah peserta ganjil otomatis ditangani dengan sistem **BYE**.</span>
            </p>
          </div>
          <button
            onClick={handleGenerateBracket}
            disabled={generating || (bracketData && bracketData.participantsCount < 2)}
            className="w-full flex items-center justify-center space-x-2.5 py-4 bg-brand-red hover:bg-brand-red-dark text-white rounded-2xl font-bold shadow-lg shadow-red-200 hover:shadow-red-300 transition-colors cursor-pointer disabled:opacity-40"
          >
            <Shuffle className="w-5 h-5 animate-pulse" />
            <span>{generating ? 'Mengacak Bagan...' : `Acak & Buat Bagan (${bracketData ? bracketData.participantsCount : 0} Peserta)`}</span>
          </button>
        </div>
      )}
    </div>
  );
}
