import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { UserProfile } from '../types';
import { playSound } from '../utils/audio';
import { Trophy, ArrowLeft, Heart, Zap, Sparkles, Sword, RefreshCw, Star, Check, X, ShieldAlert } from 'lucide-react';

interface AnimalFighterProps {
  profile: UserProfile;
  onAddXp: (amount: number) => void;
  onGoBack: () => void;
}

interface AnimalCharacter {
  id: string;
  nameTamil: string;
  nameEnglish: string;
  emoji: string;
  hp: number;
  maxHp: number;
  attacks: { nameTamil: string; nameEnglish: string; damage: number; anim: string }[];
}

const PLAYERS: AnimalCharacter[] = [
  {
    id: 'tiger',
    nameTamil: 'புலி',
    nameEnglish: 'Tiger (Puli)',
    emoji: '🐯',
    hp: 100,
    maxHp: 100,
    attacks: [
      { nameTamil: 'பாய்ச்சல்', nameEnglish: 'Tiger Pounce', damage: 20, anim: 'pounce' },
      { nameTamil: 'கர்ஜனை', nameEnglish: 'Fierce Roar', damage: 15, anim: 'roar' },
      { nameTamil: 'வால் அடி', nameEnglish: 'Tail Swipe', damage: 10, anim: 'swipe' }
    ]
  },
  {
    id: 'lion',
    nameTamil: 'சிங்கம்',
    nameEnglish: 'Lion (Singam)',
    emoji: '🦁',
    hp: 110,
    maxHp: 110,
    attacks: [
      { nameTamil: 'சிங்க கர்ஜனை', nameEnglish: 'Royal Roar', damage: 18, anim: 'roar' },
      { nameTamil: 'நகக்கீறல்', nameEnglish: 'Golden Claw', damage: 22, anim: 'claw' },
      { nameTamil: 'தலையடி', nameEnglish: 'Headbutt', damage: 12, anim: 'headbutt' }
    ]
  },
  {
    id: 'elephant',
    nameTamil: 'யானை',
    nameEnglish: 'Elephant (Yaanai)',
    emoji: '🐘',
    hp: 130,
    maxHp: 130,
    attacks: [
      { nameTamil: 'தும்பிக்கை அடி', nameEnglish: 'Trunk Smash', damage: 25, anim: 'smash' },
      { nameTamil: 'மிதித்தல்', nameEnglish: 'Stomp Attack', damage: 15, anim: 'stomp' },
      { nameTamil: 'நீர் தெளித்தல்', nameEnglish: 'Water Splash', damage: 8, anim: 'splash' }
    ]
  },
  {
    id: 'bear',
    nameTamil: 'கரடி',
    nameEnglish: 'Bear (Karadi)',
    emoji: '🐻',
    hp: 120,
    maxHp: 120,
    attacks: [
      { nameTamil: 'கரடி கட்டிப்பிடி', nameEnglish: 'Bear Hug Smash', damage: 20, anim: 'hug' },
      { nameTamil: 'நக வெட்டு', nameEnglish: 'Heavy Scratch', damage: 18, anim: 'scratch' },
      { nameTamil: 'கல் எறிதல்', nameEnglish: 'Rock Throw', damage: 12, anim: 'throw' }
    ]
  }
];

const ENEMIES: AnimalCharacter[] = [
  {
    id: 'monkey_boss',
    nameTamil: 'குரங்குத் தலைவன்',
    nameEnglish: 'Monkey King (Kurangu)',
    emoji: '🐵',
    hp: 90,
    maxHp: 90,
    attacks: [
      { nameTamil: 'வாழைப்பழ எறி', nameEnglish: 'Banana Throw', damage: 12, anim: 'throw' },
      { nameTamil: 'தலைகீழ் உதை', nameEnglish: 'Acrobatic Kick', damage: 15, anim: 'kick' }
    ]
  },
  {
    id: 'naughty_fox',
    nameTamil: 'தந்திர நரி',
    nameEnglish: 'Cunning Fox (Nari)',
    emoji: '🦊',
    hp: 95,
    maxHp: 95,
    attacks: [
      { nameTamil: 'தந்திர கடி', nameEnglish: 'Sneaky Bite', damage: 14, anim: 'bite' },
      { nameTamil: 'வால் சுழற்று', nameEnglish: 'Tail Whip', damage: 12, anim: 'swipe' }
    ]
  },
  {
    id: 'robotic_frog',
    nameTamil: 'இயந்திரத் தவளை',
    nameEnglish: 'Mecha Frog (Thavalai)',
    emoji: '🤖',
    hp: 110,
    maxHp: 110,
    attacks: [
      { nameTamil: 'உலோக நாக்கு', nameEnglish: 'Laser Tongue', damage: 16, anim: 'tongue' },
      { nameTamil: 'இரும்பு குதி', nameEnglish: 'Mega Bounce', damage: 20, anim: 'bounce' }
    ]
  }
];

// Easy vocab questions to trigger critical bonus hit!
interface VocabQuestion {
  question: string;
  tamilWord: string;
  options: string[];
  answer: string;
}

const FIGHT_QUESTIONS: VocabQuestion[] = [
  { question: "What does 'புலி' mean?", tamilWord: "புலி", options: ["Tiger", "Cat"], answer: "Tiger" },
  { question: "What does 'யானை' mean?", tamilWord: "யானை", options: ["Elephant", "Dog"], answer: "Elephant" },
  { question: "What does 'பூனை' mean?", tamilWord: "பூனை", options: ["Lion", "Cat"], answer: "Cat" },
  { question: "What does 'கரடி' mean?", tamilWord: "கரடி", options: ["Bear", "Monkey"], answer: "Bear" },
  { question: "What does 'பள்ளி' mean?", tamilWord: "பள்ளி", options: ["School", "Home"], answer: "School" },
  { question: "What does 'அம்மா' mean?", tamilWord: "அம்மா", options: ["Mother", "Father"], answer: "Mother" },
  { question: "What does 'ஆசிரியர்' mean?", tamilWord: "ஆசிரியர்", options: ["Doctor", "Teacher"], answer: "Teacher" },
  { question: "What does 'மாணவர்' mean?", tamilWord: "மாணவர்", options: ["Student", "Driver"], answer: "Student" },
  { question: "What does 'வகுப்பறை' mean?", tamilWord: "வகுப்பறை", options: ["Library", "Classroom"], answer: "Classroom" },
  { question: "What does 'பேனா' mean?", tamilWord: "பேனா", options: ["Pen", "Pencil"], answer: "Pen" },
  { question: "What does 'புத்தகம்' mean?", tamilWord: "புத்தகம்", options: ["Book", "Eraser"], answer: "Book" }
];

export default function AnimalFighter({ profile, onAddXp, onGoBack }: AnimalFighterProps) {
  // Game states
  const [gameState, setGameState] = useState<'select' | 'battle' | 'victory' | 'defeat'>('select');
  
  // Fighters
  const [selectedPlayer, setSelectedPlayer] = useState<AnimalCharacter | null>(null);
  const [selectedEnemy, setSelectedEnemy] = useState<AnimalCharacter | null>(null);

  // Live HP
  const [playerHp, setPlayerHp] = useState<number>(100);
  const [enemyHp, setEnemyHp] = useState<number>(100);

  // Dynamic combat status logs
  const [battleLog, setBattleLog] = useState<string>('போர் தொடங்குகிறது! Choose an attack below!');
  const [isPlayerTurn, setIsPlayerTurn] = useState<boolean>(true);

  // Anim cues
  const [playerAction, setPlayerAction] = useState<'idle' | 'attacking' | 'hit'>('idle');
  const [enemyAction, setEnemyAction] = useState<'idle' | 'attacking' | 'hit'>('idle');

  // Interactive Question modal for critical hit
  const [activeQuestion, setActiveQuestion] = useState<VocabQuestion | null>(null);
  const [pendingAttackDamage, setPendingAttackDamage] = useState<number>(0);
  const [pendingAttackName, setPendingAttackName] = useState<string>('');

  const chooseCharacter = (char: AnimalCharacter) => {
    setSelectedPlayer({ ...char });
    setPlayerHp(char.maxHp);
    
    // Choose random enemy
    const enemy = ENEMIES[Math.floor(Math.random() * ENEMIES.length)];
    setSelectedEnemy({ ...enemy });
    setEnemyHp(enemy.maxHp);

    setBattleLog(`உங்கள் போர்வீரன்: ${char.nameTamil} ${char.emoji}! சண்டை ஆரம்பம்!`);
    setGameState('battle');
    playSound.whistle();
  };

  const executeAttack = (damage: number, attackName: string, isCritical: boolean) => {
    if (!selectedPlayer || !selectedEnemy) return;

    setIsPlayerTurn(false);
    setPlayerAction('attacking');
    playSound.kick();

    setTimeout(() => {
      setPlayerAction('idle');
      setEnemyAction('hit');
      playSound.sparkle();

      const finalDamage = isCritical ? Math.round(damage * 1.5) : damage;
      const newEnemyHp = Math.max(0, enemyHp - finalDamage);
      setEnemyHp(newEnemyHp);

      const hitMsg = isCritical 
        ? `🔥 CRITICAL HIT! ${selectedPlayer.nameTamil} used ${attackName} and dealt ${finalDamage} damage to ${selectedEnemy.nameTamil}!` 
        : `⚔️ ${selectedPlayer.nameTamil} used ${attackName} and dealt ${finalDamage} damage.`;
      setBattleLog(hitMsg);

      // Check if enemy defeated
      if (newEnemyHp <= 0) {
        setTimeout(() => {
          setGameState('victory');
          playSound.cheer();
          onAddXp(20); // Award 20 XP for victory!
        }, 1000);
      } else {
        // Enemy Turn
        setTimeout(() => {
          triggerEnemyTurn(newEnemyHp);
        }, 1500);
      }
    }, 800);
  };

  const handleSelectAttack = (damage: number, attackName: string) => {
    if (!isPlayerTurn || playerHp <= 0 || enemyHp <= 0) return;

    // Trigger easy critical question!
    const randomQuestion = FIGHT_QUESTIONS[Math.floor(Math.random() * FIGHT_QUESTIONS.length)];
    setActiveQuestion(randomQuestion);
    setPendingAttackDamage(damage);
    setPendingAttackName(attackName);
  };

  const handleAnswerQuestion = (selectedOption: string) => {
    if (!activeQuestion) return;

    const isCorrect = selectedOption === activeQuestion.answer;
    setActiveQuestion(null);

    if (isCorrect) {
      playSound.cheer();
      executeAttack(pendingAttackDamage, pendingAttackName, true);
    } else {
      playSound.fail();
      // Regular attack instead of critical
      executeAttack(pendingAttackDamage, pendingAttackName, false);
    }
  };

  const triggerEnemyTurn = (currentEnemyHp: number) => {
    if (!selectedEnemy || !selectedPlayer || currentEnemyHp <= 0) return;

    setEnemyAction('attacking');
    const randomAttack = selectedEnemy.attacks[Math.floor(Math.random() * selectedEnemy.attacks.length)];
    playSound.kick();

    setTimeout(() => {
      setEnemyAction('idle');
      setPlayerAction('hit');
      playSound.fail();

      const enemyDmg = randomAttack.damage;
      const newPlayerHp = Math.max(0, playerHp - enemyDmg);
      setPlayerHp(newPlayerHp);

      setBattleLog(`💢 ${selectedEnemy.nameTamil} used ${randomAttack.nameEnglish} and dealt ${enemyDmg} damage to you!`);

      if (newPlayerHp <= 0) {
        setTimeout(() => {
          setGameState('defeat');
          playSound.fail();
        }, 1000);
      } else {
        setTimeout(() => {
          setPlayerAction('idle');
          setIsPlayerTurn(true);
          setBattleLog('உங்கள் முறை (Your Turn)! Choose another attack!');
        }, 1000);
      }
    }, 800);
  };

  const restartFighter = () => {
    setSelectedPlayer(null);
    setSelectedEnemy(null);
    setGameState('select');
  };

  return (
    <div className="w-full max-w-2xl mx-auto bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-100" id="animal-fighter-arena">
      {/* HEADER BAR */}
      <div className="bg-gradient-to-r from-red-500 via-orange-500 to-amber-500 p-6 text-white flex items-center justify-between">
        <button 
          onClick={onGoBack}
          className="flex items-center gap-1.5 text-xs font-black bg-white/15 hover:bg-white/25 py-2 px-3 rounded-xl transition"
        >
          <ArrowLeft className="w-4 h-4" /> முகப்பு (Home)
        </button>
        <div className="text-center">
          <h2 className="text-xl font-black tracking-tight flex items-center justify-center gap-1.5">
            🦊 விலங்கு சண்டை <span className="text-yellow-300 font-sans">Animal Fighter Arena</span>
          </h2>
          <p className="text-[10px] opacity-90 font-bold uppercase tracking-wider">P1 Tamil Gamified Battle</p>
        </div>
        <div className="bg-amber-400 text-amber-950 font-black rounded-xl px-3 py-1.5 flex items-center gap-1 text-xs shadow-sm">
          <Sword className="w-4 h-4" />
          <span>FIGHT ⚔️</span>
        </div>
      </div>

      {/* SELECT FIGHTER SCREEN */}
      {gameState === 'select' && (
        <div className="p-8 text-center" id="fighter-selector">
          <span className="text-7xl block animate-bounce mb-3">🦁</span>
          <h3 className="text-2xl font-black text-slate-800 leading-tight">
            உங்கள் போர்வீரனைத் தேர்ந்தெடுக்கவும்!
          </h3>
          <p className="text-slate-500 text-sm mt-1 mb-6">
            Choose your majestic animal fighter to enter the learning arena!
          </p>

          <div className="grid grid-cols-2 gap-4 max-w-md mx-auto">
            {PLAYERS.map((char) => (
              <button
                key={char.id}
                onClick={() => chooseCharacter(char)}
                className="p-5 bg-slate-50 hover:bg-amber-50 border-2 border-slate-200 hover:border-amber-400 rounded-3xl transition-all flex flex-col items-center gap-2 group cursor-pointer shadow-sm hover:shadow-md"
              >
                <span className="text-6xl group-hover:scale-115 transition-transform">{char.emoji}</span>
                <span className="font-extrabold text-slate-800 text-lg leading-tight block">{char.nameTamil}</span>
                <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">{char.nameEnglish}</span>
                <div className="flex items-center gap-1 text-[10px] font-black text-rose-500 bg-rose-50 px-2 py-0.5 rounded-full mt-1">
                  <Heart className="w-3 h-3 fill-rose-500" /> HP: {char.maxHp}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ACTIVE BATTLE SCREEN */}
      {gameState === 'battle' && selectedPlayer && selectedEnemy && (
        <div className="p-6 flex flex-col gap-6" id="fighter-stage">
          {/* TOP FIGHTERS AND HP BARS */}
          <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-3xl border border-slate-100 relative">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-amber-400 text-amber-950 w-8 h-8 rounded-full flex items-center justify-center font-black text-xs border-2 border-white shadow-md z-10 font-sans">
              VS
            </div>

            {/* PLAYER CARD */}
            <div className="flex flex-col items-center text-center gap-1.5">
              <span className="text-xs font-black text-emerald-600 uppercase tracking-widest">You (போர்வீரன்)</span>
              
              <div className="relative">
                <motion.div
                  animate={{
                    scale: playerAction === 'attacking' ? [1, 1.2, 1] : playerAction === 'hit' ? [1, 0.8, 1.1, 1] : 1,
                    x: playerAction === 'attacking' ? [0, 40, 0] : playerAction === 'hit' ? [0, -10, 10, 0] : 0,
                  }}
                  className="text-7xl select-none"
                >
                  {selectedPlayer.emoji}
                </motion.div>
                {playerAction === 'hit' && (
                  <span className="absolute -top-2 -right-2 text-2xl animate-ping">💥</span>
                )}
              </div>

              <div className="font-extrabold text-slate-800 text-sm">
                {selectedPlayer.nameTamil} <span className="text-xs text-slate-400 font-sans">({selectedPlayer.id})</span>
              </div>

              {/* HP METER */}
              <div className="w-full bg-slate-200 h-4 rounded-full overflow-hidden mt-1 flex items-center justify-between px-2 relative border border-slate-300">
                <motion.div 
                  className="absolute left-0 top-0 bottom-0 bg-rose-500"
                  animate={{ width: `${(playerHp / selectedPlayer.maxHp) * 100}%` }}
                  transition={{ duration: 0.3 }}
                />
                <span className="z-10 text-[9px] font-black text-slate-800 flex items-center gap-0.5 font-sans">
                  <Heart className="w-2.5 h-2.5 fill-rose-600 text-rose-600" /> {playerHp} / {selectedPlayer.maxHp} HP
                </span>
              </div>
            </div>

            {/* ENEMY CARD */}
            <div className="flex flex-col items-center text-center gap-1.5">
              <span className="text-xs font-black text-rose-600 uppercase tracking-widest">Enemy (எதிரி)</span>
              
              <div className="relative">
                <motion.div
                  animate={{
                    scale: enemyAction === 'attacking' ? [1, 1.2, 1] : enemyAction === 'hit' ? [1, 0.8, 1.1, 1] : 1,
                    x: enemyAction === 'attacking' ? [0, -40, 0] : enemyAction === 'hit' ? [0, 10, -10, 0] : 0,
                  }}
                  className="text-7xl select-none"
                >
                  {selectedEnemy.emoji}
                </motion.div>
                {enemyAction === 'hit' && (
                  <span className="absolute -top-2 -left-2 text-2xl animate-ping">💥</span>
                )}
              </div>

              <div className="font-extrabold text-slate-800 text-sm">
                {selectedEnemy.nameTamil} <span className="text-xs text-slate-400 font-sans">(Boss)</span>
              </div>

              {/* ENEMY HP METER */}
              <div className="w-full bg-slate-200 h-4 rounded-full overflow-hidden mt-1 flex items-center justify-between px-2 relative border border-slate-300">
                <motion.div 
                  className="absolute left-0 top-0 bottom-0 bg-red-600"
                  animate={{ width: `${(enemyHp / selectedEnemy.maxHp) * 100}%` }}
                  transition={{ duration: 0.3 }}
                />
                <span className="z-10 text-[9px] font-black text-slate-800 flex items-center gap-0.5 font-sans">
                  <Heart className="w-2.5 h-2.5 fill-red-700 text-red-700" /> {enemyHp} / {selectedEnemy.maxHp} HP
                </span>
              </div>
            </div>
          </div>

          {/* COMBAT MESSAGE LOG */}
          <div className="bg-slate-900 text-amber-300 font-bold text-center py-3 px-4 rounded-2xl border-2 border-slate-800 text-xs min-h-12 flex items-center justify-center">
            {battleLog}
          </div>

          {/* ACTIVE QUESTION MODAL / POPUP OVERLAY */}
          <AnimatePresence>
            {activeQuestion && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-amber-400 border-4 border-white rounded-3xl p-6 shadow-2xl flex flex-col items-center gap-4 text-slate-900"
              >
                <div className="flex items-center gap-1.5 bg-amber-500 text-yellow-950 font-black px-3.5 py-1 rounded-full text-xs">
                  <Sparkles className="w-4 h-4 text-white animate-spin" />
                  <span>CRITICAL DAMAGE TEST!</span>
                </div>
                
                <div className="text-center">
                  <span className="text-4xl">📚</span>
                  <p className="text-lg font-extrabold mt-1">{activeQuestion.question}</p>
                  <p className="text-3xl font-black text-slate-800 font-sans mt-1">"{activeQuestion.tamilWord}"</p>
                </div>

                <div className="grid grid-cols-2 gap-3 w-full mt-2">
                  {activeQuestion.options.map((opt, index) => (
                    <button
                      key={index}
                      onClick={() => handleAnswerQuestion(opt)}
                      className="py-3 px-4 bg-white hover:bg-slate-50 border-2 border-amber-500 rounded-2xl font-black text-base shadow-sm active:scale-95 transition cursor-pointer text-slate-800"
                    >
                      {opt}
                    </button>
                  ))}
                </div>
                
                <p className="text-[10px] font-extrabold opacity-75">
                  ⚡ Get this right to deal 1.5x damage! Wrong answer deals normal damage.
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* ATTACKS CONTROLLER PANEL */}
          {!activeQuestion && (
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-xs font-extrabold text-slate-500">தாக்குதல் உத்திகள் (Choose Attack Move)</span>
                {isPlayerTurn ? (
                  <span className="bg-emerald-100 text-emerald-800 font-black text-[10px] px-2 py-0.5 rounded-full uppercase tracking-wider animate-pulse">
                    Your Turn ⚔️
                  </span>
                ) : (
                  <span className="bg-slate-100 text-slate-400 font-black text-[10px] px-2 py-0.5 rounded-full uppercase tracking-wider">
                    Waiting...
                  </span>
                )}
              </div>

              <div className="flex flex-col gap-2.5">
                {selectedPlayer.attacks.map((atk, index) => (
                  <button
                    key={index}
                    disabled={!isPlayerTurn}
                    onClick={() => handleSelectAttack(atk.damage, atk.nameEnglish)}
                    className={`p-3.5 rounded-2xl border-2 flex items-center justify-between text-left transition ${
                      isPlayerTurn 
                        ? 'bg-white border-slate-200 hover:border-amber-400 hover:bg-amber-50 cursor-pointer active:scale-98' 
                        : 'bg-slate-50 border-slate-100 text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    <div>
                      <div className="font-black text-slate-800 text-base leading-tight">
                        {atk.nameTamil} <span className="text-xs text-slate-400 font-sans">({atk.nameEnglish})</span>
                      </div>
                      <span className="text-[10px] text-slate-400 font-extrabold uppercase">Fast Attack move</span>
                    </div>

                    <div className="flex items-center gap-1.5 font-black text-amber-600 bg-amber-50 px-3 py-1 rounded-full text-xs border border-amber-100">
                      <Zap className="w-3.5 h-3.5 fill-amber-500" />
                      <span>{atk.damage} DMG</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* VICTORY STATE */}
      {gameState === 'victory' && selectedPlayer && selectedEnemy && (
        <div className="p-8 text-center flex flex-col items-center gap-6" id="fighter-victory">
          <div className="bg-amber-50 border-2 border-amber-200 rounded-3xl p-6 w-full max-w-sm shadow-sm flex flex-col items-center">
            <Trophy className="w-16 h-16 text-amber-500 animate-bounce mb-3" />
            <h3 className="text-2xl font-black text-amber-800">
              வெற்றி! VICTORY! 🎉
            </h3>
            <p className="text-emerald-600 font-bold text-sm">You defeated {selectedEnemy.nameTamil}!</p>

            <div className="my-6">
              <span className="text-7xl block">{selectedPlayer.emoji}</span>
              <p className="text-xs font-bold text-slate-500 mt-2 uppercase tracking-wider">Champion Fighter</p>
            </div>

            <div className="bg-white px-4 py-3 rounded-2xl border border-amber-100 font-extrabold text-emerald-800 text-sm w-full">
              🏆 Awesome Work! You are a majestic protector!
            </div>
          </div>

          {/* XP Rewards section */}
          <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-4 w-full max-w-sm text-center">
            <div className="flex items-center justify-center gap-1.5 text-emerald-800 font-extrabold text-sm mb-1">
              <Sparkles className="w-5 h-5 text-amber-500" />
              <span>Fighter Rewards!</span>
            </div>
            <div className="mt-1 inline-flex items-center gap-1 bg-emerald-600 text-white rounded-xl px-3 py-1 font-black text-sm shadow-sm">
              <Star className="w-4 h-4 fill-white" />
              <span>+20 XP added!</span>
            </div>
          </div>

          <div className="flex gap-3 w-full max-w-sm">
            <button
              onClick={restartFighter}
              className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold py-3.5 px-4 rounded-xl shadow transition text-sm flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" /> Fight Again ⚔️
            </button>
            <button
              onClick={onGoBack}
              className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold py-3.5 px-4 rounded-xl transition text-sm flex items-center justify-center gap-1.5 cursor-pointer"
            >
              Go Home 🏠
            </button>
          </div>
        </div>
      )}

      {/* DEFEAT STATE */}
      {gameState === 'defeat' && selectedPlayer && selectedEnemy && (
        <div className="p-8 text-center flex flex-col items-center gap-6" id="fighter-defeat">
          <div className="bg-rose-50 border-2 border-rose-200 rounded-3xl p-6 w-full max-w-sm shadow-sm flex flex-col items-center">
            <span className="text-6xl block mb-2">🤕</span>
            <h3 className="text-2xl font-black text-rose-800">
              தோல்வி! DEFEAT!
            </h3>
            <p className="text-slate-500 font-bold text-sm">Better luck next time!</p>

            <div className="my-6">
              <span className="text-5xl font-black text-slate-400 font-sans">0 HP</span>
              <p className="text-xs font-bold text-slate-500 mt-1 uppercase tracking-wider">Fighter Knocked Out</p>
            </div>

            <div className="bg-white px-4 py-3 rounded-2xl border border-rose-100 font-extrabold text-slate-600 text-sm w-full">
              📚 Answer critical questions correctly next time to trigger 1.5x extra damage!
            </div>
          </div>

          <div className="flex gap-3 w-full max-w-sm">
            <button
              onClick={restartFighter}
              className="flex-1 bg-rose-500 hover:bg-rose-600 text-white font-extrabold py-3.5 px-4 rounded-xl shadow transition text-sm flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" /> Try Again ⚔️
            </button>
            <button
              onClick={onGoBack}
              className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold py-3.5 px-4 rounded-xl transition text-sm flex items-center justify-center gap-1.5 cursor-pointer"
            >
              Go Home 🏠
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
