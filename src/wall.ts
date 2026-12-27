// A wall of glazed zellige, built from eight-pointed stars and drawn by the graphics card.
// Every tile leans a little its own way, the way hand-cut tiles do, so each one catches the light differently.
export type Tone = 'calm' | 'stop' | 'check' | 'unknown'
type RGB = [number, number, number]
// Each glaze is a deep and a bright shade of one colour.
const glazes: Record<Tone, [RGB, RGB]> = {
  calm: [
    [0.002, 0.012, 0.085],
    [0.012, 0.1, 0.72],
  ],
  stop: [
    [0.05, 0.002, 0.004],
    [0.55, 0.018, 0.02],
  ],
  check: [
    [0.06, 0.018, 0.001],
    [0.6, 0.2, 0.006],
  ],
  unknown: [
    [0.007, 0.01, 0.015],
    [0.12, 0.16, 0.22],
  ],
}
const vertex = `#version 300 es
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(p * 2. - 1., 0., 1.);
}`
const fragment = `#version 300 es
precision highp float;
out vec4 color;
uniform vec2 size, light, origin;
uniform float cell, wave, night;
uniform vec3 deepA, brightA, deepB, brightB;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float box(vec2 p, float r) {
  vec2 d = abs(p) - r;
  return length(max(d, 0.)) + min(max(d.x, d.y), 0.);
}
const mat2 turn = mat2(.70710678, .70710678, -.70710678, .70710678);
// Two squares, one turned by an eighth, make the star.
float star(vec2 p, float r) { return min(box(p, r), box(turn * p, r)); }

// Signed distance to the nearest joint, and the tile the point is on.
float tile(vec2 p, out vec2 id, out float kind) {
  vec2 c = floor(p + .5), f = p - c;
  float outer = star(f, .35355), inner = star(f, .2);
  if (inner < 0.) { id = c + .37; kind = 2.; return -inner; }
  if (outer < 0.) {
    // The ring around the small star is cut into eight petals.
    float petal = floor(atan(f.y, f.x) * 1.2732395);
    vec2 a = vec2(cos(petal * .78539816), sin(petal * .78539816));
    float side = min(abs(f.x * a.y - f.y * a.x), abs(dot(f, turn * vec2(-a.y, a.x))));
    id = c * 9. + petal + 3.1; kind = 1.;
    return min(min(-outer, inner), side);
  }
  // Between four stars: a small star and the four arms around it.
  vec2 g = p - floor(p) - .5;
  float knot = star(g, .085);
  kind = 0.;
  if (knot < 0.) { id = floor(p) * 5. + 2.9; kind = 3.; return -knot; }
  float arm = abs(g.x) > abs(g.y) ? (g.x > 0. ? 1. : 2.) : (g.y > 0. ? 3. : 4.);
  id = floor(p) * 5. + arm + .71;
  return min(min(outer, knot), abs(abs(g.x) - abs(g.y)) * .70710678);
}
// What the glaze reflects: a dark room with one tall window and a dimmer one.
float room(vec3 r) {
  float tall = smoothstep(.2, .06, abs(r.x * .86 + r.y * .5 - .3)) * smoothstep(-.35, .25, r.y);
  float dim = smoothstep(.2, .0, abs(r.x * .9 - r.y * .35 + .52));
  return tall + dim * .22;
}
vec3 shade(vec2 frag) {
  vec2 p = (frag - size * vec2(.5, 1.)) / cell;
  vec2 id, other;
  float kind, k;
  float d = tile(p, id, kind);
  // The glaze is thick at the middle of a tile and rolls off close to its edge.
  vec2 e = vec2(.003, 0.);
  #define H(q) smoothstep(0., .026, tile(q, other, k) - .005)
  vec2 slope = vec2(H(p + e.xy) - H(p - e.xy), H(p + e.yx) - H(p - e.yx)) * 1.1;
  float h1 = hash(id), h2 = hash(id + 7.7), h3 = hash(id + 3.3);
  vec2 lean = (vec2(h1, h2) - .5) * .34;
  // A slight ripple in the surface, as a kiln leaves it.
  vec2 ripple = .016 * vec2(sin(p.y * 13. + h1 * 40.) + sin(p.x * 7. + h3 * 30.), cos(p.x * 15. + h2 * 40.));
  vec3 n = normalize(vec3(-slope + lean + ripple, 1.));

  vec2 lp = (light - size * vec2(.5, 1.)) / cell;
  vec3 toLight = normalize(vec3(lp - p, 1.9));
  vec3 view = normalize(vec3((size * .5 - frag) / size.y * .9, 1.6));
  vec3 halfway = normalize(toLight + view);
  float diffuse = max(dot(n, toLight), 0.);
  float facing = max(dot(n, halfway), 0.);
  float falloff = 1. / (1. + .16 * dot(lp - p, lp - p));

  // The new glaze spreads from the button that was pressed. Each tile goes dark, then lights up in its new colour.
  vec2 centre = kind < .5 || kind > 2.5 ? floor(p) + .5 : floor(p + .5);
  float reach = distance(centre, (origin - size * vec2(.5, 1.)) / cell) + h3 * 1.1;
  float turned = smoothstep(0., 1.3, wave - reach);
  vec3 deep = turned < .5 ? deepA : deepB, bright = turned < .5 ? brightA : brightB;
  float dip = abs(turned * 2. - 1.);
  float flash = turned > .5 ? (1. - turned) * 2. : 0.;

  float tone = kind < .5 ? .07 + h3 * .2 : kind < 1.5 ? .22 + h3 * .5 : .75 + h3 * .25;
  vec3 body = mix(deep, bright, tone);
  vec3 c = body * (.2 + 2.1 * diffuse * falloff);
  vec3 sky = mix(bright * 1.6, vec3(.8, .9, 1.), .22);
  c += sky * room(reflect(-view, n)) * (.05 + .75 * falloff);
  c += vec3(.95, .97, 1.) * pow(facing, 420.) * falloff * 1.5;
  c += bright * pow(facing, 26.) * falloff * .55;
  c = c * dip + bright * flash * .7;
  // Joints
  float aa = 1.4 / cell;
  c = mix(deep * .12, c, smoothstep(.005 - aa, .005 + aa, d));
  return c * mix(1., .7, night);
}
void main() {
  vec2 frag = gl_FragCoord.xy;
  vec3 c = (shade(frag + vec2(.25, -.25)) + shade(frag + vec2(-.25, .25))) * .5;
  c = c / (1. + max(max(c.r, c.g), c.b) * .28);
  c = pow(c, vec3(1. / 2.2));
  // A little noise keeps the dark gradients from banding.
  c += (hash(frag * .71) - .5) / 255.;
  color = vec4(c, 1.);
}`
const names = [
  'size',
  'light',
  'origin',
  'cell',
  'wave',
  'night',
  'deepA',
  'brightA',
  'deepB',
  'brightB',
] as const

let current: Tone = 'calm'
let change: ((next: Tone, from?: DOMRect) => void) | undefined
// Ask the wall for another glaze. With a starting point, it spreads from there.
export function glaze(next: Tone, from?: DOMRect) {
  if (change) change(next, from)
  else current = next
}
export function mountWall(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'low-power' })
  if (!gl) return
  const program = gl.createProgram()
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return console.warn(gl.getProgramInfoLog(program))
  gl.useProgram(program)
  gl.bindVertexArray(gl.createVertexArray())
  const at = Object.fromEntries(names.map((name) => [name, gl.getUniformLocation(program, name)])) as Record<
    (typeof names)[number],
    WebGLUniformLocation
  >
  const still = matchMedia('(prefers-reduced-motion: reduce)')
  let before = current
  let frame = 0
  let last = 0
  let scale = 1
  let wave = 99
  let origin = [0, 0]
  // The light rests high on the wall and leans toward the pointer. The wall is mirrored for a page read from the right.
  const mirrored = () => document.documentElement.dir === 'rtl'
  const across = (x: number, box: DOMRect) => {
    const share = (x - box.left) / box.width
    return mirrored() ? 1 - share : share
  }
  const rest = [0.72, 0.74]
  const light = [...rest]
  const aim = [...rest]

  function draw(now: number) {
    frame = 0
    const step = Math.min((now - last) / 1000, 0.05)
    last = now
    const ease = 1 - Math.exp(-step * 5)
    for (const i of [0, 1]) light[i] += (aim[i] - light[i]) * ease
    const { width, height } = canvas
    const cell = Math.min(Math.max(width / scale / 7.5, 104), 200) * scale
    const far = Math.hypot(width, height) / cell + 2
    if (wave < far) wave += step * (5 + wave * 1.2)
    gl!.viewport(0, 0, width, height)
    gl!.uniform2f(at.size, width, height)
    gl!.uniform2f(at.light, light[0] * width, light[1] * height)
    gl!.uniform2f(at.origin, origin[0] * width, origin[1] * height)
    gl!.uniform1f(at.cell, cell)
    gl!.uniform1f(at.wave, wave)
    gl!.uniform1f(at.night, document.documentElement.dataset.theme === 'night' ? 1 : 0)
    gl!.uniform3fv(at.deepA, glazes[before][0])
    gl!.uniform3fv(at.brightA, glazes[before][1])
    gl!.uniform3fv(at.deepB, glazes[current][0])
    gl!.uniform3fv(at.brightB, glazes[current][1])
    gl!.drawArrays(gl!.TRIANGLES, 0, 3)
    // Draw again only while something is still moving.
    if (wave < far || Math.hypot(aim[0] - light[0], aim[1] - light[1]) > 0.002) ask()
  }
  function ask() {
    if (!frame) {
      if (!last || performance.now() - last > 100) last = performance.now() - 16
      frame = requestAnimationFrame(draw)
    }
  }
  function fit() {
    scale = Math.min(devicePixelRatio, 1.5)
    canvas.width = Math.max(1, Math.round(canvas.clientWidth * scale))
    canvas.height = Math.max(1, Math.round(canvas.clientHeight * scale))
    if (frame) cancelAnimationFrame(frame)
    frame = 0
    draw(performance.now())
  }
  function follow(event: PointerEvent) {
    // Nothing to light while the page covers the wall.
    if (still.matches || event.pointerType !== 'mouse' || scrollY > innerHeight) return
    const box = canvas.getBoundingClientRect()
    aim[0] = (rest[0] + across(event.clientX, box)) / 2
    aim[1] = (rest[1] + 1 - (event.clientY - box.top) / box.height) / 2
    ask()
  }
  change = (next, from) => {
    if (next === current) return
    before = current
    current = next
    const box = canvas.getBoundingClientRect()
    wave = from && !still.matches ? 0 : 99
    if (from)
      origin = [
        across(from.left + from.width / 2, box),
        1 - (from.top + from.height / 2 - box.top) / box.height,
      ]
    ask()
  }
  const sizes = new ResizeObserver(fit)
  sizes.observe(canvas)
  const theme = new MutationObserver(ask)
  theme.observe(document.documentElement, { attributeFilter: ['data-theme'] })
  addEventListener('pointermove', follow, { passive: true })
  return () => {
    change = undefined
    cancelAnimationFrame(frame)
    sizes.disconnect()
    theme.disconnect()
    removeEventListener('pointermove', follow)
  }
}
