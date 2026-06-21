import { Audio } from 'expo-av';
import { Platform } from 'react-native';

let quackSound: Audio.Sound | null = null;

export async function playQuack() {
  try {
    await Audio.setAudioModeAsync({ playsInSilentModeIOS: true });

    // Unload any previous instance
    if (quackSound) {
      await quackSound.unloadAsync();
      quackSound = null;
    }

    const { sound } = await Audio.Sound.createAsync(
      require('../assets/sounds/quack.wav'),
      { shouldPlay: true, volume: 1.0 }
    );
    quackSound = sound;

    sound.setOnPlaybackStatusUpdate(status => {
      if (status.isLoaded && status.didJustFinish) {
        sound.unloadAsync();
        quackSound = null;
      }
    });
  } catch {
    // Silently fail if audio is unavailable (simulator / web)
  }
}

// Ascending arpeggio chime — Web Audio API on web, quack-combo on native
export async function playLevelUp(tier: number = 1) {
  try {
    if (Platform.OS === 'web') {
      const AudioCtx = window.AudioContext ?? (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      // C-E-G-C arpeggio, faster and higher-pitched each tier
      const baseNotes = [523.25, 659.25, 783.99, 1046.50];
      const multiplier = 1 + (tier - 1) * 0.12;
      const notes = baseNotes.map(n => n * multiplier);
      const spacing = Math.max(0.06, 0.1 - tier * 0.01);
      notes.forEach((freq, i) => {
        const osc  = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = 'sine';
        osc.frequency.value = freq;
        const t = ctx.currentTime + i * spacing;
        gain.gain.setValueAtTime(0, t);
        gain.gain.linearRampToValueAtTime(0.25, t + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
        osc.start(t);
        osc.stop(t + 0.45);
      });
      // Extra flourish on high tiers
      if (tier >= 3) {
        const shimmer = ctx.createOscillator();
        const sg = ctx.createGain();
        shimmer.connect(sg); sg.connect(ctx.destination);
        shimmer.type = 'triangle';
        shimmer.frequency.value = 2093; // C7
        const t = ctx.currentTime + notes.length * spacing;
        sg.gain.setValueAtTime(0, t);
        sg.gain.linearRampToValueAtTime(0.15, t + 0.04);
        sg.gain.exponentialRampToValueAtTime(0.001, t + 0.6);
        shimmer.start(t); shimmer.stop(t + 0.6);
      }
    } else {
      // Native: play quack twice in quick succession for a "ta-da" feel
      await Audio.setAudioModeAsync({ playsInSilentModeIOS: true });
      const play = async () => {
        const { sound } = await Audio.Sound.createAsync(
          require('../assets/sounds/quack.wav'),
          { shouldPlay: true, volume: 0.7 + tier * 0.1 }
        );
        sound.setOnPlaybackStatusUpdate(s => {
          if (s.isLoaded && s.didJustFinish) sound.unloadAsync();
        });
      };
      await play();
      setTimeout(play, 220);
    }
  } catch {
    // Silent fail
  }
}
