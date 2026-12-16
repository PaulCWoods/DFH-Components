# Roadmap

Features and fixes we might build, for choosing what goes in each release. Nothing here is promised.

**How to use it**
- **Adding an idea:** put it in the section it belongs to, as a bullet. Give it a name in bold, then say what it is and why we'd want it. Add where it came from if it helps (a site, an audit, a recipe).
- **Planning a release:** move the items you've picked into **Next release**.
- **After a release:** delete each shipped item from this file and record it in [CHANGELOG.md](../CHANGELOG.md).
- **Something we decide not to do:** move it to **Decided against**, with the reason, so it isn't raised again.

Sizes are rough: **S** fits in an afternoon, **M** is a component pass, **L** is several passes or a new tool.

## Next release

Nothing picked yet.

## Being planned

Picked from the planning sheet on 12 November 2026. Each needs its open questions settled before it's built.

### Custom Tier 2 colours (L)
A theme can add colour roles of its own (a second brand colour, a category colour) beside accent and the intents, each with the full set the accent has: surfaces (`surface-<name>`, `-strong`, `-dark`), foregrounds (`foreground-<name>`, `-hover`, `-pressed`) and a border colour, generated from one ramp and checked by the same contrast gate.
- **Theme format:** a `roles.custom` list (a name and a ramp). Version 2 of the format, with version 1 files still read.
- **Engine:** generates each role's tokens in light, dark, inverted and high contrast from the accent's recipe, and gates every pairing. The gate's list of roles (`INTENTS` in `gate.js`) grows from the theme.
- **CSS:** custom roles are colours, not intents: they get the colour utilities (`.bg-<name>`, `.text-<name>`, `.border-<name>`) and can be set on component tokens, but don't become values of the intent axis, since intent carries a meaning (danger, success) that a brand colour doesn't. The utilities are generated per theme into its stylesheet.
- **Designer:** a role editor in Semantic colours (add, name, pick a ramp, see its pairings), offering to generate the set from a ramp. Pro only: without a licence it opens the Pro dialog, as New theme does.
- **Figma:** each role becomes variables in the Color collection, in both modes.
- **`complementary` keeps its name** and stays built in: the existing extra colour role, beside the custom ones. No rename.
- **Open questions:** how many custom roles a theme may have; whether sub-brands can add them or only change them.
- **Asked for by Messy Play (16 December 2026):** two-tone category illustrations (a strong and a soft green that both stay distinct in dark mode, which accent alone can't give), and a colour for each category for a more child-friendly look, where only accent and complementary exist today. Figma needs them too: a designer can't make the equivalent from the theme's variables.

## Version 2.0

Removals and renames that can need work on a site, so they wait for the next major version, and the features planned for it.

- **Remove the old icon names (S):** the names from before 1.3.0 (`#Close`, `#ArrowRight` and the rest) still point at the Lucide names. Delete the aliases from the sprite and say so in the changelog. The [full list](audit/icon-names.md) is what sites search for.
- **Syntax highlighting in the Code Block (M):** the Code Block sets the `--syntax-*` properties (keyword, string, comment and the rest) from Tier 3 tokens, checked by the component contrast gate. A product adds a highlighter built on the CSS Custom Highlight API, such as [MicroLighter](https://github.com/davatron5000/microlighter), and gets the theme's colours; without one, code stays plain. The library still ships no script; the docs site runs MicroLighter. First, read its source for how the properties reach the `::highlight()` names. *From feedback on the docs.*

### Web components (L)
Opt-in custom elements for the few components the platform can't do alone, published as a package in this monorepo (`@design-for-humans/web-components`) and released with the CSS whose markup they depend on. *Raised by users, 23 November 2026.*
- **First:** the Combobox. **Candidates after it:** Tabs (roving focus and arrow keys), a sortable Table, the Toast stack, Batch Actions' selection count, a Range's fill.
- **Light DOM, no shadow DOM,** so the library's CSS and tokens style them: themes, sub-brands, density and forced colours keep working, and the elements have no CSS of their own.
- **They enhance the library's markup.** An element wraps the markup its docs page already shows, so the page works, more simply, before the script runs. Its API is attributes and events.
- **Autonomous elements with the `cmp-` prefix** (`<cmp-combobox>`), not customised built-ins: Safari doesn't support `is=`. *Decided 5 December 2026, over `web-`:* custom element names share one registry per page, so a prefix of the library's own (Cmpnts) is unlikely to clash with another library's, where `web-` is the one anyone might pick; and every custom element is a web component, so `web-` says nothing.
- **The CSS stays script-free.** The elements are optional. Where one ships the keyboard behaviour, its pattern may take the ARIA roles the library avoids today (a toolbar or menu with arrow keys).
- **Docs: the CSS comes first.** The library is still a CSS library, so a component's page stays about its markup. Straight after its main example, a link leads to its web component's own page (the Combobox page links to `cmp-combobox`), which has the working examples and the element's attributes and events.
- **Shared tooling:** Storybook stories run the same targets, focus and axe gates, and each pattern gets keyboard tests.
- **Relation to suggested scripts:** small snippets (scrolling to the current Tab, making the page inert behind a Dialog) stay as suggestions in the docs; high-level behaviour becomes an element.
- **Licence:** MIT, like the theme engine.
- **Open questions:** which candidates are worth an element rather than a suggestion.

### A2UI renderer (L)
Agent-generated interfaces drawn with the library. [A2UI](https://a2ui.org) is Google's open protocol (Apache 2.0, stable 1.0 since 11 November 2026) in which an agent sends a JSON description of a screen and the host app draws it with its own components. 1.0 leaves all styling to the renderer, so a DFH renderer brings themes, density, high contrast and forced colours to any agent. *Proof of concept on the `v2` branch, 5 December 2026: `packages/a2ui`, Storybook Integrations/A2UI.*
- **Two catalogs:** A2UI's basic catalog under its own ID, so any basic-catalog agent works unchanged, and a DFH catalog (`https://components.designforhumans.blog/a2ui/v1/catalog.json`) with the library's own components and guidelines for the agent's prompt.
- **Built on Google's packages:** `@a2ui/web_core` resolves messages, data binding and checks; the elements extend its `A2uiLitElement`, which already renders in the light DOM, so the library's CSS styles them.
- **Done in the proof of concept:** 13 of the basic catalog's 18 components, plus Heading (the basic catalog has no headings, so agents' screens had no outline), Banner and Status. Errors wait until a field is touched or a blocked action is tried; a blocked Button stays focusable. The layout, targets, focus and print gates and axe pass.
- **To do:** draw Tabs, Modal (a Dialog), Slider (a Range with its fill), Video and AudioPlayer with DFH, which also removes the unlayered `color-scheme` rule Google's elements add; more DFH components in the catalog (Table, Telemetry, Empty State, Stepper, Progress); write the catalog's instructions from the docs and the `ui-guidance` skill; a docs page; publish the package and the catalog document.
- **Relation to Web components:** the same light-DOM approach and the same `cmp-` prefix (the renderer's elements are `<cmp-a2ui-button>` and so on). Share the gates, and use the `cmp-` elements (a Combobox, Tabs) inside the renderer once they exist.
- **Open questions:** how a surface announces what an agent adds (in the library, `role="status"` belongs on a region already in the page); whether Text renders Markdown; whether the renderer and the DFH catalog are free or Pro.

## Library candidates

Things the library lacks or could do better. Each waits for a second use, or for its component's next pass.

### Components and options
- **Range scale labels (M):** start and end labels under a slider: elapsed and remaining time, a price range, 0 to 100. The Range Lockup shows one value only. *From the Cadence recipe.*
- **Tooltip typography (S):** the Tooltip sets its own type rather than taking a text atom. Decide whether it should. *Deferred from the component audit.*
- **Badge, Status and Chip literals (S):** values in their CSS that could be tokens. *Deferred from the component audit.*
- **A motion token for the press scale (S):** the 0.96 scale on press is a literal. *Deferred from the component audit.*
- **Prose, Figure and Blockquote in Figma (M):** Figma has no Prose component, so long-form pages are drawn by hand.
- **Smaller Figma options (S each):**
  - Tab List fill
  - a Meter value
  - a Badge on Navigation Tree items
  - a Banner whose action wraps below
  - a Lockup that holds a link or a Status
  - the Micro Heading's uppercase in its text style
  - a truncated Input placeholder

### Waiting for the platform
- **A Split straight inside a Split (S):** the inner one sizes itself with the outer one's `--split-side-width`. The rule for now is to wrap the inner Split in a `<div>`. Fix it with `inherit()` once that is Baseline.
- **Translucency with `alpha(from …)` (S):** replace the `color-mix(in srgb, …, transparent)` mixes once relative colour with `alpha()` is Baseline Widely Available.
- **Drop a fluid type method (S):** the compiler writes `clamp()`, then `progress()`, then `@function`. Drop each older method once the next is Baseline Widely Available.

## Tools

The Token Designer, the Figma export and the other tools are planned in the private repo's roadmap. The library's side of any tool (an engine feature, a token, the theme format) is planned here.

## Docs site
- **Brochure home page (M):** the home page as the product's front door, with Designer, Figma and Real World screenshots side by side.
- **Recipe pages (M):** a page per recipe built from its stories, or links to Storybook.

## Decided against

Nothing yet.
