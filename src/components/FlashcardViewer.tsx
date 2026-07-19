import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { VocabularyItem, Category } from '../types';
import { speakWord, playSound } from '../utils/audio';
import { Volume2, ArrowLeft, ArrowRight, Check, Award, RefreshCw, Star, Info } from 'lucide-react';

interface FlashcardViewerProps {
  category: Category;
  items: VocabularyItem[];
  onAddXp: (amount: number) => void;
  onGoBack: () => void;
  userMasteredIds: string[]; // List of mastered vocabulary item IDs
  onToggleMastered: (id: string, mastered: boolean) => void;
  onWordViewed?: (id: string) => void;
}

export default function FlashcardViewer({
  category,
  items,
  onAddXp,
  onGoBack,
  userMasteredIds,
  onToggleMastered,
  onWordViewed
}: FlashcardViewerProps) {
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [isFlipped, setIsFlipped] = useState<boolean>(false);
  const [speechSpeed, setSpeechSpeed] = useState<boolean>(false); // false = normal, true = turtle slow

  const currentItem = items[currentIdx];
  const isMastered = userMasteredIds.includes(currentItem.id);

  // Mark word as viewed/read on mount or card change
  useEffect(() => {
    if (currentItem && onWordViewed) {
      onWordViewed(currentItem.id);
    }
  }, [currentItem?.id, onWordViewed]);

  const handleNext = () => {
    if (currentIdx < items.length - 1) {
      setCurrentIdx(prev => prev + 1);
      setIsFlipped(false);
      playSound.flip();
    }
  };

  const handlePrev = () => {
    if (currentIdx > 0) {
      setCurrentIdx(prev => prev - 1);
      setIsFlipped(false);
      playSound.flip();
    }
  };

  const handleFlip = () => {
    setIsFlipped(!isFlipped);
    playSound.flip();
  };

  const handleSpeak = (text: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    speakWord(text, 'ta-IN', speechSpeed);
  };

  const handleSpeakEnglish = (text: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    speakWord(text, 'en-US', speechSpeed);
  };

  const handleMasterClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isMastered) {
      onToggleMastered(currentItem.id, true);
      onAddXp(5); // +5 XP for mastering a word
      playSound.sparkle();
    } else {
      onToggleMastered(currentItem.id, false);
      playSound.fail();
    }
  };

  // Determine progress percentage
  const progressPercent = Math.round(((currentIdx + 1) / items.length) * 100);

  return (
    <div className="flex flex-col gap-6 max-w-xl mx-auto" id="flashcard-viewer-root">
      {/* Category header / navigator */}
      <div className="flex items-center justify-between">
        <button
          onClick={onGoBack}
          className="flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-slate-800 transition"
        >
          <ArrowLeft className="w-4 h-4" /> Go Back
        </button>

        <div className="flex items-center gap-2">
          <span className="text-2xl">{category.icon}</span>
          <div className="text-right">
            <h3 className="font-sans font-extrabold text-slate-800 text-sm leading-tight">{category.nameEnglish}</h3>
            <p className="font-sans font-semibold text-slate-400 text-xs">{category.nameTamil}</p>
          </div>
        </div>
      </div>

      {/* Progress indicators bar */}
      <div className="bg-slate-100 h-2.5 rounded-full overflow-hidden w-full relative">
        <div 
          className={`h-full bg-gradient-to-r ${category.bgGradient} transition-all duration-300`}
          style={{ width: `${progressPercent}%` }}
        />
        <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[9px] font-bold text-slate-500">
          {currentIdx + 1} / {items.length} Card
        </span>
      </div>

      {/* Speed dial controller */}
      <div className="flex justify-end">
        <button 
          onClick={() => { setSpeechSpeed(!speechSpeed); playSound.flip(); }}
          className={`text-xs font-bold py-1 px-3 rounded-full flex items-center gap-1.5 transition ${speechSpeed ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
        >
          🐢 {speechSpeed ? 'Slow Speak (Tamil & English)' : 'Normal Speak (Kids)'}
        </button>
      </div>

      {/* Flip Card Stage */}
      <div 
        className="relative h-[340px] md:h-[380px] w-full cursor-pointer select-none"
        style={{ perspective: '1000px' }}
        onClick={handleFlip}
      >
        <motion.div
          animate={{ rotateY: isFlipped ? 180 : 0 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="w-full h-full relative"
          style={{ transformStyle: 'preserve-3d' }}
        >
          {/* FRONT SIDE */}
          <div 
            className={`absolute inset-0 bg-white rounded-3xl p-6 shadow-xl border-4 flex flex-col justify-between transition-all ${
              isMastered ? 'border-amber-300 ring-4 ring-amber-100/50' : 'border-slate-100'
            }`}
            style={{ backfaceVisibility: 'hidden' }}
          >
            {/* Top info and master indicator */}
            <div className="flex justify-between items-center">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                <Info className="w-3.5 h-3.5 text-slate-300" /> Click to Flip
              </span>
              
              {isMastered && (
                <span className="bg-amber-100 text-amber-800 text-xs font-bold py-1 px-2.5 rounded-full flex items-center gap-1.5 shadow-sm animate-pulse">
                  <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" /> Mastered (+5 XP)
                </span>
              )}
            </div>

            {/* Middle visual & text */}
            <div className="flex flex-col items-center justify-center text-center flex-1 gap-2">
              <span className="text-7xl md:text-8xl select-none filter drop-shadow-sm leading-none">{currentItem.emoji}</span>
              
              {/* Large beautiful Tamil Word */}
              <h2 className="text-4xl md:text-5xl font-sans font-medium text-slate-800 leading-normal tracking-wide px-2 select-all">
                {currentItem.word}
              </h2>

              {/* Transliteration phonetics */}
              <p className="text-base text-slate-400 font-bold tracking-wide italic">
                {currentItem.transliteration}
              </p>
            </div>

            {/* Bottom bar with Speech controller */}
            <div className="flex justify-between items-center pt-2">
              <button
                onClick={(e) => handleMasterClick(e)}
                className={`py-2 px-3 rounded-2xl text-xs font-bold transition flex items-center gap-1.5 ${
                  isMastered
                    ? 'bg-amber-500 text-white shadow-md'
                    : 'bg-slate-100 hover:bg-amber-100 hover:text-amber-700 text-slate-600'
                }`}
              >
                <Award className="w-4 h-4" /> {isMastered ? 'Mastered!' : 'Master Word'}
              </button>

              <button
                onClick={(e) => handleSpeak(currentItem.word, e)}
                className="w-12 h-12 rounded-full bg-slate-900 hover:bg-slate-800 text-white flex items-center justify-center shadow-md transition active:scale-90"
                title="Hear Tamil Pronunciation"
              >
                <Volume2 className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* BACK SIDE */}
          <div 
            className="absolute inset-0 bg-white rounded-3xl p-6 shadow-xl border-4 border-slate-100 flex flex-col justify-between"
            style={{ 
              backfaceVisibility: 'hidden', 
              transform: 'rotateY(180deg)'
            }}
          >
            {/* Top bar info */}
            <div className="flex justify-between items-center border-b border-slate-50 pb-2">
              <span className="text-xs font-bold text-slate-400">ENGLISH MEANING</span>
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                <RefreshCw className="w-3.5 h-3.5 text-slate-300" /> Click to Flip Front
              </span>
            </div>

            {/* Translation and Examples */}
            <div className="flex flex-col justify-center flex-1 gap-4">
              {/* English Meaning */}
              <div className="text-center">
                <p className="text-[11px] font-bold text-indigo-500 uppercase tracking-wider">English Word</p>
                <h3 className="text-3xl font-extrabold text-slate-800 mt-0.5 flex items-center justify-center gap-2">
                  {currentItem.english}
                  <button 
                    onClick={(e) => handleSpeakEnglish(currentItem.english, e)}
                    className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 transition"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                  </button>
                </h3>
              </div>

              {/* Example Sentences */}
              {(currentItem.exampleTamil || currentItem.exampleEnglish) && (
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 mt-2">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5">Example Practice:</span>
                  
                  {currentItem.exampleTamil && (
                    <p className="text-sm md:text-base font-sans font-medium text-slate-800 leading-relaxed flex items-start gap-1.5">
                      <button 
                        onClick={(e) => handleSpeak(currentItem.exampleTamil!, e)}
                        className="p-1 rounded bg-amber-100 hover:bg-amber-200 text-amber-800 transition flex-shrink-0 mt-0.5"
                        title="Hear Tamil Sentence"
                      >
                        <Volume2 className="w-3 h-3" />
                      </button>
                      <span>{currentItem.exampleTamil}</span>
                    </p>
                  )}

                  {currentItem.exampleEnglish && (
                    <p className="text-xs md:text-sm text-slate-500 font-medium leading-relaxed mt-1.5 pl-[22px]">
                      {currentItem.exampleEnglish}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Bottom back layout */}
            <div className="flex justify-between items-center pt-2">
              <span className="text-xs text-slate-400 font-bold italic">{currentItem.transliteration}</span>
              <button
                onClick={(e) => handleSpeak(currentItem.word, e)}
                className="py-1.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center gap-1.5 transition"
              >
                <Volume2 className="w-3.5 h-3.5" /> Speak Tamil Word
              </button>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Card Carousel Navigator buttons */}
      <div className="flex justify-between items-center gap-4 mt-2">
        <button
          onClick={handlePrev}
          disabled={currentIdx === 0}
          className={`flex-1 py-3 px-5 rounded-2xl font-bold transition flex items-center justify-center gap-2 cursor-pointer ${
            currentIdx === 0
              ? 'bg-slate-100 text-slate-300 cursor-not-allowed'
              : 'bg-white border-2 border-slate-200 hover:bg-slate-50 text-slate-700 shadow-sm'
          }`}
        >
          <ArrowLeft className="w-5 h-5" /> Previous
        </button>

        <button
          onClick={handleNext}
          disabled={currentIdx === items.length - 1}
          className={`flex-1 py-3 px-5 rounded-2xl font-bold transition flex items-center justify-center gap-2 cursor-pointer ${
            currentIdx === items.length - 1
              ? 'bg-slate-100 text-slate-300 cursor-not-allowed'
              : 'bg-slate-900 hover:bg-slate-800 text-white shadow'
          }`}
        >
          Next <ArrowRight className="w-5 h-5" />
        </button>
      </div>

      <p className="text-xs text-center text-slate-400 font-bold mt-1">
        💡 Tip: Practice speaking each Tamil term aloud along with the speaker!
      </p>
    </div>
  );
}
