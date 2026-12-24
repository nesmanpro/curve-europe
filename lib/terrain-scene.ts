import * as THREE from "three";
import { Line2 } from "three/examples/jsm/lines/Line2.js";
import { LineGeometry } from "three/examples/jsm/lines/LineGeometry.js";
import { LineMaterial } from "three/examples/jsm/lines/LineMaterial.js";
import meta from "@/content/terrain.json";
import type { TrackPoint } from "./gpx";

// Colours go to the screen exactly as written, so they match the CSS tokens.
THREE.ColorManagement.enabled = false;

/** World units are kilometres: x east, z south, y up (heights exaggerated). */
const { n: N, sizeKm: SIZE, x0: X0, y0: Y0, span: SPAN } = meta;
const LIFT = 2.4;

let heightsPromise: Promise<Int16Array> | null = null;
const loadHeights = () =>
  (heightsPromise ??= fetch("/terrain/malaga.bin")
    .then((r) => { if (!r.ok) throw new Error(`Terrain ${r.status}`); return r.arrayBuffer(); })
    .then((b) => new Int16Array(b))
    .catch((e) => { heightsPromise = null; throw e; }));

const project = (lat: number, lon: number): [number, number] => {
  const mx = (lon + 180) / 360;
  const my = (1 - Math.asinh(Math.tan((lat * Math.PI) / 180)) / Math.PI) / 2;
  return [((mx - X0) / SPAN - 0.5) * SIZE, ((my - Y0) / SPAN - 0.5) * SIZE];
};

const smooth = (t: number) => t * t * (3 - 2 * t);
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

export type View = {
  /** 0 = the whole route from above, 1 = riding right behind the marker. */
  chase: number;
  /** Position along the route, 0..1. */
  progress: number;
  /** How much of the route is inked in. Follows progress when unset. */
  draw?: number;
  /** Extra rotation around the route in overview, radians. */
  orbit?: number;
};
export type Projected = { x: number; y: number; visible: boolean };

export class TerrainScene {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(38, 1, 0.05, 220);
  private heights!: Int16Array;
  private path: THREE.Vector3[] = [];
  private soft: THREE.Vector3[] = [];
  private lines: { line: Line2; mat: LineMaterial; px: number }[] = [];
  private drawn?: Line2;
  private center = new THREE.Vector3();
  private radius = 10;
  private haze = new THREE.Vector2(20, 60);
  private colors = { cLand: { value: new THREE.Color() }, cShade: { value: new THREE.Color() }, cContour: { value: new THREE.Color() }, cWater: { value: new THREE.Color() }, cSky: { value: new THREE.Color() } };
  private look = new THREE.Vector3();
  private view: View = { chase: 0, progress: 1 };
  private target: View = { chase: 0, progress: 1 };
  private raf = 0;
  private disposed = false;
  private visible = true;
  private settled = false;
  private size = { w: 1, h: 1 };
  private observers: (ResizeObserver | IntersectionObserver)[] = [];
  /** Where the route sits in the frame: shifts the overview sideways / up, in fractions of the view. */
  offset = { x: 0, y: 0 };
  onFrame?: (marker: Projected, view: View) => void;

  constructor(private canvas: HTMLCanvasElement, private opts: { damping?: boolean } = {}) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    this.renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  }

  async init(points: TrackPoint[]) {
    const heights = await loadHeights();
    if (this.disposed) return;
    this.heights = heights;
    this.buildLand();
    this.buildRoute(points);
    const ro = new ResizeObserver(() => this.resize());
    ro.observe(this.canvas);
    const io = new IntersectionObserver(([e]) => { this.visible = e.isIntersecting; if (this.visible) this.wake(); });
    io.observe(this.canvas);
    this.observers.push(ro, io);
    this.resize();
  }

  private heightAt(x: number, z: number) {
    const c = clamp((x / SIZE + 0.5) * (N - 1), 0, N - 1.001), r = clamp((z / SIZE + 0.5) * (N - 1), 0, N - 1.001);
    const i = Math.floor(c), j = Math.floor(r), u = c - i, v = r - j, h = this.heights;
    const m = (h[j * N + i] * (1 - u) + h[j * N + i + 1] * u) * (1 - v) + (h[(j + 1) * N + i] * (1 - u) + h[(j + 1) * N + i + 1] * u) * v;
    return (Math.max(0, m) / 1000) * LIFT;
  }

  private buildLand() {
    const step = window.innerWidth < 800 ? 2 : 1;
    const seg = Math.floor((N - 1) / step);
    const geo = new THREE.PlaneGeometry(SIZE, SIZE, seg, seg).rotateX(-Math.PI / 2);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) pos.setY(i, this.heightAt(pos.getX(i), pos.getZ(i)));
    geo.computeVertexNormals();

    // Heights as a texture so contours stay smooth between vertices.
    const tex = new THREE.DataTexture(Uint16Array.from(this.heights, (v) => THREE.DataUtils.toHalfFloat(v)), N, N, THREE.RedFormat, THREE.HalfFloatType);
    tex.magFilter = tex.minFilter = THREE.LinearFilter;
    tex.needsUpdate = true;

    const mat = new THREE.ShaderMaterial({
      uniforms: { uH: { value: tex }, uN: { value: N }, uHalf: { value: SIZE / 2 }, uHaze: { value: this.haze }, ...this.colors },
      vertexShader: /* glsl */ `
        varying vec2 vUv2; varying vec3 vN; varying vec3 vW; varying float vD;
        uniform float uHalf;
        void main() {
          vUv2 = position.xz / (uHalf * 2.) + .5;
          vN = normal; vW = position;
          vec4 mv = modelViewMatrix * vec4(position, 1.);
          vD = -mv.z;
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        varying vec2 vUv2; varying vec3 vN; varying vec3 vW; varying float vD;
        uniform sampler2D uH; uniform float uN; uniform float uHalf; uniform vec2 uHaze; uniform vec3 cLand, cShade, cContour, cWater, cSky;
        // Cubic B-spline lookup: rounds the grid out of the contour lines.
        float height(vec2 uv) {
          vec2 p = uv * (uN - 1.) ; vec2 i = floor(p), f = p - i;
          vec2 f2 = f * f, f3 = f2 * f;
          vec2 w0 = (1. - 3. * f + 3. * f2 - f3) / 6., w1 = (4. - 6. * f2 + 3. * f3) / 6., w3 = f3 / 6., w2 = 1. - w0 - w1 - w3;
          vec2 g0 = w0 + w1, g1 = w2 + w3;
          vec2 a = (i - .5 + w1 / g0) / uN, b = (i + 1.5 + w3 / g1) / uN;
          return g0.y * (g0.x * texture2D(uH, vec2(a.x, a.y)).r + g1.x * texture2D(uH, vec2(b.x, a.y)).r)
               + g1.y * (g0.x * texture2D(uH, vec2(a.x, b.y)).r + g1.x * texture2D(uH, vec2(b.x, b.y)).r);
        }
        float contour(float h, float every, float px) {
          float v = h / every, w = fwidth(v);
          float d = abs(fract(v - .5) - .5) / max(w, 1e-4);
          return (1. - smoothstep(px - .6, px + .6, d)) * (1. - smoothstep(.25, .6, w));
        }
        void main() {
          float h = height(vUv2);
          float light = dot(normalize(vN), normalize(vec3(-.55, .62, -.4)));
          vec3 land = mix(cShade, cLand, smoothstep(.40, .52, light));
          float line = contour(h, 100., .9) * .75;
          line = max(line, contour(h, 25., .45) * .32 * (1. - smoothstep(14., 34., vD)));
          land = mix(land, cContour, line);
          float shore = smoothstep(.1, .8, h);
          vec3 col = mix(cWater, land, shore);
          float edge = max(abs(vW.x), abs(vW.z)) / uHalf;
          float haze = max(smoothstep(.80, .985, edge), smoothstep(uHaze.x, uHaze.y, vD));
          gl_FragColor = vec4(mix(col, cSky, haze), 1.);
        }`,
    });
    this.scene.add(new THREE.Mesh(geo, mat));
  }

  private buildRoute(points: TrackPoint[]) {
    this.path = points.map(([lat, lon]) => { const [x, z] = project(lat, lon); return new THREE.Vector3(x, this.heightAt(x, z) + 0.045, z); });
    // A heavily averaged copy steers the camera, so switchbacks don't shake it.
    const W = 26, last = this.path.length - 1;
    this.soft = this.path.map((_, i) => {
      const v = new THREE.Vector3(); let n = 0;
      for (let k = Math.max(0, i - W); k <= Math.min(last, i + W); k++, n++) v.add(this.path[k]);
      return v.divideScalar(n);
    });
    const box = new THREE.Box3().setFromPoints(this.path);
    box.getCenter(this.center);
    this.radius = box.getSize(new THREE.Vector3()).length() / 2;

    const pos = this.path.flatMap((p) => [p.x, p.y, p.z]);
    const add = (px: number, order: number, opacity = 1) => {
      const geo = new LineGeometry(); geo.setPositions(pos);
      const mat = new LineMaterial({ linewidth: px, transparent: true, opacity, depthTest: false, depthWrite: false });
      const line = new Line2(geo, mat);
      line.renderOrder = order; line.frustumCulled = false;
      this.scene.add(line); this.lines.push({ line, mat, px });
      return line;
    };
    add(4, 1, 0.9);
    this.drawn = add(10, 2);
    this.recolor();
  }

  /** Takes the map colours from app/colors.css. */
  private recolor() {
    const css = getComputedStyle(document.documentElement), v = (n: string) => css.getPropertyValue(n).trim();
    this.colors.cLand.value.set(v("--land")); this.colors.cShade.value.set(v("--shade")); this.colors.cContour.value.set(v("--contour"));
    this.colors.cWater.value.set(v("--water")); this.colors.cSky.value.set(v("--sky"));
    this.renderer.setClearColor(v("--sky"));
    this.lines.forEach(({ mat }, i) => mat.color.set(v(i ? "--route" : "--bed")));
    this.wake();
  }

  private at(list: THREE.Vector3[], t: number, out: THREE.Vector3) {
    const f = clamp(t) * (list.length - 1), i = Math.min(Math.floor(f), list.length - 2);
    return out.copy(list[i]).lerp(list[i + 1], f - i);
  }

  private resize() {
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight;
    if (!w || !h) return;
    this.size = { w, h };
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    for (const { mat, px } of this.lines) { mat.resolution.set(w, h); mat.linewidth = px * clamp(w / 1100, 0.6, 1.15); }
    this.wake();
  }

  set(view: Partial<View>, instant = false) {
    Object.assign(this.target, view);
    if (instant) Object.assign(this.view, this.target);
    this.wake();
  }

  private wake() { this.settled = false; if (!this.raf && this.heights && !this.disposed) this.raf = requestAnimationFrame(this.frame); }

  private tmp = { a: new THREE.Vector3(), b: new THREE.Vector3(), c: new THREE.Vector3(), d: new THREE.Vector3(), m: new THREE.Vector3(), h: new THREE.Vector2() };

  private frame = () => {
    this.raf = 0;
    if (!this.visible) return;
    const k = this.opts.damping === false ? 1 : 0.14;
    let moving = false;
    for (const key of ["chase", "progress", "draw", "orbit"] as const) {
      if (key === "draw" && this.target.draw === undefined) { this.view.draw = undefined; continue; }
      const to = this.target[key] ?? 0, from = this.view[key] ?? 0, d = to - from;
      if (Math.abs(d) > 1e-5) { this.view[key] = from + d * k; moving = true; } else this.view[key] = to;
    }
    this.pose();
    this.renderer.render(this.scene, this.camera);
    const m = this.tmp.m.clone().project(this.camera);
    this.onFrame?.({ x: ((m.x + 1) / 2) * this.size.w, y: ((1 - m.y) / 2) * this.size.h, visible: m.z < 1 }, this.view);
    if (moving || !this.settled) { this.settled = !moving; this.raf = requestAnimationFrame(this.frame); }
  };

  private pose() {
    const { a, b, c, d, m } = this.tmp, { chase, progress, orbit = 0 } = this.view, cam = this.camera;
    this.at(this.path, progress, m);
    if (this.drawn) this.drawn.geometry.instanceCount = Math.max(0, Math.round((this.view.draw ?? progress) * (this.path.length - 1)));

    // Overview: from over the sea, looking inland.
    const portrait = cam.aspect < 1 ? 1 / Math.pow(cam.aspect, 0.8) : 1;
    const dist = (this.radius / Math.tan((cam.fov * Math.PI) / 360)) * 1.12 * portrait, az = 0.28 + orbit, el = 0.56;
    a.set(this.center.x + Math.sin(az) * Math.cos(el) * dist, this.center.y + Math.sin(el) * dist, this.center.z + Math.cos(az) * Math.cos(el) * dist);

    // Chase: behind and above the rider, on the averaged line.
    const back = 5.2 * Math.min(portrait, 1.5), up = 2.5 * Math.min(portrait, 1.5);
    this.at(this.soft, progress, b);
    this.at(this.soft, Math.min(1, progress + 0.05), c);
    this.at(this.soft, Math.max(0, progress - 0.05), d);
    c.sub(d).setY(0);
    if (c.lengthSq() < 1e-6) c.set(0, 0, -1);
    c.normalize();
    d.copy(b).addScaledVector(c, -back); d.y = Math.max(m.y, this.heightAt(d.x, d.z)) + up;

    const e = smooth(clamp(chase));
    cam.position.copy(a).lerp(d, e);
    this.haze.set(dist * 1.12, dist * 1.75).lerp(this.tmp.h.set(16, 44), e);
    this.look.copy(this.center).lerp(b.addScaledVector(c, 1.1), e);
    cam.lookAt(this.look);
    const { w, h } = this.size;
    cam.setViewOffset(w, h, -this.offset.x * w * (1 - e), -this.offset.y * h * (1 - e), w, h);
    cam.updateMatrixWorld();
  }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    this.observers.forEach((o) => o.disconnect());
    this.scene.traverse((o) => {
      const mesh = o as THREE.Mesh;
      mesh.geometry?.dispose();
      const mat = mesh.material as THREE.ShaderMaterial | undefined;
      mat?.uniforms?.uH?.value?.dispose?.();
      mat?.dispose?.();
    });
    this.renderer.dispose();
  }
}
