import React, { useState } from 'react';
import { Category, UserProfile, VocabularyItem } from '../types';
import { CATEGORIES, VOCABULARY } from '../data';
import { playSound } from '../utils/audio';
import { BookOpen, HelpCircle, Trophy, Flame, Sparkles, Star, Award, ChevronRight, User } from 'lucide-react';

interface DashboardProps {
  user: UserProfile;
  userMasteredIds: string[];
  onSelectCategory: (categoryId: string) => void;
  onLaunchQuiz: () => void;
  onLaunchFootball: () => void;
  onLaunchFighter: () => void;
  onChangeName: (newName: string) => void;
}

const AVATARS = [
  { emoji: '🦁', name: 'சிங்கம் (Lion)' },
  { emoji: '🐯', name: 'புலி (Tiger)' },
  { emoji: '🐘', name: 'யானை (Elephant)' },
  { emoji: '🦄', name: 'Unicorn' },
  { emoji: '🧑‍🎓', name: 'Scholar Boy' },
  { emoji: '👩‍🎓', name: 'Scholar Girl' }
];

export default function Dashboard({
  user,
  userMasteredIds,
  onSelectCategory,
  onLaunchQuiz,
  onLaunchFootball,
  onLaunchFighter,
  onChangeName
}: DashboardProps) {
  const [isEditingName, setIsEditingName] = useState<boolean>(false);
  const [tempName, setTempName] = useState<string>(user.name);
  const [selectedAvatar, setSelectedAvatar] = useState<string>(
    localStorage.getItem('user_avatar') || '🦁'
  );

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    if (tempName.trim()) {
      onChangeName(tempName.trim());
      setIsEditingName(false);
      playSound.success();
    }
  };

  const handleAvatarChange = (avatar: string) => {
    setSelectedAvatar(avatar);
    localStorage.setItem('user_avatar', avatar);
    playSound.flip();
  };

  // Calculate overall mastery metrics
  const totalItems = VOCABULARY.length;
  const totalMastered = userMasteredIds.length;
  const masteryPercent = Math.round((totalMastered / totalItems) * 100) || 0;

  // Level calculator: every 100 XP = 1 Level
  const userLevel = Math.floor(user.xp / 100) + 1;
  const xpInCurrentLevel = user.xp % 100;

  return (
    <div className="flex flex-col gap-6" id="dashboard-root">
      {/* Profile & XP Path Banner */}
      <div className="bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 rounded-3xl p-6 md:p-8 text-white shadow-xl relative overflow-hidden">
        {/* Background bubbles decoration */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute -bottom-10 left-10 w-44 h-44 bg-white/5 rounded-full blur-2xl pointer-events-none" />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="flex items-center gap-4">
            {/* Avatar Selector trigger */}
            <div className="relative group">
              <span className="text-6xl md:text-7xl bg-white/25 backdrop-blur-md p-3.5 rounded-2xl block border-2 border-white/20 select-none shadow animate-pulse">
                {selectedAvatar}
              </span>
            </div>

            <div>
              {isEditingName ? (
                <form onSubmit={handleSaveName} className="flex items-center gap-2 mt-1">
                  <input
                    type="text"
                    value={tempName}
                    onChange={(e) => setTempName(e.target.value)}
                    maxLength={15}
                    className="bg-white/20 border border-white/40 rounded-xl px-3 py-1.5 text-white font-bold placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-white max-w-[150px] text-sm"
                    placeholder="Enter Name"
                    autoFocus
                  />
                  <button
                    type="submit"
                    className="bg-white text-emerald-800 font-extrabold px-3 py-1.5 rounded-xl text-xs shadow hover:bg-emerald-50 transition"
                  >
                    Save
                  </button>
                </form>
              ) : (
                <div className="flex items-center gap-2 mt-1">
                  <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
                    வணக்கம், {user.name}! 👋
                  </h1>
                  <button
                    onClick={() => { setIsEditingName(true); playSound.flip(); }}
                    className="text-xs bg-white/20 hover:bg-white/35 font-bold px-2 py-1 rounded-lg transition"
                  >
                    ✏️ Edit
                  </button>
                </div>
              )}
              <p className="text-white/80 text-sm font-medium mt-1">
                Singapore Syllabus Primary 1 Tamil Flashcards
              </p>

              {/* Avatar options picker */}
              <div className="flex flex-wrap items-center gap-1.5 mt-3 bg-white/10 p-1.5 rounded-xl max-w-sm">
                <span className="text-[10px] font-bold text-white/70 uppercase tracking-wider mr-1 pl-1">Avatar:</span>
                {AVATARS.map((av) => (
                  <button
                    key={av.emoji}
                    onClick={() => handleAvatarChange(av.emoji)}
                    title={av.name}
                    className={`p-1 rounded-lg text-lg transition ${
                      selectedAvatar === av.emoji ? 'bg-white scale-110 shadow-sm' : 'hover:bg-white/20'
                    }`}
                  >
                    {av.emoji}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Gamified Level & XP gauge */}
          <div className="bg-black/15 backdrop-blur-md p-4 rounded-2xl border border-white/10 min-w-[200px] flex flex-col gap-2">
            <div className="flex justify-between items-center text-xs font-bold">
              <span className="flex items-center gap-1"><Star className="w-3.5 h-3.5 text-yellow-300 fill-yellow-300" /> LEVEL {userLevel}</span>
              <span className="opacity-80">{user.xp} Total XP</span>
            </div>

            {/* Level XP bar */}
            <div className="bg-white/20 h-3 rounded-full overflow-hidden relative">
              <div 
                className="h-full bg-yellow-300 transition-all duration-500"
                style={{ width: `${xpInCurrentLevel}%` }}
              />
            </div>
            <div className="flex justify-between text-[10px] font-bold opacity-75">
              <span>0 XP</span>
              <span>{100 - xpInCurrentLevel} XP to Level {userLevel + 1}!</span>
            </div>
          </div>
        </div>
      </div>

      {/* Daily Progress Highlights Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Streak card */}
        <div className="bg-orange-50 border-2 border-orange-100 rounded-3xl p-5 flex items-center gap-4 shadow-sm hover:shadow-md transition">
          <div className="bg-orange-500 text-white p-3 rounded-2xl text-2xl shadow">
            <Flame className="w-8 h-8 fill-white" />
          </div>
          <div>
            <p className="text-xs text-orange-600 font-extrabold uppercase tracking-wider">Practice Streak</p>
            <p className="text-2xl font-black text-slate-800">{user.streak} Days</p>
            <p className="text-xs text-slate-400 font-medium mt-0.5">Practice daily to keep it blazing!</p>
          </div>
        </div>

        {/* Syllabus Completed card */}
        <div className="bg-purple-50 border-2 border-purple-100 rounded-3xl p-5 flex items-center gap-4 shadow-sm hover:shadow-md transition">
          <div className="bg-purple-500 text-white p-3 rounded-2xl text-2xl shadow">
            <BookOpen className="w-8 h-8" />
          </div>
          <div>
            <p className="text-xs text-purple-600 font-extrabold uppercase tracking-wider">Syllabus Mastered</p>
            <p className="text-2xl font-black text-slate-800">{masteryPercent}%</p>
            <p className="text-xs text-slate-400 font-medium mt-0.5">Mastered {totalMastered} of {totalItems} words</p>
          </div>
        </div>

        {/* Daily Goals card */}
        <div className="bg-blue-50 border-2 border-blue-100 rounded-3xl p-5 flex items-center gap-4 shadow-sm hover:shadow-md transition">
          <div className="bg-blue-500 text-white p-3 rounded-2xl text-2xl shadow">
            <Award className="w-8 h-8" />
          </div>
          <div>
            <p className="text-xs text-blue-600 font-extrabold uppercase tracking-wider">Daily Goal Progress</p>
            <p className="text-2xl font-black text-slate-800">
              {totalMastered >= 5 ? 'Completed! 🌟' : `${Math.min(5, totalMastered)} / 5 Words`}
            </p>
            <p className="text-xs text-slate-400 font-medium mt-0.5">Master 5 terms to satisfy your goal!</p>
          </div>
        </div>
      </div>

      {/* Main launch Daily Quiz section */}
      <div className="bg-amber-400/10 border-4 border-amber-300 rounded-3xl p-6 flex flex-col md:flex-row items-center justify-between gap-6 shadow-sm">
        <div className="flex items-center gap-4">
          <span className="text-5xl">⚡</span>
          <div>
            <h3 className="text-xl font-black text-amber-900 flex items-center gap-1.5">
              தினசரி சவால் (Daily Vocabulary Challenge!)
            </h3>
            <p className="text-slate-600 text-sm mt-0.5">
              Take a fun 5-question multiple choice spelling & meaning trivia. Double bonus XP!
            </p>
          </div>
        </div>
        <button
          onClick={() => { onLaunchQuiz(); playSound.flip(); }}
          className="w-full md:w-auto py-3.5 px-8 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-base shadow-lg hover:shadow-xl transition-all hover:-translate-y-0.5 flex items-center justify-center gap-2 cursor-pointer"
        >
          Play Challenge Quiz <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* Main launch Football Penalty Kick section */}
      <div className="bg-emerald-500/10 border-4 border-emerald-300 rounded-3xl p-6 flex flex-col md:flex-row items-center justify-between gap-6 shadow-sm">
        <div className="flex items-center gap-4">
          <span className="text-5xl">⚽</span>
          <div>
            <h3 className="text-xl font-black text-emerald-900 flex items-center gap-1.5">
              கால்பந்து உதை சவால் (Penalty Kick Challenge!)
            </h3>
            <p className="text-slate-600 text-sm mt-0.5">
              Shoot penalty kicks against smart animal goalkeepers to win extra bonus XP!
            </p>
            <div className="flex items-center gap-2.5 mt-2">
              <span className="bg-emerald-100 text-emerald-800 font-extrabold text-xs px-2.5 py-1 rounded-full flex items-center gap-1">
                🎟️ {Math.max(0, Math.floor(user.xp / 30) - (user.footballGamesPlayed || 0))} Available Tickets
              </span>
              <span className="text-xs font-bold text-slate-400">
                (Next ticket at {30 - (user.xp % 30)} more XP)
              </span>
            </div>
          </div>
        </div>
        <button
          onClick={() => { onLaunchFootball(); playSound.flip(); }}
          className="w-full md:w-auto py-3.5 px-8 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold text-base shadow-lg hover:shadow-xl transition-all hover:-translate-y-0.5 flex items-center justify-center gap-2 cursor-pointer"
        >
          Play Penalty Kick <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* Main launch Animal Fighter section */}
      <div className="bg-amber-500/10 border-4 border-amber-300 rounded-3xl p-6 flex flex-col md:flex-row items-center justify-between gap-6 shadow-sm">
        <div className="flex items-center gap-4">
          <span className="text-5xl">🦊</span>
          <div>
            <h3 className="text-xl font-black text-amber-900 flex items-center gap-1.5">
              விலங்கு சண்டை (Animal Fighter Arena!)
            </h3>
            <p className="text-slate-600 text-sm mt-0.5">
              Battle naughty animal bosses in turn-based combat using correct Tamil translations for critical damage!
            </p>
            <div className="flex items-center gap-2.5 mt-2">
              <span className="bg-amber-100 text-amber-800 font-extrabold text-xs px-2.5 py-1 rounded-full flex items-center gap-1">
                🎮 No Tickets Required
              </span>
              <span className="text-xs font-bold text-amber-600">
                🏆 Win to get +20 XP rewards!
              </span>
            </div>
          </div>
        </div>
        <button
          onClick={() => { onLaunchFighter(); playSound.flip(); }}
          className="w-full md:w-auto py-3.5 px-8 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-base shadow-lg hover:shadow-xl transition-all hover:-translate-y-0.5 flex items-center justify-center gap-2 cursor-pointer"
        >
          Enter Fight Arena <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* Vocabulary Categories grid */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-extrabold text-slate-800">
            📖 பாடங்கள் (Vocabulary Lessons)
          </h2>
          <span className="text-xs font-bold text-slate-400">Singapore MOE Primary 1</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {CATEGORIES.map((cat) => {
            // Count total words and mastered words for this specific category
            const catWords = VOCABULARY.filter(v => v.categoryId === cat.id);
            const catMastered = catWords.filter(v => userMasteredIds.includes(v.id)).length;
            const progressPct = Math.round((catMastered / catWords.length) * 100) || 0;

            const viewedWordIds = user.viewedWordIds || [];
            const catViewed = catWords.filter(v => viewedWordIds.includes(v.id)).length;
            const readPct = Math.round((catViewed / catWords.length) * 100) || 0;

            return (
              <div
                key={cat.id}
                className={`rounded-3xl border-2 p-5 bg-white transition-all flex flex-col justify-between gap-4 shadow-sm hover:shadow-md ${cat.color}`}
              >
                <div>
                  {/* Category title */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <span className="text-3xl bg-white p-1.5 rounded-xl shadow-sm border border-slate-100">
                        {cat.icon}
                      </span>
                      <div>
                        <h3 className="font-extrabold text-slate-800 text-lg leading-tight">
                          {cat.nameEnglish}
                        </h3>
                        <p className="font-sans font-semibold text-slate-500 text-xs">
                          {cat.nameTamil}
                        </p>
                      </div>
                    </div>

                    <span className="text-xs font-bold bg-white/70 py-1 px-2.5 rounded-full text-slate-600 border border-slate-100">
                      {catWords.length} words
                    </span>
                  </div>

                  {/* Progress detail */}
                  <div className="mt-4 flex flex-col gap-3 bg-slate-50/85 p-3 rounded-2xl border border-slate-100/50">
                    <div className="flex flex-col gap-1">
                      <div className="flex justify-between text-[11px] font-black text-indigo-600 uppercase tracking-wide">
                        <span>📖 படித்தல் (Reading):</span>
                        <span>{catViewed} / {catWords.length} Words ({readPct}%)</span>
                      </div>
                      <div className="bg-slate-200 h-2 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-indigo-500 rounded-full transition-all duration-300"
                          style={{ width: `${readPct}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex flex-col gap-1">
                      <div className="flex justify-between text-[11px] font-black text-amber-600 uppercase tracking-wide">
                        <span>⭐ தேர்ச்சி (Mastery):</span>
                        <span>{catMastered} / {catWords.length} Words ({progressPct}%)</span>
                      </div>
                      <div className="bg-slate-200 h-2 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-amber-500 rounded-full transition-all duration-300"
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Navigation actions */}
                <div className="flex gap-2 border-t border-slate-100/50 pt-3 mt-1">
                  <button
                    onClick={() => { onSelectCategory(cat.id); playSound.flip(); }}
                    className="flex-1 py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
                  >
                    <BookOpen className="w-4 h-4" /> Start Flashcards
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
