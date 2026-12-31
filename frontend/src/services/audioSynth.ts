/**
 * EVINORA — Pro Real-Audio Engine
 * Plays real, studio-recorded romantic piano & string MP3s hosted locally in `/audio/`
 * (zero CORS / hotlink failures!), plus custom user-uploaded MP3/WAV/M4A files
 * and direct external MP3 URLs, with smooth volume fade-in and paper-unboxing SFX.
 */

export interface AudioTrackOption {
  id: string;
  labelFr: string;
  labelAr: string;
  category: 'romantic' | 'classical' | 'oriental';
  streamUrl: string;
}

export const AVAILABLE_AUDIO_TRACKS: AudioTrackOption[] = [
  {
    id: 'sacred-garden-piano',
    labelFr: 'Gymnopédie N°1 — Piano Romantique (Erik Satie)',
    labelAr: 'بيانو رومانسي هادئ — جيمونوبيدي',
    category: 'romantic',
    streamUrl: '/audio/gymnopedie-piano.mp3',
  },
  {
    id: 'canon-strings-royal',
    labelFr: 'Canon en Ré Majeur — Cordes & Violons (Pachelbel)',
    labelAr: 'كمان وأوتار كلاسيكية — كانون',
    category: 'classical',
    streamUrl: '/audio/canon-strings.mp3',
  },
  {
    id: 'romantic-piano-moments',
    labelFr: 'Instants Précieux — Piano & Violoncelle',
    labelAr: 'لحظات ساحرة — بيانو وتشيلو',
    category: 'romantic',
    streamUrl: '/audio/romantic-piano.mp3',
  },
];

// Map legacy track IDs to our verified real local MP3 files
const LEGACY_TRACK_MAP: Record<string, string> = {
  'oriental-violin-serenade': '/audio/canon-strings.mp3',
  'malouf-lute-instrumental': '/audio/romantic-piano.mp3',
  'oriental-oud-celebration': '/audio/canon-strings.mp3',
  'piano-classical-waltz': '/audio/gymnopedie-piano.mp3',
  'acoustic-guitar-romance': '/audio/romantic-piano.mp3',
  'lounge-jazz-celebration': '/audio/gymnopedie-piano.mp3',
};

class EvinoraAudioController {
  private audioEl: HTMLAudioElement | null = null;
  private ctx: AudioContext | null = null;
  private rustleBuffer: AudioBuffer | null = null;
  private fadeTimer: ReturnType<typeof setInterval> | null = null;
  private playing = false;
  private currentSource = 'sacred-garden-piano';
  private listeners: Array<(playing: boolean) => void> = [];

  subscribe(fn: (playing: boolean) => void): () => void {
    this.listeners.push(fn);
    fn(this.playing);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== fn);
    };
  }

  private notify() {
    this.listeners.forEach((fn) => fn(this.playing));
  }

  /**
   * Subtle, realistic heavy-cotton paper sliding sound effect
   * when the envelope flap opens. Cached buffer = zero CPU stall on mobile tap.
   */
  playPaperRustle(): void {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!this.ctx) this.ctx = new AudioCtx();
      if (this.ctx.state === 'suspended') this.ctx.resume();

      const duration = 0.38;
      if (!this.rustleBuffer) {
        const bufferSize = Math.floor(this.ctx.sampleRate * duration);
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = (Math.random() * 2 - 1) * 0.32;
        }
        this.rustleBuffer = buffer;
      }

      const noise = this.ctx.createBufferSource();
      noise.buffer = this.rustleBuffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1000, this.ctx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(2100, this.ctx.currentTime + 0.19);
      filter.frequency.exponentialRampToValueAtTime(850, this.ctx.currentTime + duration);
      filter.Q.value = 1.5;

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.0001, this.ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.065, this.ctx.currentTime + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + duration);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);

      noise.start();
      noise.stop(this.ctx.currentTime + duration);
    } catch {
      // Ignore SFX errors
    }
  }

  private resolveUrl(trackIdOrUrl: string): string {
    if (
      trackIdOrUrl.startsWith('http://') ||
      trackIdOrUrl.startsWith('https://') ||
      trackIdOrUrl.startsWith('data:audio') ||
      trackIdOrUrl.startsWith('blob:') ||
      trackIdOrUrl.startsWith('/audio/')
    ) {
      return trackIdOrUrl;
    }
    const found = AVAILABLE_AUDIO_TRACKS.find((t) => t.id === trackIdOrUrl);
    if (found) return found.streamUrl;
    if (LEGACY_TRACK_MAP[trackIdOrUrl]) return LEGACY_TRACK_MAP[trackIdOrUrl];
    return AVAILABLE_AUDIO_TRACKS[0].streamUrl;
  }

  startMusic(trackIdOrUrl = 'sacred-garden-piano'): void {
    this.stopMusic();
    this.currentSource = trackIdOrUrl || 'sacred-garden-piano';
    const urlToPlay = this.resolveUrl(this.currentSource);

    try {
      const audio = new Audio(urlToPlay);
      audio.loop = true;
      audio.volume = 0.02;
      this.audioEl = audio;

      this.playing = true;
      this.notify();

      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            this.fadeInAudio(audio, 0.58);
          })
          .catch(() => {
            this.playing = false;
            this.notify();
          });
      }
    } catch {
      this.playing = false;
      this.notify();
    }
  }

  private fadeInAudio(audio: HTMLAudioElement, targetVol: number): void {
    if (this.fadeTimer) clearInterval(this.fadeTimer);
    let vol = 0.02;
    this.fadeTimer = setInterval(() => {
      if (!this.playing || this.audioEl !== audio) {
        if (this.fadeTimer) clearInterval(this.fadeTimer);
        return;
      }
      vol = Math.min(targetVol, vol + 0.03);
      audio.volume = vol;
      if (vol >= targetVol && this.fadeTimer) {
        clearInterval(this.fadeTimer);
        this.fadeTimer = null;
      }
    }, 85);
  }

  toggleMusic(trackIdOrUrl?: string): void {
    if (this.playing) {
      this.stopMusic();
    } else {
      this.startMusic(trackIdOrUrl || this.currentSource);
    }
  }

  stopMusic(): void {
    this.playing = false;
    if (this.fadeTimer) {
      clearInterval(this.fadeTimer);
      this.fadeTimer = null;
    }
    if (this.audioEl) {
      try {
        this.audioEl.pause();
        this.audioEl.currentTime = 0;
      } catch {
        // ignore
      }
      this.audioEl = null;
    }
    this.notify();
  }
}

export const audioSynth = new EvinoraAudioController();
