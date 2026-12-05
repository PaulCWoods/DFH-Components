/* ==========================================================================
   DFH A2UI: base element

   Every DFH element extends Google's A2uiLitElement, which resolves the
   component's props from the A2UI data model and renders into the light
   DOM, so the library's global, layered CSS reaches the markup. The host
   element takes no box of its own (display: contents, from a2ui.css), so
   the DFH markup inside is what the layout primitives lay out.
   ========================================================================== */

import { html, nothing, type TemplateResult } from 'lit';
import { A2uiLitElement } from '@a2ui/lit';

/* The resolved props of a component. Each element reads only what its
   catalog entry declares, so they stay loosely typed here. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Props = Record<string, any>;

/* Set on <a2ui-surface> when someone tries an action its checks block, so
   every field on the surface shows what still needs doing */
export const ATTEMPTED = 'data-cmp-a2ui-attempted';

export abstract class DfhElement extends A2uiLitElement<any> {
  /* Whether the user has left or changed this control. Like :user-invalid,
     a field shows its error only once touched, or once an action it
     blocks has been tried. */
  protected touched = false;

  /* Whether the element is a control whose checks the user should see.
     A Button's checks block it but say nothing about the Button itself. */
  protected showsChecks = true;

  connectedCallback(): void {
    super.connectedCallback();
    this.setAttribute('data-cmp-a2ui', '');
    this.addEventListener('focusout', this.touch);
    this.addEventListener('change', this.touch);
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.removeEventListener('focusout', this.touch);
    this.removeEventListener('change', this.touch);
  }

  private touch = (): void => {
    if (this.touched) return;
    this.touched = true;
    this.requestUpdate();
  };

  /* Whether this element's failed checks should show now */
  protected get reveal(): boolean {
    return this.showsChecks && (this.touched || !!this.closest(`[${ATTEMPTED}]`));
  }

  /* The props the controller resolved, or undefined before the first bind */
  protected get props(): Props | undefined {
    return this.controller?.props as Props | undefined;
  }

  /* Google's base class marks the accessibility target invalid whenever a
     check fails. Pass the checks on only once they should show. */
  protected applyAccessibilityAttributes(accessibility?: any, checkable?: any): void {
    super.applyAccessibilityAttributes(accessibility, this.reveal ? checkable : undefined);
  }

  /* Shows every field's errors on the surface: called when someone tries
     an action that failed checks block */
  protected revealSurface(): void {
    const surface = this.closest('a2ui-surface');
    if (!surface) return;
    surface.setAttribute(ATTEMPTED, '');
    surface.querySelectorAll<DfhElement>('[data-cmp-a2ui]').forEach((el) => el.requestUpdate());
  }

  /* A Row or Column child's weight, as flex-grow on the element drawn */
  protected weightStyle(props: Props): string | typeof nothing {
    return typeof props.weight === 'number' ? `flex: ${props.weight} 1 0%;` : nothing;
  }

  /* The accessibility label and description an agent sent, if any */
  protected a11y(props: Props): { label: string | typeof nothing; description: string | typeof nothing } {
    const a = props.accessibility ?? {};
    return {
      label: typeof a.label === 'string' && a.label ? a.label : nothing,
      description: typeof a.description === 'string' && a.description ? a.description : nothing,
    };
  }

  /* A field's error messages, in the library's Field error markup */
  protected renderErrors(props: Props, className = 'field__error small-text'): TemplateResult | typeof nothing {
    if (!this.reveal || props.isValid !== false || !props.validationErrors?.length) return nothing;
    return html`<p id="${this.domId}-error" class=${className}>
      ${icon('triangle-exclamation-point')} ${props.validationErrors.join(' ')}
    </p>`;
  }
}

/* A decorative sprite icon, as the library draws it */
export function icon(name: string, extra = ''): TemplateResult {
  return html`<svg class="icon ${extra}" width="1em" height="1em" aria-hidden="true" focusable="false"><use href="#${name}"></use></svg>`;
}
