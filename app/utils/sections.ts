import { formatSeconds, secondsOf } from "#utils/params.ts";

/**
 * A saved loop: a part of the video with a name, such as "Chorus".
 */
export interface Section {
  name: string;
  start: number;
  end: number;
}

/**
 * In the param, a section is `start-end:name`, and a comma separates sections:
 * `0-12.5:Intro,12.5-40:Verse`.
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

  const [startText, endText, extra] = text.slice(0, colon).split("-");

  if (extra !== undefined) return;

  const start = secondsOf(startText);
  const end = secondsOf(endText);
  const name = unescapeName(text.slice(colon + 1)).trim();

  if (start === undefined || end === undefined || end <= start || !name) return;

  return { name, start, end };
}

/**
 * Sections that are not `start-end:name`, with the end after the start, are ignored.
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

/**
 * `null` takes the param out of the URL.
 */
export function formatSections(sections: Section[]): string | null {
  if (sections.length === 0) return null;

  return sections
    .map(
      (section) =>
        `${formatSeconds(section.start)}-${formatSeconds(section.end)}:${escapeName(section.name)}`,
    )
    .join(SEPARATOR);
}
