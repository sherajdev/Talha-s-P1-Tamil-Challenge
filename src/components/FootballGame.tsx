import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { UserProfile } from '../types';
import { playSound } from '../utils/audio';
import { Trophy, ArrowLeft, Ticket, Star, RefreshCw, Sparkles, Award } from 'lucide-react';

interface FootballGameProps {
  profile: UserProfile;
  onPlayGame: () => void; // consumes a ticket
  onAddXp: (amount: number) => void;
  onGoBack: () => void;
}

const KEEPER_EMOJIS = ['🐯', '🐼', '🐵', '🦊', '🦁', '🐻', '🐨', '🤖', '🐸'];

type Direction = 'left' | 'center' | 'right';
type ShotOutcome = 'goal' | 'saved' | 'idle';

export default function FootballGame({ profile, onPlayGame, onAddXp, onGoBack }: FootballGameProps) {
  // Compute ticket stats
  const totalTicketsEarned = Math.floor(profile.xp / 30);
  const gamesPlayed = profile.footballGamesPlayed || 0;
  const availableTickets = Math.max(0, totalTicketsEarned - gamesPlayed);

  // Game flow state
  const [gameState, setGameState] = useState<'lobby' | 'playing' | 'summary'>('lobby');
  const [isPracticeMode, setIsPracticeMode] = useState<boolean>(false);

  // Active game play state
  const [shotNumber, setShotNumber] = useState<number>(1);
  const [score, setScore] = useState<number>(0);
  const [outcomes, setOutcomes] = useState<ShotOutcome[]>([]);
  const [keeperEmoji, setKeeperEmoji] = useState<string>('🐯');

  // Shot animation state
  const [isKicking, setIsKicking] = useState<boolean>(false);
  const [shootDirection, setShootDirection] = useState<Direction | null>(null);
  const [keeperDirection, setKeeperDirection] = useState<Direction | null>(null);
  const [shotResult, setShotResult] = useState<'goal' | 'saved' | null>(null);

  // Select goalie emoji on mount / reset
  useEffect(() => {
    pickRandomKeeper();
  }, []);

  const pickRandomKeeper = () => {
    const random = KEEPER_EMOJIS[Math.floor(Math.random() * KEEPER_EMOJIS.length)];
    setKeeperEmoji(random);
  };

  const startNewGame = (practice: boolean) => {
    setIsPracticeMode(practice);
    setShotNumber(1);
    setScore(0);
    setOutcomes([]);
    setGameState('playing');
    setShotResult(null);
    setIsKicking(false);
    setShootDirection(null);
    setKeeperDirection(null);
    pickRandomKeeper();
    playSound.whistle();
  };

  const handleShoot = (direction: Direction) => {
    if (isKicking) return;

    setIsKicking(true);
    setShootDirection(direction);
    playSound.kick();

    // Keeper decides dive direction
    const directions: Direction[] = ['left', 'center', 'right'];
    // 40% chance keeper stays center, 30% left, 30% right
    const rand = Math.random();
    let keeperChoice: Direction = 'center';
    if (rand < 0.35) {
      keeperChoice = 'left';
    } else if (rand > 0.65) {
      keeperChoice = 'right';
    }
    setKeeperDirection(keeperChoice);

    // After animation delay, evaluate goal
    setTimeout(() => {
      const isGoal = direction !== keeperChoice;
      if (isGoal) {
        setScore((prev) => prev + 1);
        setOutcomes((prev) => [...prev, 'goal']);
        setShotResult('goal');
        playSound.cheer();
      } else {
        setOutcomes((prev) => [...prev, 'saved']);
        setShotResult('saved');
        playSound.fail();
      }

      // Next step after display delay
      setTimeout(() => {
        if (shotNumber < 5) {
          setShotNumber((prev) => prev + 1);
          setIsKicking(false);
          setShootDirection(null);
          setKeeperDirection(null);
          setShotResult(null);
          pickRandomKeeper();
        } else {
          // Finished 5 shots!
          setGameState('summary');
          playSound.whistle();
          
          // If it was a real ticket game, process the ticket consumption and rewards!
          if (!isPracticeMode) {
            onPlayGame(); // Consume 1 ticket
            // Calculate reward: 10 XP base + 5 XP per goal
            const earnedXp = 10 + score * 5;
            onAddXp(earnedXp);
          }
        }
      }, 2000);

    }, 1000);
  };

  // UI calculations
  const nextTicketXpNeeded = 30 - (profile.xp % 30);
  const progressToNextTicket = ((profile.xp % 30) / 30) * 100;

  // Animation values for football and goalkeeper
  const getBallAnimate = () => {
    if (!isKicking || !shootDirection) return { x: 0, y: 0, scale: 1, rotate: 0 };
    
    let targetX = 0;
    if (shootDirection === 'left') targetX = -120;
    if (shootDirection === 'right') targetX = 120;

    return {
      x: targetX,
      y: -240,
      scale: 0.35,
      rotate: 720,
      transition: { duration: 0.8, ease: 'easeOut' }
    };
  };

  const getKeeperAnimate = () => {
    if (!isKicking || !keeperDirection) return { x: 0, y: 0, rotate: 0 };

    let targetX = 0;
    let targetRotate = 0;
    if (keeperDirection === 'left') {
      targetX = -100;
      targetRotate = -45;
    }
    if (keeperDirection === 'right') {
      targetX = 100;
      targetRotate = 45;
    }

    return {
      x: targetX,
      rotate: targetRotate,
      y: keeperDirection === 'center' ? 10 : -10,
      transition: { duration: 0.4, type: 'spring', stiffness: 120 }
    };
  };

  return (
    <div className="w-full max-w-2xl mx-auto bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-100" id="football-game-panel">
      {/* HEADER BAR */}
      <div className="bg-gradient-to-r from-emerald-500 to-teal-600 p-6 text-white flex items-center justify-between">
        <button 
          onClick={onGoBack}
          className="flex items-center gap-1.5 text-xs font-black bg-white/15 hover:bg-white/25 py-2 px-3 rounded-xl transition"
        >
          <ArrowLeft className="w-4 h-4" /> முகப்பு (Home)
        </button>
        <div className="text-center">
          <h2 className="text-xl font-black tracking-tight flex items-center justify-center gap-1.5">
            ⚽ கால்பந்து உதை! <span className="text-yellow-300 font-sans">Penalty Kick</span>
          </h2>
          <p className="text-[10px] opacity-90 font-bold uppercase tracking-wider">P1 Tamil Fun Reward Game</p>
        </div>
        <div className="bg-amber-400 text-amber-950 font-black rounded-xl px-3 py-1.5 flex items-center gap-1 text-xs shadow-sm">
          <Ticket className="w-4 h-4" />
          <span>{availableTickets} 🎟️</span>
        </div>
      </div>

      {/* LOBBY STATE */}
      {gameState === 'lobby' && (
        <div className="p-8 text-center flex flex-col items-center gap-6" id="football-lobby">
          <div className="relative">
            <span className="text-8xl block animate-bounce select-none">⚽</span>
            <span className="absolute -top-1 -right-3 text-4xl">🎟️</span>
          </div>

          <div className="max-w-md">
            <h3 className="text-2xl font-black text-slate-800 leading-tight">
              விளையாட்டு நேரம்! Penalty Shootout
            </h3>
            <p className="text-slate-500 text-sm mt-2 leading-relaxed">
              Earn 1 Football Ticket for every <b>30 XP</b> points you accumulate by learning Tamil words and answering quizzes!
            </p>
          </div>

          {/* Ticket Progress Meter */}
          <div className="w-full max-w-sm bg-slate-50 rounded-2xl p-4 border border-slate-100">
            <div className="flex justify-between items-center text-xs font-bold text-slate-500 mb-2">
              <span>Next Ticket Progress</span>
              <span className="text-emerald-600">{profile.xp % 30} / 30 XP</span>
            </div>
            <div className="w-full bg-slate-200 h-3.5 rounded-full overflow-hidden">
              <div 
                className="bg-gradient-to-r from-emerald-400 to-teal-500 h-full rounded-full transition-all duration-500"
                style={{ width: `${progressToNextTicket}%` }}
              ></div>
            </div>
            <p className="text-[11px] text-slate-400 font-bold mt-2 text-center">
              ⭐ Earn {nextTicketXpNeeded} more XP for another ticket!
            </p>
          </div>

          {/* Buttons */}
          <div className="flex flex-col gap-3 w-full max-w-sm mt-2">
            {availableTickets > 0 ? (
              <button
                onClick={() => startNewGame(false)}
                className="w-full bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-extrabold text-lg py-4 px-6 rounded-2xl shadow-md hover:shadow-lg transition-all transform hover:-translate-y-0.5 cursor-pointer flex items-center justify-center gap-2"
              >
                <Ticket className="w-5 h-5 animate-pulse" /> Play Match (1 Ticket) 🎟️
              </button>
            ) : (
              <div className="w-full bg-slate-100 text-slate-400 font-bold py-4 px-6 rounded-2xl border-2 border-dashed border-slate-200 text-sm">
                🔒 No Tickets available. Earn more XP to unlock!
              </div>
            )}

            <button
              onClick={() => startNewGame(true)}
              className="w-full bg-slate-100 hover:bg-slate-200 text-slate-600 font-extrabold py-3 px-6 rounded-2xl transition text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" /> Practice Mode (Free, No XP) 🏃‍♂️
            </button>
          </div>

          <div className="bg-emerald-50 text-emerald-800 p-4 rounded-xl border border-emerald-100 text-xs font-bold leading-relaxed max-w-md">
            🏆 <span className="underline">Ticket Match Rewards</span>: Get <b>10 XP</b> for playing, and an extra <b>5 XP</b> for every single goal you score!
          </div>
        </div>
      )}

      {/* ACTIVE PLAYING STATE */}
      {gameState === 'playing' && (
        <div className="p-4 flex flex-col items-center" id="football-field">
          {/* Top Scorebar Info */}
          <div className="w-full flex justify-between items-center bg-slate-100 rounded-2xl px-4 py-3 mb-4">
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-slate-600">
                உதை (Shot): <span className="text-emerald-600 font-extrabold text-lg">{shotNumber}</span>/5
              </span>
              {isPracticeMode && (
                <span className="bg-blue-100 text-blue-700 font-black text-[10px] px-2 py-0.5 rounded-full uppercase">
                  Practice
                </span>
              )}
            </div>

            {/* Score Tracker dots */}
            <div className="flex items-center gap-1.5">
              {[...Array(5)].map((_, i) => (
                <div 
                  key={i} 
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-xs border ${
                    outcomes[i] === 'goal' 
                      ? 'bg-emerald-500 border-emerald-600 text-white' 
                      : outcomes[i] === 'saved' 
                      ? 'bg-rose-500 border-rose-600 text-white' 
                      : 'bg-slate-200 border-slate-300 text-slate-400'
                  }`}
                >
                  {outcomes[i] === 'goal' ? '⚽' : outcomes[i] === 'saved' ? '❌' : i + 1}
                </div>
              ))}
            </div>

            <div className="font-extrabold text-slate-700 text-sm">
              இலக்குகள் (Goals): <span className="text-amber-500 font-black text-lg">{score}</span>
            </div>
          </div>

          {/* THE STADIUM / SOCCER GOAL AREA */}
          <div className="relative w-full h-[360px] bg-gradient-to-b from-emerald-600 via-emerald-700 to-emerald-800 rounded-3xl overflow-hidden border-4 border-slate-200 shadow-inner flex flex-col items-center justify-between p-4">
            {/* Field Grid lines */}
            <div className="absolute inset-0 opacity-10 bg-[linear-gradient(rgba(255,255,255,1)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,1)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none"></div>
            
            {/* Penalty Box arc */}
            <div className="absolute bottom-[-100px] w-[300px] h-[200px] border-4 border-white/20 rounded-full pointer-events-none"></div>
            
            {/* Goal Net Post */}
            <div className="relative w-[280px] h-[130px] border-t-8 border-x-8 border-white bg-emerald-950/20 rounded-t-lg mt-2 shadow-lg flex items-center justify-center">
              {/* Net grid simulation */}
              <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.15)_2px,transparent_2px),linear-gradient(90deg,rgba(255,255,255,0.15)_2px,transparent_2px)] bg-[size:8px_8px]"></div>

              {/* Aiming Targets when ready to kick */}
              {!isKicking && (
                <div className="absolute inset-0 flex justify-between p-4 items-center z-20">
                  <button
                    onClick={() => handleShoot('left')}
                    className="w-14 h-14 bg-yellow-400/80 hover:bg-yellow-400 text-slate-900 rounded-full font-black text-xl shadow-md transform hover:scale-115 active:scale-95 flex items-center justify-center border-2 border-white cursor-pointer group transition-all"
                  >
                    <span className="group-hover:-translate-x-0.5 group-hover:-translate-y-0.5 transition-transform">↖️</span>
                  </button>
                  <button
                    onClick={() => handleShoot('center')}
                    className="w-14 h-14 bg-yellow-400/80 hover:bg-yellow-400 text-slate-900 rounded-full font-black text-xl shadow-md transform hover:scale-115 active:scale-95 flex items-center justify-center border-2 border-white cursor-pointer group transition-all"
                  >
                    <span className="group-hover:-translate-y-0.5 transition-transform">⬆️</span>
                  </button>
                  <button
                    onClick={() => handleShoot('right')}
                    className="w-14 h-14 bg-yellow-400/80 hover:bg-yellow-400 text-slate-900 rounded-full font-black text-xl shadow-md transform hover:scale-115 active:scale-95 flex items-center justify-center border-2 border-white cursor-pointer group transition-all"
                  >
                    <span className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform">↗️</span>
                  </button>
                </div>
              )}

              {/* GOALKEEPER */}
              <motion.div
                animate={getKeeperAnimate()}
                className="absolute text-6xl select-none z-10 filter drop-shadow-md"
                style={{ bottom: 10 }}
              >
                {keeperEmoji}
              </motion.div>

              {/* Goal-line Grass */}
              <div className="absolute bottom-0 w-full h-1 bg-white/40"></div>
            </div>

            {/* BALL PLACED ON SPOT */}
            <div className="relative pb-6 z-20 flex flex-col items-center">
              {/* Penalty Spot */}
              <div className="w-6 h-3 bg-white/35 rounded-full filter blur-[1px] absolute -bottom-1"></div>

              {/* Soccer Ball */}
              <motion.div
                animate={getBallAnimate()}
                className="text-5xl select-none filter drop-shadow-lg cursor-pointer"
              >
                ⚽
              </motion.div>
            </div>

            {/* LIVE OUTCOME OVERLAY BANNER */}
            <AnimatePresence>
              {shotResult && (
                <motion.div
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.5, opacity: 0 }}
                  className="absolute inset-0 flex items-center justify-center z-30 bg-emerald-950/40 backdrop-blur-[1px]"
                >
                  {shotResult === 'goal' ? (
                    <div className="bg-yellow-400 border-4 border-white text-emerald-950 px-8 py-5 rounded-3xl text-center shadow-2xl animate-bounce">
                      <h4 className="text-4xl font-sans font-black tracking-widest">GOAL!!!</h4>
                      <p className="text-2xl font-sans font-extrabold mt-1">இலக்கு! 🎉⚽🥅</p>
                    </div>
                  ) : (
                    <div className="bg-rose-500 border-4 border-white text-white px-8 py-5 rounded-3xl text-center shadow-2xl">
                      <h4 className="text-3xl font-sans font-black">SAVED! 🧤</h4>
                      <p className="text-xl font-sans font-extrabold mt-1">காப்பாளர் தடுத்தார்!</p>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* INSTRUCTIONS */}
          <div className="mt-4 text-center">
            {!isKicking ? (
              <p className="text-slate-500 text-sm font-bold animate-pulse">
                🎯 Choose a corner above to kick! உதைக்கும் திசையைத் தேர்ந்தெடு!
              </p>
            ) : (
              <p className="text-slate-600 text-sm font-bold">
                ⚽ Kick is on the way! பந்து செல்கிறது...
              </p>
            )}
          </div>
        </div>
      )}

      {/* FINAL SUMMARY STATE */}
      {gameState === 'summary' && (
        <div className="p-8 text-center flex flex-col items-center gap-6" id="football-summary">
          <div className="bg-amber-50 border-2 border-amber-200 rounded-3xl p-6 w-full max-w-sm shadow-sm flex flex-col items-center">
            <Trophy className="w-16 h-16 text-amber-500 animate-bounce mb-3" />
            <h3 className="text-2xl font-black text-amber-800">
              ஆட்ட நேரம் முடிந்தது!
            </h3>
            <p className="text-amber-600 font-bold text-sm">Full Time!</p>

            <div className="my-6">
              <span className="text-5xl font-black text-slate-800 font-sans">
                {score} <span className="text-2xl text-slate-400">/ 5</span>
              </span>
              <p className="text-xs font-bold text-slate-500 mt-1 uppercase tracking-wider">Goals Scored (இலக்குகள்)</p>
            </div>

            {/* Achievement Text */}
            <div className="bg-white px-4 py-3 rounded-2xl border border-amber-100 font-extrabold text-slate-700 text-sm w-full">
              {score === 5 && "🏆 Hat-trick Hero! அசாத்திய திறமை!"}
              {score >= 3 && score <= 4 && "🥇 Super Striker! சிறந்த உதைப்பாளர்!"}
              {score >= 1 && score <= 2 && "🥈 Good Effort! நல்ல முயற்சி!"}
              {score === 0 && "🏃‍♂️ Keep Practicing! தொடர்ந்து முயலுங்கள்!"}
            </div>
          </div>

          {/* XP Rewards section */}
          {!isPracticeMode ? (
            <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-4 w-full max-w-sm text-center">
              <div className="flex items-center justify-center gap-1.5 text-emerald-800 font-extrabold text-sm mb-1">
                <Sparkles className="w-5 h-5 text-amber-500" />
                <span>Rewards Earned! (வெகுமதிகள்)</span>
              </div>
              <p className="text-xs text-emerald-600 font-bold">
                Play Bonus: <span className="text-slate-800">+10 XP</span> | Goals ({score}x): <span className="text-slate-800">+{score * 5} XP</span>
              </p>
              <div className="mt-2 inline-flex items-center gap-1 bg-emerald-600 text-white rounded-xl px-3 py-1 font-black text-sm shadow-sm">
                <Star className="w-4 h-4 fill-white" />
                <span>+{10 + score * 5} XP added!</span>
              </div>
            </div>
          ) : (
            <p className="text-xs text-slate-400 font-bold">
              * Played in Practice mode. No ticket was consumed, and no XP is awarded.
            </p>
          )}

          {/* Action buttons */}
          <div className="flex flex-col sm:flex-row gap-3 w-full max-w-sm">
            {availableTickets > 0 && (
              <button
                onClick={() => startNewGame(false)}
                className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold py-3.5 px-4 rounded-xl shadow transition text-sm flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Ticket className="w-4 h-4" /> Play Match Again 🎟️
              </button>
            )}

            <button
              onClick={() => startNewGame(true)}
              className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold py-3.5 px-4 rounded-xl transition text-sm flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" /> Try Practice 🏃‍♂️
            </button>
          </div>

          <button
            onClick={onGoBack}
            className="text-slate-500 hover:text-slate-800 font-bold text-xs underline cursor-pointer mt-1"
          >
            முகப்புக்குச் செல் (Go back to Dashboard)
          </button>
        </div>
      )}
    </div>
  );
}
