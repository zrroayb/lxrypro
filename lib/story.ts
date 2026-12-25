/**
 * When each text of a scene is on screen, in scroll share of that scene (in, out), and the share
 * used for its still picture. Kept apart from the 3D modules so pages never pull in three.js.
 */
export const scenePlan: Record<string, { beats: [number, number][]; still: number; /** texts come from content/projects.json */ projects?: boolean; contact?: boolean }> = {
  opening: { beats: [], still: 0.48 },
  rise: { beats: [[0.13, 0.31], [0.52, 0.71]], still: 1 },
  facade: { beats: [[0.08, 0.31], [0.35, 0.59], [0.64, 0.89]], still: 1 },
  section: { beats: [[0.16, 0.37], [0.43, 0.63], [0.69, 0.88]], still: 0.53 },
  enter: { beats: [[0.27, 0.45], [0.52, 0.69], [0.76, 0.97]], still: 0.36, projects: true },
  evening: { beats: [[0.55, 1.01]], still: 1, contact: true },
};
