import { module, test } from "qunit";

import { formatSections, parseSections } from "#utils/sections.ts";

module("Unit | sections", function () {
  test("sections go into the param and come back", function (assert) {
    const sections = [
      { name: "Intro", start: 0, end: 12.5, speed: 1 },
      { name: "Verse 1", start: 12.5, end: 40, speed: 0.75 },
    ];
    const param = formatSections(sections);

    assert.strictEqual(param, "0-12.5:Intro,12.5-40@0.75:Verse 1", "a speed of 1 is left out");
    assert.deepEqual(parseSections(param ?? undefined), sections);
  });

  test("a name can have commas, colons, and percent signs", function (assert) {
    const sections = [{ name: "Bars 1,2: 100% @ 2x", start: 1, end: 2, speed: 1.5 }];

    assert.deepEqual(parseSections(formatSections(sections) ?? undefined), sections);
  });

  test("no sections is no param", function (assert) {
    assert.strictEqual(formatSections([]), null);
    assert.deepEqual(parseSections(undefined), []);
    assert.deepEqual(parseSections(""), []);
  });

  test("sections that are not start-end@speed:name are ignored", function (assert) {
    assert.deepEqual(
      parseSections(
        "1-2:Good,3-2:Backwards,1-2:,soon-2:Word,1-2-3:Dashes,4-5,1-2@9:Fast,1-2@x:Word,1-2@1@2:Two",
      ),
      [{ name: "Good", start: 1, end: 2, speed: 1 }],
    );
  });
});
