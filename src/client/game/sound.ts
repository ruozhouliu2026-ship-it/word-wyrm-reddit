// Tiny WebAudio blips. The audio context is created only after the player
// interacts (no sound before then), and the mute setting survives visits.

const MUTE_KEY = 'word-wyrm.muted';

export function loadMuted(): boolean {
  try {
    return window.localStorage.getItem(MUTE_KEY) === '1';
  } catch {
    return false;
  }
}

export function saveMuted(muted: boolean): void {
  try {
    window.localStorage.setItem(MUTE_KEY, muted ? '1' : '0');
  } catch {
    // Storage can be off: the mute then lasts this visit only.
  }
}

export function createSound() {
  let audio: AudioContext | null = null;
  let muted = loadMuted();

  function unlock(): void {
    if (!audio) {
      try {
        const Ctor =
          window.AudioContext ??
          (window as unknown as { webkitAudioContext?: typeof AudioContext })
            .webkitAudioContext;
        if (Ctor) audio = new Ctor();
      } catch {
        audio = null;
      }
    }
    if (audio && audio.state === 'suspended') {
      void audio.resume();
    }
  }

  function tone(
    frequency: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    delay = 0
  ): void {
    if (muted || !audio) return;
    try {
      const start = audio.currentTime + delay;
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(frequency, start);
      gain.gain.setValueAtTime(volume, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
      osc.connect(gain);
      gain.connect(audio.destination);
      osc.start(start);
      osc.stop(start + duration + 0.02);
    } catch {
      // Sound is decoration; a failure never breaks the game.
    }
  }

  return {
    unlock,
    isMuted(): boolean {
      return muted;
    },
    setMuted(value: boolean): void {
      muted = value;
      saveMuted(value);
    },
    letter(): void {
      tone(660, 0.09, 'sine', 0.12);
    },
    star(): void {
      tone(880, 0.1, 'sine', 0.12);
      tone(1320, 0.12, 'sine', 0.1, 0.07);
    },
    word(): void {
      tone(523, 0.1, 'sine', 0.12);
      tone(659, 0.1, 'sine', 0.12, 0.08);
      tone(784, 0.16, 'sine', 0.12, 0.16);
    },
    wrong(): void {
      tone(160, 0.18, 'sawtooth', 0.08);
    },
    hit(): void {
      tone(110, 0.2, 'square', 0.07);
    },
    win(): void {
      tone(523, 0.12, 'sine', 0.12);
      tone(659, 0.12, 'sine', 0.12, 0.1);
      tone(784, 0.12, 'sine', 0.12, 0.2);
      tone(1047, 0.22, 'sine', 0.12, 0.3);
    },
    over(): void {
      tone(392, 0.16, 'sine', 0.1);
      tone(311, 0.16, 'sine', 0.1, 0.14);
      tone(233, 0.28, 'sine', 0.1, 0.28);
    },
  };
}

export type Sound = ReturnType<typeof createSound>;
