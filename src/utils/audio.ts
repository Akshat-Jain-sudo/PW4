import { Howl } from 'howler';

function buildToneWavUri(freqHz: number, durationSec: number, decay: number): string {
  const sampleRate = 22050;
  const numSamples = Math.floor(sampleRate * durationSec);
  const buffer = new ArrayBuffer(44 + numSamples * 2);
  const view = new DataView(buffer);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + numSamples * 2, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, numSamples * 2, true);

  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    const env = Math.exp(-t * decay) * Math.min(1, t * 40);
    const sample =
      (Math.sin(2 * Math.PI * freqHz * t) * 0.65 +
        Math.sin(2 * Math.PI * freqHz * 1.5 * t) * 0.35) *
      env *
      0.28;
    view.setInt16(44 + i * 2, Math.max(-1, Math.min(1, sample)) * 32767, true);
  }

  const bytes = new Uint8Array(buffer);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) {
    bin += String.fromCharCode(bytes[i]);
  }
  return `data:audio/wav;base64,${btoa(bin)}`;
}

class RoyalAudioController {
  private chime: Howl | null = null;
  private whoosh: Howl | null = null;

  private ensureInit(): void {
    if (!this.chime) {
      this.chime = new Howl({
        src: [buildToneWavUri(528, 0.75, 5.2)],
        volume: 0.25,
      });
    }
    if (!this.whoosh) {
      this.whoosh = new Howl({
        src: [buildToneWavUri(164, 0.45, 7.5)],
        volume: 0.16,
      });
    }
  }

  public playChime(enabled: boolean): void {
    if (!enabled) return;
    this.ensureInit();
    this.chime?.play();
  }

  public playWhoosh(enabled: boolean): void {
    if (!enabled) return;
    this.ensureInit();
    this.whoosh?.play();
  }
}

export const royalAudio = new RoyalAudioController();
