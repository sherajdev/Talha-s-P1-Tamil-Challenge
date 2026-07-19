// Gamified Audio Engine using browser Web Audio API & Speech Synthesis

let audioCtx: AudioContext | null = null;

function getAudioContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

// 1. Synth Sound Effects (No external files required, zero load fail rates!)
export const playSound = {
  // Gentle tap / card flip sound
  flip: () => {
    try {
      const ctx = getAudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(350, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(150, ctx.currentTime + 0.15);
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.15);
    } catch (e) {
      console.warn('Audio flip error', e);
    }
  },

  // Happy success sound chime
  success: () => {
    try {
      const ctx = getAudioContext();
      const now = ctx.currentTime;
      
      const notes = [261.63, 329.63, 392.00, 523.25]; // C4, E4, G4, C5 (Major chord)
      notes.forEach((freq, index) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + index * 0.08);
        gain.gain.setValueAtTime(0.0, now + index * 0.08);
        gain.gain.linearRampToValueAtTime(0.15, now + index * 0.08 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.01, now + index * 0.08 + 0.25);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + index * 0.08);
        osc.stop(now + index * 0.08 + 0.3);
      });
    } catch (e) {
      console.warn('Audio success error', e);
    }
  },

  // Soft buzz / retry sound
  fail: () => {
    try {
      const ctx = getAudioContext();
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.setValueAtTime(110, now + 0.1);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(now + 0.25);
    } catch (e) {
      console.warn('Audio fail error', e);
    }
  },

  // Magical sparkle for sticker unlock or streak
  sparkle: () => {
    try {
      const ctx = getAudioContext();
      const now = ctx.currentTime;
      for (let i = 0; i < 6; i++) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        const randomFreq = 800 + Math.random() * 800;
        osc.frequency.setValueAtTime(randomFreq, now + i * 0.05);
        gain.gain.setValueAtTime(0.08, now + i * 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.05 + 0.2);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.05);
        osc.stop(now + i * 0.05 + 0.2);
      }
    } catch (e) {
      console.warn('Audio sparkle error', e);
    }
  },

  // Celebration horn sound for full category completion
  levelUp: () => {
    try {
      const ctx = getAudioContext();
      const now = ctx.currentTime;
      
      const freqs = [392.00, 523.25, 659.25, 783.99, 1046.50]; // G4, C5, E5, G5, C6 arpeggio
      freqs.forEach((freq, index) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(freq, now + index * 0.1);
        gain.gain.setValueAtTime(0.0, now + index * 0.1);
        gain.gain.linearRampToValueAtTime(0.1, now + index * 0.1 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + index * 0.1 + 0.4);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + index * 0.1);
        osc.stop(now + index * 0.1 + 0.45);
      });
    } catch (e) {
      console.warn('Audio levelUp error', e);
    }
  },

  // Football / Soccer kick sound
  kick: () => {
    try {
      const ctx = getAudioContext();
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(150, now);
      osc.frequency.exponentialRampToValueAtTime(40, now + 0.15);
      
      gain.gain.setValueAtTime(0.4, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(now + 0.15);
    } catch (e) {
      console.warn('Audio kick error', e);
    }
  },

  // Referee whistle sound
  whistle: () => {
    try {
      const ctx = getAudioContext();
      const now = ctx.currentTime;
      
      // Dual high frequency oscillators for the vibrating pea whistle effect
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(1800, now);
      
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(1850, now);
      
      gain.gain.setValueAtTime(0.0, now);
      gain.gain.linearRampToValueAtTime(0.15, now + 0.02);
      gain.gain.setValueAtTime(0.15, now + 0.15);
      gain.gain.linearRampToValueAtTime(0.0, now + 0.25);
      
      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(ctx.destination);
      
      osc1.start();
      osc2.start();
      
      osc1.stop(now + 0.25);
      osc2.stop(now + 0.25);
    } catch (e) {
      console.warn('Audio whistle error', e);
    }
  },

  // Stadium cheer sound simulation
  cheer: () => {
    try {
      const ctx = getAudioContext();
      const now = ctx.currentTime;
      
      // Simulate crowd roaring with ascending filter sweep / arpeggios
      const freqs = [330, 440, 554, 660, 880];
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(f, now);
        osc.frequency.linearRampToValueAtTime(f + 100, now + 0.6);
        
        gain.gain.setValueAtTime(0.0, now);
        gain.gain.linearRampToValueAtTime(0.04, now + 0.1);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.8);
        
        // Lowpass filter to make it sound full/warm crowd
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1200, now);
        
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        
        osc.start();
        osc.stop(now + 0.8);
      });
    } catch (e) {
      console.warn('Audio cheer error', e);
    }
  }
};

// 2. High Quality Tamil and English Text-to-Speech Engine
export const speakWord = (text: string, lang: 'ta-IN' | 'en-US' = 'ta-IN', isSlow: boolean = false) => {
  if (!('speechSynthesis' in window)) {
    console.warn('Speech synthesis not supported in this browser.');
    return;
  }

  // Cancel any ongoing speaking to avoid overlapping
  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = lang;
  
  // Set slower rate for kids to absorb Tamil phonetics accurately
  utterance.rate = isSlow ? 0.55 : 0.75;
  utterance.pitch = 1.15; // Slightly higher pitch for child-friendly voice

  // Try to find native Tamil voice
  const voices = window.speechSynthesis.getVoices();
  let preferredVoice = null;

  if (lang === 'ta-IN') {
    // Look for Tamil voices: in-India, Sri Lankan, Singapore, or generic "ta"
    preferredVoice = voices.find(v => v.lang === 'ta-IN') ||
                     voices.find(v => v.lang.startsWith('ta-')) ||
                     voices.find(v => v.lang.includes('ta')) ||
                     voices.find(v => v.name.toLowerCase().includes('tamil'));
  } else {
    // English voices
    preferredVoice = voices.find(v => v.lang === 'en-SG') || // Singapore English for syllabus comfort!
                     voices.find(v => v.lang === 'en-US') ||
                     voices.find(v => v.lang.startsWith('en-'));
  }

  if (preferredVoice) {
    utterance.voice = preferredVoice;
  }

  window.speechSynthesis.speak(utterance);
};

// Initialize Speech Synthesis Voices list cache
if ('speechSynthesis' in window) {
  window.speechSynthesis.getVoices();
}
