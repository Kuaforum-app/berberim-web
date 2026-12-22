import { FRAG_SRC, VERT_SRC } from './ipekShader';

export type Kare = {
  kaynak: number;
  hedef: number;
  kaynakBoy: [number, number];
  hedefBoy: [number, number];
  kaynakOdak: [number, number];
  hedefOdak: [number, number];
  kaynakBant: [number, number];
  hedefBant: [number, number];
  ilerleme: number;
  yon: number;
  tohum: number;
  acilis: number;
  bant: number;
  bantOrani: number;
  zaman: number;
  salinim: number;
  iz: Float32Array;
};

export type IpekCizim = {
  yukle(i: number, img: HTMLImageElement): void;
  dokuVar(i: number): boolean;
  boyut(w: number, h: number): void;
  ciz(k: Kare): void;
  sil(): void;
};

type UniformKonumlari = {
  uTexFrom: WebGLUniformLocation | null;
  uTexTo: WebGLUniformLocation | null;
  uRes: WebGLUniformLocation | null;
  uFromSize: WebGLUniformLocation | null;
  uToSize: WebGLUniformLocation | null;
  uFromFocus: WebGLUniformLocation | null;
  uToFocus: WebGLUniformLocation | null;
  uFromBandFocus: WebGLUniformLocation | null;
  uToBandFocus: WebGLUniformLocation | null;
  uProgress: WebGLUniformLocation | null;
  uDir: WebGLUniformLocation | null;
  uSeed: WebGLUniformLocation | null;
  uReveal: WebGLUniformLocation | null;
  uBandMix: WebGLUniformLocation | null;
  uBandRatio: WebGLUniformLocation | null;
  uTime: WebGLUniformLocation | null;
  uIdleAmp: WebGLUniformLocation | null;
  uTrail: WebGLUniformLocation | null;
};

function derleShader(gl: WebGLRenderingContext, tur: number, kaynak: string): WebGLShader | null {
  const s = gl.createShader(tur);
  if (!s) return null;
  gl.shaderSource(s, kaynak);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    gl.deleteShader(s);
    return null;
  }
  return s;
}

function dokuYukle(
  gl: WebGLRenderingContext,
  index: number,
  images: (HTMLImageElement | null)[],
  loaded: boolean[],
  textures: (WebGLTexture | null)[]
): void {
  const img = images[index];
  if (!img || !loaded[index]) return;
  let tex = textures[index];
  if (!tex) {
    tex = gl.createTexture();
    if (!tex) return;
    textures[index] = tex;
  }
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
}

export function cizimKur(tuval: HTMLCanvasElement): IpekCizim | null {
  let gl: WebGLRenderingContext | null = null;
  try {
    gl =
      tuval.getContext('webgl', {
        alpha: false,
        antialias: false,
        depth: false,
        stencil: false,
        powerPreference: 'high-performance',
        preserveDrawingBuffer: false
      });
  } catch {
    gl = null;
  }
  if (!gl) return null;

  const vs = derleShader(gl, gl.VERTEX_SHADER, VERT_SRC);
  const fs = derleShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
  if (!vs || !fs) {
    if (vs) gl.deleteShader(vs);
    if (fs) gl.deleteShader(fs);
    return null;
  }

  const program = gl.createProgram();
  if (!program) {
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    return null;
  }
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    return null;
  }

  gl.useProgram(program);

  const buffer = gl.createBuffer();
  if (!buffer) {
    gl.deleteProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    return null;
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
    gl.STATIC_DRAW
  );

  const aPos = gl.getAttribLocation(program, 'aPos');
  if (aPos < 0) {
    gl.deleteBuffer(buffer);
    gl.deleteProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    return null;
  }
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  const uniforms: UniformKonumlari = {
    uTexFrom: gl.getUniformLocation(program, 'uTexFrom'),
    uTexTo: gl.getUniformLocation(program, 'uTexTo'),
    uRes: gl.getUniformLocation(program, 'uRes'),
    uFromSize: gl.getUniformLocation(program, 'uFromSize'),
    uToSize: gl.getUniformLocation(program, 'uToSize'),
    uFromFocus: gl.getUniformLocation(program, 'uFromFocus'),
    uToFocus: gl.getUniformLocation(program, 'uToFocus'),
    uFromBandFocus: gl.getUniformLocation(program, 'uFromBandFocus'),
    uToBandFocus: gl.getUniformLocation(program, 'uToBandFocus'),
    uProgress: gl.getUniformLocation(program, 'uProgress'),
    uDir: gl.getUniformLocation(program, 'uDir'),
    uSeed: gl.getUniformLocation(program, 'uSeed'),
    uReveal: gl.getUniformLocation(program, 'uReveal'),
    uBandMix: gl.getUniformLocation(program, 'uBandMix'),
    uBandRatio: gl.getUniformLocation(program, 'uBandRatio'),
    uTime: gl.getUniformLocation(program, 'uTime'),
    uIdleAmp: gl.getUniformLocation(program, 'uIdleAmp'),
    uTrail: gl.getUniformLocation(program, 'uTrail[0]')
  };

  gl.uniform1i(uniforms.uTexFrom, 0);
  gl.uniform1i(uniforms.uTexTo, 1);

  let genislik = tuval.width;
  let yukseklik = tuval.height;
  gl.viewport(0, 0, genislik, yukseklik);

  const textures: (WebGLTexture | null)[] = [];
  const images: (HTMLImageElement | null)[] = [];
  const loaded: boolean[] = [];

  const api: IpekCizim = {
    yukle(i: number, img: HTMLImageElement): void {
      images[i] = img;
      loaded[i] = true;
      const g = gl;
      if (g) dokuYukle(g, i, images, loaded, textures);
    },
    dokuVar(i: number): boolean {
      return !!textures[i];
    },
    boyut(w: number, h: number): void {
      genislik = w;
      yukseklik = h;
      if (tuval.width !== w) tuval.width = w;
      if (tuval.height !== h) tuval.height = h;
      const g = gl;
      if (g) g.viewport(0, 0, w, h);
    },
    ciz(k: Kare): void {
      const g = gl;
      if (!g) return;
      g.useProgram(program);

      const texKaynak = textures[k.kaynak];
      const texHedef = textures[k.hedef];
      if (!texKaynak || !texHedef) return;

      g.activeTexture(g.TEXTURE0);
      g.bindTexture(g.TEXTURE_2D, texKaynak);
      g.activeTexture(g.TEXTURE1);
      g.bindTexture(g.TEXTURE_2D, texHedef);

      g.uniform2f(uniforms.uRes, genislik, yukseklik);
      g.uniform2f(uniforms.uFromSize, k.kaynakBoy[0], k.kaynakBoy[1]);
      g.uniform2f(uniforms.uToSize, k.hedefBoy[0], k.hedefBoy[1]);
      g.uniform2f(uniforms.uFromFocus, k.kaynakOdak[0], k.kaynakOdak[1]);
      g.uniform2f(uniforms.uToFocus, k.hedefOdak[0], k.hedefOdak[1]);
      g.uniform2f(uniforms.uFromBandFocus, k.kaynakBant[0], k.kaynakBant[1]);
      g.uniform2f(uniforms.uToBandFocus, k.hedefBant[0], k.hedefBant[1]);
      g.uniform1f(uniforms.uProgress, k.ilerleme);
      g.uniform1f(uniforms.uDir, k.yon);
      g.uniform1f(uniforms.uSeed, k.tohum);
      g.uniform1f(uniforms.uReveal, k.acilis);
      g.uniform1f(uniforms.uBandMix, k.bant);
      g.uniform1f(uniforms.uBandRatio, k.bantOrani);
      g.uniform1f(uniforms.uTime, k.zaman);
      g.uniform1f(uniforms.uIdleAmp, k.salinim);
      g.uniform4fv(uniforms.uTrail, k.iz);

      g.drawArrays(g.TRIANGLES, 0, 6);
    },
    sil(): void {
      const g = gl;
      if (!g) return;
      for (let i = 0; i < textures.length; i++) {
        const t = textures[i];
        if (t) g.deleteTexture(t);
      }
      textures.length = 0;
      images.length = 0;
      loaded.length = 0;
      g.deleteBuffer(buffer);
      g.deleteProgram(program);
      g.deleteShader(vs);
      g.deleteShader(fs);
    }
  };

  return api;
}
