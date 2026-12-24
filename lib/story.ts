/**
 * When each text of a scene is on screen, in scroll share of that scene (in, out), and the share
 * used for its still picture. Kept apart from the 3D modules so pages never pull in three.js.
 */
export const scenePlan: Record<string, { beats: [number, number][]; still: number }> = {
  opening: { beats: [], still: 0.6 },
  rise: { beats: [[0.13, 0.31], [0.52, 0.71]], still: 1 },
};
