import type { SceneModule } from "../types";
import { enter } from "./enter";
import { evening } from "./evening";
import { facade } from "./facade";
import { opening } from "./opening";
import { rise } from "./rise";
import { section } from "./section";

/** Scenes that site.config.ts can choose from. Add a new module here to make it available. */
export const scenes: Record<string, SceneModule> = { opening, rise, facade, section, enter, evening };
