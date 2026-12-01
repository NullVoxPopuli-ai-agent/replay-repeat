import type { QueryParams } from "#services/url-state.ts";

/**
 * The query params that hold the state of the app,
 * so a link opens the same video with the same loop and speed.
 *
 * A file from disk cannot be in a URL,
 * so a file source uses only the params after `youtube_video_id`.
 */
export const PARAMS = {
  youtube: "youtube_video_id",
  loopStart: "loop_start",
  loopEnd: "loop_end",
  loop: "loop",
  speed: "speed",
  mirror: "mirror",
  sections: "sections",
  hideSections: "hide_sections",
} as const;

/**
 * A new video clears its loop, markers, and sections: they belong to the old video.
 * The speed, the mirror, and hidden sections stay, because they are about the person, not the video.
 */
export const NEW_VIDEO: QueryParams = {
  [PARAMS.loopStart]: null,
  [PARAMS.loopEnd]: null,
  [PARAMS.loop]: null,
  [PARAMS.sections]: null,
};

/**
 * The speeds that YouTube supports, so files and YouTube have the same steps.
 */
export const RATES = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];

/**
 * A speed from a param. A speed outside the speeds above is ignored.
 */
export function rateOf(value: string | undefined): number | undefined {
  const rate = Number.parseFloat(value ?? "");
  const known = RATES.some((slower) => slower <= rate) && RATES.some((faster) => faster >= rate);

  return known ? rate : undefined;
}

/**
 * Seconds from a param. Anything that is not a time is ignored.
 */
export function secondsOf(value: string | undefined): number | undefined {
  if (value === undefined) return;

  const seconds = Number.parseFloat(value);

  return Number.isFinite(seconds) && seconds >= 0 ? seconds : undefined;
}

/**
 * Seconds for a param, in tenths, as the markers move: `3.5`, not `3.5000000001`.
 */
export function formatSeconds(seconds: number): string {
  return String(Number(seconds.toFixed(1)));
}
