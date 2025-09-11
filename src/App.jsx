import React, { useState, useMemo, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Flag, Trophy, Users, Download, RotateCcw, ChevronLeft, ChevronRight, 
  Eye, Send, Star, Crown, Medal, Award, Calendar, User, Lock, LogIn,
  BarChart3, CheckCircle, Clock, Cloud, CloudOff, Wifi
} from 'lucide-react';
import { saveJuryMark, getAllJuryMarks } from './firebase.js';
import { getFirestore, collection, onSnapshot } from 'firebase/firestore';
import { app } from './firebase.js';
import Confetti from 'react-confetti';

const PESERTA = [
  { id: 1, blok: 'Bukit Besar', nama: 'Nur Aqilah' },
  { id: 2, blok: 'Ulu Belitong', nama: 'Mastura' },
  { id: 3, blok: 'Serting Hilir', nama: 'Ahmad Fahim' },
  { id: 4, blok: 'BMC', nama: 'Mohamad Amin' },
  { id: 5, blok: 'A1', nama: 'Nur Asrah Balqis' },
  { id: 6, blok: 'B1/C1', nama: 'Muhammad Faiz' },
  { id: 7, blok: 'A', nama: 'Syafiza' },
  { id: 8, blok: 'B', nama: 'Raya' },
  { id: 9, blok: 'D/E', nama: 'Mazlina' },
  { id: 10, blok: 'F', nama: 'Norimah' },
  { id: 11, blok: 'G', nama: 'Nur Athirah' },
  { id: 12, blok: 'H', nama: 'Nur Azila' },
  { id: 13, blok: 'I', nama: 'Nurul Mastura Idayu' }
];

const KRITERIA = [
  { key: 'kreativiti', label: 'Kreativiti & Keaslian', berat: 0.50, icon: Star },
  { key: 'tema', label: 'Kesesuaian Tema Merdeka', berat: 0.20, icon: Flag },
  { key: 'gaya', label: 'Persembahan & Gaya', berat: 0.20, icon: Trophy },
  { key: 'kemasan', label: 'Kekemasan & Kemasan', berat: 0.10, icon: Award }
];

const ADMIN = { nama: 'admin', katalaluan: 'merdeka2025' };

const MalaysianFlag = () => (
  <div className="w-8 h-6 border border-gray-300 overflow-hidden rounded-sm">
    <div className="w-full h-1 bg-red-600"></div>
    <div className="w-full h-1 bg-white"></div>
    <div className="w-full h-1 bg-red-600"></div>
    <div className="w-full h-1 bg-white"></div>
    <div className="w-full h-1 bg-red-600"></div>
    <div className="w-full h-1 bg-blue-900"></div>
  </div>
);

export default function SistemPemarkahan() {
  // Firebase connection status
  const [firebaseOnline, setFirebaseOnline] = useState(true);

  // Check Firestore connectivity
  useEffect(() => {
    let unsubscribe;
    try {
      const db = getFirestore(app);
      unsubscribe = onSnapshot(collection(db, 'jury_marks'), {
        next: () => setFirebaseOnline(true),
        error: () => setFirebaseOnline(false)
      });
    } catch {
      setFirebaseOnline(false);
    }
    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, []);
  
  // Load data from localStorage
  const [markah, setMarkah] = useState(() => {
    try {
      const saved = localStorage.getItem('markahJuri');
      return saved ? JSON.parse(saved) : {};
    } catch (error) {
      return {};
    }
  });

  const [submitted, setSubmitted] = useState(() => {
    try {
      const saved = localStorage.getItem('submittedJuri');
      return saved ? JSON.parse(saved) : {};
    } catch (error) {
      return {};
    }
  });

  const [peranan, setPeranan] = useState(null);
  const [namaLogin, setNamaLogin] = useState('');
  const [katalaluan, setKatalaluan] = useState('');
  const [indeks, setIndeks] = useState(0);
  const [papar, setPapar] = useState('nama');
  const [loginError, setLoginError] = useState('');
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [showConfirmSubmit, setShowConfirmSubmit] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [dihantarRankingOpen, setDihantarRankingOpen] = useState(true);
  const [exportNotice, setExportNotice] = useState('');
  const exportTimerRef = useRef(null);
  // UI helpers for mobile positioning
  const [navbarAtBottom, setNavbarAtBottom] = useState(false);
  const [contentAtBottom, setContentAtBottom] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  // Robust scroll-to-top helper: prefer the main app container if present (mobile sheet layouts), fallback to window
  function scrollToTop() {
    try {
      const appMain = document.querySelector('.app-main');
      if (appMain && typeof appMain.scrollTo === 'function') {
        appMain.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
    } catch (e) {}
    try {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (e) {
      try { document.documentElement.scrollTop = 0; document.body.scrollTop = 0; } catch (e) {}
    }
  }

  // Helper: calculate total score for a peserta
  function kiraJumlah(obj) {
    if (!obj) return null;
    let jumlah = 0;
    KRITERIA.forEach(k => {
      const v = typeof obj[k.key] === 'number' ? obj[k.key] : 0;
      jumlah += v * k.berat;
    });
    return jumlah;
  }

  // Helper: get keputusan for a specific juri
  function keputusanIkutJuri(juri) {
    return PESERTA.map(p => {
      const skor = markah[juri] && markah[juri][p.id] ? kiraJumlah(markah[juri][p.id]) : null;
      return { ...p, skor };
    });
  }

  // Helper: get current progress for juri
  function getCurrentProgress() {
    const dinilai = keputusanIkutJuri(juri).filter(r => r.skor !== null).length;
    return (dinilai / PESERTA.length) * 100;
  }

  // Helper: get combined ranking (all juri)
  const keputusanGabungan = useMemo(() => {
    return PESERTA.map(p => {
      let total = 0, count = 0;
      Object.keys(markah).forEach(juri => {
        const skor = markah[juri] && markah[juri][p.id] ? kiraJumlah(markah[juri][p.id]) : null;
        if (skor !== null) {
          total += skor;
          count++;
        }
      });
      return { ...p, skor: count > 0 ? total / count : null };
    }).sort((a, b) => (b.skor || 0) - (a.skor || 0));
  }, [markah]);

  // Save to localStorage whenever data changes
  useEffect(() => {
    localStorage.setItem('markahJuri', JSON.stringify(markah));
  }, [markah]);

  useEffect(() => {
    localStorage.setItem('submittedJuri', JSON.stringify(submitted));
  }, [submitted]);

  // Firestore sync for jury
  useEffect(() => {
    if (peranan === 'juri' && namaLogin) {
      saveJuryMark(namaLogin, markah[namaLogin] || {}, submitted[namaLogin] || false);
    }
  }, [markah, submitted, peranan, namaLogin]);

  // Firestore real-time sync for admin
  useEffect(() => {
    let unsubscribe;
    if (peranan === 'admin') {
      const db = getFirestore(app);
      unsubscribe = onSnapshot(collection(db, 'jury_marks'), (snapshot) => {
        const newMarkah = {};
        const newSubmitted = {};
        snapshot.forEach(doc => {
          const data = doc.data();
          newMarkah[doc.id] = data.markah || {};
          newSubmitted[doc.id] = data.submitted || false;
        });
        setMarkah(newMarkah);
        setSubmitted(newSubmitted);
      });
    }
    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [peranan]);

  // Apply body classes when mobile position toggles change so CSS can adapt globally
  useEffect(() => {
    try {
      if (navbarAtBottom) document.body.classList.add('navbar-bottom-active');
      else document.body.classList.remove('navbar-bottom-active');
    } catch (e) {}
  }, [navbarAtBottom]);

  useEffect(() => {
    try {
      if (contentAtBottom) document.body.classList.add('content-bottom-active');
      else document.body.classList.remove('content-bottom-active');
    } catch (e) {}
  }, [contentAtBottom]);

  // Firestore sync for admin
  useEffect(() => {
    async function loadAdminData() {
      if (peranan === 'admin') {
        const all = await getAllJuryMarks();
        // Merge Firestore data into local state
        const newMarkah = {};
        const newSubmitted = {};
        Object.entries(all).forEach(([juri, data]) => {
          newMarkah[juri] = data.markah || {};
          newSubmitted[juri] = data.submitted || false;
        });
        setMarkah(newMarkah);
        setSubmitted(newSubmitted);
      }
    }
    loadAdminData();
  }, [peranan]);

  // Admin: download CSV of all marks
  function muatTurunCSV() {
  setExportNotice && setExportNotice('Muat turun semua markah...');
  if (exportTimerRef && exportTimerRef.current) clearTimeout(exportTimerRef.current);
  exportTimerRef.current = setTimeout(() => setExportNotice(''), 2500);
    const rows = [];
    const headers = ['Juri', 'Peserta ID', 'Nama Peserta', ...KRITERIA.map(k => k.label), 'Jumlah'];
    rows.push(headers.join(','));
    Object.entries(markah).forEach(([juri, data]) => {
      Object.entries(data).forEach(([pid, nilaiObj]) => {
        const peserta = PESERTA.find(p => p.id === Number(pid)) || { nama: pid };
        const vals = KRITERIA.map(k => (nilaiObj && nilaiObj[k.key] !== undefined) ? nilaiObj[k.key] : '');
        const jumlah = kiraJumlah(nilaiObj) || '';
        rows.push([juri, pid, '"' + peserta.nama + '"', ...vals, jumlah].join(','));
      });
    });
    const csv = rows.join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'jury_marks.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  // Admin: download overall ranking CSV (average scores per peserta)
  function muatTurunRankingKeseluruhan() {
  setExportNotice && setExportNotice('Muat turun ranking keseluruhan...');
  if (exportTimerRef && exportTimerRef.current) clearTimeout(exportTimerRef.current);
  exportTimerRef.current = setTimeout(() => setExportNotice(''), 2500);
    const rows = [];
    const headers = ['Rank','Peserta ID','Nama','Blok','Skor Rata-rata'];
    rows.push(headers.join(','));
    keputusanGabungan.forEach((r, idx) => {
      rows.push([idx+1, r.id, '"'+r.nama+'"', '"'+r.blok+'"', r.skor !== null ? r.skor.toFixed(2) : ''].join(','));
    });
    const csv = rows.join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ranking_keseluruhan.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  // Admin: download rankings per jury (each juri's average ranking)
  function muatTurunRankingByJuri() {
  setExportNotice && setExportNotice('Muat turun ranking mengikut juri...');
  if (exportTimerRef && exportTimerRef.current) clearTimeout(exportTimerRef.current);
  exportTimerRef.current = setTimeout(() => setExportNotice(''), 2500);
    const rows = [];
    const headers = ['Juri','Peserta ID','Nama','Skor (Rata-rata oleh Juri)'];
    rows.push(headers.join(','));
    Object.keys(markah).forEach(juri => {
      const keputusanJ = keputusanIkutJuri(juri).map(k => ({ id: k.id, nama: k.nama, skor: k.skor }));
      keputusanJ.forEach(k => rows.push([juri, k.id, '"'+k.nama+'"', k.skor !== null ? k.skor.toFixed(2) : ''].join(',')));
    });
    const csv = rows.join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ranking_by_juri.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  // Admin: open reset confirmation modal
  function resetSemua() {
    try {
      setShowResetConfirm(true);
      // transient notice so user sees click registered
      if (typeof setExportNotice === 'function') {
        setExportNotice('Sahkan reset — buka modal...');
        setTimeout(() => setExportNotice(''), 1800);
      }
      // Fallback: if modal not present after a short delay, use native confirm
      setTimeout(() => {
        try {
          const modalPresent = !!document.querySelector('.reset-modal-shim');
          if (!modalPresent) {
            // eslint-disable-next-line no-alert
            const ok = window.confirm('Reset semua markah tempatan dan di cloud? Tindakan ini tidak boleh dibatalkan.');
            if (ok) resetSemuaConfirmed();
          }
        } catch (e) {
          // ignore DOM access errors
        }
      }, 220);
    } catch (e) {
      // fallback: plain alert
      // eslint-disable-next-line no-alert
      alert('Tidak dapat buka modal reset — cuba lagi.');
    }
  }

  // Admin: actually reset all local and cloud data (called after confirmation)
  async function resetSemuaConfirmed() {
    setMarkah({});
    setSubmitted({});
    try {
      const { getFirestore, collection, getDocs, doc, deleteDoc } = await import('firebase/firestore');
      const db = getFirestore(app);
      const snap = await getDocs(collection(db, 'jury_marks'));
      const deletes = [];
      snap.forEach(d => deletes.push(deleteDoc(doc(db, 'jury_marks', d.id))));
      await Promise.all(deletes);
    } catch (e) {
      // ignore if offline
    }
    setShowResetConfirm(false);
  }

  const logMasuk = () => {
    setLoginError('');
    if (namaLogin.toLowerCase() === ADMIN.nama && katalaluan === ADMIN.katalaluan) {
      setPeranan('admin');
      setShowAdminLogin(false);
      loadFromCloud(); // Load latest data for admin
    } else {
      setLoginError('Log masuk tidak sah. Admin perlu masukkan kata laluan yang betul.');
    }
  };

  // Admin helper: load all data from Firestore into local state
  async function loadFromCloud() {
    try {
      const all = await getAllJuryMarks();
      const newMarkah = {};
      const newSubmitted = {};
      Object.entries(all).forEach(([juri, data]) => {
        newMarkah[juri] = data.markah || {};
        newSubmitted[juri] = data.submitted || false;
      });
      setMarkah(newMarkah);
      setSubmitted(newSubmitted);
    } catch (e) {
      // ignore if offline or error
    }
  }

  const masukSebagaiJuri = () => {
    if (namaLogin.trim() !== '') {
      setPeranan('juri');
      setPapar('pemarkahan');
    }
  };

  const bukaPanelAdmin = () => {
    setShowAdminLogin(true);
    setNamaLogin('');
    setKatalaluan('');
  };

  const kembaliKeNama = () => {
    setShowAdminLogin(false);
    setPeranan(null);
    setNamaLogin('');
    setKatalaluan('');
    setPapar('nama');
  };

  // Jury: perform actual submit (called after confirmation)
  const hantarMarkah = async () => {
    const j = namaLogin;

    // Ensure there's an object for this juri
    setMarkah(prev => {
      const salin = { ...prev };
      if (!salin[j]) salin[j] = {};
      return salin;
    });

    // Mark as submitted locally
    setSubmitted(prev => ({ ...prev, [j]: true }));

    // Try to save to cloud if helper exists (ignore failures when offline)
    try {
      if (typeof saveJuryMark === 'function') {
        // use latest snapshot of markah for this juri if available
        const dataForJuri = (markah && markah[j]) ? markah[j] : {};
        await saveJuryMark(j, dataForJuri, true);
      }
    } catch (e) {
      // ignore cloud errors (offline fallback)
    }

    // Close modal and show sent confirmation so user gets clear feedback
    setShowConfirmSubmit(false);
    setPapar('dihantar');
  };

  // Prevent update after submit
  const ubahMarkah = (juri, pesertaId, key, nilai) => {
    if (submitted[juri]) return; // Block update if already submitted
    const v = nilai === '' ? '' : Number(nilai);
    setMarkah(prev => {
      const salin = { ...prev };
      if (!salin[juri]) salin[juri] = {};
      if (!salin[juri][pesertaId]) salin[juri][pesertaId] = {};
      salin[juri][pesertaId][key] = v;
      return salin;
    });
  };

  // Admin: delete any jury record
  const padamJuri = async (juri) => {
    if (window.confirm(`Padam semua markah untuk juri ${juri}?`)) {
      setMarkah(prev => {
        const salin = { ...prev };
        delete salin[juri];
        return salin;
      });
      setSubmitted(prev => {
        const salin = { ...prev };
        delete salin[juri];
        return salin;
      });
      // Firestore delete
      try {
        const { getFirestore, doc, deleteDoc } = await import('firebase/firestore');
        const db = getFirestore(app);
        await deleteDoc(doc(db, 'jury_marks', juri));
      } catch (e) {
        // ignore if offline
      }
    }
  };

  // Cloud status indicator
  const CloudStatus = () => (
    <div className="flex items-center gap-2 bg-white/10 px-3 py-1 rounded-full text-sm">
      {firebaseOnline ? (
        <>
          <Cloud size={16} className="text-green-300" />
          <span>Online (Firebase)</span>
        </>
      ) : (
        <>
          <CloudOff size={16} className="text-red-300" />
          <span>Offline (Firebase)</span>
        </>
      )}
    </div>
  );

  const Navbar = () => (
    <div className="bg-slate-800 text-white/95 p-4 shadow">
      <div className="max-w-6xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Flag size={24} />
          <div>
            <h1 className="text-xl font-bold text-white/95">Sistem Pemarkahan Merdeka 2025</h1>
            <p className="text-white/70 text-sm">Pertandingan Pakaian Patriotik</p>
          </div>
        </div>
        <div className="flex items-center gap-2 relative">
          <button
            onClick={() => setMenuOpen(s => !s)}
            className="bg-white/10 hover:bg-white/20 px-3 py-2 rounded-lg text-sm flex items-center gap-2 text-white/90"
            aria-haspopup="true"
            aria-expanded={menuOpen}
          >
            Menu
          </button>

          {menuOpen && (
            <div className="absolute right-0 top-full w-48 bg-white text-gray-800 rounded shadow-lg z-50" style={{ marginTop: '8px' }}>
              <div className="p-2 border-b font-semibold">Menu</div>
              <div className="p-2 space-y-1">
                {/* Actionable buttons: clearly styled */}
                <button onClick={() => { bukaPanelAdmin(); setMenuOpen(false); }} className="w-full text-left px-2 py-2 rounded hover:bg-gray-100 flex items-center gap-2">
                  <Lock size={16} /> <span>Panel Admin</span>
                </button>

                {(peranan || showAdminLogin) && (
                  <button onClick={() => { kembaliKeNama(); setMenuOpen(false); }} className="w-full text-left px-2 py-2 rounded hover:bg-gray-100 flex items-center gap-2">
                    <ChevronLeft size={16} /> <span>Kembali</span>
                  </button>
                )}

                <div className="border-t pt-2">
                  {/* Cloud status: non-actionable, visually distinct */}
                  <div className="flex items-center justify-between px-2 py-2 text-sm text-gray-700">
                    <div className="flex items-center gap-2"><Cloud size={16} className={firebaseOnline ? 'text-green-500' : 'text-red-500'} /> <span>{firebaseOnline ? 'Online (Firebase)' : 'Offline (Firebase)'}</span></div>
                    <div className="text-xs">{firebaseOnline ? <span className="text-green-500">●</span> : <span className="text-red-500">●</span>}</div>
                  </div>

                  {/* flag removed as requested */}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  // MAIN ENTRY PAGE
  if (!peranan && !showAdminLogin) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-blue-50">
        <Navbar />
        <div className="flex items-center justify-center p-6" style={{ minHeight: 'calc(100vh - 100px)' }}>
          <div className="bg-white rounded-xl shadow-xl p-8 max-w-lg w-full text-center">
            <div className="mb-8">
              <div className="bg-gradient-to-r from-red-600 to-blue-900 text-white p-6 rounded-full mx-auto w-fit mb-4">
                <Users size={40} />
              </div>
              <h2 className="text-3xl font-bold text-gray-800 mb-4">Selamat Datang, Juri!</h2>
              <p className="text-gray-600">Masukkan nama anda untuk memulakan sesi pemarkahan</p>
            </div>

            <div className="space-y-6">
              <input 
                value={namaLogin} 
                onChange={e => setNamaLogin(e.target.value)}
                onKeyPress={e => e.key === 'Enter' && masukSebagaiJuri()}
                placeholder="Nama Juri (contoh: Siti Mastura)"
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg text-center text-lg focus:border-blue-500 outline-none"
                autoFocus
              />

              <button 
                onClick={masukSebagaiJuri}
                disabled={!namaLogin.trim()}
                className="w-full bg-gradient-to-r from-red-600 to-red-700 text-white px-6 py-4 rounded-lg font-semibold text-lg disabled:opacity-50"
              >
                Mula Pemarkahan
              </button>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm text-blue-800">
                <div className="font-semibold mb-2">📋 Maklumat Pertandingan</div>
                <div>• {PESERTA.length} peserta • {KRITERIA.length} kriteria • Tema: Patriotik Malaysia</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ADMIN LOGIN SCREEN
  if (showAdminLogin) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-blue-50">
        <Navbar />
        <div className="flex items-center justify-center p-6" style={{ minHeight: 'calc(100vh - 100px)' }}>
          <div className="bg-white rounded-xl shadow-xl p-8 max-w-md w-full">
            <div className="text-center mb-8">
              <div className="bg-gradient-to-r from-red-600 to-blue-900 text-white p-4 rounded-full mx-auto w-fit mb-4">
                <Lock size={32} />
              </div>
              <h1 className="text-2xl font-bold text-gray-800 mb-2">Panel Admin</h1>
              <p className="text-gray-600">Log Masuk Diperlukan</p>
            </div>

            <div className="space-y-4">
              <input 
                value={namaLogin} 
                onChange={e => setNamaLogin(e.target.value)}
                placeholder="Nama pengguna admin"
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-blue-500 outline-none"
                autoFocus
              />
              <input 
                type="password" 
                value={katalaluan} 
                onChange={e => setKatalaluan(e.target.value)}
                onKeyPress={e => e.key === 'Enter' && logMasuk()}
                placeholder="Kata laluan"
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-blue-500 outline-none"
              />

              {loginError && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                  {loginError}
                </div>
              )}

              <button onClick={logMasuk} className="w-full bg-gradient-to-r from-red-600 to-red-700 text-white px-6 py-3 rounded-lg font-semibold">
                Log Masuk Sebagai Admin
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ADMIN PANEL
  if (peranan === 'admin') {
    const totalJuri = Object.keys(markah).length;
    
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-blue-50">
        <Navbar />
        <div className="p-6">
          <div className="max-w-7xl mx-auto space-y-8">
            
            {/* Statistics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white rounded-xl shadow-lg p-6 text-center">
                <div className="text-3xl font-bold text-blue-600">{totalJuri}</div>
                <div className="text-gray-600">Juri Aktif</div>
              </div>
              <div className="bg-white rounded-xl shadow-lg p-6 text-center">
                <div className="text-3xl font-bold text-green-600">{PESERTA.length}</div>
                <div className="text-gray-600">Peserta</div>
              </div>
              <div className="bg-white rounded-xl shadow-lg p-6 text-center">
                <div className="text-3xl font-bold text-purple-600">{KRITERIA.length}</div>
                <div className="text-gray-600">Kriteria</div>
              </div>
            </div>

            {/* Actions */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-semibold mb-4">Tindakan Admin</h3>
              <div className="flex flex-wrap gap-4">
                <button onClick={muatTurunCSV} className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700">
                  📄 Muat Turun Semua (CSV)
                </button>
                <button onClick={muatTurunRankingKeseluruhan} className="bg-indigo-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-indigo-700">
                  🏆 Muat Turun Ranking Keseluruhan
                </button>
                <button onClick={muatTurunRankingByJuri} className="bg-sky-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-sky-700">
                  📊 Muat Turun Ranking Mengikut Juri
                </button>
                <button onClick={resetSemua} className="bg-red-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-red-700">
                  🔄 Reset Semua
                </button>
              </div>
              {/* storage note removed as requested */}
            </div>

            {/* Jury Data */}
            {Object.keys(markah).length > 0 ? (
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-xl font-semibold mb-4">👨‍⚖️ Data Juri</h3>
                <div className="space-y-4">
                  {Object.keys(markah).map(juri => {
                    const keputusan = keputusanIkutJuri(juri);
                    const completed = keputusan.filter(p => p.skor !== null).length;
                    
                    return (
                      <div key={juri} className="border rounded-lg p-4">
                        <div className="flex justify-between items-center mb-3">
                          <h4 className="font-semibold text-lg">{juri}</h4>
                          <div className="text-right">
                            <div className="text-sm text-gray-600">Progress</div>
                            <div className="font-bold text-blue-600">{Math.round((completed/PESERTA.length)*100)}%</div>
                          </div>
                        </div>
                        <div className="text-sm text-gray-600 mb-2">
                          {completed} daripada {PESERTA.length} peserta dinilai
                          {submitted[juri] && <span className="ml-2 bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs">✅ Dihantar</span>}
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
                          {keputusan.slice(0, 8).map(p => (
                            <div key={p.id} className={`p-2 rounded border ${p.skor !== null ? 'bg-green-50 border-green-200' : 'bg-gray-50 border-gray-200'}`}>
                              <div className="font-medium">{p.nama}</div>
                              <div className="text-gray-500">{p.skor !== null ? p.skor.toFixed(1) : 'Belum'}</div>
                            </div>
                          ))}
                          {keputusan.length > 8 && <div className="p-2 text-gray-500">...dan {keputusan.length - 8} lagi</div>}
                        </div>
                        <button
                          onClick={() => padamJuri(juri)}
                          className="ml-2 bg-red-100 text-red-800 px-2 py-1 rounded text-xs hover:bg-red-200"
                        >
                          Padam Juri
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-xl shadow-lg p-6 text-center">
                <Users className="mx-auto text-gray-400 mb-4" size={48} />
                <h3 className="text-xl text-gray-600 mb-2">Tiada Data Juri</h3>
                <p className="text-gray-500">Belum ada juri yang memberikan markah lagi.</p>
              </div>
            )}

            {/* Combined Ranking */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <Crown className="text-yellow-500" />
                Ranking Gabungan
              </h3>
              <div className="space-y-2">
                {keputusanGabungan.map((r, index) => (
                  <div key={r.id} className={`flex justify-between items-center p-3 rounded-lg ${
                    index === 0 ? 'bg-yellow-50 border-2 border-yellow-300' :
                    index === 1 ? 'bg-gray-50 border-2 border-gray-300' :
                    index === 2 ? 'bg-orange-50 border-2 border-orange-300' :
                    'bg-white border border-gray-200'
                  }`}>
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center font-bold">
                        {index + 1}
                      </div>
                      <div>
                        <div className="font-semibold">{r.nama}</div>
                        <div className="text-sm text-gray-600">{r.blok}</div>
                      </div>
                    </div>
                    <div className="text-xl font-bold text-gray-800">
                      {r.skor !== null ? r.skor.toFixed(2) : '—'}
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      </div>
    );
  }

  // JURY PANEL
  const juri = namaLogin;
  const pesertaSekarang = PESERTA[indeks];
  const keputusan = keputusanIkutJuri(juri);
  const progress = getCurrentProgress();
  const currentScore = markah[juri] && markah[juri][pesertaSekarang.id] ? kiraJumlah(markah[juri][pesertaSekarang.id]) : null;

  return (
    <div className={"min-h-screen bg-gradient-to-br from-red-50 via-white to-blue-50"}>
      <Navbar />
      
      <div className={`max-w-4xl mx-auto p-6 app-main ${contentAtBottom ? 'mobile-flip' : ''}`}>
        {/* Progress */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h2 className="text-xl font-bold">Juri: {juri}</h2>
              <p className="text-gray-600">Sesi Pemarkahan Aktif</p>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-blue-600">{Math.round(progress)}%</div>
              <div className="text-sm text-gray-500">Progress</div>
            </div>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div className="bg-gradient-to-r from-red-500 to-blue-600 h-3 rounded-full" style={{ width: `${progress}%` }}></div>
          </div>
        </div>

        {papar === 'pemarkahan' && (
          <div className="space-y-6">
            {/* Guidance */}
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 animate-pulse">
              <h3 className="font-semibold text-blue-800 mb-3 flex items-center gap-2">
                <BarChart3 className="text-blue-600" />
                Panduan Pemarkahan
              </h3>
              <ol className="text-blue-700 text-sm space-y-2 list-decimal pl-4">
                <li>Masukkan markah <b>0-100</b> untuk setiap kriteria peserta.</li>
                <li>Gunakan <b>slider</b> atau <b>taip terus</b> di kotak markah.</li>
                <li>Markah akan <b>disimpan automatik</b> setiap kali anda ubah.</li>
                <li>Pastikan semua peserta dinilai sebelum tekan <b>Hantar Markah</b>.</li>
                <li>Boleh klik nama peserta di ranking untuk terus ke pemarkahan mereka.</li>
                <li>Progress bar di atas menunjukkan progress anda.</li>
              </ol>
              <div className="mt-4 text-xs text-blue-900 bg-blue-100 rounded px-3 py-2">
                💡 <b>Tip:</b> Anda boleh kemaskini markah bila-bila masa sebelum hantar.
              </div>
            </div>

            {/* Contestant Card */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-800">{pesertaSekarang.nama}</h2>
                  <p className="text-lg text-gray-600">Blok: {pesertaSekarang.blok}</p>
                  <p className="text-sm text-gray-500">Peserta {indeks + 1} daripada {PESERTA.length}</p>
                </div>
                {currentScore !== null && (
                  <div className="text-right">
                    <div className="text-3xl font-bold text-green-600">{currentScore.toFixed(1)}</div>
                    <div className="text-sm text-gray-500">MARKAH KESELURUHAN</div>
                  </div>
                )}
              </div>

              {/* Scoring Criteria */}
              <div className="space-y-6">
                {KRITERIA.map(k => {
                  const nilai = (markah[juri] && markah[juri][pesertaSekarang.id] && markah[juri][pesertaSekarang.id][k.key] !== undefined) ? markah[juri][pesertaSekarang.id][k.key] : 0;
                  
                  return (
                    <div key={k.key} className="bg-gray-50 rounded-lg p-6">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="text-2xl">⭐</div>
                        <div className="flex-1">
                          <h3 className="font-semibold text-lg text-gray-800">{k.label}</h3>
                          <p className="text-sm text-gray-600">Berat: {Math.round(k.berat * 100)}%</p>
                        </div>
                        <div className="text-right">
                          <div className="text-3xl font-bold text-gray-800">{nilai}</div>
                          <div className="text-xs text-gray-500">/ 100</div>
                          <div className="text-xs text-gray-500 mt-1">Kontribusi: {( (nilai || 0) * k.berat / 100 * 100 ).toFixed(1)}</div>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-4">
                        <input
                          type="number"
                          min={0}
                          max={100}
                          value={nilai || ''}
                          onChange={e => ubahMarkah(juri, pesertaSekarang.id, k.key, e.target.value)}
                          className="w-24 px-4 py-3 text-xl font-bold text-center border-2 border-gray-300 rounded-lg focus:border-blue-500 outline-none"
                          disabled={submitted[juri]}
                        />
                        <input
                          type="range"
                          min={0}
                          max={100}
                          value={nilai}
                          onChange={e => ubahMarkah(juri, pesertaSekarang.id, k.key, e.target.value)}
                          className="flex-1 h-4 bg-gradient-to-r from-red-200 via-yellow-200 to-green-200 rounded-full appearance-none cursor-pointer"
                          disabled={submitted[juri]}
                        />
                        <span className={`px-3 py-2 rounded-lg text-sm font-semibold ${
                          nilai >= 80 ? 'bg-green-100 text-green-800' :
                          nilai >= 60 ? 'bg-yellow-100 text-yellow-800' :
                          nilai >= 40 ? 'bg-orange-100 text-orange-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {nilai >= 80 ? 'Cemerlang' :
                           nilai >= 60 ? 'Baik' :
                           nilai >= 40 ? 'Sederhana' :
                           'Lemah'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Navigation */}
              <div className="flex justify-between items-center mt-8 pt-6 border-t">
                <button 
                  disabled={indeks === 0} 
                  onClick={() => {
                    setIndeks(i => Math.max(0, i-1));
                    scrollToTop();
                  }}
                  className="bg-gray-500 text-white px-6 py-3 rounded-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-600"
                >
                  ← Sebelum
                </button>

                <select 
                  value={indeks} 
                  onChange={e => {
                    setIndeks(Number(e.target.value));
                    scrollToTop();
                  }}
                  className="px-4 py-3 border-2 border-gray-300 rounded-lg font-medium focus:border-blue-500 outline-none"
                >
                  {PESERTA.map((p, idx) => (
                    <option key={p.id} value={idx}>{p.nama} — {p.blok}</option>
                  ))}
                </select>

                {indeks < PESERTA.length - 1 ? (
                  <button 
                    onClick={() => {
                      setIndeks(i => Math.min(PESERTA.length-1, i+1));
                      scrollToTop();
                    }}
                      className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700"
                    >
                      Seterusnya →
                    </button>
                ) : (
                  <button 
                    onClick={() => setPapar('ranking')} 
                    className="bg-green-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-green-700"
                  >
                    👁 Lihat Ranking
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {papar === 'ranking' && (
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-2xl font-semibold mb-6">🏆 Ranking Anda ({juri})</h2>
            
            {/* Summary */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <div className="text-2xl font-bold text-green-600">{keputusan.filter(r => r.skor !== null).length}</div>
                <div className="text-sm text-gray-600">Selesai</div>
              </div>
              <div className="text-center p-4 bg-red-50 rounded-lg">
                <div className="text-2xl font-bold text-red-600">{keputusan.filter(r => r.skor === null).length}</div>
                <div className="text-sm text-gray-600">Belum</div>
              </div>
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">{Math.round(progress)}%</div>
                <div className="text-sm text-gray-600">Progress</div>
              </div>
              <div className="text-center p-4 bg-yellow-50 rounded-lg">
                <div className="text-2xl font-bold text-yellow-600">
                  {keputusan.filter(r => r.skor !== null).length > 0 ? Math.max(...keputusan.filter(r => r.skor !== null).map(r => r.skor)).toFixed(1) : '—'}
                </div>
                <div className="text-sm text-gray-600">Tertinggi</div>
              </div>
            </div>

            {/* Ranking List */}
            <div className="space-y-3 mb-6">
              {keputusan.map((r, index) => (
                <div 
                  key={r.id} 
                  onClick={() => {
                    setIndeks(PESERTA.findIndex(p => p.id === r.id));
                    setPapar('pemarkahan');
                    scrollToTop();
                  }}
                  className={`flex justify-between items-center p-4 rounded-lg border-2 cursor-pointer hover:shadow-lg transition-all ${
                    r.skor !== null ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center font-bold">
                      {index + 1}
                    </div>
                    <div>
                      <div className="font-semibold text-lg">{r.nama}</div>
                      <div className="text-sm text-gray-600">{r.blok}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xl font-bold">
                      {r.skor !== null ? r.skor.toFixed(2) : '—'}
                    </div>
                    <div className="text-xs text-gray-500">
                      {r.skor !== null ? 'Selesai' : 'Klik untuk markah'}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Actions */}
            <div className="flex gap-4">
              <button 
                onClick={() => setPapar('pemarkahan')} 
                className="bg-gray-500 text-white px-6 py-3 rounded-lg font-semibold hover:bg-gray-600"
              >
                ← Kembali
              </button>
              
              {progress === 100 ? (
                <>
                  <button 
                    onClick={() => setShowConfirmSubmit(true)}
                    className="bg-green-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-green-700"
                  >
                    ✅ Hantar Markah
                  </button>

                  <AnimatePresence>
                    {showConfirmSubmit && (
                      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/40 flex items-center justify-center">
                        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="bg-white rounded-lg p-6 max-w-md w-full shadow-lg">
                          <h3 className="text-xl font-bold mb-2">Sahkan Hantaran</h3>
                          <p className="text-sm text-gray-700 mb-4">Anda pasti ingin menghantar semua markah? Selepas dihantar, anda tidak boleh mengubah markah lagi.</p>
                          <div className="flex justify-end gap-3">
                            <button onClick={() => setShowConfirmSubmit(false)} className="px-4 py-2 rounded-lg border">Batal</button>
                            <button onClick={hantarMarkah} className="px-4 py-2 bg-green-600 text-white rounded-lg">Hantar Sekarang</button>
                          </div>
                        </motion.div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                  
                </>
              ) : (
                <div className="bg-yellow-50 border border-yellow-300 px-6 py-3 rounded-lg text-yellow-800">
                  ⚠️ Sila lengkapkan semua peserta sebelum menghantar ({Math.round(progress)}% selesai)
                </div>
              )}
            </div>
          </div>
        )}

        {papar === 'dihantar' && (
          <>
            <Confetti width={window.innerWidth} height={window.innerHeight} numberOfPieces={200} recycle={false} />
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', duration: 0.6 }}
              className="bg-white rounded-xl shadow-lg p-8 text-center"
            >
              <div className="text-6xl mb-4 animate-bounce">🎉</div>
              <h2 className="text-2xl font-bold text-green-600 mb-4">Markah Berjaya Dihantar!</h2>
              <p className="text-gray-600 mb-6">Terima kasih, {juri}. Markah anda telah disimpan dengan selamat ke sistem cloud.</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div className="bg-blue-50 p-4 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">{keputusan.filter(r => r.skor !== null).length}</div>
                  <div className="text-sm text-gray-600">Peserta Dinilai</div>
                </div>
                <div className="bg-green-50 p-4 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">
                    {keputusan.filter(r => r.skor !== null).length > 0
                      ? Math.max(...keputusan.filter(r => r.skor !== null).map(r => r.skor)).toFixed(1)
                      : '—'}
                  </div>
                  <div className="text-sm text-gray-600">Markah Tertinggi</div>
                </div>
              </div>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="mt-6 p-4 bg-gray-50 rounded-lg text-sm text-gray-600"
              >
                💡 <strong>Petua:</strong> Anda masih boleh lihat ranking selepas menghantar. Data disimpan automatik!
              </motion.div>
              <div className="mt-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="text-sm text-gray-600">Ranking Gabungan</div>
                  <button onClick={() => setDihantarRankingOpen(o => !o)} className="text-sm px-3 py-1 rounded bg-gray-100 hover:bg-gray-200">
                    {dihantarRankingOpen ? 'Tutup' : 'Buka'}
                  </button>
                </div>

                {dihantarRankingOpen && (
                  <div className="space-y-3">
                    {keputusanGabungan.map((r, index) => (
                      <div key={r.id} className={`flex justify-between items-center p-3 rounded-lg ${{1:'',0:''}[0] /* keep styles stable */} ${
                        index === 0 ? 'bg-yellow-50 border-2 border-yellow-300' :
                        index === 1 ? 'bg-gray-50 border-2 border-gray-300' :
                        index === 2 ? 'bg-orange-50 border-2 border-orange-300' :
                        'bg-white border border-gray-200'
                      }`}>
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center font-bold">
                            {index + 1}
                          </div>
                          <div>
                            <div className="font-semibold text-lg">{r.nama}</div>
                            <div className="text-sm text-gray-600">{r.blok}</div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-xl font-bold">
                            {r.skor !== null ? r.skor.toFixed(2) : '—'}
                          </div>
                          <div className="text-xs text-gray-500">{r.skor !== null ? 'Selesai' : '—'}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}

        {/* Global Reset modal (inlined) */}
        {showResetConfirm && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 reset-modal-shim">
            <div className="bg-white rounded-lg p-6 max-w-md w-full shadow-lg">
              <h3 className="text-lg font-bold mb-2">Sahkan Reset Semua</h3>
              <p className="text-sm text-gray-700 mb-4">Ini akan memadam semua markah tempatan dan di cloud. Tindakan ini tidak boleh dibatalkan.</p>
              <div className="flex justify-end gap-3">
                <button onClick={() => setShowResetConfirm(false)} className="px-4 py-2 rounded-lg border">Batal</button>
                <button onClick={resetSemuaConfirmed} className="px-4 py-2 bg-red-600 text-white rounded-lg">Reset Sekarang</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
