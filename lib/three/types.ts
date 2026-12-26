import type { Group, Scene } from "three";
import type { SceneColors } from "@/site.config";
import type { Materials } from "./materials";

export type CameraKey = {
  p: number;
  /** degrees around the building: 0 looks at the street front, negative moves to the left side */
  az: number;
  /** degrees above the horizon */
  el: number;
  /** metres from the target */
  r: number;
  /** height of the point the camera looks at */
  y: number;
  fov?: number;
  /** the point the camera looks at, away from the middle of the building */
  x?: number;
  z?: number;
  /** 1: room for text beside the building, 0: centred */
  side?: number;
  /** share of extra distance on tall phone screens; 0.24 outdoors if missing */
  tall?: number;
};

export type LightKey = {
  p: number;
  sunAz: number;
  sunEl: number;
  sun: string;
  sunI: number;
  top: string;
  horizon: string;
  /** brightening of the sky around the sun */
  glow: string;
  sky: number;
  exposure: number;
};

export type SceneContext = {
  scene: Scene;
  colors: SceneColors;
  materials: Materials;
  mobile: boolean;
  /** turns this scene's local progress (0..1) into story time, for parts that animate themselves */
  at: (p: number) => number;
  add: (g: Group) => void;
  /** project pictures shown in the gallery */
  pictures: string[];
  /** ask for a new frame, e.g. once a picture has loaded */
  refresh: () => void;
  /** pictures still loading; stills and recordings wait for them */
  waiting: Promise<unknown>[];
  /** corners of clickable pictures: [x0, x1, y0, y1, z] in metres */
  panes: [number, number, number, number, number][];
};

/**
 * One chapter of the story. Every scene is its own module in lib/three/scenes; the stage strings
 * the camera and light keys of all chosen scenes into one continuous move.
 */
export type SceneModule = {
  id: string;
  camera: CameraKey[];
  light: LightKey[];
  /** [scroll, progress] pairs: slows the scene down while a text is on screen */
  pace?: [number, number][];
  /** builds the objects; the returned function runs whenever story time changes */
  create: (ctx: SceneContext) => (time: number, p: number) => void;
};
