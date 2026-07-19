import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { UserProfile, PlacedSticker } from './types';
import { CATEGORIES, VOCABULARY } from './data';
import { playSound } from './utils/audio';

import Dashboard from './components/Dashboard';
import FlashcardViewer from './components/FlashcardViewer';
import DailyQuiz from './components/DailyQuiz';
import StickerBoard from './components/StickerBoard';
import BadgeShelf from './components/BadgeShelf';
import FootballGame from './components/FootballGame';
import AnimalFighter from './components/AnimalFighter';

import { 
  BookOpen, 
  HelpCircle, 
  Trophy, 
  Sparkles, 
  Volume2, 
  VolumeX, 
  Home, 
  Palette, 
  Award, 
  GraduationCap 
} from 'lucide-react';

const DEFAULT_PROFILE: UserProfile = {
  name: 'கவின் (Kavin)',
  xp: 0,
  streak: 1,
  lastPlayed: new Date().toISOString().split('T')[0],
  completedCategories: [],
  unlockedBadges: [],
  placedStickers: []
};

export default function App() {
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [masteredIds, setMasteredIds] = useState<string[]>([]);
  const [currentScreen, setCurrentScreen] = useState<'dashboard' | 'flashcards' | 'quiz' | 'stickers' | 'achievements' | 'football' | 'fighter'>('dashboard');
  const [activeCategoryId, setActiveCategoryId] = useState<string | null>(null);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [isOnboarded, setIsOnboarded] = useState<boolean>(false);
  const [onboardName, setOnboardName] = useState<string>('');

  // 1. Initial State Loading from LocalStorage
  useEffect(() => {
    try {
      const storedProfile = localStorage.getItem('p1_tamil_profile_v1');
      const storedMastered = localStorage.getItem('p1_tamil_mastered_v1');
      const onboardCompleted = localStorage.getItem('p1_tamil_onboarded_v1');

      if (storedProfile) {
        const parsed = JSON.parse(storedProfile);
        
        // Calculate streak daily practice bonus
        const todayStr = new Date().toISOString().split('T')[0];
        const lastStr = parsed.lastPlayed;
        
        let currentStreak = parsed.streak || 1;
        if (lastStr && lastStr !== todayStr) {
          const lastDate = new Date(lastStr);
          const todayDate = new Date(todayStr);
          const diffTime = Math.abs(todayDate.getTime() - lastDate.getTime());
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
          
          if (diffDays === 1) {
            currentStreak += 1; // maintained streak!
          } else if (diffDays > 1) {
            currentStreak = 1; // reset streak
          }
        }
        
        setProfile({
          ...parsed,
          streak: currentStreak,
          lastPlayed: todayStr
        });
      }

      if (storedMastered) {
        setMasteredIds(JSON.parse(storedMastered));
      }

      if (onboardCompleted === 'true') {
        setIsOnboarded(true);
      }
    } catch (e) {
      console.warn('LocalStorage load error', e);
    }
  }, []);

  // 2. State Auto-Saving to LocalStorage
  const saveState = (updatedProfile: UserProfile, updatedMastered: string[]) => {
    try {
      localStorage.setItem('p1_tamil_profile_v1', JSON.stringify(updatedProfile));
      localStorage.setItem('p1_tamil_mastered_v1', JSON.stringify(updatedMastered));
    } catch (e) {
      console.warn('LocalStorage save error', e);
    }
  };

  const handleAddXp = (amount: number) => {
    const updatedProfile = {
      ...profile,
      xp: profile.xp + amount,
      lastPlayed: new Date().toISOString().split('T')[0]
    };
    setProfile(updatedProfile);
    saveState(updatedProfile, masteredIds);
  };

  const handleToggleMastered = (id: string, mastered: boolean) => {
    let updatedIds = [...masteredIds];
    if (mastered) {
      if (!updatedIds.includes(id)) {
        updatedIds.push(id);
      }
    } else {
      updatedIds = updatedIds.filter(i => i !== id);
    }
    setMasteredIds(updatedIds);
    saveState(profile, updatedIds);
  };

  const handleWordViewed = (id: string) => {
    const currentViewed = profile.viewedWordIds || [];
    if (!currentViewed.includes(id)) {
      const updatedProfile = {
        ...profile,
        viewedWordIds: [...currentViewed, id]
      };
      setProfile(updatedProfile);
      saveState(updatedProfile, masteredIds);
    }
  };

  const handleUpdateStickers = (newStickers: PlacedSticker[]) => {
    const updatedProfile = {
      ...profile,
      placedStickers: newStickers
    };
    setProfile(updatedProfile);
    saveState(updatedProfile, masteredIds);
  };

  const handlePlayFootballGame = () => {
    const updatedProfile = {
      ...profile,
      footballGamesPlayed: (profile.footballGamesPlayed || 0) + 1
    };
    setProfile(updatedProfile);
    saveState(updatedProfile, masteredIds);
  };

  const handleNameChange = (newName: string) => {
    const updatedProfile = {
      ...profile,
      name: newName
    };
    setProfile(updatedProfile);
    saveState(updatedProfile, masteredIds);
  };

  const handleOnboardSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onboardName.trim()) {
      const initialProfile = {
        ...DEFAULT_PROFILE,
        name: onboardName.trim(),
        lastPlayed: new Date().toISOString().split('T')[0]
      };
      setProfile(initialProfile);
      setMasteredIds([]);
      setIsOnboarded(true);
      localStorage.setItem('p1_tamil_onboarded_v1', 'true');
      saveState(initialProfile, []);
      playSound.levelUp();
    }
  };

  const activeCategory = CATEGORIES.find(c => c.id === activeCategoryId);
  const activeCategoryItems = activeCategoryId 
    ? VOCABULARY.filter(v => v.categoryId === activeCategoryId) 
    : [];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans" id="app-root">
      
      {/* ONBOARDING DIALOG SCREEN (First Load) */}
      {!isOnboarded ? (
        <div className="fixed inset-0 bg-gradient-to-tr from-emerald-500 via-teal-500 to-indigo-600 z-50 flex items-center justify-center p-6">
          <motion.div 
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl border-4 border-yellow-200 text-center flex flex-col gap-6"
          >
            <div className="flex flex-col items-center">
              <span className="text-7xl animate-bounce">🦁</span>
              <h1 className="text-3xl font-extrabold text-slate-800 mt-4 leading-tight">
                Primary One Tamil
              </h1>
              <p className="text-slate-500 text-sm mt-1">
                Welcome to your Singapore Syllabus Vocabulary Flashcard Game!
              </p>
            </div>

            <form onSubmit={handleOnboardSubmit} className="flex flex-col gap-4">
              <div className="text-left">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1.5 pl-1">
                  What is your name? (உன் பெயர் என்ன?)
                </label>
                <input
                  type="text"
                  value={onboardName}
                  onChange={(e) => setOnboardName(e.target.value)}
                  placeholder="Kavin / Priya..."
                  maxLength={16}
                  required
                  className="w-full bg-slate-100 border-2 border-slate-100 focus:border-emerald-500 focus:bg-white rounded-2xl px-5 py-4 font-bold text-slate-800 placeholder-slate-400 focus:outline-none transition-all text-base text-center"
                />
              </div>

              <button
                type="submit"
                className="w-full py-4 px-6 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold text-lg shadow-lg hover:shadow-xl transition-all hover:-translate-y-0.5 cursor-pointer"
              >
                Let's Learn Tamil! 🚀
              </button>
            </form>

            <div className="text-[11px] text-slate-400 font-medium leading-relaxed bg-slate-50 p-3.5 rounded-xl border border-slate-100">
              🇸🇬 Aligned to Singapore Primary 1 Tamil curriculum. Featuring real voice speaking & fun unlockable sticker maps!
            </div>
          </motion.div>
        </div>
      ) : null}

      {/* CORE APP HEADER */}
      <header className="bg-white border-b border-slate-100 sticky top-0 z-40 shadow-sm" id="main-app-header">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-4 flex items-center justify-between gap-4">
          
          {/* Logo brand */}
          <div 
            onClick={() => { setCurrentScreen('dashboard'); playSound.flip(); }}
            className="flex items-center gap-2.5 cursor-pointer"
          >
            <div className="bg-gradient-to-tr from-emerald-500 to-teal-500 text-white p-2.5 rounded-2xl shadow">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <span className="font-sans font-black text-slate-800 text-lg tracking-tight block leading-tight">P1 தமிழ்</span>
              <span className="font-sans font-semibold text-[10px] text-slate-400 block uppercase tracking-wider">Singapore Syllabus</span>
            </div>
          </div>

          {/* Core Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1 bg-slate-100 p-1 rounded-2xl">
            <button
              onClick={() => { setCurrentScreen('dashboard'); playSound.flip(); }}
              className={`py-2 px-4 rounded-xl font-bold text-xs flex items-center gap-1.5 transition ${
                currentScreen === 'dashboard' ? 'bg-white text-emerald-800 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Home className="w-4 h-4" /> முகப்பு (Dashboard)
            </button>
            <button
              onClick={() => { setCurrentScreen('stickers'); playSound.flip(); }}
              className={`py-2 px-4 rounded-xl font-bold text-xs flex items-center gap-1.5 transition ${
                currentScreen === 'stickers' ? 'bg-white text-emerald-800 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Palette className="w-4 h-4" /> விளையாட்டுக் களம் (Playground)
            </button>
             <button
              onClick={() => { setCurrentScreen('football'); playSound.flip(); }}
              className={`py-2 px-4 rounded-xl font-bold text-xs flex items-center gap-1.5 transition ${
                currentScreen === 'football' ? 'bg-white text-emerald-800 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              ⚽ கால்பந்து (Football)
            </button>
            <button
              onClick={() => { setCurrentScreen('fighter'); playSound.flip(); }}
              className={`py-2 px-4 rounded-xl font-bold text-xs flex items-center gap-1.5 transition ${
                currentScreen === 'fighter' ? 'bg-white text-emerald-800 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              🦊 விலங்கு சண்டை (Fighter)
            </button>
            <button
              onClick={() => { setCurrentScreen('achievements'); playSound.flip(); }}
              className={`py-2 px-4 rounded-xl font-bold text-xs flex items-center gap-1.5 transition ${
                currentScreen === 'achievements' ? 'bg-white text-emerald-800 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Award className="w-4 h-4" /> சாதனைகள் (Achievements)
            </button>
          </nav>

          {/* Quick Stats & Audio toggle on header */}
          <div className="flex items-center gap-3">
            <div className="bg-amber-50 border border-amber-100 rounded-xl py-1.5 px-3 flex items-center gap-1 text-amber-700 shadow-sm text-xs font-bold">
              <span>⭐</span>
              <span>{profile.xp} XP</span>
            </div>

            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              className={`p-2.5 rounded-xl border transition ${
                soundEnabled 
                  ? 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-700' 
                  : 'bg-rose-50 border-rose-200 text-rose-600'
              }`}
              title={soundEnabled ? 'Mute speech' : 'Enable speech'}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* VIEW WRAPPER CONTAINER */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 md:px-8 py-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentScreen + (activeCategoryId || '')}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.25 }}
            className="w-full"
          >
            {/* Screen 1: Home Dashboard */}
            {currentScreen === 'dashboard' && (
              <Dashboard
                user={profile}
                userMasteredIds={masteredIds}
                onSelectCategory={(catId) => {
                  setActiveCategoryId(catId);
                  setCurrentScreen('flashcards');
                }}
                onLaunchQuiz={() => setCurrentScreen('quiz')}
                onLaunchFootball={() => setCurrentScreen('football')}
                onLaunchFighter={() => setCurrentScreen('fighter')}
                onChangeName={handleNameChange}
              />
            )}

            {/* Screen 2: Flashcards Study viewer */}
            {currentScreen === 'flashcards' && activeCategoryId && activeCategory && (
              <FlashcardViewer
                category={activeCategory}
                items={activeCategoryItems}
                onAddXp={handleAddXp}
                onGoBack={() => {
                  setCurrentScreen('dashboard');
                  setActiveCategoryId(null);
                }}
                userMasteredIds={masteredIds}
                onToggleMastered={handleToggleMastered}
                onWordViewed={handleWordViewed}
              />
            )}

            {/* Screen 3: Challenge Quiz game */}
            {currentScreen === 'quiz' && (
              <DailyQuiz
                profile={profile}
                userMasteredIds={masteredIds}
                onAddXp={handleAddXp}
                categories={CATEGORIES}
                onCloseQuiz={() => setCurrentScreen('dashboard')}
              />
            )}

            {/* Screen 4: Sticker Playground sandbox */}
            {currentScreen === 'stickers' && (
              <StickerBoard
                xp={profile.xp}
                placedStickers={profile.placedStickers || []}
                onUpdateStickers={handleUpdateStickers}
              />
            )}

            {/* Screen 5: Trophy Badge shelf */}
            {currentScreen === 'achievements' && (
              <BadgeShelf xp={profile.xp} />
            )}

            {/* Screen 6: Football Penalty Kick game */}
            {currentScreen === 'football' && (
              <FootballGame
                profile={profile}
                onPlayGame={handlePlayFootballGame}
                onAddXp={handleAddXp}
                onGoBack={() => setCurrentScreen('dashboard')}
              />
            )}

            {/* Screen 7: Animal Fighter arena */}
            {currentScreen === 'fighter' && (
              <AnimalFighter
                profile={profile}
                onAddXp={handleAddXp}
                onGoBack={() => setCurrentScreen('dashboard')}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* MOBILE BOTTOM NAVIGATION BAR */}
      <footer className="md:hidden bg-white border-t border-slate-100 py-3 px-4 sticky bottom-0 z-40 shadow-lg" id="mobile-navigation-footer">
        <div className="flex justify-around items-center">
          <button
            onClick={() => { setCurrentScreen('dashboard'); playSound.flip(); }}
            className={`flex flex-col items-center gap-1 text-[11px] font-extrabold transition ${
              currentScreen === 'dashboard' ? 'text-emerald-600' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <Home className="w-5 h-5" />
            <span>मुखப்பு (Home)</span>
          </button>

          <button
            onClick={() => { setCurrentScreen('stickers'); playSound.flip(); }}
            className={`flex flex-col items-center gap-1 text-[11px] font-extrabold transition ${
              currentScreen === 'stickers' ? 'text-emerald-600' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <Palette className="w-5 h-5" />
            <span>விளையாட்டு (Playground)</span>
          </button>

          <button
            onClick={() => { setCurrentScreen('football'); playSound.flip(); }}
            className={`flex flex-col items-center gap-1 text-[11px] font-extrabold transition ${
              currentScreen === 'football' ? 'text-emerald-600' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <span className="text-xl">⚽</span>
            <span>கால்பந்து (Football)</span>
          </button>

          <button
            onClick={() => { setCurrentScreen('fighter'); playSound.flip(); }}
            className={`flex flex-col items-center gap-1 text-[11px] font-extrabold transition ${
              currentScreen === 'fighter' ? 'text-emerald-600' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <span className="text-xl">🦊</span>
            <span>சண்டை (Fighter)</span>
          </button>

          <button
            onClick={() => { setCurrentScreen('achievements'); playSound.flip(); }}
            className={`flex flex-col items-center gap-1 text-[11px] font-extrabold transition ${
              currentScreen === 'achievements' ? 'text-emerald-600' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <Award className="w-5 h-5" />
            <span>சாதனை (Badge)</span>
          </button>
        </div>
      </footer>
    </div>
  );
}
