/** Un seul canvas WebGL, partagé par toutes les cartes et posé au-dessus de la page. */

const VERTEX = `#version 300 es
layout(location=0) in vec3 pos;     // position affichée
layout(location=1) in vec2 uv;
layout(location=2) in vec3 crease;  // position plissée, qui sert à la lumière
uniform vec2 res, center, offset;
uniform float shadow, lift, bake;
out vec2 vUv; out vec3 vCrease;
void main() {
  vUv = uv; vCrease = crease;
  if (bake > 0.) { gl_Position = vec4(uv.x * 2. - 1., 1. - uv.y * 2., 0., 1.); return; }
  vec3 w = pos;
  if (shadow > 0.) { w.xy += offset * (max(w.z, -20.) + 34.) * .55 * lift; w.z = 0.; }
  float f = 1500. / max(200., 1500. - w.z);
  vec2 s = center + w.xy * f;
  gl_Position = vec4(s.x / res.x * 2. - 1., 1. - s.y / res.y * 2., clamp(-w.z / 3000., -.99, .99), 1.);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
in vec2 vUv; in vec3 vCrease; out vec4 color;
uniform sampler2D card; uniform float shadow, bake; uniform vec3 back;
void main() {
  vec4 c = texture(card, vUv);
  if (c.a < .03) discard;
  if (shadow > 0.) { color = vec4(0., 0., 0., shadow * c.a); return; }
  vec3 n = normalize(cross(dFdx(vCrease), dFdy(vCrease)));
  if (n.z < 0.) n = -n;
  vec3 light = normalize(vec3(-.45, -.6, .85));
  float k = mix(.42, 1., max(dot(n, light), 0.) / light.z);
  if (bake > 0.) { color = k < 1. ? vec4(0., 0., 0., (1. - k) * c.a) : vec4(vec3(min(.5, k - 1.) * c.a), min(.5, k - 1.) * c.a); return; }
  if (gl_FrontFacing) c = vec4(back, 1.) * c.a;
  color = vec4(min(c.rgb * min(k, 1.22), vec3(c.a)), c.a);
}`;

const UNIFORMS = ['res', 'center', 'offset', 'shadow', 'lift', 'bake', 'back'] as const;

export interface Drawable {
  readonly mesh: Mesh;
  readonly texture: WebGLTexture;
  readonly back: readonly [number, number, number];
}

export interface Placement {
  x: number;
  y: number;
  /** 0 = posée à plat, 1 = en l'air */
  lift: number;
  /** Rien n'est dessiné sous cette ligne : la boule disparaît derrière le bord de la corbeille. */
  clipBelow?: number;
}

export class Mesh {
  readonly pos: Float32Array;
  readonly crease: Float32Array;
  readonly uv: Float32Array;
  private readonly vao: WebGLVertexArrayObject;
  private readonly buffers: WebGLBuffer[];
  private readonly count: number;

  private readonly gl: WebGL2RenderingContext;

  constructor(gl: WebGL2RenderingContext, cols: number, rows: number) {
    this.gl = gl;
    const uv: number[] = [];
    const index: number[] = [];
    for (let y = 0; y <= rows; y++) for (let x = 0; x <= cols; x++) uv.push(x / cols, y / rows);
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const a = y * (cols + 1) + x, b = a + 1, c = a + cols + 1, d = c + 1;
        if ((x + y) % 2) index.push(a, b, c, b, d, c);
        else index.push(a, b, d, a, d, c);
      }
    }
    this.uv = new Float32Array(uv);
    this.pos = new Float32Array((uv.length / 2) * 3);
    this.crease = new Float32Array(this.pos.length);
    this.count = index.length;
    this.vao = gl.createVertexArray()!;
    gl.bindVertexArray(this.vao);
    this.buffers = [this.pos, this.uv, this.crease].map((data, i) => {
      const buffer = gl.createBuffer()!;
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, data as BufferSource, i === 1 ? gl.STATIC_DRAW : gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, i === 1 ? 2 : 3, gl.FLOAT, false, 0, 0);
      return buffer;
    });
    const elements = gl.createBuffer()!;
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, elements);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(index), gl.STATIC_DRAW);
    this.buffers.push(elements);
    gl.bindVertexArray(null);
  }

  upload(): void {
    const { gl } = this;
    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buffers[0]);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.pos as BufferSource);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buffers[2]);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.crease as BufferSource);
  }

  draw(): void { this.gl.drawElements(this.gl.TRIANGLES, this.count, this.gl.UNSIGNED_SHORT, 0); }

  dispose(): void {
    this.buffers.forEach((b) => this.gl.deleteBuffer(b));
    this.gl.deleteVertexArray(this.vao);
  }
}

type Tick = (dt: number) => boolean; // false = terminé

export class Renderer {
  readonly gl: WebGL2RenderingContext;
  private readonly canvas = document.createElement('canvas');
  private readonly u = {} as Record<(typeof UNIFORMS)[number], WebGLUniformLocation | null>;
  private readonly ticks = new Set<Tick>();
  private last = 0;
  private dpr = 1;

  constructor() {
    const gl = this.canvas.getContext('webgl2', { alpha: true, antialias: true, stencil: true });
    if (!gl) throw new Error('WebGL 2 indisponible');
    this.gl = gl;
    Object.assign(this.canvas.style, { position: 'fixed', inset: '0', width: '100%', height: '100%', zIndex: '2147483000', pointerEvents: 'none', display: 'none' });
    this.canvas.setAttribute('aria-hidden', 'true');
    document.body.append(this.canvas);

    const program = gl.createProgram()!;
    for (const [kind, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
      const shader = gl.createShader(kind)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) ?? 'shader');
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    gl.useProgram(program);
    for (const name of UNIFORMS) this.u[name] = gl.getUniformLocation(program, name);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthFunc(gl.LEQUAL);
  }

  texture(image: HTMLCanvasElement): WebGLTexture {
    const { gl } = this;
    const texture = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return texture;
  }

  /** La boucle ne tourne que lorsqu'une carte bouge. */
  start(tick: Tick): void {
    this.ticks.add(tick);
    if (this.ticks.size > 1) return;
    this.last = performance.now();
    this.canvas.style.display = 'block';
    requestAnimationFrame(this.frame);
  }

  stop(tick: Tick): void { this.ticks.delete(tick); }

  private readonly frame = (now: number): void => {
    const { gl, canvas } = this;
    const dt = Math.min(0.05, Math.max(0, (now - this.last) / 1000));
    this.last = now;
    this.dpr = Math.min(2, devicePixelRatio || 1);
    const w = Math.round(innerWidth * this.dpr), h = Math.round(innerHeight * this.dpr);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    gl.viewport(0, 0, w, h);
    gl.clear(gl.COLOR_BUFFER_BIT);
    for (const tick of [...this.ticks]) if (!tick(dt)) this.ticks.delete(tick);
    if (this.ticks.size) requestAnimationFrame(this.frame);
    else canvas.style.display = 'none';
  };

  draw(sheet: Drawable, at: Placement): void {
    const { gl, u } = this;
    sheet.mesh.upload();
    gl.bindTexture(gl.TEXTURE_2D, sheet.texture);
    gl.uniform2f(u.res, innerWidth, innerHeight);
    gl.uniform2f(u.center, at.x, at.y);
    gl.uniform3fv(u.back, sheet.back as unknown as number[]);
    gl.uniform1f(u.bake, 0);
    gl.uniform1f(u.lift, at.lift);
    if (at.clipBelow !== undefined) {
      const y = Math.round((innerHeight - at.clipBelow) * this.dpr);
      gl.enable(gl.SCISSOR_TEST);
      gl.scissor(0, y, this.canvas.width, Math.max(0, this.canvas.height - y));
    }
    // Ombre douce : plusieurs passes légères et décalées, le stencil évite les superpositions.
    const passes = 9;
    gl.disable(gl.DEPTH_TEST);
    gl.enable(gl.STENCIL_TEST);
    gl.stencilFunc(gl.EQUAL, 0, 255);
    gl.stencilOp(gl.KEEP, gl.KEEP, gl.INCR);
    gl.uniform1f(u.shadow, (0.32 * at.lift + 0.001) / passes);
    for (let i = 0; i < passes; i++) {
      const r = Math.sqrt(i / passes) * 0.42;
      gl.clear(gl.STENCIL_BUFFER_BIT);
      gl.uniform2f(u.offset, 0.55 + Math.cos(i * 2.4) * r, 0.85 + Math.sin(i * 2.4) * r);
      sheet.mesh.draw();
    }
    gl.disable(gl.STENCIL_TEST);
    gl.enable(gl.DEPTH_TEST);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.uniform1f(u.shadow, 0);
    sheet.mesh.draw();
    gl.disable(gl.SCISSOR_TEST);
  }

  /** Dessine seulement la lumière des plis, pour la reposer sur la vraie carte HTML. */
  bake(sheet: Drawable, width: number, height: number, into: HTMLCanvasElement): void {
    const { gl, u } = this;
    const dpr = Math.min(2, devicePixelRatio || 1);
    const w = Math.min(this.canvas.width, Math.round(width * dpr)), h = Math.min(this.canvas.height, Math.round(height * dpr));
    sheet.mesh.upload();
    gl.bindTexture(gl.TEXTURE_2D, sheet.texture);
    gl.disable(gl.DEPTH_TEST);
    gl.viewport(0, 0, w, h);
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(0, 0, w, h);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1f(u.shadow, 0);
    gl.uniform1f(u.bake, 1);
    sheet.mesh.draw();
    into.width = w;
    into.height = h;
    into.getContext('2d')!.drawImage(this.canvas, 0, this.canvas.height - h, w, h, 0, 0, w, h);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.disable(gl.SCISSOR_TEST);
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
  }
}

let shared: Renderer | null | undefined;
/** null si le navigateur n'a pas WebGL 2. */
export function getRenderer(): Renderer | null {
  if (shared === undefined) {
    try { shared = new Renderer(); } catch { shared = null; }
  }
  return shared;
}
