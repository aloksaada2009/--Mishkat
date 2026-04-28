/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Bell, 
  Settings, 
  RefreshCw, 
  Heart, 
  Share2, 
  Clock, 
  BookOpen,
  Info,
  ChevronLeft,
  Palette,
  Type,
  ExternalLink
} from 'lucide-react';
import { getRandomAyah, type Ayah } from './lib/quran';

type AppTheme = 'default' | 'midnight' | 'terracotta' | 'royal';

export default function App() {
  const [currentAyah, setCurrentAyah] = useState<Ayah | null>(null);
  const [loading, setLoading] = useState(false);
  const [remindersActive, setRemindersActive] = useState(false);
  const [intervalMinutes, setIntervalMinutes] = useState(30);
  const [showSettings, setShowSettings] = useState(false);
  const [favorites, setFavorites] = useState<Ayah[]>([]);
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission>('default');
  const [theme, setTheme] = useState<AppTheme>('default');
  const [fontSize, setFontSize] = useState<number>(32);
  
  const timerRef = useRef<number | null>(null);

  // Initialize
  useEffect(() => {
    fetchNewAyah();
    setNotificationPermission(Notification.permission);
    
    const savedFavs = localStorage.getItem('mishkat_favs');
    if (savedFavs) setFavorites(JSON.parse(savedFavs));
    
    const savedActive = localStorage.getItem('mishkat_active') === 'true';
    if (savedActive) setRemindersActive(true);

    const savedInterval = localStorage.getItem('mishkat_interval');
    if (savedInterval) setIntervalMinutes(Number(savedInterval));

    const savedTheme = localStorage.getItem('mishkat_theme') as AppTheme;
    if (savedTheme) setTheme(savedTheme);

    const savedFontSize = localStorage.getItem('mishkat_fontsize');
    if (savedFontSize) setFontSize(Number(savedFontSize));

    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, []);

  // Apply theme to body
    useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('mishkat_theme', theme);
  }, [theme]);

  // Save font size
  useEffect(() => {
    localStorage.setItem('mishkat_fontsize', fontSize.toString());
  }, [fontSize]);

  const fetchNewAyah = async () => {
    setLoading(true);
    try {
      const ayah = await getRandomAyah('en.sahih', true); // true for curated
      setCurrentAyah(ayah);
    } catch (error) {
      console.error('Error fetching ayah:', error);
    } finally {
      setLoading(false);
    }
  };

  const showNotification = useCallback(async (ayah: Ayah) => {
    if (Notification.permission === 'granted') {
      new Notification('مِشكاة', {
        body: `${ayah.surahArabic}\n${ayah.text.substring(0, 100)}...`,
        icon: '/favicon.ico'
      });
    }
  }, []);

  const triggerReminder = useCallback(async () => {
    try {
      const ayah = await getRandomAyah('en.sahih', true);
      setCurrentAyah(ayah);
      showNotification(ayah);
    } catch (e) {
      console.error('Reminder fetch failed', e);
    }
  }, [showNotification]);

  useEffect(() => {
    if (remindersActive) {
      if (timerRef.current) window.clearInterval(timerRef.current);
      timerRef.current = window.setInterval(triggerReminder, intervalMinutes * 60 * 1000);
      localStorage.setItem('mishkat_active', 'true');
    } else {
      if (timerRef.current) window.clearInterval(timerRef.current);
      localStorage.setItem('mishkat_active', 'false');
    }
    localStorage.setItem('mishkat_interval', intervalMinutes.toString());
  }, [remindersActive, intervalMinutes, triggerReminder]);

  const requestPermission = async () => {
    const permission = await Notification.requestPermission();
    setNotificationPermission(permission);
  };

  const toggleFavorite = () => {
    if (!currentAyah) return;
    const isFav = favorites.some(f => f.number === currentAyah.number);
    let newFavs;
    if (isFav) {
      newFavs = favorites.filter(f => f.number !== currentAyah.number);
    } else {
      newFavs = [...favorites, currentAyah];
    }
    setFavorites(newFavs);
    localStorage.setItem('mishkat_favs', JSON.stringify(newFavs));
  };

  const isFavorite = currentAyah && favorites.some(f => f.number === currentAyah.number);

  return (
    <div dir="rtl" className="min-h-screen bg-gray-50 flex flex-col relative overflow-hidden transition-colors duration-500">
      {/* Background Ornaments */}
      <div className="absolute top-0 left-0 w-full h-96 glow-mint pointer-events-none transition-all duration-500" />
      <div className="absolute bottom-0 right-0 w-full h-96 glow-gold pointer-events-none transition-all duration-500" />

      {/* Main Container */}
      <div className="flex-1 w-full max-w-lg mx-auto flex flex-col px-6 pt-10 pb-20 z-10 transition-all duration-300">
        
        {/* Header Area */}
        <header className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-white android-card rounded-2xl flex items-center justify-center shadow-sm">
              <BookOpen className="text-rawnaq-accent w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-black text-rawnaq-main tracking-tight">مِشكاة</h1>
              <p className="text-[10px] font-bold text-rawnaq-accent uppercase tracking-[0.2em] opacity-80">Mishkat App</p>
            </div>
          </div>
          
          <button 
            onClick={() => setShowSettings(!showSettings)}
            className={`p-3 rounded-2xl transition-all ${showSettings ? 'bg-rawnaq-main text-white shadow-xl rotate-90' : 'bg-white android-card text-rawnaq-main/60'}`}
          >
            <Settings className="w-5 h-5" />
          </button>
        </header>

        {/* Settings Panel */}
        <AnimatePresence>
          {showSettings && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="mb-8 overflow-hidden"
            >
              <div className="p-7 android-card rounded-[2.5rem] space-y-8">
                {/* Notification Toggle */}
                <div className="flex items-center justify-between pb-6 border-b border-gray-100">
                  <div className="flex items-center gap-3">
                    <div className="bg-rawnaq-soft p-2 rounded-xl">
                      <Bell className="w-4 h-4 text-rawnaq-accent" />
                    </div>
                    <div>
                      <p className="font-bold text-sm">التذكير التلقائي</p>
                      <p className="text-[10px] text-gray-400 font-medium">إرسال إشعارات دورية</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setRemindersActive(!remindersActive)}
                    className={`w-12 h-6 rounded-full relative transition-colors ${remindersActive ? 'bg-rawnaq-accent' : 'bg-gray-200'}`}
                  >
                    <motion.div 
                      animate={{ x: remindersActive ? 24 : 4 }}
                      className="absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm"
                    />
                  </button>
                </div>

                {/* Interval Selection */}
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <Clock className="w-4 h-4 text-rawnaq-gold" />
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">الفاصل الزمني</p>
                  </div>
                  <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
                    {[15, 30, 60, 120, 240].map(min => (
                      <button
                        key={min}
                        onClick={() => setIntervalMinutes(min)}
                        className={`px-5 py-2.5 rounded-2xl text-sm font-bold whitespace-nowrap transition-all border ${
                          intervalMinutes === min 
                          ? 'bg-rawnaq-main text-white border-rawnaq-main shadow-lg shadow-rawnaq-main/20' 
                          : 'bg-white border-gray-100 text-gray-400 hover:border-gray-200'
                        }`}
                      >
                        {min >= 60 ? `${min / 60} ساعة` : `${min} دقيقة`}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Theme Selection */}
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <Palette className="w-4 h-4 text-rawnaq-gold" />
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">مظهر التطبيق</p>
                  </div>
                  <div className="grid grid-cols-4 gap-3">
                    {(['default', 'midnight', 'terracotta', 'royal'] as AppTheme[]).map(t => (
                      <button
                        key={t}
                        onClick={() => setTheme(t)}
                        className={`aspect-square rounded-2xl border-2 transition-all flex items-center justify-center ${
                          theme === t ? 'border-rawnaq-accent shadow-sm' : 'border-transparent'
                        }`}
                        style={{ background: t === 'default' ? '#064E3B' : t === 'midnight' ? '#1E293B' : t === 'terracotta' ? '#451A03' : '#1E1B4B' }}
                      >
                        {theme === t && <div className="w-2 h-2 bg-white rounded-full" />}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Font Size */}
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <Type className="w-4 h-4 text-rawnaq-gold" />
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">حجم الخط</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-xs font-bold opacity-30">عادي</span>
                    <input 
                      type="range" 
                      min="24" 
                      max="48" 
                      value={fontSize} 
                      onChange={(e) => setFontSize(Number(e.target.value))}
                      className="flex-1 accent-rawnaq-accent h-1 bg-gray-100 rounded-full appearance-none cursor-pointer"
                    />
                    <span className="text-sm font-bold">كبير</span>
                  </div>
                </div>

                {/* Notification Permission Request */}
                {notificationPermission !== 'granted' && (
                  <button 
                    onClick={requestPermission}
                    className="w-full mt-2 py-4 bg-rawnaq-soft border border-rawnaq-accent/30 text-rawnaq-main font-bold rounded-2xl flex items-center justify-center gap-3 hover:bg-rawnaq-accent hover:text-white transition-all text-sm"
                  >
                    <Bell className="w-4 h-4" /> منح صلاحية الإشعارات
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Verse Card */}
        <motion.div 
          layout
          className="flex-1 bg-white android-card rounded-[2.8rem] flex flex-col relative overflow-hidden group shadow-2xl shadow-rawnaq-main/5"
        >
          {loading && (
            <div className="absolute inset-0 bg-white/40 backdrop-blur-[2px] z-20 flex items-center justify-center">
              <div className="w-12 h-12 border-4 border-rawnaq-soft border-t-rawnaq-accent rounded-full animate-spin"></div>
            </div>
          )}

          <div className="flex-1 p-8 md:p-12 flex flex-col items-center justify-center text-center">
            <AnimatePresence mode="wait">
              {currentAyah ? (
                <motion.div
                  key={currentAyah.number}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div className="mb-6 opacity-30">
                    <Info className="w-8 h-8 mx-auto text-rawnaq-gold" />
                  </div>

                  <h3 
                    className="quran-text text-rawnaq-main mb-12 drop-shadow-sm px-2 transition-all leading-relaxed"
                    style={{ fontSize: `${fontSize}px` }}
                  >
                    {currentAyah.text}
                  </h3>

                  <div className="flex items-center justify-center gap-4 mb-10">
                    <div className="h-px w-10 bg-rawnaq-gold/20" />
                    <span className="arabic-display text-rawnaq-gold font-black text-sm tracking-wide">
                      {currentAyah.surahArabic} · {currentAyah.numberInSurah}
                    </span>
                    <div className="h-px w-10 bg-rawnaq-gold/20" />
                  </div>

                  <p dir="ltr" className="text-sm md:text-base text-rawnaq-main/50 font-medium italic leading-loose max-w-[300px] mx-auto px-4">
                    "{currentAyah.translation}"
                  </p>
                </motion.div>
              ) : (
                <div className="space-y-6 animate-pulse">
                  <div className="h-4 w-56 bg-gray-100 mx-auto rounded-full" />
                  <div className="h-4 w-40 bg-gray-50 mx-auto rounded-full" />
                </div>
              )}
            </AnimatePresence>
          </div>

          {/* Action Bar */}
          <div className="p-7 bg-gray-50/50 flex items-center justify-between border-t border-gray-100">
            <div className="flex gap-3">
              <button 
                onClick={toggleFavorite}
                className={`p-4 rounded-2xl transition-all active:scale-90 ${isFavorite ? 'bg-rawnaq-soft text-rawnaq-accent shadow-inner' : 'bg-white border border-gray-100 text-gray-300 hover:text-rawnaq-main'}`}
              >
                <Heart className={`w-5 h-5 ${isFavorite ? 'fill-current' : ''}`} />
              </button>
              <button 
                onClick={() => {
                  if (currentAyah) {
                    navigator.share?.({
                      title: 'تطبيق مِشكاة',
                      text: `${currentAyah.text}\n\n${currentAyah.surah} - ${currentAyah.numberInSurah}`,
                      url: window.location.href
                    });
                  }
                }}
                className="p-4 bg-white border border-gray-100 rounded-2xl text-gray-300 hover:text-rawnaq-main transition-all active:scale-90"
              >
                <Share2 className="w-5 h-5" />
              </button>
            </div>

            <button 
              onClick={fetchNewAyah}
              className="px-8 py-4 bg-rawnaq-main text-white rounded-3xl font-black shadow-xl shadow-rawnaq-main/30 hover:shadow-rawnaq-main/40 active:scale-95 transition-all flex items-center gap-3 text-sm md:text-base"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              تدبَّر آية أخرى
            </button>
          </div>
        </motion.div>

        {/* Footer Area / App Health */}
        <div className="px-6 space-y-6">
          <div className="flex items-center justify-center gap-3">
            <div className="h-px bg-gray-100 flex-1" />
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-gray-50 rounded-full text-[9px] font-black text-gray-400 uppercase tracking-[0.2em] shadow-sm">
              <span className={`w-2 h-2 rounded-full ${remindersActive ? 'bg-rawnaq-accent animate-pulse' : 'bg-gray-300'}`} />
              {remindersActive ? 'التذكير نشط' : 'التذكير معطل'}
            </div>
            <div className="h-px bg-gray-100 flex-1" />
          </div>

          <div className="bg-rawnaq-main/5 rounded-3xl p-6 border border-rawnaq-main/10 flex items-start gap-4">
            <div className="bg-white p-2 rounded-xl shadow-sm">
              <ExternalLink className="w-4 h-4 text-rawnaq-main" />
            </div>
            <div>
              <h4 className="text-xs font-black text-rawnaq-main mb-1">وصول سريع للإعدادات</h4>
              <p className="text-[10px] text-rawnaq-main/60 leading-relaxed font-medium">
                بإمكانك تغيير وتيرة الإشعارات وحجم الخط من قائمة الإعدادات العلوية لتناسب راحتك.
              </p>
            </div>
          </div>
        </div>

      </div>

      {/* Decorative Branding */}
      <footer className="w-full py-8 text-center opacity-30 mt-auto">
        <p className="text-[10px] font-black uppercase tracking-[0.5em] text-rawnaq-main">Mishkat · 2026</p>
      </footer>
    </div>
  );
}

