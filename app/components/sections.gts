import { on } from "@ember/modifier";

import { Button } from "nvp.ui";

import { formatSeconds } from "#utils/params.ts";
import { formatTime } from "#utils/time.ts";
import Close from "~icons/mdi/close";

import type { TOC } from "@ember/component/template-only";
import type { Section } from "#utils/sections.ts";

interface Signature {
  Args: {
    sections: Section[];
    /**
     * The markers and the speed now, so that the section with the same ones shows as current.
     */
    start: number;
    end: number;
    speed: number;
    onSave: (name: string) => void;
    onUse: (section: Section) => void;
    onRemove: (section: Section) => void;
    onHide: () => void;
  };
}

function save(onSave: (name: string) => void, event: SubmitEvent) {
  event.preventDefault();

  const form = event.currentTarget as HTMLFormElement;
  const name = new FormData(form).get("name");

  onSave(typeof name === "string" ? name : "");
  form.reset();
}

const isAt = (section: Section, start: number, end: number, speed: number) =>
  formatSeconds(section.start) === formatSeconds(start) &&
  formatSeconds(section.end) === formatSeconds(end) &&
  section.speed === speed;

const nextName = (sections: Section[]) => `Section ${sections.length + 1}`;

const range = (section: Section) =>
  `${formatTime(section.start)} to ${formatTime(section.end)}, ${section.speed}×`;

export const Sections: TOC<Signature> = <template>
  <section class="sections surface" aria-labelledby="sections-title" data-test-sections>
    <div class="sections__heading">
      <h2 id="sections-title">Sections</h2>
      <Button @variant="bare" @onClick={{@onHide}} data-test-hide-sections>Hide</Button>
    </div>

    <form class="sections__form" {{on "submit" (fn save @onSave)}}>
      <label class="source__field">
        <span>Name</span>
        <input name="name" type="text" autocomplete="off" placeholder={{nextName @sections}} />
      </label>
      <Button type="submit" data-test-save-section>Save the loop as a section</Button>
    </form>

    {{#if @sections.length}}
      <ul class="sections__list">
        {{#each @sections as |section|}}
          <li>
            <Button
              class="sections__use"
              @variant={{if (isAt section @start @end @speed) "primary"}}
              aria-current={{if (isAt section @start @end @speed) "true"}}
              @onClick={{fn @onUse section}}
              data-test-section={{section.name}}
            >
              <span class="sections__name">{{section.name}}</span>
              <span class="sections__range">{{range section}}</span>
            </Button>
            <Button
              @variant="bare"
              aria-label="Remove {{section.name}}"
              @tooltip="Remove"
              @onClick={{fn @onRemove section}}
              data-test-remove-section={{section.name}}
            ><Close aria-hidden="true" /></Button>
          </li>
        {{/each}}
      </ul>
    {{else}}
      <p>Save the loop to come back to it later. A click on a section moves the markers and the
        speed to it.</p>
    {{/if}}
  </section>
</template>;
