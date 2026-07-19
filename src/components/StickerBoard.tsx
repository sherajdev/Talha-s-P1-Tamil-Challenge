import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sticker, PlacedSticker } from '../types';
import { STICKERS } from '../data';
import { playSound } from '../utils/audio';
import { Sparkles, Trash2, RotateCcw, Plus, HelpCircle } from 'lucide-react';

interface StickerBoardProps {
  xp: number;
  placedStickers: PlacedSticker[];
  onUpdateStickers: (newStickers: PlacedSticker[]) => void;
}

export default function StickerBoard({ xp, placedStickers, onUpdateStickers }: StickerBoardProps) {
  const [selectedSticker, setSelectedSticker] = useState<string | null>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const [activePlaygroundBg, setActivePlaygroundBg] = useState<'park' | 'space' | 'ocean'>('park');

  // Filter stickers that are unlocked based on current XP
  const unlockedStickers = STICKERS.filter(s => xp >= s.requiredXp);
  const lockedStickers = STICKERS.filter(s => xp < s.requiredXp);

  // Handle placing a sticker by clicking on the board
  const handleBoardClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!selectedSticker || !boardRef.current) return;

    const rect = boardRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    const newPlaced: PlacedSticker = {
      id: `placed_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      stickerId: selectedSticker,
      x: Math.max(2, Math.min(95, x)), // clamp slightly inside borders
      y: Math.max(2, Math.min(95, y)),
      scale: 1.0
    };

    onUpdateStickers([...placedStickers, newPlaced]);
    playSound.sparkle();
    
    // Clear selection so they can interact
    setSelectedSticker(null);
  };

  // Drag handlers or touch support for placed stickers
  const moveSticker = (id: string, dx: number, dy: number) => {
    const updated = placedStickers.map(st => {
      if (st.id === id) {
        return {
          ...st,
          x: Math.max(2, Math.min(95, st.x + dx)),
          y: Math.max(2, Math.min(95, st.y + dy))
        };
      }
      return st;
    });
    onUpdateStickers(updated);
  };

  const changeScale = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = placedStickers.map(st => {
      if (st.id === id) {
        let nextScale = st.scale + 0.25;
        if (nextScale > 2.0) nextScale = 0.75;
        return { ...st, scale: nextScale };
      }
      return st;
    });
    onUpdateStickers(updated);
    playSound.flip();
  };

  const removeSticker = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = placedStickers.filter(st => st.id !== id);
    onUpdateStickers(updated);
    playSound.fail();
  };

  const clearAllStickers = () => {
    if (confirm('Do you want to clear your playground?')) {
      onUpdateStickers([]);
      playSound.fail();
    }
  };

  // Playground backdrops
  const getBgClass = () => {
    switch (activePlaygroundBg) {
      case 'space':
        return 'bg-gradient-to-b from-slate-900 via-indigo-950 to-slate-900 border-indigo-900';
      case 'ocean':
        return 'bg-gradient-to-b from-sky-400 via-cyan-300 to-blue-500 border-sky-400';
      default: // Park
        return 'bg-gradient-to-b from-sky-200 via-emerald-100 to-emerald-300 border-emerald-300';
    }
  };

  return (
    <div className="bg-white rounded-3xl p-6 shadow-xl border-4 border-emerald-100 flex flex-col gap-6" id="sticker-board-root">
      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold font-sans text-emerald-800 flex items-center gap-2">
            🎨 எனது விளையாட்டுக் களம் (My Sticker Playground)
          </h2>
          <p className="text-gray-500 text-sm mt-1">
            Unlock cute stickers by learning Tamil! Click a sticker, then tap anywhere on the scene to place it.
          </p>
        </div>
        
        {/* Backdrop switches */}
        <div className="flex items-center gap-2 bg-slate-100 p-1.5 rounded-2xl self-start">
          <button 
            onClick={() => { setActivePlaygroundBg('park'); playSound.flip(); }}
            className={`px-3 py-1.5 text-xs font-semibold rounded-xl transition ${activePlaygroundBg === 'park' ? 'bg-emerald-500 text-white shadow' : 'text-gray-600 hover:text-gray-800'}`}
          >
            🏡 பூங்கா (Park)
          </button>
          <button 
            onClick={() => { setActivePlaygroundBg('space'); playSound.flip(); }}
            className={`px-3 py-1.5 text-xs font-semibold rounded-xl transition ${activePlaygroundBg === 'space' ? 'bg-indigo-900 text-white shadow' : 'text-gray-600 hover:text-gray-800'}`}
          >
            🚀 விண்வெளி (Space)
          </button>
          <button 
            onClick={() => { setActivePlaygroundBg('ocean'); playSound.flip(); }}
            className={`px-3 py-1.5 text-xs font-semibold rounded-xl transition ${activePlaygroundBg === 'ocean' ? 'bg-sky-500 text-white shadow' : 'text-gray-600 hover:text-gray-800'}`}
          >
            🌊 கடல் (Ocean)
          </button>
        </div>
      </div>

      {/* Main Sandbox Scene Board */}
      <div 
        ref={boardRef}
        onClick={handleBoardClick}
        className={`relative w-full aspect-[16/9] min-h-[300px] md:min-h-[400px] rounded-2xl border-4 ${getBgClass()} overflow-hidden cursor-crosshair shadow-inner transition-all duration-500`}
      >
        {/* Background elements decoration based on theme */}
        {activePlaygroundBg === 'park' && (
          <div className="absolute inset-0 pointer-events-none select-none">
            {/* Sun */}
            <div className="absolute top-8 right-12 w-16 h-16 bg-yellow-400 rounded-full blur-[1px] opacity-80 animate-pulse" />
            {/* Clouds */}
            <div className="absolute top-12 left-10 text-4xl opacity-50">☁️</div>
            <div className="absolute top-6 left-1/3 text-3xl opacity-30">☁️</div>
            {/* Mountains/Trees */}
            <div className="absolute bottom-12 left-0 right-0 h-24 flex justify-between items-end px-12 opacity-40">
              <span className="text-6xl">🌲</span>
              <span className="text-7xl">🌳</span>
              <span className="text-6xl">🏡</span>
              <span className="text-7xl">🌳</span>
            </div>
            {/* Grass texture at bottom */}
            <div className="absolute bottom-0 inset-x-0 h-10 bg-emerald-400/30 border-t border-emerald-500/20" />
          </div>
        )}

        {activePlaygroundBg === 'space' && (
          <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
            {/* Twinkling stars */}
            <div className="absolute top-8 left-8 text-white text-xs opacity-70 animate-pulse">⭐</div>
            <div className="absolute top-24 left-1/2 text-white text-xs opacity-40 animate-ping">✨</div>
            <div className="absolute top-10 right-1/4 text-white text-sm opacity-80">🌟</div>
            <div className="absolute bottom-20 left-12 text-white text-xs opacity-50 animate-pulse">⭐</div>
            {/* Moon/Planets */}
            <div className="absolute top-12 right-12 text-6xl opacity-80">🪐</div>
            <div className="absolute top-36 left-20 text-5xl opacity-40">🌍</div>
          </div>
        )}

        {activePlaygroundBg === 'ocean' && (
          <div className="absolute inset-0 pointer-events-none select-none">
            {/* Sun beams */}
            <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-cyan-100/10 to-yellow-100/10" />
            <div className="absolute top-4 left-6 text-3xl opacity-75">⛵</div>
            <div className="absolute bottom-4 left-0 right-0 h-16 flex justify-around items-end opacity-40">
              <span className="text-4xl">🐚</span>
              <span className="text-5xl">🐠</span>
              <span className="text-4xl">🦞</span>
              <span className="text-5xl">🐙</span>
            </div>
          </div>
        )}

        {/* Placing Instruction overlay when a sticker is active */}
        {selectedSticker && (
          <div className="absolute inset-0 bg-black/10 backdrop-blur-[1px] flex items-center justify-center pointer-events-none">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-emerald-600 text-white font-semibold text-sm md:text-base px-6 py-3 rounded-full shadow-lg flex items-center gap-2"
            >
              <Sparkles className="w-5 h-5 animate-spin" />
              <span>Tap anywhere to place your {STICKERS.find(s => s.id === selectedSticker)?.emoji} sticker!</span>
            </motion.div>
          </div>
        )}

        {/* Placed Stickers rendering */}
        <AnimatePresence>
          {placedStickers.map((placed) => {
            const definition = STICKERS.find(s => s.id === placed.stickerId);
            if (!definition) return null;

            return (
              <motion.div
                key={placed.id}
                initial={{ scale: 0 }}
                animate={{ scale: placed.scale, x: '-50%', y: '-50%' }}
                exit={{ scale: 0 }}
                transition={{ type: 'spring', damping: 15 }}
                className="absolute group select-none origin-center"
                style={{
                  left: `${placed.x}%`,
                  top: `${placed.y}%`,
                  zIndex: 20
                }}
              >
                {/* Visual control ring on hover / touch */}
                <div className="text-4xl md:text-5xl cursor-move filter drop-shadow-md active:scale-95 transition-transform">
                  {definition.emoji}
                </div>

                {/* Sticker helper menu */}
                <div className="absolute -top-10 left-1/2 -translate-x-1/2 hidden group-hover:flex items-center gap-1 bg-white/95 backdrop-blur shadow-md px-2 py-1 rounded-lg border border-slate-200 z-50 text-xs">
                  <button 
                    onClick={(e) => changeScale(placed.id, e)}
                    title="Change Size"
                    className="p-1 hover:bg-slate-100 rounded text-emerald-600"
                  >
                    🔍 {Math.round(placed.scale * 100)}%
                  </button>
                  <button 
                    onClick={(e) => removeSticker(placed.id, e)}
                    title="Remove Sticker"
                    className="p-1 hover:bg-rose-100 hover:text-rose-600 rounded text-gray-500"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {/* Empty Scene Help */}
        {placedStickers.length === 0 && !selectedSticker && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 bg-emerald-800/5 select-none pointer-events-none">
            <HelpCircle className="w-12 h-12 text-emerald-600/30 mb-2" />
            <p className="text-emerald-950/40 font-bold text-lg">Your playground is waiting for you!</p>
            <p className="text-emerald-950/30 text-xs mt-1">Select an unlocked sticker below and place it here.</p>
          </div>
        )}
      </div>

      {/* Stickers selection panel */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-slate-700 text-sm flex items-center gap-1.5">
            🎯 எனது ஸ்டிக்கர்கள் (Select a sticker to place):
          </h3>
          {placedStickers.length > 0 && (
            <button
              onClick={clearAllStickers}
              className="text-xs flex items-center gap-1 text-slate-400 hover:text-rose-500 transition font-medium"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Clear Playground
            </button>
          )}
        </div>

        {/* Unlocked sticker container */}
        <div className="grid grid-cols-5 sm:grid-cols-10 gap-3">
          {unlockedStickers.map((sticker) => {
            const isSelected = selectedSticker === sticker.id;
            return (
              <motion.button
                key={sticker.id}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => {
                  setSelectedSticker(isSelected ? null : sticker.id);
                  playSound.flip();
                }}
                className={`aspect-square flex flex-col items-center justify-center rounded-2xl border-2 transition-all p-2 ${
                  isSelected 
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-700 shadow-md ring-2 ring-emerald-400' 
                    : 'border-slate-100 bg-slate-50 hover:bg-slate-100 text-slate-800 hover:border-slate-300'
                }`}
              >
                <span className="text-3xl filter drop-shadow-sm mb-1">{sticker.emoji}</span>
                <span className="text-[10px] font-medium text-slate-500 overflow-hidden text-ellipsis whitespace-nowrap max-w-full">
                  {sticker.name}
                </span>
              </motion.button>
            );
          })}

          {/* Locked stickers placeholder */}
          {lockedStickers.map((sticker) => (
            <div
              key={sticker.id}
              className="aspect-square flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-100/50 text-slate-400 select-none relative group cursor-not-allowed"
            >
              <span className="text-2xl opacity-30 grayscale filter drop-shadow-sm">{sticker.emoji}</span>
              <span className="text-[9px] font-bold text-slate-400 mt-1">
                🔒 {sticker.requiredXp} XP
              </span>

              {/* Hover locked description */}
              <div className="absolute bottom-full mb-2 hidden group-hover:block bg-slate-800 text-white text-[10px] py-1 px-2 rounded shadow-lg whitespace-nowrap z-50">
                Unlock {sticker.name} at {sticker.requiredXp} XP!
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
