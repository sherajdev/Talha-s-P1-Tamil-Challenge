import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { UserProfile, VocabularyItem, Category } from '../types';
import { VOCABULARY } from '../data';
import { speakWord, playSound } from '../utils/audio';
import { 
  Volume2, 
  CheckCircle2, 
  AlertCircle, 
  ArrowRight, 
  Star, 
  Award, 
  RotateCcw, 
  Smile,
  Trophy,
  Zap,
  Timer,
  HelpCircle,
  Play,
  Flame,
  BookOpen,
  ChevronRight,
  Info,
  Clock
} from 'lucide-react';

interface DailyQuizProps {
  profile: UserProfile;
  userMasteredIds: string[];
  onAddXp: (amount: number) => void;
  categories: Category[];
  onCloseQuiz: () => void;
}

interface Question {
  type: 
    | 'audio-to-english' 
    | 'emoji-to-tamil' 
    | 'audio-to-tamil' 
    | 'tamil-to-english' 
    | 'english-to-tamil'
    | 'missing-letter'
    | 'sentence-gap-fill'
    | 'word-unscramble'
    | 'sentence-translation-ta-en'
    | 'sentence-translation-en-ta';
  targetWord: VocabularyItem;
  prompt: string;
  tamilTextToShow?: string; // Optional text to display
  scrambledSyllables?: string[]; // For unscramble
  maskedSentence?: string; // For gap fill
  englishTranslationHint?: string; // Hint helper
  options: string[]; 
  correctOption: string;
}

interface Tier {
  level: number;
  nameTamil: string;
  nameEnglish: string;
  emoji: string;
  minXp: number;
  maxXp: number;
  questionCount: number;
  timeLimit: number | null; // seconds, null if no timer
  accentColor: string;
  bgColor: string;
  borderColor: string;
  ringColor: string;
  textColor: string;
  description: string;
  allowedTypes: Question['type'][];
}

// 4-Tier Progression System mapped to Primary 1 Tamil syllabus
export const QUIZ_TIERS: Tier[] = [
  {
    level: 1,
    nameTamil: 'தொடக்கநிலை',
    nameEnglish: 'Beginner Explorer',
    emoji: '🌱',
    minXp: 0,
    maxXp: 100,
    questionCount: 5,
    timeLimit: null,
    accentColor: 'from-emerald-400 to-teal-500',
    bgColor: 'bg-emerald-50/80',
    borderColor: 'border-emerald-200',
    ringColor: 'ring-emerald-100',
    textColor: 'text-emerald-800',
    description: 'Learn basic words! High assistance, simple matching questions, and no time pressure.',
    allowedTypes: ['audio-to-english', 'emoji-to-tamil', 'audio-to-tamil']
  },
  {
    level: 2,
    nameTamil: 'வளரும் நிலை',
    nameEnglish: 'Junior Word Wizard',
    emoji: '🔍',
    minXp: 100,
    maxXp: 250,
    questionCount: 6,
    timeLimit: null,
    accentColor: 'from-sky-400 to-blue-500',
    bgColor: 'bg-sky-50/80',
    borderColor: 'border-sky-200',
    ringColor: 'ring-sky-100',
    textColor: 'text-sky-800',
    description: 'Explore full English and Tamil translations with 4 options to test your reading memory.',
    allowedTypes: ['tamil-to-english', 'english-to-tamil', 'emoji-to-tamil', 'audio-to-tamil']
  },
  {
    level: 3,
    nameTamil: 'சவால் நிலை',
    nameEnglish: 'Spelling Challenger',
    emoji: '⚡',
    minXp: 250,
    maxXp: 500,
    questionCount: 7,
    timeLimit: 20, // 20s
    accentColor: 'from-amber-400 to-orange-500',
    bgColor: 'bg-amber-50/80',
    borderColor: 'border-amber-200',
    ringColor: 'ring-amber-100',
    textColor: 'text-amber-800',
    description: 'Features spelling missing-letter challenges, simple gap fills, and an exciting 20s timer!',
    allowedTypes: ['missing-letter', 'sentence-gap-fill', 'tamil-to-english', 'audio-to-tamil']
  },
  {
    level: 4,
    nameTamil: 'வல்லுநர் நிலை',
    nameEnglish: 'Grand Tamil Master',
    emoji: '🦁',
    minXp: 500,
    maxXp: Infinity,
    questionCount: 8,
    timeLimit: 15, // 15s
    accentColor: 'from-purple-500 via-indigo-500 to-rose-500',
    bgColor: 'bg-purple-50/80',
    borderColor: 'border-purple-200',
    ringColor: 'ring-purple-100',
    textColor: 'text-purple-800',
    description: 'Ultimate challenge! Full sentence translation context, syllable unscrambling, and 15s speed timer.',
    allowedTypes: ['sentence-gap-fill', 'word-unscramble', 'sentence-translation-ta-en', 'sentence-translation-en-ta']
  }
];

// Helper to split Tamil words into visual letters/syllables
function getTamilSyllables(word: string): string[] {
  // Safe Tamil syllable splitter matching consonant optionally followed by vowel modifiers and/or pulli
  const syllableRegex = /[\u0B80-\u0BFF][\u0BBE-\u0BCD\u0BD7]?/g;
  const matches = word.match(syllableRegex);
  return matches && matches.length > 0 ? matches : word.split('');
}

export default function DailyQuiz({ profile, userMasteredIds, onAddXp, categories, onCloseQuiz }: DailyQuizProps) {
  const [quizState, setQuizState] = useState<'intro' | 'active' | 'finished'>('intro');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState<boolean>(false);
  const [isCorrect, setIsCorrect] = useState<boolean>(false);
  const [score, setScore] = useState<number>(0);
  const [speechSpeed, setSpeechSpeed] = useState<boolean>(false); // false = normal, true = extra slow
  const [timerEnabled, setTimerEnabled] = useState<boolean>(true);
  const [timeLeft, setTimeLeft] = useState<number>(20);
  const [timeIsUp, setTimeIsUp] = useState<boolean>(false);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Get current tier based on student's XP
  const userXp = profile.xp;
  const currentTier = QUIZ_TIERS.find(t => userXp >= t.minXp && userXp < t.maxXp) || QUIZ_TIERS[QUIZ_TIERS.length - 1];

  // XP Progress to next tier
  const nextTier = QUIZ_TIERS[currentTier.level] || null;
  const xpInCurrentTier = userXp - currentTier.minXp;
  const totalXpInTier = nextTier ? (nextTier.minXp - currentTier.minXp) : 100;
  const progressPct = nextTier ? Math.min(100, Math.max(0, (xpInCurrentTier / totalXpInTier) * 100)) : 100;

  // Manage Timer Countdown
  useEffect(() => {
    if (quizState === 'active' && !isAnswered && currentTier.timeLimit && timerEnabled) {
      setTimeLeft(currentTier.timeLimit);
      setTimeIsUp(false);

      if (timerRef.current) clearInterval(timerRef.current);

      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current!);
            handleTimeOut();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [currentIdx, quizState, isAnswered]);

  const handleTimeOut = () => {
    setTimeIsUp(true);
    setSelectedAnswer(''); // represent skipped/timeout
    setIsAnswered(true);
    setIsCorrect(false);
    playSound.fail();
  };

  const startQuiz = () => {
    generateQuiz();
    setQuizState('active');
  };

  const generateQuiz = () => {
    if (VOCABULARY.length < 5) return;

    const quizQuestions: Question[] = [];
    const count = currentTier.questionCount;
    const types = currentTier.allowedTypes;

    // AVOID REPETITIVE WORDS:
    // Prioritize words the user has NOT mastered yet, to keep the challenge fresh!
    const unmastered = VOCABULARY.filter(v => !userMasteredIds.includes(v.id)).sort(() => Math.random() - 0.5);
    const mastered = VOCABULARY.filter(v => userMasteredIds.includes(v.id)).sort(() => Math.random() - 0.5);
    const uniqueTargetsPool = [...unmastered, ...mastered];

    for (let i = 0; i < count; i++) {
      // Pick a unique target word from the pool
      const target = uniqueTargetsPool[i % uniqueTargetsPool.length];
      
      // Randomly select one of the allowed question types for this tier
      const type = types[Math.floor(Math.random() * types.length)];

      // Pick 3 unique decoy words from the vocabulary (excluding the target)
      const decoys = VOCABULARY
        .filter(v => v.id !== target.id)
        .sort(() => Math.random() - 0.5)
        .slice(0, 3);

      let options: string[] = [];
      let correctOption = '';
      let prompt = '';
      let tamilTextToShow = '';
      let scrambledSyllables: string[] = [];
      let maskedSentence = '';
      let englishTranslationHint = '';

      // Define default option count (3 for Tier 1, 4 for others)
      const optionCount = currentTier.level === 1 ? 2 : 3; // 1 correct + N decoys
      const activeDecoys = decoys.slice(0, optionCount);

      switch (type) {
        case 'audio-to-english':
          prompt = 'கேட்டு ஆங்கிலப் பொருளைத் தேர்ந்தெடுக்கவும் (Listen and choose the English meaning)';
          correctOption = target.english;
          options = [correctOption, ...activeDecoys.map(d => d.english)].sort(() => Math.random() - 0.5);
          break;

        case 'emoji-to-tamil':
          prompt = 'படம் உணர்த்தும் தமிழ்ச் சொல்லைத் தேர்ந்தெடுக்கவும் (What is this in Tamil?)';
          correctOption = target.word;
          options = [correctOption, ...activeDecoys.map(d => d.word)].sort(() => Math.random() - 0.5);
          break;

        case 'audio-to-tamil':
          prompt = 'கேட்டுச் சரியான எழுத்துக்கூட்டலைத் தேர்ந்தெடுக்கவும் (Listen and pick the correct spelling)';
          correctOption = target.word;
          options = [correctOption, ...activeDecoys.map(d => d.word)].sort(() => Math.random() - 0.5);
          break;

        case 'tamil-to-english':
          prompt = 'இந்தத் தமிழ்ச் சொல்லின் ஆங்கிலப் பொருள் என்ன? (What does this Tamil word mean?)';
          tamilTextToShow = target.word;
          correctOption = target.english;
          options = [correctOption, ...activeDecoys.map(d => d.english)].sort(() => Math.random() - 0.5);
          break;

        case 'english-to-tamil':
          prompt = 'இந்த ஆங்கிலச் சொல்லின் தமிழ்ப் பெயர் என்ன? (How do you write this in Tamil?)';
          tamilTextToShow = target.english;
          correctOption = target.word;
          options = [correctOption, ...activeDecoys.map(d => d.word)].sort(() => Math.random() - 0.5);
          break;

        case 'missing-letter': {
          prompt = 'விடுபட்ட எழுத்தைக் கண்டறிந்து நிரப்புக (Find the missing letter/syllable to complete)';
          const syllables = getTamilSyllables(target.word);
          if (syllables.length >= 2) {
            const missingIdx = Math.floor(Math.random() * syllables.length);
            correctOption = syllables[missingIdx];
            
            // Build the masked word, e.g., "அ__மா"
            const maskedParts = [...syllables];
            maskedParts[missingIdx] = '___';
            tamilTextToShow = maskedParts.join('');

            // Generate consonant/vowel syllable decoys
            const commonSyllables = ['ம்', 'ப்', 'த்', 'க்', 'ல்', 'ண்', 'ர்', 'ன்', 'மா', 'பா', 'தா', 'கா', 'வ', 'ட'];
            const uniqueDecoys = commonSyllables
              .filter(s => s !== correctOption)
              .sort(() => Math.random() - 0.5)
              .slice(0, 3);
            
            options = [correctOption, ...uniqueDecoys].sort(() => Math.random() - 0.5);
          } else {
            // Fallback to emoji if too short
            prompt = 'படம் உணர்த்தும் தமிழ்ச் சொல்லைத் தேர்ந்தெடுக்கவும் (What is this in Tamil?)';
            correctOption = target.word;
            options = [correctOption, ...activeDecoys.map(d => d.word)].sort(() => Math.random() - 0.5);
          }
          break;
        }

        case 'sentence-gap-fill':
          prompt = 'வாக்கியத்தின் விடுபட்ட சொல்லை நிரப்புக (Fill in the blank to complete the sentence)';
          if (target.exampleTamil) {
            maskedSentence = target.exampleTamil.replace(target.word, '_______');
            englishTranslationHint = target.exampleEnglish;
            correctOption = target.word;
            options = [correctOption, ...activeDecoys.map(d => d.word)].sort(() => Math.random() - 0.5);
          } else {
            // Fallback
            prompt = 'இந்த ஆங்கிலச் சொல்லின் தமிழ்ப் பெயர் என்ன? (How do you write this in Tamil?)';
            tamilTextToShow = target.english;
            correctOption = target.word;
            options = [correctOption, ...activeDecoys.map(d => d.word)].sort(() => Math.random() - 0.5);
          }
          break;

        case 'word-unscramble': {
          prompt = 'கீழே உள்ள எழுத்துக்களை முறைப்படுத்திச் சொல்லை உருவாக்குங்கள் (Unscramble the letters to form the word)';
          const wordSyllables = getTamilSyllables(target.word);
          if (wordSyllables.length >= 2) {
            scrambledSyllables = [...wordSyllables].sort(() => Math.random() - 0.5);
            // Guarantee that it is actually scrambled
            if (scrambledSyllables.join('') === target.word) {
              scrambledSyllables.reverse();
            }
            correctOption = target.word;
            options = [correctOption, ...activeDecoys.map(d => d.word)].sort(() => Math.random() - 0.5);
          } else {
            // Fallback
            prompt = 'What does this Tamil word mean?';
            tamilTextToShow = target.word;
            correctOption = target.english;
            options = [correctOption, ...activeDecoys.map(d => d.english)].sort(() => Math.random() - 0.5);
          }
          break;
        }

        case 'sentence-translation-ta-en':
          prompt = 'இந்தத் தமிழ் வாக்கியத்தின் ஆங்கில மொழிபெயர்ப்பைத் தேர்ந்தெடுக்கவும் (Choose the English translation)';
          tamilTextToShow = target.exampleTamil || '';
          correctOption = target.exampleEnglish || '';
          options = [
            correctOption, 
            ...activeDecoys.map(d => d.exampleEnglish || `${d.english} is very nice.`)
          ].sort(() => Math.random() - 0.5);
          break;

        case 'sentence-translation-en-ta':
          prompt = 'இந்த ஆங்கில வாக்கியத்தின் தமிழ் மொழிபெயர்ப்பைத் தேர்ந்தெடுக்கவும் (Choose the Tamil translation)';
          tamilTextToShow = target.exampleEnglish || '';
          correctOption = target.exampleTamil || '';
          options = [
            correctOption, 
            ...activeDecoys.map(d => d.exampleTamil || `${d.word} அழகாக இருக்கிறது.`)
          ].sort(() => Math.random() - 0.5);
          break;

        default:
          prompt = 'What is this in Tamil?';
          correctOption = target.word;
          options = [correctOption, ...activeDecoys.map(d => d.word)].sort(() => Math.random() - 0.5);
      }

      quizQuestions.push({
        type,
        targetWord: target,
        prompt,
        tamilTextToShow,
        scrambledSyllables,
        maskedSentence,
        englishTranslationHint,
        options,
        correctOption
      });
    }

    setQuestions(quizQuestions);
    setCurrentIdx(0);
    setSelectedAnswer(null);
    setIsAnswered(false);
    setScore(0);
    
    // Auto-read word sounds for listening questions on start
    const firstQ = quizQuestions[0];
    setTimeout(() => {
      if (firstQ && (firstQ.type === 'audio-to-english' || firstQ.type === 'audio-to-tamil')) {
        speakWord(firstQ.targetWord.word, 'ta-IN', speechSpeed);
      }
    }, 500);
  };

  const handleSpeak = (text: string) => {
    speakWord(text, 'ta-IN', speechSpeed);
  };

  const handleAnswerSelect = (option: string) => {
    if (isAnswered) return;

    if (timerRef.current) clearInterval(timerRef.current);

    setSelectedAnswer(option);
    setIsAnswered(true);

    const correct = option === questions[currentIdx].correctOption;
    setIsCorrect(correct);

    if (correct) {
      setScore(prev => prev + 1);
      playSound.success();
    } else {
      playSound.fail();
    }
  };

  const handleNext = () => {
    if (currentIdx < questions.length - 1) {
      setCurrentIdx(prev => prev + 1);
      setSelectedAnswer(null);
      setIsAnswered(false);
      setTimeIsUp(false);
      
      const nextQ = questions[currentIdx + 1];
      setTimeout(() => {
        if (nextQ && (nextQ.type === 'audio-to-english' || nextQ.type === 'audio-to-tamil')) {
          speakWord(nextQ.targetWord.word, 'ta-IN', speechSpeed);
        }
      }, 300);
    } else {
      // Quiz completed! Award XP relative to tier
      const xpPerCorrect = currentTier.level * 10; // e.g. Tier 4 yields 40 XP per correct!
      const perfectBonus = currentTier.level * 20; // Tier 4 perfect bonus = 80 XP!
      
      const isPerfect = score === questions.length;
      const earnedXp = (score * xpPerCorrect) + (isPerfect ? perfectBonus : 0);
      
      onAddXp(earnedXp);
      setQuizState('finished');
      playSound.levelUp();
    }
  };

  const restartQuiz = () => {
    setQuizState('intro');
  };

  return (
    <div className="w-full max-w-2xl mx-auto" id="daily-quiz-container">
      
      {/* 1. INTRO GAUGE & RULES PREVIEW SCREEN */}
      {quizState === 'intro' && (
        <div className="bg-white rounded-3xl p-6 md:p-8 shadow-xl border border-slate-100 flex flex-col gap-6" id="quiz-intro-screen">
          {/* Header Theme */}
          <div className="text-center">
            <span className="text-6xl block mb-2 animate-bounce">{currentTier.emoji}</span>
            <span className="bg-amber-100 text-amber-800 text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full">
              தினசரி சவால் (Daily Challenge)
            </span>
            <h2 className="text-3xl font-black text-slate-800 tracking-tight mt-2 flex items-center justify-center gap-2">
              வரிசை நிலை {currentTier.level}: {currentTier.nameTamil}
            </h2>
            <p className="text-slate-400 text-xs font-bold uppercase tracking-wider font-sans">
              Quiz Tier {currentTier.level}: {currentTier.nameEnglish}
            </p>
          </div>

          {/* XP Gauge to next level */}
          <div className="bg-slate-50 p-4 rounded-3xl border border-slate-100 flex flex-col gap-2">
            <div className="flex justify-between items-center text-xs font-black text-slate-600">
              <span className="flex items-center gap-1">
                <Flame className="w-4 h-4 text-orange-500 fill-orange-500" /> Current: {userXp} XP
              </span>
              {nextTier ? (
                <span>Next Tier at {nextTier.minXp} XP ({Math.ceil(nextTier.minXp - userXp)} XP needed)</span>
              ) : (
                <span>🎉 Maximum Tier Achieved!</span>
              )}
            </div>
            {/* Progress Bar Gauge */}
            <div className="bg-slate-200 h-3.5 rounded-full overflow-hidden relative border border-slate-300 shadow-inner">
              <div 
                className="h-full bg-gradient-to-r from-amber-400 to-orange-500 rounded-full transition-all duration-500"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <p className="text-[10px] text-slate-400 text-center font-bold uppercase mt-1">
              Increase your XP by completing flashcards or playing games to advance to higher tiers!
            </p>
          </div>

          {/* Current Tier info Card */}
          <div className={`p-5 rounded-3xl border-2 ${currentTier.borderColor} ${currentTier.bgColor} flex flex-col gap-3`}>
            <div className="flex items-center gap-2.5">
              <span className="text-3xl">{currentTier.emoji}</span>
              <div>
                <h4 className="font-black text-slate-800 text-base leading-tight">Tier Rules ({currentTier.nameEnglish})</h4>
                <p className="text-xs text-slate-500 font-medium leading-relaxed mt-0.5">{currentTier.description}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 bg-white/70 p-3 rounded-2xl border border-white mt-1">
              <div className="text-center p-2">
                <p className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wide">Challenges</p>
                <p className="text-lg font-black text-slate-700">{currentTier.questionCount} Questions</p>
              </div>
              <div className="text-center p-2 border-l border-slate-100">
                <p className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wide">Time Limit</p>
                <p className="text-lg font-black text-slate-700">
                  {currentTier.timeLimit ? `${currentTier.timeLimit}s Per Q` : 'No Timer ⏳'}
                </p>
              </div>
            </div>
          </div>

          {/* Settings Section (Timer Toggle) */}
          {currentTier.timeLimit && (
            <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
              <div className="flex items-center gap-2.5 text-left">
                <Clock className="w-5 h-5 text-indigo-500" />
                <div>
                  <h5 className="text-xs font-black text-slate-800">Speed Challenge Timer</h5>
                  <p className="text-[10px] text-slate-400 font-semibold">Turn off if you want a relaxed, untimed game</p>
                </div>
              </div>
              <button
                onClick={() => { setTimerEnabled(!timerEnabled); playSound.flip(); }}
                className={`py-1.5 px-3.5 rounded-full font-extrabold text-xs transition ${
                  timerEnabled ? 'bg-indigo-600 text-white shadow-sm' : 'bg-slate-200 text-slate-600'
                }`}
              >
                {timerEnabled ? 'Enabled ⏱️' : 'Disabled ⏸️'}
              </button>
            </div>
          )}

          {/* Start Actions */}
          <div className="flex flex-col gap-2.5 mt-2">
            <button
              onClick={startQuiz}
              className="w-full py-4 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-black text-lg shadow-lg hover:shadow-xl transition-all hover:-translate-y-0.5 flex items-center justify-center gap-2 cursor-pointer"
            >
              <Play className="w-5 h-5 fill-white" /> சவாலைத் தொடங்கு (Start Daily Challenge)
            </button>
            <button
              onClick={onCloseQuiz}
              className="w-full py-3 rounded-2xl border border-slate-200 hover:bg-slate-50 text-slate-500 font-extrabold text-sm transition"
            >
              முகப்பு திரைக்குச் செல் (Go Back)
            </button>
          </div>
        </div>
      )}

      {/* 2. ACTIVE QUIZ PLAY SCREEN */}
      {quizState === 'active' && questions.length > 0 && (
        <div className="bg-white rounded-3xl p-6 md:p-8 shadow-xl border-4 border-amber-100 flex flex-col gap-6" id="quiz-active-screen">
          
          {/* Active Question Top Bar */}
          <div className="flex justify-between items-center border-b border-slate-100 pb-4">
            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] text-slate-400 font-black uppercase tracking-wider">
                {currentTier.nameEnglish} (Tier {currentTier.level})
              </span>
              <div className="flex items-center gap-2">
                <span className="bg-amber-100 text-amber-900 text-xs font-black px-2.5 py-1 rounded-full">
                  Question {currentIdx + 1} of {questions.length}
                </span>
                <button 
                  onClick={() => { setSpeechSpeed(!speechSpeed); playSound.flip(); }}
                  className={`text-[10px] font-bold px-2.5 py-1 rounded-full transition-colors ${speechSpeed ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                >
                  🐢 Speech: {speechSpeed ? 'SLOWER' : 'NORMAL'}
                </button>
              </div>
            </div>

            {/* Timed countdown widget */}
            {currentTier.timeLimit && timerEnabled && (
              <div className="flex items-center gap-2">
                <Clock className={`w-4 h-4 ${timeLeft <= 5 ? 'text-red-500 animate-pulse' : 'text-slate-400'}`} />
                <span className={`text-sm font-black font-sans ${timeLeft <= 5 ? 'text-red-500 text-base scale-110' : 'text-slate-600'}`}>
                  {timeLeft}s
                </span>
              </div>
            )}
          </div>

          {/* Progress Tracker Dots */}
          <div className="flex gap-1.5 w-full justify-center">
            {questions.map((_, idx) => (
              <div
                key={idx}
                className={`h-2 rounded-full flex-1 transition-all duration-300 ${
                  idx < currentIdx
                    ? 'bg-amber-400'
                    : idx === currentIdx
                    ? 'bg-amber-200 border border-amber-400 scale-105'
                    : 'bg-slate-100'
                }`}
              />
            ))}
          </div>

          {/* Time is Up Banner Overlay */}
          {timeIsUp && (
            <div className="bg-red-50 border-2 border-red-200 rounded-2xl p-3 flex items-center justify-center gap-2 text-red-700 font-black text-sm animate-shake">
              <Clock className="w-5 h-5 text-red-500 animate-spin" />
              <span>⏰ நேரம் முடிந்தது! Time is up!</span>
            </div>
          )}

          {/* Question Prompt */}
          <div className="text-center py-4 flex flex-col items-center justify-center gap-5">
            <h3 className="text-base font-black text-slate-500 leading-tight uppercase tracking-wide px-4">
              {questions[currentIdx].prompt}
            </h3>

            {/* Render audio trigger for listening type */}
            {(questions[currentIdx].type === 'audio-to-english' || questions[currentIdx].type === 'audio-to-tamil') && (
              <div className="flex flex-col items-center gap-2.5">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleSpeak(questions[currentIdx].targetWord.word)}
                  className="w-24 h-24 rounded-full bg-gradient-to-tr from-amber-400 to-orange-500 text-white flex items-center justify-center shadow-lg hover:shadow-xl transition cursor-pointer"
                >
                  <Volume2 className="w-12 h-12" />
                </motion.button>
                <p className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider animate-pulse">Tap to hear word (ஒலி கேட்க)</p>
              </div>
            )}

            {/* Emoji display */}
            {questions[currentIdx].type === 'emoji-to-tamil' && (
              <div className="text-8xl select-none filter drop-shadow-md py-3 animate-wiggle">
                {questions[currentIdx].targetWord.emoji}
              </div>
            )}

            {/* Plain Tamil/English words representation */}
            {(questions[currentIdx].type === 'tamil-to-english' || questions[currentIdx].type === 'english-to-tamil') && (
              <div className="px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-center shadow-sm">
                <p className="text-4xl font-black text-slate-800 font-sans">
                  {questions[currentIdx].tamilTextToShow}
                </p>
              </div>
            )}

            {/* Missing Spelling / Letters display */}
            {questions[currentIdx].type === 'missing-letter' && (
              <div className="flex flex-col items-center gap-2">
                <div className="px-8 py-5 bg-amber-50 border-2 border-dashed border-amber-300 rounded-3xl text-center shadow-inner">
                  <p className="text-5xl font-black text-amber-900 tracking-widest font-sans">
                    {questions[currentIdx].tamilTextToShow}
                  </p>
                </div>
                <div className="flex gap-2.5 items-center mt-1">
                  <span className="text-xs text-slate-400 font-black">Clue:</span>
                  <span className="text-sm font-extrabold text-slate-500">
                    "{questions[currentIdx].targetWord.word}" means "{questions[currentIdx].targetWord.english}"
                  </span>
                </div>
              </div>
            )}

            {/* Sentence Gap Fill Context */}
            {questions[currentIdx].type === 'sentence-gap-fill' && (
              <div className="w-full max-w-md px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-center shadow-sm">
                <p className="text-xl font-extrabold text-slate-700 leading-relaxed font-sans mb-2">
                  "{questions[currentIdx].maskedSentence}"
                </p>
                {questions[currentIdx].englishTranslationHint && (
                  <p className="text-xs text-slate-400 font-bold italic">
                    English: {questions[currentIdx].englishTranslationHint}
                  </p>
                )}
              </div>
            )}

            {/* Word Scramble visualization */}
            {questions[currentIdx].type === 'word-unscramble' && (
              <div className="flex flex-col items-center gap-3">
                <div className="flex flex-wrap gap-2 justify-center">
                  {questions[currentIdx].scrambledSyllables?.map((syl, i) => (
                    <span 
                      key={i} 
                      className="px-4 py-2 bg-indigo-50 border-2 border-indigo-200 text-indigo-800 font-black text-xl rounded-2xl shadow-sm font-sans animate-bounce"
                      style={{ animationDelay: `${i * 100}ms` }}
                    >
                      {syl}
                    </span>
                  ))}
                </div>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wide">
                  Meaning: {questions[currentIdx].targetWord.english} ({questions[currentIdx].targetWord.transliteration})
                </p>
              </div>
            )}

            {/* Sentence-level translation */}
            {(questions[currentIdx].type === 'sentence-translation-ta-en' || questions[currentIdx].type === 'sentence-translation-en-ta') && (
              <div className="px-5 py-4 bg-purple-50/50 border border-purple-100 rounded-2xl text-center max-w-md shadow-sm">
                <p className="text-lg font-black text-purple-900 leading-relaxed font-sans">
                  "{questions[currentIdx].tamilTextToShow}"
                </p>
              </div>
            )}
          </div>

          {/* Options Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-2">
            {questions[currentIdx].options.map((option, index) => {
              const isCorrectOpt = option === questions[currentIdx].correctOption;
              const isSelectedOpt = option === selectedAnswer;
              
              let btnClass = "bg-slate-50 hover:bg-slate-100 border-2 border-slate-100 text-slate-700 hover:border-slate-300 shadow-sm";
              if (isAnswered) {
                if (isCorrectOpt) {
                  btnClass = "bg-emerald-50 border-emerald-500 text-emerald-800 border-2 ring-4 ring-emerald-100";
                } else if (isSelectedOpt) {
                  btnClass = "bg-rose-50 border-rose-500 text-rose-800 border-2 ring-4 ring-rose-100";
                } else {
                  btnClass = "bg-slate-50 opacity-40 border-slate-100 text-slate-400 border-2 cursor-not-allowed";
                }
              }

              return (
                <motion.button
                  key={index}
                  whileTap={!isAnswered ? { scale: 0.98 } : undefined}
                  onClick={() => handleAnswerSelect(option)}
                  disabled={isAnswered}
                  className={`py-4 px-6 rounded-2xl text-base font-black transition-all text-center flex items-center justify-center gap-2 cursor-pointer ${btnClass}`}
                >
                  <span className="font-sans leading-tight">{option}</span>
                  {isAnswered && isCorrectOpt && <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />}
                </motion.button>
              );
            })}
          </div>

          {/* Answers Explanation Drawer */}
          <AnimatePresence>
            {isAnswered && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                className={`p-4 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4 mt-2 ${
                  isCorrect ? 'bg-emerald-50 border-2 border-emerald-100 text-emerald-800' : 'bg-rose-50 border-2 border-rose-100 text-rose-800'
                }`}
              >
                <div className="flex items-center gap-3 text-left w-full md:w-auto">
                  {isCorrect ? (
                    <div className="bg-emerald-500 text-white rounded-xl py-1 px-3 font-black text-xs shrink-0 flex items-center gap-1 shadow-sm">
                      <Star className="w-3.5 h-3.5 fill-white" /> Correct!
                    </div>
                  ) : (
                    <div className="bg-rose-500 text-white rounded-xl py-1 px-3 font-black text-xs shrink-0 flex items-center gap-1 shadow-sm">
                      <AlertCircle className="w-3.5 h-3.5" /> Good Try!
                    </div>
                  )}
                  <div>
                    <p className="font-black text-sm">
                      {questions[currentIdx].targetWord.word} ({questions[currentIdx].targetWord.transliteration}) = {questions[currentIdx].targetWord.english}
                    </p>
                    {questions[currentIdx].targetWord.exampleTamil && (
                      <p className="text-xs opacity-90 font-medium leading-relaxed mt-0.5 font-sans">
                        "{questions[currentIdx].targetWord.exampleTamil}" - {questions[currentIdx].targetWord.exampleEnglish}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex gap-2 w-full md:w-auto shrink-0 justify-end">
                  <button
                    onClick={() => handleSpeak(questions[currentIdx].targetWord.word)}
                    className="p-2.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 shadow-sm text-xs font-bold transition flex items-center gap-1"
                  >
                    <Volume2 className="w-4 h-4" /> Listen
                  </button>
                  <button
                    onClick={handleNext}
                    className="py-2.5 px-5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-xs shadow transition flex items-center gap-1.5 cursor-pointer"
                  >
                    Next Q <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* 3. COMPLETED SUMMARY REPORT SCREEN */}
      {quizState === 'finished' && (
        <div className="bg-white rounded-3xl p-6 md:p-8 shadow-xl border-4 border-amber-100 text-center flex flex-col items-center gap-6" id="quiz-finished-screen">
          
          {/* Trophy Badge */}
          <div className="relative">
            <div className="absolute inset-0 bg-yellow-400 blur-2xl opacity-20 rounded-full animate-pulse" />
            <Trophy className="w-20 h-20 text-amber-500 animate-bounce relative z-10" />
            <span className="absolute -top-1 -right-1 text-3xl animate-ping">🎉</span>
          </div>

          <div>
            <span className="bg-amber-100 text-amber-800 text-[10px] font-black uppercase tracking-wider px-3.5 py-1 rounded-full">
              சவால் முடிந்தது (Challenge Completed)
            </span>
            <h2 className="text-3xl font-black text-slate-800 mt-2">
              {score === questions.length ? 'Perfect Score! 🌟👑' : 'Great Job practicing! 👍'}
            </h2>
            <p className="text-slate-500 font-bold text-base mt-1">
              You correctly solved {score} out of {questions.length} Tamil challenges!
            </p>
          </div>

          {/* XP Rewards details */}
          <div className="bg-slate-50/80 border-2 border-slate-100 rounded-3xl p-6 w-full max-w-sm shadow-inner flex justify-center gap-6">
            <div className="text-center px-4 border-r border-slate-200 flex-1">
              <p className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wide">Accuracy</p>
              <p className="text-3xl font-black text-emerald-600">{Math.round((score / questions.length) * 100)}%</p>
              <p className="text-[10px] text-slate-500 font-bold mt-0.5">{score} / {questions.length} Correct</p>
            </div>
            <div className="text-center px-4 flex-1">
              <p className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wide">XP Awarded</p>
              <p className="text-3xl font-black text-amber-500">
                +{score * currentTier.level * 10 + (score === questions.length ? currentTier.level * 20 : 0)} XP
              </p>
              {score === questions.length && (
                <span className="text-[9px] text-amber-600 font-black block mt-0.5 uppercase tracking-wider">
                  +{currentTier.level * 20} Perfect Bonus!
                </span>
              )}
            </div>
          </div>

          {/* Progress encouraging text */}
          <div className="flex gap-2 items-center bg-indigo-50 border border-indigo-100 px-4 py-3 rounded-2xl text-indigo-900 text-xs font-black w-full max-w-sm">
            <Info className="w-4 h-4 text-indigo-600 shrink-0" />
            <p className="text-left leading-relaxed">
              Every daily quiz session dynamically tests your vocabulary context, ensuring you practice newly seen words first!
            </p>
          </div>

          {/* Action buttons */}
          <div className="flex gap-3 w-full max-w-sm">
            <button
              onClick={startQuiz}
              className="flex-1 py-3.5 px-4 rounded-xl border-2 border-slate-200 hover:bg-slate-50 text-slate-700 font-extrabold text-xs transition flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" /> Retake Quiz
            </button>
            <button
              onClick={onCloseQuiz}
              className="flex-1 py-3.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-black text-xs shadow transition flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Smile className="w-4 h-4" /> Go to Dashboard
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
