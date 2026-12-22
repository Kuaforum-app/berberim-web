/** İpek geçişin çizim kodu (GLSL). Prototipten birebir; elle değiştirme. Motor: core/ipek.ts */
export const VERT_SRC = `attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = vec2(aPos.x * 0.5 + 0.5, 0.5 - aPos.y * 0.5);
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;
export const FRAG_SRC = `precision mediump float;
varying vec2 vUv;
uniform sampler2D uTexFrom;
uniform sampler2D uTexTo;
uniform vec2 uRes;
uniform vec2 uFromSize;
uniform vec2 uToSize;
uniform vec2 uFromFocus;
uniform vec2 uToFocus;
uniform vec2 uFromBandFocus;
uniform vec2 uToBandFocus;
uniform float uProgress;
uniform float uDir;
uniform float uSeed;
uniform float uReveal;
uniform float uBandMix;
uniform float uBandRatio;
uniform float uTime;
uniform float uIdleAmp;
uniform vec4 uTrail[6];

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = rot * p * 2.03 + vec2(1.7, 9.2);
    a *= 0.5;
  }
  return v;
}

vec2 coverUv(vec2 uv, vec2 res, vec2 imgSize, vec2 focus) {
  float cAsp = res.x / max(res.y, 1.0);
  float iAsp = imgSize.x / max(imgSize.y, 1.0);
  vec2 sc = vec2(1.0);
  if (cAsp > iAsp) {
    sc.y = iAsp / cAsp;
  } else {
    sc.x = cAsp / iAsp;
  }
  vec2 off = (vec2(1.0) - sc) * focus;
  return uv * sc + off;
}

vec3 samplePhoto(sampler2D tex, vec2 uv, vec2 imgSize, vec2 heroFocus, vec2 bandFocus) {
  vec2 fullUv = coverUv(uv, uRes, imgSize, heroFocus);
  vec2 bandUvCoord = vec2(uv.x, clamp(uv.y / max(uBandRatio, 0.05), 0.0, 1.0));
  vec2 bandRes = vec2(uRes.x, uRes.y * max(uBandRatio, 0.05));
  vec2 bandUv = coverUv(bandUvCoord, bandRes, imgSize, bandFocus);
  vec2 finalUv = mix(fullUv, bandUv, uBandMix);
  return texture2D(tex, clamp(finalUv, vec2(0.0015), vec2(0.9985))).rgb;
}

void main() {
  vec2 uv = vUv;
  float aspect = uRes.x / max(uRes.y, 1.0);

  // Ultra-gentle whole-fabric breathing (low frequency, zero face warp)
  vec2 idleOffset = vec2(0.0);
  float idleSheen = 0.0;
  if (uIdleAmp > 0.001) {
    float breathA = sin(uv.x * 2.1 + uTime * 0.65) * cos(uv.y * 1.6 - uTime * 0.45);
    float breathB = cos(uv.x * 1.4 - uv.y * 1.8 + uTime * 0.52);
    idleOffset = vec2(breathA * 0.0015, breathB * 0.0011) * uIdleAmp;
    idleSheen = (0.5 + 0.5 * breathA) * 0.016 * uIdleAmp;
  }

  // Fast-fading desktop pointer silk wake
  vec2 trailOffset = vec2(0.0);
  float trailSheen = 0.0;
  for (int i = 0; i < 6; i++) {
    vec4 tp = uTrail[i];
    if (tp.w > 0.001) {
      float age = (uTime - tp.z) / 0.58;
      if (age >= 0.0 && age < 1.0) {
        float fade = (1.0 - age) * (1.0 - age) * tp.w;
        vec2 d = (uv - tp.xy) * vec2(aspect, 1.0);
        float distP = length(d);
        float rad = 0.048 + age * 0.072;
        float ring = exp(-((distP - rad * 0.55) * (distP - rad * 0.55)) / (0.0022 + age * 0.003));
        float bell = exp(-(distP * distP) / (0.0038 + age * 0.0035));
        vec2 dirP = d / max(distP, 0.001);
        trailOffset += dirP * ring * fade * 0.0075;
        trailSheen += (ring * 0.65 + bell * 0.35) * fade * 0.068;
      }
    }
  }

  vec2 baseUv = uv + idleOffset + trailOffset;

  // Main silk wave transition (left-to-right or reversed)
  float dirX = mix(1.0 - uv.x, uv.x, step(0.0, uDir));
  vec2 nUv = vec2(uv.x * 1.85 * min(aspect, 1.9), uv.y * 2.15);
  float f1 = fbm(nUv + vec2(uSeed * 3.1, uProgress * 0.42));
  float f2 = fbm(nUv * 2.05 - vec2(uProgress * 0.58, uSeed * 2.4));
  float bend = (f1 - 0.5) * 0.28 + (f2 - 0.5) * 0.085;

  float env = smoothstep(0.0, 0.085, uProgress) * smoothstep(1.0, 0.915, uProgress);
  float front = mix(-0.34, 1.34, uProgress);
  float dist = (dirX + (uv.y - 0.5) * 0.09 + bend) - front;

  float ridge = exp(-(dist * dist) / 0.017) * env;
  float pleat = cos(dist * 17.5 + f2 * 3.2) * exp(-(dist * dist) / 0.022) * env;
  vec2 waveVec = vec2(uDir, 0.24 * (f1 - 0.5));
  vec2 disp = waveVec * (ridge * 0.036 + pleat * 0.0075);

  float tMix = smoothstep(0.11, -0.11, dist);
  vec3 colFrom = samplePhoto(uTexFrom, baseUv - disp * (0.45 + 0.55 * tMix), uFromSize, uFromFocus, uFromBandFocus);
  vec3 colTo   = samplePhoto(uTexTo,   baseUv + disp * (0.45 + 0.55 * (1.0 - tMix)), uToSize, uToFocus, uToBandFocus);
  vec3 col = mix(colFrom, colTo, tMix);

  // Subtle specular light on the crest of the silk wave + soft fold shadow
  float crest = exp(-((dist - 0.020) * (dist - 0.020)) / 0.0056) * env;
  float trough = exp(-((dist + 0.056) * (dist + 0.056)) / 0.009) * env;
  float grain = 0.72 + 0.28 * f2;
  col *= (1.0 - trough * 0.09);
  col += vec3(0.985, 0.945, 0.905) * (crest * 0.165 * grain + trailSheen + idleSheen);

  // One-time entrance silk unfurl from espresso ground (#241915)
  if (uReveal < 0.999) {
    float rEnv = smoothstep(0.0, 0.1, uReveal) * smoothstep(1.0, 0.9, uReveal);
    float rFront = mix(-0.34, 1.34, uReveal);
    float rDist = (uv.x + (uv.y - 0.5) * 0.12 + bend) - rFront;
    float rMix = smoothstep(0.14, -0.14, rDist);
    float rCrest = exp(-((rDist - 0.015) * (rDist - 0.015)) / 0.007) * rEnv;
    vec3 darkSilk = vec3(0.141, 0.098, 0.082) + vec3(0.03, 0.022, 0.018) * f1;
    col = mix(darkSilk, col, rMix);
    col += vec3(0.96, 0.89, 0.82) * (rCrest * 0.14 * grain);
  }

  gl_FragColor = vec4(col, 1.0);
}`;
