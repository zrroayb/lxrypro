import type { SceneModule } from "../types";
import { opening } from "./opening";
import { rise } from "./rise";

/** Scenes that site.config.ts can choose from. Add a new module here to make it available. */
export const scenes: Record<string, SceneModule> = { opening, rise };
