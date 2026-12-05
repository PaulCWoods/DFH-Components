/* ==========================================================================
   @design-for-humans/a2ui: proof of concept

   Two A2UI 1.0 catalogs, both drawn with Design For Humans markup:

   dfhBasicCatalog  The A2UI basic catalog, under its official ID, so any
                    agent written for the basic catalog works unchanged.
                    13 of its 18 components are DFH elements; Tabs, Modal,
                    Slider, Video and AudioPlayer are still Google's.
   dfhCatalog       The DFH catalog: the same components plus Heading,
                    Banner and Status, under the library's own ID, with
                    instructions for the agent.

   Pass either or both to Google's MessageProcessor and render a surface
   with <a2ui-surface> from @a2ui/lit. Link the library's CSS and a2ui.css.
   ========================================================================== */

import { basicCatalog } from '@a2ui/web_core/v1_0';
import { ButtonApi, CardApi, CheckBoxApi, ChoicePickerApi, ColumnApi, DateTimeInputApi, DividerApi, IconApi, ImageApi, ListApi, RowApi, TextApi, TextFieldApi } from '@a2ui/web_core/v1_0';
import {
  DfhButton,
  DfhCard,
  DfhCheckBox,
  DfhChoicePicker,
  DfhColumn,
  DfhDateTimeInput,
  DfhDivider,
  DfhIcon,
  DfhImage,
  DfhList,
  DfhRow,
  DfhText,
  DfhTextField,
} from './basic-elements';
import { BannerApi, DfhBanner, DfhHeading, DfhStatus, HeadingApi, StatusApi } from './dfh-elements';

/* A catalog entry: the component's API (name and schema) and the element
   that draws it, as Google's toWebComponentImplementation builds them */
type ElementClass = CustomElementConstructor & { tagName: string };
const implement = <A extends object>(element: ElementClass, api: A) => ({ ...api, tagName: element.tagName, element });

/* The ID agents name to use the DFH catalog */
export const DFH_CATALOG_ID = 'https://components.designforhumans.blog/a2ui/v1/catalog.json';

const DFH_BASIC = new Map<string, ReturnType<typeof implement>>([
  ['Text', implement(DfhText, TextApi)],
  ['Image', implement(DfhImage, ImageApi)],
  ['Icon', implement(DfhIcon, IconApi)],
  ['Row', implement(DfhRow, RowApi)],
  ['Column', implement(DfhColumn, ColumnApi)],
  ['List', implement(DfhList, ListApi)],
  ['Card', implement(DfhCard, CardApi)],
  ['Divider', implement(DfhDivider, DividerApi)],
  ['Button', implement(DfhButton, ButtonApi)],
  ['TextField', implement(DfhTextField, TextFieldApi)],
  ['CheckBox', implement(DfhCheckBox, CheckBoxApi)],
  ['ChoicePicker', implement(DfhChoicePicker, ChoicePickerApi)],
  ['DateTimeInput', implement(DfhDateTimeInput, DateTimeInputApi)],
]);

/* The basic catalog with each component DFH draws swapped in, in the
   catalog's own order. The rest stay Google's. */
const swapped = [...basicCatalog.components.values()].map((api) => DFH_BASIC.get(api.name) ?? api);

export const dfhBasicCatalog = basicCatalog.copyWith({ components: swapped as never });

/* Things an agent should know to use the DFH catalog well, added to its
   system prompt. Drawn from the library's docs and ui-guidance skill. */
const DFH_INSTRUCTIONS = `${basicCatalog.instructions ?? ''}

## Design For Humans guidelines

1. Structure: give every surface a Heading (level 2 unless the agent's host says otherwise) and never skip a level. Use Text only for body copy and captions.
2. Messages: say what happened and what to do next in a Banner with the right intent. Use intent "danger" only for failures, and never rely on colour: the words must carry the meaning.
3. States: name a record's state with a Status of one or two words ("Paid", "Overdue").
4. Actions: one primary Button per group, labelled with a verb ("Book flight", not "OK"). Secondary actions use the default variant; minor ones borderless.
5. Forms: every input has a visible label in sentence case; mark optional fields "(optional)" in the label rather than marking required ones. Put validation messages in @checks.
6. Copy: plain language, sentence case, no exclamation marks.`;

export const dfhCatalog = dfhBasicCatalog.derive({
  catalogId: DFH_CATALOG_ID,
  components: [
    ...swapped.map((api) => api.name),
    implement(DfhHeading, HeadingApi) as never,
    implement(DfhBanner, BannerApi) as never,
    implement(DfhStatus, StatusApi) as never,
  ],
  instructions: DFH_INSTRUCTIONS,
});

export { DfhElement, icon } from './base';
export { ICON_NAMES } from './basic-elements';
export { HeadingApi, BannerApi, StatusApi } from './dfh-elements';
