import { formatSeconds, rateOf, secondsOf } from "#utils/params.ts";

/**
 * A saved loop: a part of the video with a name, such as "Chorus", and a speed.
 */
export interface Section {
  name: string;
  start: number;
  end: number;
  speed: number;
}

/**
 * In the param, a section is `start-end@speed:name`, and a comma separates sections:
 * `0-12.5:Intro,12.5-40@0.75:Verse`. With no `@speed`, the speed is 1.
 * A name can have any text, so its `%` and `,` are escaped.
 */
const SEPARATOR = ",";

function escapeName(name: string) {
  return name.replaceAll("%", "%25").replaceAll(",", "%2C");
}

function unescapeName(name: string) {
  return name.replaceAll("%2C", ",").replaceAll("%25", "%");
}

function parseSection(text: string): Section | undefined {
  const colon = text.indexOf(":");

  if (colon === -1) return;

  const [rangeText = "", speedText, extraSpeed] = text.slice(0, colon).split("@");
  const [startText, endText, extraEnd] = rangeText.split("-");

  if (extraSpeed !== undefined || extraEnd !== undefined) return;

  const start = secondsOf(startText);
  const end = secondsOf(endText);
  const speed = speedText === undefined ? 1 : rateOf(speedText);
  const name = unescapeName(text.slice(colon + 1)).trim();

  if (start === undefined || end === undefined || end <= start) return;
  if (speed === undefined || !name) return;

  return { name, start, end, speed };
}

/**
 * Sections that are not `start-end@speed:name`, with the end after the start
 * and a known speed, are ignored.
 */
export function parseSections(param: string | undefined): Section[] {
  if (!param) return [];

  const sections: Section[] = [];

  for (const text of param.split(SEPARATOR)) {
    const section = parseSection(text);

    if (section) sections.push(section);
  }

  return sections;
}

function formatSection(section: Section) {
  const range = `${formatSeconds(section.start)}-${formatSeconds(section.end)}`;
  const speed = section.speed === 1 ? "" : `@${section.speed}`;

  return `${range}${speed}:${escapeName(section.name)}`;
}

/**
 * `null` takes the param out of the URL.
 */
export function formatSections(sections: Section[]): string | null {
  if (sections.length === 0) return null;

  return sections.map(formatSection).join(SEPARATOR);
}
