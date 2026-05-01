import { useEffect, useRef, useState } from "react";
import type { Particle } from "../types";

interface ChildModeProps {
  onKeyPressed: (key: string) => void;
  isSpecialKey: (key: string) => boolean;
}

interface SecretArt {
  id: string;
  word: string;
  art: string;
  x: number; // px
  y: number; // px
  vx: number; // px/sec
  vy: number; // px/sec
  rotation: number;
  scale: number;
  bornAt: number;
  ttl: number;
  radius: number;
}

interface FlyingParticle extends Particle {
  x: number; // px
  y: number; // px
  vx: number; // px/sec
  vy: number; // px/sec
  bornAt: number;
  ttl: number;
  radius: number;
}

const COLORS = [
  "#ff4d6d",
  "#ff8e3c",
  "#ffd166",
  "#7bd389",
  "#4cc9f0",
  "#9b5de5",
  "#f15bb5",
];

const randomChoice = <T,>(items: T[]) => {
  return items[Math.floor(Math.random() * items.length)];
};

const buildParticle = (key: string, special: boolean): Particle => ({
  id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
  char: key === " " ? "SPACE" : key.toUpperCase(),
  x: Math.random() * 90 + 5,
  y: Math.random() * 80 + 10,
  color: randomChoice(COLORS),
  rotation: Math.random() * 40 - 20,
  scale: special ? 3 : Math.random() * 0.9 + 0.9,
});

const SECRET_WORD_ARTS: Record<string, string> = {
  dog: "🐶",
  cat: "🐱",
  chair: "🪑",
  ball: "⚽",
  bird: "🐦",
  car: "🚗",
  apple: "🍎",
};

const INPUT_BUFFER_LIMIT = 28;
const MAX_SECRET_ARTS = 24;
const MAX_FLYING_PARTICLES = 120;
const GRAVITY = 160;
const AIR_DAMPING = 0.997;
const BOUNCE = 0.78;
const PARTICLE_BOUNCE = 0.72;

const applyPhysics = <T extends { x: number; y: number; vx: number; vy: number; radius: number }>(
  item: T,
  dt: number,
  width: number,
  height: number,
  bounce: number,
) => {
  let x = item.x + item.vx * dt;
  let y = item.y + item.vy * dt;
  let vx = item.vx * AIR_DAMPING;
  let vy = (item.vy + GRAVITY * dt) * AIR_DAMPING;
  const r = item.radius;

  if (x < r) {
    x = r;
    vx = Math.abs(vx) * bounce;
  } else if (x > width - r) {
    x = width - r;
    vx = -Math.abs(vx) * bounce;
  }
  if (y < r) {
    y = r;
    vy = Math.abs(vy) * bounce;
  } else if (y > height - r) {
    y = height - r;
    vy = -Math.abs(vy) * bounce;
  }

  return { ...item, x, y, vx, vy };
};

const resolveCollision = <T extends { x: number; y: number; vx: number; vy: number; radius: number }>(
  a: T,
  b: T,
) => {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const minDist = a.radius + b.radius;
  const distSq = dx * dx + dy * dy;
  if (distSq === 0 || distSq > minDist * minDist) {
    return [a, b] as const;
  }

  const dist = Math.sqrt(distSq);
  const nx = dx / dist;
  const ny = dy / dist;
  const overlap = minDist - dist;

  const nextA = {
    ...a,
    x: a.x - nx * (overlap * 0.5),
    y: a.y - ny * (overlap * 0.5),
    vx: b.vx * 0.92 - ny * 24,
    vy: b.vy * 0.92 + nx * 18,
  };
  const nextB = {
    ...b,
    x: b.x + nx * (overlap * 0.5),
    y: b.y + ny * (overlap * 0.5),
    vx: a.vx * 0.92 + ny * 24,
    vy: a.vy * 0.92 - nx * 18,
  };

  return [nextA, nextB] as const;
};

const resolveCrossCollision = (
  particle: FlyingParticle,
  art: SecretArt,
) => {
  const dx = art.x - particle.x;
  const dy = art.y - particle.y;
  const minDist = particle.radius + art.radius;
  const distSq = dx * dx + dy * dy;
  if (distSq === 0 || distSq > minDist * minDist) {
    return [particle, art] as const;
  }

  const dist = Math.sqrt(distSq);
  const nx = dx / dist;
  const ny = dy / dist;
  const overlap = minDist - dist;

  const nextParticle: FlyingParticle = {
    ...particle,
    x: particle.x - nx * (overlap * 0.58),
    y: particle.y - ny * (overlap * 0.58),
    vx: art.vx * 0.94 - ny * 20,
    vy: art.vy * 0.94 + nx * 16,
  };
  const nextArt: SecretArt = {
    ...art,
    x: art.x + nx * (overlap * 0.42),
    y: art.y + ny * (overlap * 0.42),
    vx: particle.vx * 0.86 + ny * 14,
    vy: particle.vy * 0.86 - nx * 10,
  };

  return [nextParticle, nextArt] as const;
};

export const ChildMode = ({ onKeyPressed, isSpecialKey }: ChildModeProps) => {
  const [particles, setParticles] = useState<FlyingParticle[]>([]);
  const [secretArts, setSecretArts] = useState<SecretArt[]>([]);
  const [combo, setCombo] = useState(0);
  const lastPressedAtRef = useRef(0);
  const comboRef = useRef(0);
  const inputBufferRef = useRef("");
  const frameNowRef = useRef(performance.now());

  useEffect(() => {
    let rafId = 0;
    let prev = performance.now();

    const tick = (now: number) => {
      frameNowRef.current = now;
      const dt = Math.min((now - prev) / 1000, 0.033);
      prev = now;
      const width = window.innerWidth;
      const height = window.innerHeight;

      setSecretArts((prevArts) => {
        const nextArts = prevArts
          .filter((art) => now - art.bornAt < art.ttl)
          .map((art) => applyPhysics(art, dt, width, height, BOUNCE));

        setParticles((prevParticles) => {
          const nextParticles = prevParticles
            .filter((particle) => now - particle.bornAt < particle.ttl)
            .map((particle) => applyPhysics(particle, dt, width, height, PARTICLE_BOUNCE));

          for (let i = 0; i < nextArts.length; i += 1) {
            for (let j = i + 1; j < nextArts.length; j += 1) {
              const [nextA, nextB] = resolveCollision(nextArts[i], nextArts[j]);
              nextArts[i] = nextA;
              nextArts[j] = nextB;
            }
          }

          for (let i = 0; i < nextParticles.length; i += 1) {
            for (let j = i + 1; j < nextParticles.length; j += 1) {
              const [nextA, nextB] = resolveCollision(nextParticles[i], nextParticles[j]);
              nextParticles[i] = nextA;
              nextParticles[j] = nextB;
            }
          }

          for (let i = 0; i < nextParticles.length; i += 1) {
            for (let j = 0; j < nextArts.length; j += 1) {
              const [nextParticle, nextArt] = resolveCrossCollision(
                nextParticles[i],
                nextArts[j],
              );
              nextParticles[i] = nextParticle;
              nextArts[j] = nextArt;
            }
          }

          return nextParticles;
        });

        return nextArts;
      });

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      event.preventDefault();
      const key = event.key;
      const normalized = key.toLowerCase();
      const now = Date.now();
      const elapsed = now - lastPressedAtRef.current;
      const nextCombo = elapsed < 260 ? Math.min(comboRef.current + 1, 30) : 1;
      lastPressedAtRef.current = now;
      comboRef.current = nextCombo;
      setCombo(nextCombo);

      const special = isSpecialKey(key);
      onKeyPressed(key);

      if (/^[a-z]$/.test(normalized)) {
        inputBufferRef.current = (
          inputBufferRef.current + normalized
        ).slice(-INPUT_BUFFER_LIMIT);
        const matchedWord = Object.keys(SECRET_WORD_ARTS).find((word) =>
          inputBufferRef.current.endsWith(word),
        );
        if (matchedWord) {
          const baseScale = 1.2 + Math.random() * 0.9;
          const radius = 44 * baseScale;
          const summoned: SecretArt = {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            word: matchedWord,
            art: SECRET_WORD_ARTS[matchedWord],
            x: Math.random() * (window.innerWidth * 0.72) + window.innerWidth * 0.14,
            y: Math.random() * (window.innerHeight * 0.4) + window.innerHeight * 0.18,
            vx: Math.random() * 700 - 350,
            vy: -(Math.random() * 520 + 380),
            rotation: Math.random() * 26 - 13,
            scale: baseScale,
            bornAt: performance.now(),
            ttl: 7000,
            radius,
          };
          setSecretArts((prev) => [...prev, summoned].slice(-MAX_SECRET_ARTS));
        }
      }

      const extraSpawn = special ? 2 : nextCombo > 8 ? 1 : 0;
      const created = Array.from({ length: 1 + extraSpawn }, (_, i) => {
        const p = buildParticle(key, special);
        const baseScale = p.scale + (nextCombo > 10 ? Math.random() * 0.8 : 0);
        const radius = Math.max(18, 22 * baseScale);
        return {
          ...p,
          id: `${p.id}-${i}`,
          x:
            (Math.min(95, Math.max(5, p.x + (Math.random() * 16 - 8))) / 100) *
            window.innerWidth,
          y:
            (Math.min(90, Math.max(8, p.y + (Math.random() * 16 - 8))) / 100) *
            window.innerHeight,
          vx: Math.random() * 620 - 310,
          vy: -(Math.random() * 420 + 230),
          scale: baseScale,
          bornAt: performance.now(),
          ttl: Math.min(5200, 1800 + nextCombo * 110) * 1.3,
          radius,
        };
      });
      setParticles((prev) => [...prev, ...created].slice(-MAX_FLYING_PARTICLES));

    };

    window.addEventListener("keydown", handleKeyDown, { passive: false });
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isSpecialKey, onKeyPressed]);

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-slate-950">
      <div className="absolute left-4 top-4 rounded-xl bg-white/15 px-4 py-2 text-sm font-bold text-white">
        キーを叩いて遊ぼう！ (Ctrl + Shift + D でパパ画面)
      </div>
      <div className="absolute right-4 top-4 rounded-xl bg-white/15 px-4 py-2 text-sm font-black text-white">
        COMBO x {combo}
      </div>
      {secretArts.map((item) => (
        (() => {
          const lifeRatio = Math.min(
            1,
            Math.max(0, (frameNowRef.current - item.bornAt) / item.ttl),
          );
          const opacity = 1 - lifeRatio;
          return (
            <div
              key={item.id}
              className="pointer-events-none absolute select-none px-5 py-3 text-center"
              style={{
                left: item.x,
                top: item.y,
                opacity,
                transform: `translate(-50%, -50%) rotate(${item.rotation}deg) scale(${item.scale})`,
              }}
            >
              <div className="text-7xl md:text-8xl">{item.art}</div>
              <div className="mt-1 text-lg font-black uppercase tracking-wider text-fuchsia-700">
                {item.word}
              </div>
            </div>
          );
        })()
      ))}
      {particles.map((particle) => (
        (() => {
          const lifeRatio = Math.min(
            1,
            Math.max(0, (frameNowRef.current - particle.bornAt) / particle.ttl),
          );
          const opacity = 1 - lifeRatio;
          return (
            <div
              key={particle.id}
              className="pointer-events-none absolute select-none rounded-2xl bg-white/15 px-2 py-1 text-4xl font-black md:text-6xl"
              style={{
                left: particle.x,
                top: particle.y,
                color: particle.color,
                opacity,
                transform: `translate(-50%, -50%) rotate(${particle.rotation}deg) scale(${particle.scale})`,
                textShadow: "0 6px 16px rgba(0,0,0,0.28)",
                boxShadow: "0 0 20px rgba(255,255,255,0.35)",
              }}
            >
              {particle.char}
            </div>
          );
        })()
      ))}
    </div>
  );
};
