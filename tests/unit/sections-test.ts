import { module, test } from "qunit";

import { formatSections, parseSections } from "#utils/sections.ts";

module("Unit | sections", function () {
  test("sections go into the param and come back", function (assert) {
    const sections = [
      { name: "Intro", start: 0, end: 12.5 },
      { name: "Verse 1", start: 12.5, end: 40 },
    ];
    const param = formatSections(sections);

    assert.strictEqual(param, "0-12.5:Intro,12.5-40:Verse 1");
    assert.deepEqual(parseSections(param ?? undefined), sections);
  });

  test("a name can have commas, colons, and percent signs", function (assert) {
    const sections = [{ name: "Bars 1,2: 100%", start: 1, end: 2 }];

    assert.deepEqual(parseSections(formatSections(sections) ?? undefined), sections);
  });

  test("no sections is no param", function (assert) {
    assert.strictEqual(formatSections([]), null);
    assert.deepEqual(parseSections(undefined), []);
    assert.deepEqual(parseSections(""), []);
  });

  test("sections that are not start-end:name are ignored", function (assert) {
    assert.deepEqual(parseSections("1-2:Good,3-2:Backwards,1-2:,soon-2:Word,1-2-3:Dashes,4-5"), [
      { name: "Good", start: 1, end: 2 },
    ]);
  });
});
