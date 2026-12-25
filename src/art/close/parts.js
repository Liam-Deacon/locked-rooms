// Shared by the close-ups. A close-up is 1200 by 800, seen square on.
import { mix } from '../kit.js';

export const WIDE = 1200;
export const HIGH = 800;
export const SILVER = [['#ffffff', 0], ['#c4d0dc', 0.4], ['#6a7890', 1]];

export const put = (p, x, y, size, draw, turn = 0) => p.group({ transform: `translate(${x} ${y}) rotate(${turn}) scale(${size})` }, draw);
export const shade = (p, x, y, rx, ry, opacity = 0.6, soft = 16) => p.ellipse(x, y, rx, ry, '#000', { opacity, filter: p.blur(soft) });
export const backdrop = (p, light, dark, cx = 0.5, cy = 0.4) => p.rect(0, 0, WIDE, HIGH, p.radial([[light, 0], [dark, 1]], cx, cy, 0.8));
export const surface = (p, y, colour, kind = 'wood') =>
  p.group({ filter: p.texture(kind) }, () => p.rect(-10, y, WIDE + 20, HIGH - y + 10, p.linear([[mix(colour, '#000', 0.4), 0], [colour, 0.45], [mix(colour, '#000', 0.55), 1]]))).rect(0, y, WIDE, 3, mix(colour, '#fff', 0.5), { opacity: 0.5 });

// A sunk or raised panel, lit from the top left.
export function bevel(p, x, y, w, h, edge, colour, sunk = false) {
  const [light, dark] = sunk ? [mix(colour, '#000', 0.5), mix(colour, '#fff', 0.25)] : [mix(colour, '#fff', 0.35), mix(colour, '#000', 0.5)];
  p.path(`M${x} ${y}h${w}l${-edge} ${edge}h${edge * 2 - w}v${h - edge * 2}l${-edge} ${edge}Z`, light).path(`M${x + w} ${y + h}h${-w}l${edge} ${-edge}h${w - edge * 2}v${edge * 2 - h}l${edge} ${-edge}Z`, dark);
}

// An ordinary key, about 44 by 130, centred near the top of its stem.
export function key(p, metal) {
  const shine = p.linear([[mix(metal, '#fff', 0.6), 0], [metal, 0.4], [mix(metal, '#000', 0.5), 1]], 0, 0, 1, 1);
  p.path('M-4 -16L4 -16L4 60L-4 60Z', shine).path('M4 34L20 34L20 42L13 42L13 47L20 47L20 58L4 58Z', shine, { stroke: mix(metal, '#000', 0.6), 'stroke-width': 0.8 });
  p.rect(-7, -18, 14, 6, shine, { rx: 2 }).path('M0 -66a24 24 0 1 0 .1 0ZM0 -56a14 14 0 1 1 -.1 0Z', shine, { 'fill-rule': 'evenodd', stroke: mix(metal, '#000', 0.6), 'stroke-width': 1 });
  p.line('M-16 -54A20 20 0 0 1 8 -61', '#fff', 1.8, { opacity: 0.8 }).line('M-2 -10L-2 56', '#fff', 1.2, { opacity: 0.6 });
}
