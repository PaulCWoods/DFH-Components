import type { Meta, StoryObj } from '@storybook/html';
import { MessageProcessor } from '@a2ui/web_core';
import '@a2ui/lit'; // defines <a2ui-surface>
import { dfhBasicCatalog, dfhCatalog } from '@design-for-humans/a2ui';
import '@design-for-humans/a2ui/a2ui.css';
import booking from '../../../a2ui/examples/booking.json';
import order from '../../../a2ui/examples/order.json';

/* Proof of concept: agent-generated interfaces (A2UI 1.0) drawn with the
   library. Each story feeds an agent's messages, as JSON, through Google's
   MessageProcessor and renders the surface with <a2ui-surface>. Actions
   the agent would receive are written to the log under the surface. */

const meta: Meta = {
  title: 'Integrations/A2UI',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: `
Proof of concept (v2 branch): an [A2UI](https://a2ui.org) 1.0 renderer that draws agent-generated interfaces with Design For Humans markup, from \`@design-for-humans/a2ui\`.

An agent sends a JSON description of a screen: a flat list of components, a data model they bind to, and actions. Google's \`MessageProcessor\` resolves it; the DFH elements turn each component into the library's markup, so tokens, themes, light and dark, high contrast, density and forced colours apply. A2UI 1.0 leaves all styling to the renderer.

| Catalog | ID | What it holds |
| :--- | :--- | :--- |
| \`dfhBasicCatalog\` | A2UI's basic catalog | Any basic-catalog agent works unchanged. 13 of 18 components are DFH; Tabs, Modal, Slider, Video and AudioPlayer are still Google's. |
| \`dfhCatalog\` | \`https://components.designforhumans.blog/a2ui/v1/catalog.json\` | The same, plus Heading, Banner and Status, and guidelines added to the agent's prompt. |
        `,
      },
    },
  },
};

export default meta;
type Story = StoryObj;

function surfaceStory(messages: unknown[], surfaceId: string): HTMLElement {
  const root = document.createElement('div');
  root.className = 'stack max-w-md';
  root.innerHTML = `
    <div data-surface></div>
    <section class="stack" aria-labelledby="a2ui-log-${surfaceId}">
      <h2 id="a2ui-log-${surfaceId}" class="micro-heading">Sent to the agent</h2>
      <div class="code-block code-block--wrap">
        <pre class="code-block__code" tabindex="0" role="log" aria-label="Actions sent to the agent"><code>Nothing yet.</code></pre>
      </div>
    </section>`;
  const log = root.querySelector('code')!;
  let first = true;

  const processor = new MessageProcessor([dfhBasicCatalog, dfhCatalog], (action) => {
    const line = JSON.stringify({ name: action.name, context: action.context });
    log.textContent = first ? line : `${log.textContent}\n${line}`;
    first = false;
  });
  processor.processMessages(messages as never);

  const surface = document.createElement('a2ui-surface') as HTMLElement & { surface?: unknown };
  surface.surface = processor.model.getSurface(surfaceId);
  root.querySelector('[data-surface]')!.replaceWith(surface);
  return root;
}

/* An agent written for A2UI's basic catalog, drawn with the library */
export const BasicCatalogForm: Story = {
  name: 'Basic catalog: booking form',
  render: () => surfaceStory(booking, 'booking'),
};

/* An agent using the DFH catalog: Heading, Banner and Status */
export const DfhCatalogSummary: Story = {
  name: 'DFH catalog: order summary',
  render: () => surfaceStory(order, 'order'),
};
