export interface KeystrokeEvent {
  id: string;
  key: string;
  timestamp: number;
}

export interface Particle {
  id: string;
  char: string;
  x: number;
  y: number;
  color: string;
  rotation: number;
  scale: number;
}
