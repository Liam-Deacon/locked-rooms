// A small painter for the room pictures. It writes SVG text, so it needs no page
// and can be tested anywhere.
//
// Rooms are laid out in metres (x right, y up, z away from the viewer) and seen
// through one camera, so floors, furniture and picture frames share a true
// perspective. Every surface is shaded by the lamps in the room.

const clamp = (value, low = 0, high = 1) => Math.min(high, Math.max(low, value));
const n = (value) => String(Math.round(value * 10) / 10);

function rgb(colour) {
  if (Array.isArray(colour)) return colour;
  const text = colour.length === 4 ? colour.replace(/[0-9a-f]/gi, '$&$&') : colour;
  return [1, 3, 5].map((at) => parseInt(text.slice(at, at + 2), 16));
}

export const hex = (parts) =>
  `#${parts.map((part) => Math.round(clamp(part, 0, 255)).toString(16).padStart(2, '0')).join('')}`;

// Blends two colours. `mix(c, '#fff', 0.2)` lightens and `mix(c, '#000', 0.2)` darkens.
export const mix = (a, b, amount) => {
  const from = rgb(a);
  const to = rgb(b);
  return hex(from.map((part, i) => part + (to[i] - part) * amount));
};

const minus = (a, b) => a.map((part, i) => part - b[i]);
const dot = (a, b) => a.reduce((sum, part, i) => sum + part * b[i], 0);
const unit = (a) => {
  const length = Math.hypot(...a) || 1;
  return a.map((part) => part / length);
};
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const middle = (points) => points[0].map((_, i) => points.reduce((sum, point) => sum + point[i], 0) / points.length);
const between = (a, b, t) => a.map((part, i) => part + (b[i] - part) * t);
const brightness = ([r, g, b]) => r * 0.3 + g * 0.59 + b * 0.11;

// The same numbers every time, so that a picture never changes between visits.
function dice(seed) {
  let state = seed * 7919 + 17;
  return (low = 0, high = 1) => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return low + (((t ^ (t >>> 14)) >>> 0) / 4294967296) * (high - low);
  };
}

const attributes = (all) =>
  Object.entries(all)
    .filter(([, value]) => value !== undefined && value !== null && value !== false)
    .map(([name, value]) => ` ${name}="${typeof value === 'number' ? n(value * 100) / 100 : value}"`)
    .join('');

const outline = (points, closed = true) => `M${points.map(([x, y]) => `${n(x)} ${n(y)}`).join('L')}${closed ? 'Z' : ''}`;

// A smooth line through every point.
export function curve(points, closed = false) {
  const at = (i) => (closed ? points[(i + points.length) % points.length] : points[clamp(i, 0, points.length - 1)]);
  let d = `M${n(points[0][0])} ${n(points[0][1])}`;
  for (let i = 0; i < points.length - (closed ? 0 : 1); i += 1) {
    const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    d += `C${n(b[0] + (c[0] - a[0]) / 6)} ${n(b[1] + (c[1] - a[1]) / 6)} ${n(c[0] - (e[0] - b[0]) / 6)} ${n(c[1] - (e[1] - b[1]) / 6)} ${n(c[0])} ${n(c[1])}`;
  }
  return closed ? `${d}Z` : d;
}

export function painter({
  width = 1600,
  height = 900,
  seed = 1,
  eye = [0, 1.6, -4],
  focal = 1100,
  horizon = height * 0.46,
  centre = width / 2,
  turn = 0, // The camera's direction, in degrees to the right.
  ambient = '#4a4658',
  lights = [], // { at: [x, y, z], colour, power, reach }
  exposure = 1.15,
} = {}) {
  const defs = [];
  let layer = [];
  const made = new Map(); // Identical definitions are written once.
  const random = dice(seed);
  const cos = Math.cos((turn * Math.PI) / 180);
  const sin = Math.sin((turn * Math.PI) / 180);
  const glowLight = rgb(ambient).map((part) => part / 255);
  const lamps = lights.map(({ at, colour = '#ffd9a0', power = 1, reach = 3 }) => ({
    at,
    colour: rgb(colour).map((part) => part / 255),
    power,
    reach,
  }));

  const define = (build) => {
    const key = build('?');
    if (!made.has(key)) {
      const id = `d${made.size}`;
      made.set(key, id);
      defs.push(build(id));
    }
    return made.get(key);
  };

  const stopList = (stops) =>
    stops
      .map((stop, i) => {
        const [colour, at = i / (stops.length - 1), opacity] = Array.isArray(stop) ? stop : [stop];
        return `<stop offset="${Math.round(at * 1000) / 1000}" stop-color="${colour}"${opacity === undefined ? '' : ` stop-opacity="${opacity}"`}/>`;
      })
      .join('');

  // ---- Perspective ----

  const NEAR = 0.25;
  const toView = ([x, y, z]) => {
    const dx = x - eye[0];
    const dz = z - eye[2];
    return [dx * cos - dz * sin, y - eye[1], dx * sin + dz * cos];
  };
  const toScreen = ([x, y, z]) => [centre + (x * focal) / z, horizon - (y * focal) / z];

  // Cuts away anything beside or behind the viewer.
  const inFront = (points) => {
    const kept = [];
    points.forEach((point, i) => {
      const next = points[(i + 1) % points.length];
      if (point[2] >= NEAR) kept.push(point);
      if (point[2] >= NEAR !== next[2] >= NEAR) kept.push(between(point, next, (NEAR - point[2]) / (next[2] - point[2])));
    });
    return kept;
  };

  const spots = {}; // Where each thing to press is, as [x, y, width, height].
  const live = []; // Flames and lamps, for the moving layer above the picture.

  const p = {
    width,
    height,
    random,
    eye,
    spots,
    live,

    // Marks something as pressable. It stands on the given place in the room and
    // is `w` by `h` metres, so it always matches what is drawn there.
    spot(id, x, y, z, w, h_) {
      const [sx, sy, size] = p.at(x, y, z);
      return p.spotBox(id, sx - (w * size) / 2, sy - h_ * size, w * size, h_ * size);
    },
    // The same, around any points in the room.
    spotAround(id, points, margin = 0) {
      const drawn = points.map((point) => p.at(...point));
      const [left, right] = [Math.min(...drawn.map(([x]) => x)), Math.max(...drawn.map(([x]) => x))];
      const [top, bottom] = [Math.min(...drawn.map(([, y]) => y)), Math.max(...drawn.map(([, y]) => y))];
      return p.spotBox(id, left - margin, top - margin, right - left + margin * 2, bottom - top + margin * 2);
    },
    spotBox(id, x, y, w, h_) {
      spots[id] = [x, y, w, h_].map(Math.round);
      return p;
    },
    // A light that moves. `kind` is one that scenery.js knows how to draw.
    alive(kind, x, y, z, size = 1, more = {}) {
      const [sx, sy, scale] = p.at(x, y, z);
      live.push({ kind, x: Math.round(sx), y: Math.round(sy), size: Math.round(size * scale), after: Math.round(random(0, 40)) / 10, ...more });
      return p;
    },

    // Where a point in the room falls in the picture, and how many pixels one
    // metre covers there.
    at(x, y, z) {
      const view = toView([x, y, z]);
      const [sx, sy] = toScreen([view[0], view[1], Math.max(NEAR, view[2])]);
      return [sx, sy, focal / Math.max(NEAR, view[2])];
    },

    // ---- Light ----

    // The colour of a surface at a point. `shine` adds the lamp's reflection.
    lit(colour, point, normal, { shine = 0, gain = 1 } = {}) {
      const base = rgb(colour);
      const sum = [...glowLight];
      let gloss = 0;
      const toEye = unit(minus(eye, point));
      for (const lamp of lamps) {
        const away = minus(lamp.at, point);
        const distance = Math.hypot(...away);
        const direction = away.map((part) => part / (distance || 1));
        const facing = normal ? clamp((dot(direction, normal) + 0.22) / 1.22) : 0.75;
        const strength = (lamp.power * facing) / (1 + (distance / lamp.reach) ** 2);
        lamp.colour.forEach((part, i) => {
          sum[i] += part * strength;
        });
        if (shine && normal) {
          const half = unit(direction.map((part, i) => part + toEye[i]));
          gloss += (lamp.power * shine * clamp(dot(half, normal)) ** 24) / (1 + (distance / lamp.reach) ** 2);
        }
      }
      return base.map((part, i) => 255 * (1 - Math.exp(-exposure * gain * ((part / 255) * sum[i] * 1.5 + gloss * 0.6))));
    },

    // A flat surface with corners in the room, shaded across its width.
    face(points, colour, { normal, flat = false, shine = 0, gain = 1, ...rest } = {}) {
      let facing = normal ?? unit(cross(minus(points[1], points[0]), minus(points[2], points[0])));
      const heart = middle(points);
      if (!normal && dot(facing, minus(eye, heart)) < 0) facing = facing.map((part) => -part);
      const drawn = inFront(points.map(toView)).map(toScreen);
      if (drawn.length < 3) return p;
      if (drawn.every(([x]) => x < -60) || drawn.every(([x]) => x > width + 60)) return p;
      if (drawn.every(([, y]) => y < -60) || drawn.every(([, y]) => y > height + 60)) return p;

      let fill = typeof colour === 'string' && !colour.startsWith('#') ? colour : null;
      if (!fill && flat) fill = colour;
      if (!fill) {
        const shade = (point) => p.lit(colour, point, facing, { shine, gain });
        const corners = points.map((point) => ({ point, tone: shade(point) }));
        corners.sort((a, b) => brightness(a.tone) - brightness(b.tone));
        const dark = corners[0];
        const light = corners.at(-1);
        const centreTone = shade(heart);
        const spread = brightness(light.tone) - brightness(dark.tone);
        const onScreen = (point) => {
          const view = toView(point);
          return toScreen([view[0], view[1], Math.max(NEAR, view[2])]);
        };
        if (brightness(centreTone) > brightness(light.tone) * 1.06 + 2) {
          // A lamp shines on the middle of this surface.
          const lamp = lamps.reduce((best, one) => {
            const drop = dot(minus(one.at, heart), facing);
            const foot = one.at.map((part, i) => part - facing[i] * drop);
            const tone = brightness(shade(foot));
            return !best || tone > best.tone ? { foot, tone } : best;
          }, null);
          const [cx, cy] = onScreen(lamp.foot);
          const [ex, ey] = onScreen(dark.point);
          const stops = [0, 0.25, 0.5, 0.75, 1].map((t) => [hex(shade(between(lamp.foot, dark.point, t))), t]);
          const id = define(
            (key) =>
              `<radialGradient id="${key}" gradientUnits="userSpaceOnUse" cx="${n(cx)}" cy="${n(cy)}" r="${n(Math.hypot(ex - cx, ey - cy))}">${stopList(stops)}</radialGradient>`,
          );
          fill = `url(#${id})`;
        } else if (spread < 3) {
          fill = hex(centreTone);
        } else {
          const [x1, y1] = onScreen(dark.point);
          const [x2, y2] = onScreen(light.point);
          const stops = [0, 0.33, 0.66, 1].map((t) => [hex(shade(between(dark.point, light.point, t))), t]);
          const id = define(
            (key) =>
              `<linearGradient id="${key}" gradientUnits="userSpaceOnUse" x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}">${stopList(stops)}</linearGradient>`,
          );
          fill = `url(#${id})`;
        }
      }
      // The matching stroke closes the hairline gaps between neighbours.
      layer.push(`<path d="${outline(drawn)}"${attributes({ fill, stroke: fill, 'stroke-width': 0.7, ...rest })}/>`);
      return p;
    },

    // An upright box. `x` and `z` give its middle, `y` its foot, `yaw` its turn.
    box({ x, y = 0, z, w, h, d, yaw = 0, colour, top, front, side, ...rest }) {
      const c = Math.cos((yaw * Math.PI) / 180);
      const s = Math.sin((yaw * Math.PI) / 180);
      const corner = (i, j, k) => {
        const dx = (i * w) / 2;
        const dz = (k * d) / 2;
        return [x + dx * c + dz * s, y + j * h, z - dx * s + dz * c];
      };
      const faces = [
        { points: [corner(-1, 0, -1), corner(1, 0, -1), corner(1, 1, -1), corner(-1, 1, -1)], colour: front },
        { points: [corner(1, 0, 1), corner(-1, 0, 1), corner(-1, 1, 1), corner(1, 1, 1)], colour: front },
        { points: [corner(-1, 0, 1), corner(-1, 0, -1), corner(-1, 1, -1), corner(-1, 1, 1)], colour: side },
        { points: [corner(1, 0, -1), corner(1, 0, 1), corner(1, 1, 1), corner(1, 1, -1)], colour: side },
        { points: [corner(-1, 1, -1), corner(1, 1, -1), corner(1, 1, 1), corner(-1, 1, 1)], colour: top },
        { points: [corner(-1, 0, 1), corner(1, 0, 1), corner(1, 0, -1), corner(-1, 0, -1)], colour: side },
      ];
      const heart = [x, y + h / 2, z];
      for (const one of faces) {
        const at = middle(one.points);
        const outward = unit(cross(minus(one.points[1], one.points[0]), minus(one.points[2], one.points[0])));
        const facing = dot(outward, minus(at, heart)) < 0 ? outward.map((part) => -part) : outward;
        if (dot(facing, minus(eye, at)) > 0) p.face(one.points, one.colour ?? colour, { normal: facing, ...rest });
      }
      return p;
    },

    // Anything turned on a lathe: candlesticks, vases, pots, columns, bottles.
    // `profile` lists [radius, height] from the foot upwards.
    lathe(x, y, z, profile, colour, { metal = 0, shine = 0.25, open = false, inside, smooth = true, gain = 1, ...rest } = {}) {
      const [sx, , size] = p.at(x, y, z);
      const point = (radius, height) => p.at(x, y + height, z)[1];
      const tilt = (height) => (eye[1] - (y + height)) / Math.hypot(eye[2] - z, eye[0] - x);
      const right = profile.map(([radius, height]) => [sx + radius * size, point(radius, height)]);
      const left = profile.map(([radius, height]) => [sx - radius * size, point(radius, height)]).reverse();
      const line = (points) => (smooth && points.length > 2 ? curve(points) : outline(points, false));
      const [footRadius, footHeight] = profile[0];
      const [rimRadius, rimHeight] = profile.at(-1);
      const footDepth = Math.abs(footRadius * size * tilt(footHeight));
      const rimDepth = Math.abs(rimRadius * size * tilt(rimHeight));
      const below = tilt(footHeight) > 0 ? 1 : 0;
      const d = `${line(right)}A${n(rimRadius * size)} ${n(rimDepth)} 0 0 ${tilt(rimHeight) > 0 ? 0 : 1} ${n(left[0][0])} ${n(left[0][1])}${line(left).replace(/^M/, 'L')}A${n(footRadius * size)} ${n(footDepth)} 0 0 ${below ? 0 : 1} ${n(right[0][0])} ${n(right[0][1])}Z`;

      const widest = Math.max(...profile.map(([radius]) => radius));
      const high = profile.reduce((sum, [, height]) => sum + height, 0) / profile.length;
      const forward = unit([eye[0] - x, 0, eye[2] - z]);
      const across = [-forward[2], 0, forward[0]];
      const steps = [-1, -0.82, -0.55, -0.3, 0, 0.3, 0.55, 0.82, 1];
      const stops = steps.map((t) => {
        const depth = Math.sqrt(1 - t * t);
        const normal = [across[0] * t + forward[0] * depth, 0, across[2] * t + forward[2] * depth];
        const tone = p.lit(colour, [x, y + high, z], unit(normal), { shine, gain });
        // Polished metal mirrors the room in bright and dark bands.
        const band = 1 + metal * (1.1 * Math.exp(-(((t + 0.38) / 0.14) ** 2)) + 0.5 * Math.exp(-(((t - 0.62) / 0.1) ** 2)) - 0.45);
        return [hex(tone.map((part) => part * band + (band > 1.2 ? metal * 26 * (band - 1) : 0))), (t + 1) / 2];
      });
      const id = define(
        (key) =>
          `<linearGradient id="${key}" gradientUnits="userSpaceOnUse" x1="${n(sx - widest * size)}" y1="0" x2="${n(sx + widest * size)}" y2="0">${stopList(stops)}</linearGradient>`,
      );
      layer.push(`<path d="${d}"${attributes({ fill: `url(#${id})`, ...rest })}/>`);
      if (tilt(rimHeight) > 0 && rimRadius * size > 1) {
        const fill = open ? (inside ?? mix(colour, '#000', 0.72)) : hex(p.lit(colour, [x, y + rimHeight, z], [0, 1, 0], { gain }));
        p.ellipse(sx, point(0, rimHeight), rimRadius * size, rimDepth, fill, open ? { stroke: stops[3][0], 'stroke-width': 1.2 } : {});
      }
      return p;
    },

    ball(x, y, z, radius, colour, { metal = 0, shine = 0.5, gain = 1, ...rest } = {}) {
      const [sx, sy, size] = p.at(x, y, z);
      const forward = unit(minus(eye, [x, y, z]));
      const across = unit([-forward[2], 0, forward[0]]);
      const lamp = lamps.reduce(
        (best, one) => {
          const strength = one.power / (1 + (Math.hypot(...minus(one.at, [x, y, z])) / one.reach) ** 2);
          return strength > best.strength ? { strength, at: one.at } : best;
        },
        { strength: 0, at: [x - 1, y + 2, z - 1] },
      );
      const towards = unit(minus(lamp.at, [x, y, z]));
      const fx = clamp(0.5 + dot(towards, across) * 0.32, 0.12, 0.88);
      const fy = clamp(0.5 - towards[1] * 0.32, 0.12, 0.88);
      const tone = (normal, extra = 1) => hex(p.lit(colour, [x, y, z], unit(normal), { shine, gain }).map((part) => part * extra));
      const stops = [
        [metal ? mix(tone(towards), '#ffffff', 0.35 * metal) : tone(towards), 0],
        [tone(between(towards, forward, 0.5)), 0.28],
        [tone(forward, metal ? 0.72 : 1), 0.6],
        [tone(towards.map((part) => -part), metal ? 0.6 : 0.85), 0.9],
        [tone(across, metal ? 1.1 : 0.9), 1],
      ];
      const id = define((key) => `<radialGradient id="${key}" fx="${fx.toFixed(2)}" fy="${fy.toFixed(2)}" cx=".5" cy=".5" r=".52">${stopList(stops)}</radialGradient>`);
      return p.ellipse(sx, sy, radius * size, radius * size, `url(#${id})`, rest);
    },

    // Draws something flat at a place in the room. Inside, one unit is one
    // centimetre, y points down, and [0, 0] is the place itself.
    sprite(x, y, z, draw, { flip = false, size = 1, turned = 0, ...rest } = {}) {
      const [sx, sy, scale] = p.at(x, y, z);
      const k = (scale / 100) * size;
      return p.group({ transform: `translate(${n(sx)} ${n(sy)}) scale(${(flip ? -k : k).toFixed(4)} ${k.toFixed(4)})${turned ? ` rotate(${turned})` : ''}`, ...rest }, draw);
    },

    // Draws on a flat surface in the room, such as a picture on a wall. Inside,
    // the surface runs from [0, 0] at the first corner to [w, h] at the third.
    // Corners go top left, top right, bottom right, bottom left.
    on(corners, w, h, draw, rest = {}) {
      const [a, b, c, d] = corners.map((corner) => p.at(...corner));
      const ux = (b[0] - a[0] + c[0] - d[0]) / 2 / w;
      const uy = (b[1] - a[1] + c[1] - d[1]) / 2 / w;
      const vx = (d[0] - a[0] + c[0] - b[0]) / 2 / h;
      const vy = (d[1] - a[1] + c[1] - b[1]) / 2 / h;
      const mx = (a[0] + b[0] + c[0] + d[0]) / 4 - (ux * w + vx * h) / 2;
      const my = (a[1] + b[1] + c[1] + d[1]) / 4 - (uy * w + vy * h) / 2;
      const id = define((key) => `<clipPath id="${key}"><path d="${outline([a, b, c, d])}"/></clipPath>`);
      return p.group({ 'clip-path': `url(#${id})` }, () =>
        p.group({ transform: `matrix(${[ux, uy, vx, vy].map((part) => part.toFixed(4)).join(' ')} ${n(mx)} ${n(my)})`, ...rest }, draw),
      );
    },

    // A soft dark patch where something rests on the floor or a table.
    shadow(points, opacity = 0.55, blur = 8) {
      const drawn = inFront(points.map(toView)).map(toScreen);
      if (drawn.length > 2) p.path(outline(drawn), '#06040a', { opacity, filter: p.blur(blur) });
      return p;
    },
    footprint(x, z, w, d, opacity = 0.55, blur = 9, y = 0) {
      return p.shadow([[x - w / 2, y, z - d / 2], [x + w / 2, y, z - d / 2], [x + w / 2, y, z + d / 2], [x - w / 2, y, z + d / 2]], opacity, blur);
    },

    // ---- Flat drawing ----

    path(d, fill = 'none', rest = {}) {
      layer.push(`<path d="${d}"${attributes({ fill, ...rest })}/>`);
      return p;
    },
    line(d, stroke, width_ = 1, rest = {}) {
      return p.path(d, 'none', { stroke, 'stroke-width': width_, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', ...rest });
    },
    poly: (points, fill, rest) => p.path(outline(points), fill, rest),
    rect(x, y, w, h_, fill, rest = {}) {
      layer.push(`<rect${attributes({ x, y, width: w, height: h_, fill, ...rest })}/>`);
      return p;
    },
    ellipse(cx, cy, rx, ry, fill, rest = {}) {
      layer.push(`<ellipse${attributes({ cx, cy, rx, ry, fill, ...rest })}/>`);
      return p;
    },
    circle: (cx, cy, r, fill, rest) => p.ellipse(cx, cy, r, r, fill, rest),
    // Only for lettering that is part of the scenery. Clues are always repeated
    // as real text in the close-up.
    text(x, y, words, fill, size, rest = {}) {
      const safe = String(words).replace(/[&<>]/g, (sign) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[sign]);
      layer.push(`<text${attributes({ x, y, fill, 'font-size': size, 'font-family': 'Georgia, serif', 'text-anchor': 'middle', ...rest })}>${safe}</text>`);
      return p;
    },
    group(rest, draw) {
      const outer = layer;
      layer = [];
      draw(p);
      outer.push(`<g${attributes(rest)}>${layer.join('')}</g>`);
      layer = outer;
      return p;
    },
    clip(d, draw, rest = {}) {
      const id = define((key) => `<clipPath id="${key}"><path d="${d}"/></clipPath>`);
      return p.group({ 'clip-path': `url(#${id})`, ...rest }, draw);
    },
    raw(markup) {
      layer.push(markup);
      return p;
    },

    // Fills. Coordinates are fractions of the shape unless `user` is set.
    linear(stops, x1 = 0, y1 = 0, x2 = 0, y2 = 1, user = false) {
      return `url(#${define((key) => `<linearGradient id="${key}"${user ? ' gradientUnits="userSpaceOnUse"' : ''} x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stopList(stops)}</linearGradient>`)})`;
    },
    radial(stops, cx = 0.5, cy = 0.5, r = 0.5, fx = cx, fy = cy) {
      return `url(#${define((key) => `<radialGradient id="${key}" cx="${cx}" cy="${cy}" r="${r}" fx="${fx}" fy="${fy}">${stopList(stops)}</radialGradient>`)})`;
    },
    blur(size) {
      return `url(#${define((key) => `<filter id="${key}" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="${size}"/></filter>`)})`;
    },

    // Grain laid over a group: long streaks for wood, even flecks for stone or
    // plaster. Use it on whole groups, because each one costs a pass.
    texture(kind) {
      const { frequency, tint, strength } = {
        wood: { frequency: '.004 .13', tint: '.09 .04 .02', strength: 1.5 },
        plank: { frequency: '.13 .004', tint: '.09 .04 .02', strength: 1.5 },
        stone: { frequency: '.02 .03', tint: '.05 .05 .08', strength: 1.1 },
        cloth: { frequency: '.5 .5', tint: '.02 .01 .04', strength: 0.9 },
        metal: { frequency: '.3 .008', tint: '.04 .06 .09', strength: 0.8 },
      }[kind];
      const [r, g, b] = tint.split(' ');
      return `url(#${define(
        (key) =>
          `<filter id="${key}" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="${frequency}" numOctaves="3" seed="${seed}"/><feColorMatrix values="0 0 0 0 ${r} 0 0 0 0 ${g} 0 0 0 0 ${b} 0 ${strength} 0 0 -${(strength * 0.42).toFixed(2)}"/><feComposite in2="SourceGraphic" operator="in" result="grain"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="grain"/></feMerge></filter>`,
      )})`;
    },

    // Lamplight falling on whatever is already painted.
    glow(cx, cy, rx, ry, colour = '#ffb257', opacity = 0.6) {
      const fill = p.radial([[colour, 0, opacity], [colour, 0.35, opacity * 0.45], [colour, 1, 0]]);
      return p.ellipse(cx, cy, rx, ry, fill, { style: 'mix-blend-mode:screen' });
    },
    // A beam from a window or a lamp, softened at the edges.
    beam(points, colour, opacity = 0.25, blur = 14) {
      return p.path(outline(points), colour, { opacity, filter: p.blur(blur), style: 'mix-blend-mode:screen' });
    },
    // Darkens the corners and tints the shadows, to hold the eye in the middle.
    vignette(colour = '#07050c', opacity = 0.75, cx = 0.5, cy = 0.5) {
      const fill = p.radial([[colour, 0.35, 0], [colour, 0.72, opacity * 0.45], [colour, 1, opacity]], cx, cy, 0.78);
      return p.rect(0, 0, width, height, fill);
    },

    // The finished picture. Edges are roughened very slightly and the whole is
    // given a tooth, like gouache on board. The filter also crops it to the frame.
    finish({ title = '', background = '#0a0808', rough = 1.2, grain = 0.5 } = {}) {
      const paint = `<filter id="paint" filterUnits="userSpaceOnUse" x="0" y="0" width="${width}" height="${height}" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".04" numOctaves="2" seed="${seed}" result="drift"/><feDisplacementMap in="SourceGraphic" in2="drift" scale="${rough}" xChannelSelector="R" yChannelSelector="G" result="edges"/><feTurbulence type="fractalNoise" baseFrequency=".65" numOctaves="2" seed="${seed + 9}"/><feColorMatrix values="0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 ${grain * 2} 0 0 0 -${grain * 0.7}" result="tooth"/><feTurbulence type="fractalNoise" baseFrequency=".012 .02" numOctaves="3" seed="${seed + 4}"/><feColorMatrix values="1.4 0 0 0 -.2 1.4 0 0 0 -.2 1.4 0 0 0 -.2 0 0 0 0 .07" result="wash"/><feBlend in="wash" in2="edges" mode="soft-light" result="washed"/><feBlend in="tooth" in2="washed" mode="overlay"/>${background ? '' : '<feComposite in2="edges" operator="in"/>'}</filter>`;
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">${title ? `<title>${title}</title>` : ''}<defs>${paint}${defs.join('')}</defs><g filter="url(#paint)">${background ? `<rect width="${width}" height="${height}" fill="${background}"/>` : ''}${layer.join('')}</g></svg>`;
    },
  };
  return p;
}
