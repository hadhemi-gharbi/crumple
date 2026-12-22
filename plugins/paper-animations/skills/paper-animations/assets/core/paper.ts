import { getFontEmbedCSS, toCanvas } from 'html-to-image';
import { getRenderer, Mesh, type Drawable, type Renderer } from './renderer';

type Vec3 = [number, number, number];
interface Fold { n: Vec3; d: number; start: number; }

const FOLDS = 26;
const CRUMPLE_END = 1.25;
const FLIGHT = 0.72;
const DURATION = CRUMPLE_END + FLIGHT;
const REWIND_SPEED = 1.5;

const clamp = (x: number): number => Math.min(1, Math.max(0, x));
const smooth = (a: number, b: number, x: number): number => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

let fontCss: Promise<string> | undefined;
/** Prépare le moteur et les polices une seule fois : le clic reste ainsi rapide. */
export const warmUp = (node: HTMLElement): Promise<string> => {
  getRenderer();
  return (fontCss ??= getFontEmbedCSS(node).catch(() => ''));
};

/** Une carte HTML qui se froisse comme une feuille de papier, dans les deux sens. */
export class PaperSheet {
  private t = 0;
  private dir: 1 | -1 = 1;
  private busy = false;
  private alive = true;
  /** Profondeur des plis qui restent après une annulation. */
  private worn = 0;
  private width = 0;
  private height = 0;
  private folds: Fold[] = [];
  private jitter: Vec3[] = [];
  private radius = 1;
  private sheet?: Drawable;
  private target: () => Element | null = () => null;
  private done: (active: boolean) => void = () => {};
  private readonly creases = document.createElement('canvas');

  private readonly box: HTMLElement;
  private readonly inner: HTMLElement;
  private readonly back: Vec3;

  constructor(box: HTMLElement, inner: HTMLElement, back: Vec3) {
    this.box = box;
    this.inner = inner;
    this.back = back;
    Object.assign(this.creases.style, { position: 'absolute', inset: '0', width: '100%', height: '100%', pointerEvents: 'none' });
    this.creases.setAttribute('aria-hidden', 'true');
  }

  play(active: boolean, target: () => Element | null, done: (active: boolean) => void): void {
    this.dir = active ? 1 : -1;
    this.target = target;
    this.done = done;
    if (this.busy) return; // déjà en mouvement : il repart simplement dans l'autre sens
    const renderer = getRenderer();
    if (!renderer || matchMedia('(prefers-reduced-motion: reduce)').matches) { this.fade(); return; }
    this.busy = true;
    if (this.t > 0) { renderer.start(this.tick); return; }
    void this.capture(renderer).then(
      () => {
        if (!this.alive) return;
        this.inner.style.visibility = 'hidden';
        this.creases.remove();
        renderer.start(this.tick);
      },
      () => { this.busy = false; if (this.alive) this.fade(); }, // capture impossible (image protégée, par exemple)
    );
  }

  destroy(): void {
    this.alive = false;
    const renderer = getRenderer();
    renderer?.stop(this.tick);
    this.release(renderer);
    this.creases.remove();
    this.inner.style.visibility = '';
    this.inner.style.opacity = '';
  }

  private release(renderer: Renderer | null): void {
    if (this.sheet) { this.sheet.mesh.dispose(); renderer?.gl.deleteTexture(this.sheet.texture); this.sheet = undefined; }
  }

  private fade(): void {
    const active = this.dir > 0;
    this.inner.style.visibility = '';
    this.inner.style.transition = 'opacity 200ms ease-out';
    this.inner.style.opacity = active ? '0' : '1';
    setTimeout(() => this.alive && this.done(active), 200);
  }

  private async capture(renderer: Renderer): Promise<void> {
    const image = await toCanvas(this.inner, {
      pixelRatio: Math.min(2, devicePixelRatio || 1),
      fontEmbedCSS: await warmUp(this.inner),
    });
    if (!this.alive) return;
    const width = this.inner.offsetWidth, height = this.inner.offsetHeight;
    const cell = Math.max(4, Math.sqrt((width * height) / 4000));
    this.release(renderer);
    this.sheet = { mesh: new Mesh(renderer.gl, Math.ceil(width / cell), Math.ceil(height / cell)), texture: renderer.texture(image), back: this.back };
    if (width !== this.width || height !== this.height) { this.width = width; this.height = height; this.plan(); }
  }

  /** Chaque pli est une symétrie par un plan : le papier ne s'étire donc jamais. */
  private plan(): void {
    const { uv } = this.sheet!.mesh;
    const points: Vec3[] = [];
    for (let i = 0; i < uv.length; i += 2) points.push([(uv[i] - 0.5) * this.width, (uv[i + 1] - 0.5) * this.height, 0]);
    const minRadius = Math.sqrt(this.width * this.height) * 0.1;
    this.folds = [];
    for (let k = 0; k < FOLDS; k++) {
      let n: Vec3;
      if (k % 2) n = this.folds[k - 1].n.map((x) => -x) as Vec3;
      else {
        const a = Math.random() * Math.PI * 2, z = (Math.random() - 0.5) * 1.5, l = Math.hypot(1, z);
        n = [Math.cos(a) / l, Math.sin(a) / l, z / l];
      }
      const reach = points.reduce((m, p) => Math.max(m, p[0] * n[0] + p[1] * n[1] + p[2] * n[2]), 0);
      const d = Math.max(reach * (0.55 + Math.random() * 0.15), minRadius);
      this.folds.push({ n, d, start: k * 0.034 });
      for (const p of points) {
        const over = p[0] * n[0] + p[1] * n[1] + p[2] * n[2] - d;
        if (over > 0) for (let j = 0; j < 3; j++) p[j] -= 2 * over * n[j];
      }
    }
    this.radius = points.reduce((m, p) => Math.max(m, Math.hypot(...p)), 1);
    this.jitter = points.map(() => [Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5]);
  }

  private readonly tick = (dt: number): boolean => {
    const renderer = getRenderer()!;
    this.t += this.dir * dt * (this.dir < 0 ? REWIND_SPEED : 1);
    if (this.t > 0.5 && this.dir > 0 && this.t - dt <= 0.5) this.worn = Math.min(0.14, this.worn + 0.07);

    if (this.dir < 0 && this.t <= 0) {
      this.t = 0;
      this.busy = false;
      if (this.worn) {
        this.pose(0, 0, 0, 1);
        renderer.bake(this.sheet!, this.width, this.height, this.creases);
        this.box.append(this.creases);
      }
      this.inner.style.visibility = '';
      this.release(renderer);
      this.done(false);
      return false;
    }
    if (this.dir > 0 && this.t >= DURATION) {
      this.t = DURATION;
      this.busy = false;
      this.done(true);
      return false;
    }

    const home = this.box.getBoundingClientRect();
    const x = home.left + this.width / 2, y = home.top + this.height / 2;
    const bin = this.target()?.getBoundingClientRect();
    const goalX = bin ? bin.left + bin.width / 2 : x;
    const rim = bin ? bin.top + bin.height * 0.27 : innerHeight + 80;
    const flight = clamp((this.t - CRUMPLE_END) / FLIGHT);
    const size = bin ? Math.min(1, (bin.width * 0.34) / this.radius) : 1;
    const ball = this.radius * size;
    const dropY = rim + ball * 1.3 - y;
    const arc = Math.min(-160, dropY - 150) * 3.2;
    this.pose(flight * (goalX - x), dropY * flight * flight + arc * flight * (1 - flight), flight, 1 + (size - 1) * flight);
    renderer.draw(this.sheet!, {
      x, y,
      lift: smooth(0, 0.25, this.t) * (1 - smooth(0.2, 0.8, flight)),
      clipBelow: flight > 0.5 ? rim : undefined,
    });
    return true;
  };

  private pose(offsetX: number, offsetY: number, flight: number, scale: number): void {
    const { mesh } = this.sheet!;
    const { pos, crease, uv } = mesh;
    const crumple = smooth(0, 1.2, this.t);
    const flat = 1 - smooth(0, 0.25, this.t); // au départ et au retour, la feuille colle à la carte HTML
    const spin = flight * 7 + crumple * 0.5, c = Math.cos(spin), s = Math.sin(spin);
    const amount = this.folds.map((f) => Math.max(this.worn, 1 - (1 - clamp((this.t - f.start) / 0.42)) ** 3));
    for (let i = 0; i < uv.length / 2; i++) {
      const x0 = (uv[i * 2] - 0.5) * this.width, y0 = (uv[i * 2 + 1] - 0.5) * this.height;
      let x = x0, y = y0, z = 0;
      for (let k = 0; k < FOLDS; k++) {
        const { n, d } = this.folds[k];
        const over = x * n[0] + y * n[1] + z * n[2] - d;
        if (over > 0) { const q = 2 * over * amount[k]; x -= q * n[0]; y -= q * n[1]; z -= q * n[2]; }
      }
      const j = this.jitter[i], w = crumple * 5;
      x += j[0] * w; y += j[1] * w; z += j[2] * w;
      const rx = (x * c - y * s) * scale, ry = (x * s + y * c) * scale, rz = z * scale;
      const o = i * 3;
      crease[o] = rx; crease[o + 1] = ry; crease[o + 2] = rz;
      pos[o] = rx + (x0 - rx) * flat + offsetX;
      pos[o + 1] = ry + (y0 - ry) * flat + offsetY;
      pos[o + 2] = rz * (1 - flat) + crumple * 40 * (1 - flight);
    }
  }
}
