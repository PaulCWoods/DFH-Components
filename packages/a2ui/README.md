# @design-for-humans/a2ui (proof of concept)

An [A2UI](https://a2ui.org) 1.0 renderer that draws agent-generated interfaces with Design For Humans markup. Version 2 work: it lives on the `v2` branch and isn't published.

An agent sends a JSON description of a screen: components in a flat list, a data model they bind to, and actions. Google's `MessageProcessor` (`@a2ui/web_core`) resolves it. The elements here turn each component into the library's own markup, so tokens, themes, light and dark, high contrast, density and forced colours apply, as they do anywhere else. A2UI 1.0 leaves all styling to the renderer.

## Catalogs

| Export | Catalog ID | Holds |
| :--- | :--- | :--- |
| `dfhBasicCatalog` | `https://a2ui.org/specification/v1_0/catalogs/basic/catalog.json` | A2UI's basic catalog, so an agent written for it works unchanged. Text, Image, Icon, Row, Column, List, Card, Divider, Button, TextField, CheckBox, ChoicePicker and DateTimeInput are drawn with DFH. Tabs, Modal, Slider, Video and AudioPlayer are still Google's. |
| `dfhCatalog` | `https://components.designforhumans.blog/a2ui/v1/catalog.json` | The same, plus Heading, Banner and Status, with guidelines added to the agent's prompt (`dfhCatalog.instructions`; `dfhCatalog.toJson()` is the document to give an agent). |

## Use

```js
import { MessageProcessor } from '@a2ui/web_core';
import '@a2ui/lit'; // defines <a2ui-surface>
import { dfhBasicCatalog, dfhCatalog } from '@design-for-humans/a2ui';
import '@design-for-humans/a2ui/a2ui.css';

const processor = new MessageProcessor([dfhBasicCatalog, dfhCatalog], (action) => sendToAgent(action));
processor.processMessages(messagesFromAgent);
document.querySelector('a2ui-surface').surface = processor.model.getSurface('main');
```

Link the library's CSS and the sprite (`icons.svg`) in the page as usual. `examples/` holds two agents' messages; Storybook shows them under Integrations/A2UI.

## What it maps to

| A2UI | Design For Humans |
| :--- | :--- |
| Column, Row, List | `.stack`, `.cluster` (it wraps), `ul.stack` / `ul.cluster`; `justify` and `align` set `--justify-content` and `--align-items` |
| Card | `.card` with its child in `.card__body`; a `section` when the agent labels it |
| Text (`body`, `caption`) | `.text`, `.small-text.text-muted`; a bare `span` inside a Button or label |
| Button (`default`, `primary`, `borderless`) | `.button`, `.button--strong.button--accent`, `.button--plain` |
| TextField, DateTimeInput | `.field` with `.input` or `.textarea`, the browser's own pickers |
| CheckBox, ChoicePicker | `.choice`, a `.fieldset` of `.choices` |
| Image, Icon, Divider | `.avatar` or `.thumbnail`, the sprite (A2UI's names mapped in `ICON_NAMES`), `.divider` |
| Heading (DFH) | `h1`–`h6` with a text atom: the level is the outline, the variant the look |
| Banner, Status (DFH) | `.banner` and `.status` with an intent and prominence; a Banner's intent is also a word for screen readers |

## Behaviour

- **Errors wait.** Like `:user-invalid`, a field shows a failed check only once it has been left or changed, or once someone presses an action its checks block.
- **A blocked Button stays focusable** (`aria-disabled`), and pressing it shows every error on the surface.
- **Accessibility from the agent** (`@accessibility`) goes on the real control: Google's base class applies it to each element's `accessibilityTarget()`.
- **Wrappers draw no box.** Every component is a custom element (`<cmp-a2ui-button>` and so on, the library's `cmp-` prefix) in the light DOM with `display: contents` (`a2ui.css`), so a Stack's gap reaches the markup inside.

## Open questions

- A Banner takes no live role: in the library, `role="status"` belongs on a region already in the page. Whether a surface should announce what an agent adds is the host's choice, and needs a pattern.
- Google's remaining elements adopt an unlayered stylesheet that sets `color-scheme` on `:root`, which beats the library's layered rules. Drawing those five with DFH removes it.
- Text renders Markdown in Google's renderer; here it is plain text.
- A Row is a Cluster, so it wraps on narrow screens rather than squeezing; `weight` sets flex-grow.
