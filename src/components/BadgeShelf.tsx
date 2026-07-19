import React from 'react';
import { Badge } from '../types';
import { BADGES } from '../data';
import { Trophy, Star, Award, ShieldCheck, Lock } from 'lucide-react';
import { playSound } from '../utils/audio';

interface BadgeShelfProps {
  xp: number;
}

export default function BadgeShelf({ xp }: BadgeShelfProps) {
  return (
    <div className="bg-white rounded-3xl p-6 shadow-xl border-4 border-amber-100 flex flex-col gap-6" id="badge-shelf-root">
      <div>
        <h2 className="text-2xl font-bold font-sans text-amber-800 flex items-center gap-2">
          🏆 எனது சாதனைகள் (My Achievement Shelf)
        </h2>
        <p className="text-gray-500 text-sm mt-1">
          Keep learning to unlock all 5 Singapore Tamil syllabus milestone badges!
        </p>
      </div>

      {/* Grid of badges */}
      <div className="grid grid-cols-1 sm:grid-cols-5 gap-4">
        {BADGES.map((badge) => {
          const isUnlocked = xp >= badge.unlockedAtXp;
          
          return (
            <div
              key={badge.id}
              onClick={() => {
                if (isUnlocked) {
                  playSound.sparkle();
                } else {
                  playSound.fail();
                }
              }}
              className={`flex flex-col items-center text-center p-5 rounded-2xl border-2 transition-all cursor-pointer ${
                isUnlocked
                  ? 'bg-amber-50/50 border-amber-200 hover:bg-amber-100/50 hover:border-amber-300 shadow-sm'
                  : 'bg-slate-50 border-slate-100 opacity-60 hover:opacity-80'
              }`}
            >
              {/* Badge Icon Slot */}
              <div className="relative">
                <div className={`w-16 h-16 rounded-full flex items-center justify-center text-4xl shadow-inner relative z-10 ${
                  isUnlocked ? 'bg-gradient-to-tr from-yellow-300 to-amber-400 border-2 border-white' : 'bg-slate-200 border-2 border-slate-100'
                }`}>
                  {isUnlocked ? badge.icon : <Lock className="w-6 h-6 text-slate-400" />}
                </div>

                {isUnlocked && (
                  <div className="absolute -top-1 -right-1 bg-emerald-500 text-white rounded-full p-0.5 z-20 shadow">
                    <ShieldCheck className="w-3.5 h-3.5" />
                  </div>
                )}
              </div>

              {/* Badge Details */}
              <h3 className={`font-extrabold text-sm mt-3 ${isUnlocked ? 'text-slate-800' : 'text-slate-500'}`}>
                {badge.title}
              </h3>
              
              <p className="text-[11px] text-slate-400 font-medium leading-tight mt-1 px-1">
                {badge.description}
              </p>

              {/* XP Requirement label */}
              <div className="mt-3">
                {isUnlocked ? (
                  <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                    Unlocked! 🎉
                  </span>
                ) : (
                  <span className="bg-slate-200 text-slate-600 text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                    🔒 {badge.unlockedAtXp} XP
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
