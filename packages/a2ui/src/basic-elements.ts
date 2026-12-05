/* ==========================================================================
   DFH A2UI: the basic catalog drawn with Design For Humans

   One element per A2UI 1.0 basic catalog component. Each renders the
   library's own markup (docs/markup), so tokens, themes, light and dark,
   high contrast, density and forced colours all apply as they do anywhere
   else. The agent chooses what to show; the library decides how it looks.

   Accessibility: Google's base class puts the agent's accessibility label
   and description, aria-invalid and aria-describedby on whatever
   accessibilityTarget() returns, so the templates leave those to it.
   ========================================================================== */

import { html, nothing } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { DfhElement, icon, type Props } from './base';

/* --------------------------------------------------------------------------
   Shared maps
   -------------------------------------------------------------------------- */

const JUSTIFY: Record<string, string> = {
  start: 'flex-start',
  center: 'center',
  end: 'flex-end',
  spaceBetween: 'space-between',
  spaceAround: 'space-around',
  spaceEvenly: 'space-evenly',
  stretch: 'stretch',
};

const ALIGN: Record<string, string> = {
  start: 'flex-start',
  center: 'center',
  end: 'flex-end',
  stretch: 'stretch',
  baseline: 'baseline',
};

/* A2UI's icon names to the library's sprite (icons/icons.svg). A name with
   no match draws a plain circle rather than nothing. */
export const ICON_NAMES: Record<string, string> = {
  accountCircle: 'user',
  add: 'plus',
  arrowBack: 'arrow-left',
  arrowForward: 'arrow-right',
  attachFile: 'paperclip',
  calendarToday: 'calendar',
  check: 'check',
  close: 'x',
  delete: 'trash',
  download: 'download',
  edit: 'square-pen',
  event: 'calendar',
  error: 'circle-exclamation-point',
  favorite: 'star-filled',
  favoriteOff: 'star',
  folder: 'folder',
  help: 'circle-question-mark',
  home: 'house',
  info: 'info',
  locationOn: 'compass',
  lock: 'lock',
  lockOpen: 'lock-open',
  mail: 'mail',
  menu: 'menu',
  moreHoriz: 'ellipsis',
  moreVert: 'ellipsis',
  notifications: 'bell',
  notificationsOff: 'bell',
  pause: 'pause',
  payment: 'shopping-cart',
  person: 'user',
  play: 'play',
  print: 'printer',
  refresh: 'rotate-ccw',
  search: 'search',
  send: 'arrow-right',
  settings: 'cog',
  share: 'external-link',
  shoppingCart: 'shopping-cart',
  skipNext: 'chevron-last',
  skipPrevious: 'chevron-first',
  star: 'star-filled',
  starHalf: 'star',
  starOff: 'star',
  upload: 'upload',
  visibility: 'eye',
  visibilityOff: 'eye-off',
  volumeDown: 'volume',
  volumeMute: 'volume-x',
  volumeOff: 'volume-x',
  volumeUp: 'volume',
  warning: 'triangle-exclamation-point',
};

const childKey = (child: unknown): string =>
  typeof child === 'object' && child !== null
    ? `${(child as Props).basePath ?? ''}/${(child as Props).id}`
    : String(child);

/* --------------------------------------------------------------------------
   1. Text: a body or caption text atom
   Inside a Button or a label it is the control's own text, a bare span.
   -------------------------------------------------------------------------- */

export class DfhText extends DfhElement {
  static tagName = 'cmp-a2ui-text';

  render() {
    const props = this.props;
    if (!props) return nothing;
    const text = typeof props.text === 'string' ? props.text : String(props.text ?? '');
    if (this.parentElement?.closest('button, label, legend, summary')) {
      return html`<span>${text}</span>`;
    }
    const cls = props.variant === 'caption' ? 'small-text text-muted' : 'text';
    return html`<p class=${cls} style=${this.weightStyle(props)}>${text}</p>`;
  }
}

/* --------------------------------------------------------------------------
   2. Column and Row: Stack and Cluster
   A Row wraps (a Cluster) so it never runs off a narrow screen.
   -------------------------------------------------------------------------- */

abstract class DfhFlow extends DfhElement {
  protected abstract layoutClass(props: Props): string;

  accessibilityTarget() {
    return this.querySelector(':scope > [data-flow]');
  }

  render() {
    const props = this.props;
    if (!props) return nothing;
    const children = Array.isArray(props.children) ? props.children : [];
    const style = [
      props.justify ? `--justify-content: ${JUSTIFY[props.justify] ?? 'normal'};` : '',
      props.align ? `--align-items: ${ALIGN[props.align] ?? 'normal'};` : '',
      typeof props.weight === 'number' ? `flex: ${props.weight} 1 0%;` : '',
    ].join(' ').trim();
    const labelled = !!props.accessibility?.label;
    return html`<div
      data-flow
      class=${this.layoutClass(props)}
      role=${labelled ? 'group' : nothing}
      style=${style || nothing}
    >
      ${repeat(children, childKey, (child) => this.renderNode(child))}
    </div>`;
  }
}

export class DfhColumn extends DfhFlow {
  static tagName = 'cmp-a2ui-column';
  protected layoutClass() {
    return 'stack';
  }
}

export class DfhRow extends DfhFlow {
  static tagName = 'cmp-a2ui-row';
  protected layoutClass() {
    return 'cluster';
  }
}

/* --------------------------------------------------------------------------
   3. List: a Stack or Cluster of list items
   -------------------------------------------------------------------------- */

export class DfhList extends DfhElement {
  static tagName = 'cmp-a2ui-list';

  accessibilityTarget() {
    return this.querySelector(':scope > ul');
  }

  render() {
    const props = this.props;
    if (!props) return nothing;
    const children = (Array.isArray(props.children) ? props.children : []).filter((c: unknown) =>
      this.isChildResolved(c as never),
    );
    const cls = props.direction === 'horizontal' ? 'cluster' : 'stack';
    const style = props.align ? `--align-items: ${ALIGN[props.align] ?? 'normal'};` : nothing;
    return html`<ul class=${cls} role="list" style=${style}>
      ${repeat(children, childKey, (child) => html`<li>${this.renderNode(child)}</li>`)}
    </ul>`;
  }
}

/* --------------------------------------------------------------------------
   4. Card: one child in the Card's body
   Named by the agent, it is a labelled region.
   -------------------------------------------------------------------------- */

export class DfhCard extends DfhElement {
  static tagName = 'cmp-a2ui-card';

  accessibilityTarget() {
    return this.querySelector(':scope > .card');
  }

  render() {
    const props = this.props;
    if (!props) return nothing;
    const body = html`<div class="card__body">${props.child ? this.renderNode(props.child) : nothing}</div>`;
    return props.accessibility?.label
      ? html`<section class="card" style=${this.weightStyle(props)}>${body}</section>`
      : html`<div class="card" style=${this.weightStyle(props)}>${body}</div>`;
  }
}

/* --------------------------------------------------------------------------
   5. Divider
   -------------------------------------------------------------------------- */

export class DfhDivider extends DfhElement {
  static tagName = 'cmp-a2ui-divider';

  render() {
    const props = this.props;
    if (!props) return nothing;
    return html`<hr class="divider" aria-orientation=${props.axis === 'vertical' ? 'vertical' : nothing} />`;
  }
}

/* --------------------------------------------------------------------------
   6. Icon: the library's sprite, or the agent's own path
   Decorative unless the agent names it.
   -------------------------------------------------------------------------- */

export class DfhIcon extends DfhElement {
  static tagName = 'cmp-a2ui-icon';

  accessibilityTarget() {
    return this.querySelector(':scope > svg');
  }

  render() {
    const props = this.props;
    if (!props) return nothing;
    const named = !!props.accessibility?.label;
    const name = props.name;
    if (name && typeof name === 'object' && typeof name.svgPath === 'string') {
      return html`<svg class="icon" width="1em" height="1em" viewBox="0 0 24 24" role=${named ? 'img' : nothing}
        aria-hidden=${named ? nothing : 'true'} focusable="false"><path d=${name.svgPath} fill="currentColor"></path></svg>`;
    }
    const id = ICON_NAMES[String(name)] ?? 'circle';
    return html`<svg class="icon" width="1em" height="1em" role=${named ? 'img' : nothing}
      aria-hidden=${named ? nothing : 'true'} focusable="false"><use href="#${id}"></use></svg>`;
  }
}

/* --------------------------------------------------------------------------
   7. Image: an Avatar for avatars, a Thumbnail for the rest
   -------------------------------------------------------------------------- */

export class DfhImage extends DfhElement {
  static tagName = 'cmp-a2ui-image';

  render() {
    const props = this.props;
    if (!props?.url) return nothing;
    const alt = typeof props.description === 'string' ? props.description : '';
    if (props.variant === 'avatar') {
      return html`<span class="avatar"><img src=${props.url} alt=${alt} /></span>`;
    }
    const fit = props.fit === 'contain' ? 'contain' : props.fit === 'fill' ? 'fill' : 'cover';
    return html`<img class="thumbnail" src=${props.url} alt=${alt} loading="lazy" style="object-fit: ${fit};" />`;
  }
}

/* --------------------------------------------------------------------------
   8. Button
   default → .button; primary → strong accent; borderless → plain.
   A Button whose checks fail is aria-disabled, so it stays focusable;
   pressing it shows every field's error on the surface.
   -------------------------------------------------------------------------- */

const BUTTON_CLASSES: Record<string, string> = {
  default: 'button',
  primary: 'button button--strong button--accent',
  borderless: 'button button--plain',
};

export class DfhButton extends DfhElement {
  static tagName = 'cmp-a2ui-button';
  protected showsChecks = false;

  accessibilityTarget() {
    return this.querySelector(':scope > button');
  }

  render() {
    const props = this.props;
    if (!props) return nothing;
    const blocked = props.isValid === false;
    return html`<button
      type="button"
      class=${BUTTON_CLASSES[props.variant ?? 'default'] ?? 'button'}
      aria-disabled=${blocked ? 'true' : nothing}
      style=${this.weightStyle(props)}
      @click=${() => {
        if (blocked) this.revealSurface();
        else props.action?.();
      }}
    >
      ${props.child ? this.renderNode(props.child) : nothing}
    </button>`;
  }
}

/* --------------------------------------------------------------------------
   9. TextField: a Field with an Input or Textarea
   -------------------------------------------------------------------------- */

const INPUT_TYPES: Record<string, string> = { shortText: 'text', number: 'text', obscured: 'password' };

export class DfhTextField extends DfhElement {
  static tagName = 'cmp-a2ui-textfield';

  accessibilityTarget() {
    return this.querySelector(':scope input, :scope textarea');
  }

  render() {
    const props = this.props;
    if (!props) return nothing;
    const id = `${this.domId}-input`;
    const onInput = (e: Event) => props.setValue?.((e.target as HTMLInputElement).value);
    const placeholder = props.placeholder || nothing;
    const control =
      props.variant === 'longText'
        ? html`<textarea id=${id} class="textarea" placeholder=${placeholder} .value=${props.value ?? ''} @input=${onInput}></textarea>`
        : html`<input
            id=${id}
            type=${INPUT_TYPES[props.variant ?? 'shortText'] ?? 'text'}
            inputmode=${props.variant === 'number' ? 'decimal' : nothing}
            class="input"
            placeholder=${placeholder}
            .value=${props.value == null ? '' : String(props.value)}
            @input=${onInput}
          />`;
    return html`<div class="field" style=${this.weightStyle(props)}>
      <label for=${id} class="field__label label">${props.label}</label>
      ${this.renderErrors(props)} ${control}
    </div>`;
  }
}

/* --------------------------------------------------------------------------
   10. CheckBox: a Choice
   -------------------------------------------------------------------------- */

export class DfhCheckBox extends DfhElement {
  static tagName = 'cmp-a2ui-checkbox';

  accessibilityTarget() {
    return this.querySelector(':scope input');
  }

  render() {
    const props = this.props;
    if (!props) return nothing;
    return html`<div class="field" style=${this.weightStyle(props)}>
      ${this.renderErrors(props)}
      <label class="choice">
        <input
          type="checkbox"
          class="checkbox-input"
          .checked=${!!props.value}
          @change=${(e: Event) => props.setValue?.((e.target as HTMLInputElement).checked)}
        />
        <span>${props.label}</span>
      </label>
    </div>`;
  }
}

/* --------------------------------------------------------------------------
   11. ChoicePicker: a Fieldset of Choices (radios or checkboxes)
   The chips display style draws the same native inputs: the library's
   Chips are labels, not controls.
   -------------------------------------------------------------------------- */

export class DfhChoicePicker extends DfhElement {
  static tagName = 'cmp-a2ui-choicepicker';

  accessibilityTarget() {
    return this.querySelector(':scope > fieldset');
  }

  render() {
    const props = this.props;
    if (!props) return nothing;
    const single = props.variant !== 'multipleSelection';
    const selected: string[] = Array.isArray(props.value) ? props.value.map(String) : [];
    const options: Props[] = Array.isArray(props.options) ? props.options : [];
    const name = `${this.domId}-choice`;
    const change = (value: string, checked: boolean) => {
      const next = single ? [value] : checked ? [...selected, value] : selected.filter((v) => v !== value);
      props.setValue?.(next);
    };
    return html`<fieldset class="fieldset" style=${this.weightStyle(props)}>
      ${props.label ? html`<legend class="fieldset__legend label">${props.label}</legend>` : nothing}
      ${this.renderErrors(props, 'fieldset__hint field__error small-text')}
      <div class="choices">
        ${options.map(
          (option) => html`<label class="choice">
            <input
              type=${single ? 'radio' : 'checkbox'}
              class=${single ? 'radio-input' : 'checkbox-input'}
              name=${name}
              value=${String(option.value)}
              .checked=${selected.includes(String(option.value))}
              @change=${(e: Event) => change(String(option.value), (e.target as HTMLInputElement).checked)}
            />
            <span>${option.label}</span>
          </label>`,
        )}
      </div>
    </fieldset>`;
  }
}

/* --------------------------------------------------------------------------
   12. DateTimeInput: a Field with the browser's own date or time picker
   -------------------------------------------------------------------------- */

export class DfhDateTimeInput extends DfhElement {
  static tagName = 'cmp-a2ui-datetimeinput';

  accessibilityTarget() {
    return this.querySelector(':scope input');
  }

  render() {
    const props = this.props;
    if (!props) return nothing;
    const date = props.enableDate !== false;
    const time = !!props.enableTime;
    const type = date && time ? 'datetime-local' : time ? 'time' : 'date';
    const id = `${this.domId}-input`;
    return html`<div class="field" style=${this.weightStyle(props)}>
      <label for=${id} class="field__label label">${props.label ?? 'Date'}</label>
      ${this.renderErrors(props)}
      <input
        id=${id}
        type=${type}
        class="input"
        min=${props.min ?? nothing}
        max=${props.max ?? nothing}
        .value=${props.value ?? ''}
        @change=${(e: Event) => props.setValue?.((e.target as HTMLInputElement).value)}
      />
    </div>`;
  }
}

export { icon };
