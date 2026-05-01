import { useCallback, useRef } from "react";

const SPECIAL_KEYS = new Set(["Enter", " ", "a", "A", "Spacebar"]);

const randomBetween = (min: number, max: number) => {
  return min + Math.random() * (max - min);
};

export const useAudioSynth = () => {
  const contextRef = useRef<AudioContext | null>(null);

  const ensureReady = useCallback(async () => {
    if (!contextRef.current) {
      contextRef.current = new AudioContext();
    }
    if (contextRef.current.state === "suspended") {
      await contextRef.current.resume();
    }
    return contextRef.current;
  }, []);

  const createEnvelope = (
    context: AudioContext,
    attack = 0.01,
    decay = 0.2,
    volume = 0.2,
  ) => {
    const gain = context.createGain();
    const now = context.currentTime;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + attack + decay);
    gain.connect(context.destination);
    return gain;
  };

  const playNormalSound = useCallback(async () => {
    const context = await ensureReady();
    const oscillator = context.createOscillator();
    oscillator.type = Math.random() > 0.5 ? "sine" : "triangle";
    oscillator.frequency.setValueAtTime(randomBetween(240, 920), context.currentTime);

    const gain = createEnvelope(context, 0.005, randomBetween(0.08, 0.18), 0.13);
    oscillator.connect(gain);
    oscillator.start();
    oscillator.stop(context.currentTime + 0.22);
  }, [ensureReady]);

  const playSpecialSound = useCallback(async () => {
    const context = await ensureReady();
    const fundamental = randomBetween(90, 170);
    const waveform: OscillatorType[] = ["sawtooth", "triangle", "square"];

    waveform.forEach((type, index) => {
      const osc = context.createOscillator();
      osc.type = type;
      osc.frequency.setValueAtTime(fundamental * (index + 1), context.currentTime);
      const gain = createEnvelope(context, 0.01, 0.45, 0.16 - index * 0.03);
      osc.connect(gain);
      osc.start();
      osc.stop(context.currentTime + 0.6);
    });
  }, [ensureReady]);

  const playByKey = useCallback(
    async (key: string) => {
      if (SPECIAL_KEYS.has(key)) {
        await playSpecialSound();
        return true;
      }
      await playNormalSound();
      return false;
    },
    [playNormalSound, playSpecialSound],
  );

  return {
    ensureReady,
    playNormalSound,
    playSpecialSound,
    playByKey,
    isSpecialKey: (key: string) => SPECIAL_KEYS.has(key),
  };
};
