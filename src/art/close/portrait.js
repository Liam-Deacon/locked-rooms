import { HAIR, head } from '../people.js';

// Lord Robert and Lady Honoria on their wedding day, with the Star at her
// throat. Drawn on a canvas `w` by `h`, for the hall and for its close-up.
export function weddingPortrait(p, w, h) {
  p.group({ transform: `scale(${w / 154} ${h / 208})` }, () => {
    p.rect(0, 0, 154, 208, p.radial([['#8a7044', 0], ['#4a3a24', 0.5], ['#1c140e', 1]], 0.42, 0.34, 0.75));
    p.path('M0 0C22 40 14 120 0 208Z', '#6a2a26').path('M0 0C12 50 6 130 0 208Z', '#8c3a30').path('M154 40C140 90 142 150 154 208Z', '#2c1a14');
    // He stands behind her.
    p.path('M70 208C66 130 76 96 104 92C136 92 146 130 148 208Z', '#1a1a26').path('M106 92C136 92 146 130 148 208L112 208Z', '#0e0e18').path('M97 92L104 128L111 92Z', '#efe8d8').path('M99 95L104 101L109 95L108 103L104 101L100 103Z', '#e8e0cc');
    p.circle(88, 122, 3.4, '#f2ecdc').circle(89, 121, 1.6, '#c9a24a');
    p.group({ transform: 'translate(104 62) scale(.44)' }, () => {
      p.path('M-13 28L-14 74L14 74L13 28Z', '#b88468');
      head(p, { shape: 'square', skin: '#d8a684', hair: '#4a3222', brow: '#3a261a', lips: '#a05a4c', iris: '#4a5a4a', moustache: 'walrus', whiskers: '#5a3e2a', smile: 1.6, lift: 1.6, heavy: 3 });
      HAIR.slick(p, '#4a3222');
    });
    p.path('M18 208C14 160 24 130 46 122C50 118 62 118 66 122C88 132 96 164 98 208Z', '#e8dcc4').path('M58 120L66 122C88 132 96 164 98 208L66 208Z', '#a8988e');
    p.path('M34 208C34 178 40 160 50 146M78 208C80 180 76 160 68 146M56 208L57 156', 'none', { stroke: '#fff8e6', 'stroke-width': 1.4, opacity: 0.6 });
    p.path('M42 124C46 134 66 134 72 126L66 118L49 118Z', '#e8bea0').path('M58 118L66 118L72 126C68 131 63 132 58 132Z', '#b07a6c');
    p.group({ transform: 'translate(57 92) scale(.42)' }, () => {
      p.path('M-12 28L-14 74L14 74L12 28Z', '#dba88c').path('M0 34L12 28L14 74L2 74Z', '#a87060');
      head(p, { shape: 'long', skin: '#ecc4a6', hair: '#6a4430', brow: '#5a3826', lips: '#b05a54', iris: '#5a7488', smile: 1.2, lift: 2, heavy: 1.8, blush: 0.25, mouth: 8.6 });
      HAIR.upswept(p, '#7a4e34');
    });
    // The Star: a collar of brilliants.
    for (let i = 0; i < 11; i += 1) {
      const t = i / 10;
      const x = 45 + t * 25;
      const y = 121 + Math.sin(t * Math.PI) * 7;
      p.circle(x, y, 1.9, '#f4fbff', { stroke: '#8fb8d0', 'stroke-width': 0.4 }).circle(x - 0.4, y - 0.5, 0.7, '#fff');
    }
    p.path('M57.5 127L59.4 132L64 132.6L60.4 135.8L61.6 141L57.5 138L53.4 141L54.6 135.8L51 132.6L55.6 132Z', '#f8fdff', { stroke: '#8fb8d0', 'stroke-width': 0.5 });
    p.glow(57.5, 134, 17, 15, '#dff2ff', 0.7);
    p.path('M26 190C34 176 48 172 62 176L70 186C58 192 40 196 26 190Z', '#d8b494').circle(40, 178, 5, '#e8a8a0').circle(33, 183, 4.4, '#f2e2d8').circle(45, 184, 4, '#c87a7c');
    // Old varnish.
    p.rect(0, 0, 154, 208, p.linear([['#ffe9a8', 0, 0.16], ['#6a3a10', 1, 0.24]], 0, 0, 1, 1), { style: 'mix-blend-mode:multiply' });
    p.path('M0 0L60 0L10 208L0 208Z', '#fff', { opacity: 0.05 });
  });
}
