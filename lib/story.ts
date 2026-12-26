/**
 * How the scroll film (public/film) is cut into the scenes of site.config.ts.
 * beats: when each text is on screen, in scroll share of its scene (in, out).
 * film:  scroll share -> moment of the film (0..1). Between a beat's in and out the film almost
 *        rests, so nothing moves while a text is read.
 * still: moment of the film used as the picture of the scene when the film does not run.
 */
export type ScenePlan = { beats: [number, number][]; film: [number, number][]; still: number; /** texts come from content/projects.json */ projects?: boolean; contact?: boolean };
export const scenePlan: Record<string, ScenePlan> = {
  opening: { beats: [], film: [[0, 0], [1, 0.06]], still: 0.05 },
  rise: { beats: [[0.17, 0.36], [0.58, 0.77]], film: [[0, 0.06], [0.17, 0.118], [0.36, 0.132], [0.58, 0.215], [0.77, 0.232], [1, 0.315]], still: 0.3 },
  facade: { beats: [[0.1, 0.27], [0.4, 0.58], [0.74, 0.92]], film: [[0, 0.315], [0.1, 0.338], [0.27, 0.35], [0.4, 0.405], [0.58, 0.418], [0.74, 0.488], [0.92, 0.508], [1, 0.53]], still: 0.51 },
  section: { beats: [[0.24, 0.41], [0.46, 0.63], [0.68, 0.84]], film: [[0, 0.53], [0.24, 0.606], [0.84, 0.674], [1, 0.735]], still: 0.64 },
  enter: { beats: [[0.5, 0.63], [0.66, 0.79], [0.82, 0.95]], film: [[0, 0.735], [0.2, 0.79], [0.34, 0.822], [0.5, 0.868], [0.95, 0.884], [1, 0.892]], still: 0.87, projects: true },
  evening: { beats: [[0.62, 1.01]], film: [[0, 0.892], [0.55, 0.982], [1, 1]], still: 1, contact: true },
};
