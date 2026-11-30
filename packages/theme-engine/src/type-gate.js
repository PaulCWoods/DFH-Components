/* ==========================================================================
   Type gate: checks a `type` theme before it is written
   --------------------------------------------------------------------------
   Fails block --write and Publish; reports are shown but don't block.

   Fail:   a reference to a step, family, font, weight or letter spacing
           that doesn't exist; a scale that doesn't increase step to step
           (steps raised to the minimum or held to a ceiling may be equal);
           a minimum size that isn't a rem or px length, or is larger than
           the base; a ceiling that isn't a length, a lower ceiling below
           the base or the floor, an upper ceiling below the lower one;
           italic axes that aren't tags with numbers, or on a font that
           isn't variable;
           a hierarchy out of order in any mode; a compact size larger than
           the fixed one; a fluid size whose largest value is more
           than 2.5 times its smallest (zoom to 200% couldn't double it,
           WCAG 1.4.4).
   Report: a size below 12px (scale.min stops that); more than one step at
           the minimum size; a style at the smallest size (the minimum, or
           12px without one) set at 400 or lighter, where a thin font can
           need a larger floor; a style lighter than 400 at any size
           below 24px (WCAG's large text: light strokes thin out small
           text); a body or body-lg line height below 1.5
           (WCAG 1.4.8; small text is captions and labels, not paragraphs); a heading line height above body's; a style a
           ceiling holds down, with its size without the ceiling; two styles of the same kind that
           differ only in weight or case at the same size; a style whose
           weight its font doesn't load (the browser fakes it or falls back);
           fonts whose italics set the same axis differently (the page uses
           the first).
   ========================================================================== */

import { MIN_LENGTH, SYSTEM_STACKS, ceilingSize, unlimitedSteps, fluidSteps, fontCovers, fontWeights, italicAxes, leadingSteps, minSize, resolveToken, roleFont, scaleSteps, styleLeading } from './type.js';

export const HIERARCHY = ['display-title', 'title', 'heading', 'subheading', 'small-heading'];
export const HEADINGS = [...HIERARCHY, 'micro-heading'];
export const BODY = ['body-lg', 'body', 'body-sm', 'body-xs'];
/* The styles paragraphs are set in; small and extra-small text is captions,
   labels and metadata, so the 1.5 line height (WCAG 1.4.8) isn't asked of it */
const READING = ['body-lg', 'body'];
export const FLUID_LIMIT = 2.5;
export const FLOOR_PX = 12;
/* At or below this weight, text at the floor is worth a second look */
export const WEIGHT_FLOOR = 400;
/* Below this size, a weight lighter than regular is reported */
export const LIGHT_LIMIT_PX = 24;

const names = (group) => Object.keys(group ?? {}).filter((k) => !k.startsWith('$'));
const px = (r) => +(r * 16).toFixed(1);

/* A style's sizes in rem, per mode. Fluid is [smallest, largest], from the
   fixed size; cq runs the same way, so it's the same range. */
export const styleSizes = (type, style, steps = { fixed: scaleSteps(type), fluid: fluidSteps(type) }) => {
  if (style.size === undefined) return null;
  const { fixed, fluid } = steps;
  const range = (from, to = from) => (fluid[from] && fluid[to] ? [fluid[from][0], fluid[to][1]] : null);
  const out = { fixed: fixed[style.size], compact: fixed[style.compact ?? style.size] };
  if (style.fluid !== false) out.cq = out.fluid = range(style.size, style.growTo);
  return out;
};

export const typeGate = (type, { semantic = {}, global = {} } = {}) => {
  const rows = [];
  const fail = (rule, style, message) => rows.push({ level: 'fail', rule, style, message });
  const report = (rule, style, message) => rows.push({ level: 'report', rule, style, message });
  const styles = type.styles ?? {};
  const [lo, hi] = type.scale.steps ?? [-2, 8];
  const inScale = (n) => Number.isInteger(n) && n >= lo && n <= hi;

  /* Controls: on the scales, and growing with their size */
  const controls = type.controls ?? {};
  const controlOrder = ['control-sm', 'control', 'control-lg'].filter((n) => controls[n]);
  controlOrder.forEach((name, i) => {
    const { size, leading } = controls[name];
    if (!inScale(size)) fail('reference', name, `${name}: step ${size} isn't on the scale`);
    else if (i && size < controls[controlOrder[i - 1]].size) fail('hierarchy', name, `${name} is smaller than ${controlOrder[i - 1]}`);
    if (leadingSteps(type)[leading] === undefined) fail('reference', name, `${name}: line height step ${leading} isn't on the scale`);
  });
  const controlSize = scaleSteps(type)[controls.control?.size];
  if (controlSize < 1) report('size', 'control', 'under 16px: phones zoom the page when a field this size takes focus');

  /* References. A style with a step off the scale has no sizes to check. */
  const offScale = new Set();
  const fonts = names(type.fonts);
  for (const [role, family] of Object.entries(type.families ?? {})) {
    if (family.font != null && !fonts.includes(family.font)) fail('reference', role, `family ${role} uses font "${family.font}", which isn't in fonts`);
    if (family.system && !SYSTEM_STACKS[family.system]) fail('reference', role, `family ${role} uses system stack "${family.system}", which isn't one of ${Object.keys(SYSTEM_STACKS).join(', ')}`);
    if (family.use) {
      if (!type.families[family.use]) fail('reference', role, `family ${role} uses family "${family.use}", which doesn't exist`);
      for (let r = role, seen = new Set(); type.families[r]?.use; r = type.families[r].use) {
        if (seen.has(r)) {
          fail('reference', role, `family ${role} goes round in a loop of "same as" families`);
          break;
        }
        seen.add(r);
      }
    }
  }
  /* Italic axes: four-character tags with numbers, on a variable font. One
     setting serves every font, so fonts that differ take body text's. */
  const italic = italicAxes(type);
  for (const [name, font] of Object.entries(type.fonts ?? {})) {
    const axes = font.italicAxes;
    if (axes == null) continue;
    if (typeof axes !== 'object' || Array.isArray(axes) || !Object.keys(axes).length) fail('reference', name, `${name}: italicAxes isn't a list of axes, such as { "ital": 1, "slnt": -10 }`);
    else if (!font.axes) fail('reference', name, `${name}: italicAxes needs a variable font`);
    else
      for (const [tag, value] of Object.entries(axes)) {
        if (!/^[A-Za-z0-9]{4}$/.test(tag) || !Number.isFinite(value)) fail('reference', name, `${name}: italic axis ${tag} ${value} isn't a four-character tag with a number`);
        else if (tag in italic && italic[tag] !== value) report('italic', name, `${name}'s italic sets ${tag} ${value}, but the page uses ${italic[tag]}, from body text's font or the first`);
      }
  }
  const families = names(type.families);
  const weights = names(semantic['font-weight']);
  const spacings = names(global.typography?.spacing);
  for (const [name, s] of Object.entries(styles)) {
    if (s.family && !families.includes(s.family)) fail('reference', name, `family "${s.family}" isn't one of ${families.join(', ')}`);
    if (s.weight && weights.length && !weights.includes(s.weight)) fail('reference', name, `weight "${s.weight}" isn't one of ${weights.join(', ')}`);
    if (s.letterSpacing && spacings.length && !spacings.includes(s.letterSpacing)) fail('reference', name, `letter spacing "${s.letterSpacing}" isn't one of ${spacings.join(', ')}`);
    for (const [field, n] of [['size', s.size], ['compact', s.compact], ['growTo', s.growTo], ]) {
      if (n !== undefined && !inScale(n)) {
        fail('reference', name, `${field} step ${n} is outside the scale (${lo} to ${hi})`);
        offScale.add(name);
      }
    }
    if (s.lineHeight !== undefined && !(s.lineHeight > 0)) fail('reference', name, `line height ${s.lineHeight} isn't a positive number`);
    if (s.leading !== undefined && leadingSteps(type)[s.leading] === undefined) fail('reference', name, `line height step ${s.leading} isn't on the line-height scale`);
  }

  /* The line-height scale tightens step by step downward */
  if (type.leading && !(type.leading.ratio > 1)) fail('scale', null, `line-height ratio ${type.leading.ratio} isn't above 1`);

  /* The minimum: a length, and no larger than the base */
  const min = minSize(type);
  if (type.scale.min != null && type.scale.min !== '' && !MIN_LENGTH.test(String(type.scale.min).trim())) fail('scale', null, `minimum size "${type.scale.min}" isn't a length in rem or px`);
  else if (min > parseFloat(type.scale.base)) fail('scale', null, `minimum size (${px(min)}px) is larger than the base (${px(parseFloat(type.scale.base))}px)`);

  /* The ceilings: lengths, the lower one above the base and the floor, the
     upper one at least the lower */
  const [lower, upper] = [ceilingSize(type, 'lower'), ceilingSize(type, 'upper')];
  for (const end of ['lower', 'upper']) {
    const value = type.scale.ceiling?.[end];
    if (value != null && value !== '' && Number(value) !== 0 && !MIN_LENGTH.test(String(value).trim())) fail('scale', null, `${end} ceiling "${value}" isn't a length in rem or px`);
  }
  if (lower < parseFloat(type.scale.base)) fail('scale', null, `lower ceiling (${px(lower)}px) is smaller than the base (${px(parseFloat(type.scale.base))}px)`);
  if (lower <= min) fail('scale', null, `lower ceiling (${px(lower)}px) isn't above the minimum (${px(min)}px)`);
  if (upper < lower) fail('scale', null, `upper ceiling (${px(upper)}px) is smaller than the lower one (${px(lower)}px)`);

  /* The scale increases step to step, fixed and at both ends of the range.
     Steps raised to the minimum may be equal to each other. */
  const fixed = scaleSteps(type);
  const fluid = fluidSteps(type);
  const grows = (a, b, ceiling) => b > a || (a === b && ((min > 0 && a === min) || a === ceiling));
  const floored = new Set();
  for (let n = lo + 1; n <= hi; n++) {
    if (!grows(fixed[n - 1], fixed[n], lower)) fail('scale', null, `fixed step ${n} (${px(fixed[n])}px) isn't larger than step ${n - 1}`);
    if (!grows(fluid[n - 1][0], fluid[n][0], lower)) fail('scale', null, `step ${n} at the smallest viewport isn't larger than step ${n - 1}`);
    if (!grows(fluid[n - 1][1], fluid[n][1], upper)) fail('scale', null, `step ${n} at the largest viewport isn't larger than step ${n - 1}`);
    if (min > 0 && fixed[n] === min) floored.add(n - 1).add(n);
  }
  if (floored.size) report('floor', 'scale', `steps ${[...floored].join(', ')} are all at the ${px(min)}px minimum, so they look the same`);

  /* Each style's sizes: compact, fluid growth and the floor */
  const sizes = Object.fromEntries(Object.entries(styles).filter(([name]) => !offScale.has(name)).map(([name, s]) => [name, styleSizes(type, s)]).filter(([, v]) => v));
  for (const [name, sz] of Object.entries(sizes)) {
    if (sz.compact > sz.fixed) fail('compact', name, `compact (${px(sz.compact)}px) is larger than fixed (${px(sz.fixed)}px)`);
    if (sz.fluid) {
      const growth = sz.fluid[1] / sz.fluid[0];
      if (growth > FLUID_LIMIT) fail('growth', name, `fluid grows ${growth.toFixed(2)}× (${px(sz.fluid[0])} to ${px(sz.fluid[1])}px), more than ${FLUID_LIMIT}×`);
    }
    const smallest = Math.min(sz.fixed, sz.compact, ...(sz.fluid ?? []));
    if (px(smallest) < FLOOR_PX) {
      const modes = ['fixed', 'compact', 'fluid'].filter((m) => (Array.isArray(sz[m]) ? sz[m][0] : sz[m]) === smallest);
      report('floor', name, `${px(smallest)}px (${modes.join(', ')}), below ${FLOOR_PX}px`);
    }
  }

  /* The floor and weight: 12px suits most fonts at a regular weight, but a
     font that's thin at 400 may need more. Lighter than regular, the strokes
     thin out below large text. Reports, so the designer looks */
  const floorPx = min > 0 ? px(min) : FLOOR_PX;
  for (const [name, sz] of Object.entries(sizes)) {
    const smallest = px(Math.min(sz.fixed, sz.compact, ...(sz.fluid ?? [])));
    const weight = styles[name].weight ?? styles.body?.weight;
    const value = weight && weights.includes(weight) ? Number(resolveToken(`font-weight.${weight}`, [semantic, global])) : NaN;
    if (smallest <= floorPx && value <= WEIGHT_FLOOR) {
      report('floor-weight', name, `${smallest}px at weight ${value}: if the font is thin at this weight, raise the minimum size or use a heavier weight`);
    }
    if (value < WEIGHT_FLOOR && smallest < LIGHT_LIMIT_PX) {
      report('light-weight', name, `weight ${value} at ${smallest}px: light weights suit large text, ${LIGHT_LIMIT_PX}px and up; use regular or heavier here`);
    }
  }

  /* Hierarchy: each heading at least as large as the next, in every mode */
  const at = (sz, mode, end) => (mode === 'fixed' || mode === 'compact' ? sz[mode] : sz[mode]?.[end] ?? sz.fixed);
  const ordered = HIERARCHY.filter((n) => sizes[n]);
  const checks = [['fixed'], ['compact'], ['fluid', 0], ['fluid', 1]];
  for (let i = 1; i < ordered.length; i++) {
    const [big, small] = [ordered[i - 1], ordered[i]];
    for (const [mode, end] of checks) {
      const a = at(sizes[big], mode, end);
      const b = at(sizes[small], mode, end);
      if (a < b) {
        const where = end === undefined ? mode : `${mode} at the ${end ? 'largest' : 'smallest'} width`;
        fail('hierarchy', small, `larger than ${big} in ${where} (${px(b)}px against ${px(a)}px)`);
      }
    }
  }

  /* Line heights: reading text at least 1.5; headings no looser than body */
  const own = (name) => styleLeading(type, styles[name]);
  const lineHeight = (name) => own(name) ?? (BODY.includes(name) ? own('body') : undefined);
  const bodyLh = lineHeight('body');
  for (const name of READING.filter((n) => styles[n])) {
    const lh = lineHeight(name);
    if (lh !== undefined && lh < 1.5) report('line-height', name, `line height ${lh} is below 1.5 for body text`);
  }
  for (const name of HEADINGS.filter((n) => styles[n])) {
    const lh = lineHeight(name);
    if (lh !== undefined && bodyLh !== undefined && lh > bodyLh) report('line-height', name, `line height ${lh} is looser than body's ${bodyLh}`);
  }

  /* What the ceilings hold down: each style's size without them */
  const open = unlimitedSteps(type);
  const free = { fixed: Object.fromEntries(Object.entries(open).map(([n, [a]]) => [n, a])), fluid: open };
  for (const [name, sz] of Object.entries(sizes)) {
    const was = styleSizes(type, styles[name], free);
    const held = [];
    if (was.fixed > sz.fixed) held.push(`fixed ${px(was.fixed)}px`);
    if (was.compact > sz.compact) held.push(`compact ${px(was.compact)}px`);
    if (was.fluid && was.fluid[0] > sz.fluid[0] && was.fluid[0] !== was.fixed) held.push(`fluid's start ${px(was.fluid[0])}px`);
    if (held.length) report('ceiling', name, `held to the ${px(lower)}px lower ceiling (${held.join(', ')} without it)`);
    if (was.fluid && was.fluid[1] > sz.fluid[1]) report('ceiling', name, `held to the ${px(upper)}px upper ceiling (fluid's end ${px(was.fluid[1])}px without it)`);
  }

  /* Same kind, same size: only weight or case tells them apart */
  const look = (name) => ({ family: styles[name].family ?? styles.body?.family, spacing: styles[name].letterSpacing ?? 'normal' });
  for (const group of [HEADINGS, BODY]) {
    const present = group.filter((n) => sizes[n]);
    for (let i = 0; i < present.length; i++) {
      for (let j = i + 1; j < present.length; j++) {
        const [a, b] = [present[i], present[j]];
        const [la, lb] = [look(a), look(b)];
        if (sizes[a].fixed === sizes[b].fixed && la.family === lb.family && la.spacing === lb.spacing) {
          report('distinct', b, `same size and family as ${a} (${px(sizes[a].fixed)}px); only weight or case sets them apart`);
        }
      }
    }
  }

  /* Weights: each style's weight is one its font loads */
  for (const [name, s] of Object.entries(styles)) {
    const weight = s.weight ?? styles.body?.weight;
    const role = s.family ?? styles.body?.family;
    const font = roleFont(type, role);
    if (!weight || !font || !weights.includes(weight)) continue;
    const value = Number(resolveToken(`font-weight.${weight}`, [semantic, global]));
    if (!Number.isFinite(value) || fontCovers(font, value)) continue;
    const w = fontWeights(font);
    report('weight', name, `uses ${weight} (${value}); ${font.family} loads ${w.range ? `${w.range[0]} to ${w.range[1]}` : w.list.join(', ')}`);
  }

  return { rows, failures: rows.filter((r) => r.level === 'fail'), reports: rows.filter((r) => r.level === 'report') };
};
