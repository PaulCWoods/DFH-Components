/* ==========================================================================
   DFH A2UI: components the basic catalog doesn't have

   Heading: A2UI 1.0's Text has only body and caption, so a page an agent
   builds has no outline. Heading separates the level (the outline) from
   the look (the text atom), as the library does.
   Banner: a message with an intent, its meaning in words as well as colour.
   Status: a short label for a state, with an intent.
   ========================================================================== */

import { html, nothing } from 'lit';
import { z } from 'zod';
import { spec } from '@a2ui/web_core';
import { DynamicStringSchema } from '@a2ui/web_core/v1_0';
import { DfhElement, icon } from './base';

const INTENTS = ['neutral', 'accent', 'info', 'success', 'warning', 'danger'] as const;
const PROMINENCES = ['default', 'subtle', 'strong', 'plain'] as const;

/* The word each intent puts in front of its text for screen readers, so
   intent is never colour alone (WCAG 1.4.1) */
const INTENT_WORDS: Record<string, string> = {
  info: 'Note',
  success: 'Done',
  warning: 'Warning',
  danger: 'Error',
};

const INTENT_ICONS: Record<string, string> = {
  neutral: 'info',
  accent: 'sparkle',
  info: 'info',
  success: 'check',
  warning: 'triangle-exclamation-point',
  danger: 'circle-exclamation-point',
};

const modifiers = (block: string, intent?: string, prominence?: string) =>
  [
    block,
    intent && intent !== 'neutral' ? `${block}--${intent}` : '',
    prominence && prominence !== 'default' ? `${block}--${prominence}` : '',
  ]
    .filter(Boolean)
    .join(' ');

/* --------------------------------------------------------------------------
   1. Heading
   -------------------------------------------------------------------------- */

export const HeadingApi = {
  name: 'Heading',
  schema: spec(
    z
      .object({
        text: DynamicStringSchema.describe('REF:#/$defs/DynamicString|The heading text, in sentence case.'),
        level: z
          .number()
          .int()
          .min(1)
          .max(6)
          .default(2)
          .describe("The heading's level in the page outline, 1 to 6. Never skip a level going down.")
          .optional(),
        variant: z
          .enum(['displayTitle', 'title', 'heading', 'subheading', 'smallHeading', 'microHeading'])
          .describe('How large the heading looks, apart from its level. Omit it to follow the level.')
          .optional(),
      })
      .strict(),
    { mixins: [] },
  ),
};

const HEADING_LOOKS: Record<string, string> = {
  displayTitle: 'display-title',
  title: 'title',
  heading: 'heading',
  subheading: 'subheading',
  smallHeading: 'small-heading',
  microHeading: 'micro-heading',
};
const LOOK_BY_LEVEL = ['title', 'heading', 'subheading', 'small-heading', 'micro-heading', 'micro-heading'];

export class DfhHeading extends DfhElement {
  static tagName = 'dfh-a2ui-heading';

  render() {
    const props = this.props;
    if (!props) return nothing;
    const level = Math.min(6, Math.max(1, Number(props.level ?? 2)));
    const cls = HEADING_LOOKS[props.variant] ?? LOOK_BY_LEVEL[level - 1];
    const text = String(props.text ?? '');
    switch (level) {
      case 1: return html`<h1 class=${cls}>${text}</h1>`;
      case 2: return html`<h2 class=${cls}>${text}</h2>`;
      case 3: return html`<h3 class=${cls}>${text}</h3>`;
      case 4: return html`<h4 class=${cls}>${text}</h4>`;
      case 5: return html`<h5 class=${cls}>${text}</h5>`;
      default: return html`<h6 class=${cls}>${text}</h6>`;
    }
  }
}

/* --------------------------------------------------------------------------
   2. Banner
   Takes no role: as in the library, role="status" or "alert" belongs on a
   region already in the page before the message arrives, which is the
   host's to provide.
   -------------------------------------------------------------------------- */

export const BannerApi = {
  name: 'Banner',
  schema: spec(
    z
      .object({
        text: DynamicStringSchema.describe('REF:#/$defs/DynamicString|The message: one or two sentences saying what happened and what to do.'),
        intent: z.enum(INTENTS).default('neutral').describe('What kind of message it is. The renderer adds an icon and a word for screen readers.').optional(),
        prominence: z.enum(PROMINENCES).default('default').describe('How much it stands out. Keep strong for messages that block the task.').optional(),
      })
      .strict(),
    { mixins: [] },
  ),
};

export class DfhBanner extends DfhElement {
  static tagName = 'dfh-a2ui-banner';

  render() {
    const props = this.props;
    if (!props) return nothing;
    const intent = props.intent ?? 'neutral';
    const word = INTENT_WORDS[intent];
    return html`<div class=${modifiers('banner', intent, props.prominence)}>
      <span class="icon-box" aria-hidden="true">${icon(INTENT_ICONS[intent] ?? 'info')}</span>
      <div class="banner__body">
        <p class="text">${word ? html`<span class="sr-only">${word}: </span>` : nothing}${props.text}</p>
      </div>
    </div>`;
  }
}

/* --------------------------------------------------------------------------
   3. Status
   -------------------------------------------------------------------------- */

export const StatusApi = {
  name: 'Status',
  schema: spec(
    z
      .object({
        text: DynamicStringSchema.describe('REF:#/$defs/DynamicString|One or two words naming the state, such as "Paid" or "Overdue". The words carry the meaning; the colour only repeats it.'),
        intent: z.enum(INTENTS).default('neutral').describe('The kind of state.').optional(),
        prominence: z.enum(PROMINENCES).default('default').describe('How much it stands out.').optional(),
      })
      .strict(),
    { mixins: [] },
  ),
};

export class DfhStatus extends DfhElement {
  static tagName = 'dfh-a2ui-status';

  render() {
    const props = this.props;
    if (!props) return nothing;
    return html`<span class=${modifiers('status', props.intent, props.prominence)}
      ><span class="status__text">${props.text}</span></span
    >`;
  }
}
