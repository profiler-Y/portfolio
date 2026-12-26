/**
 * Pure-Code Real-Time WebGL GLSL Optical Glass & Vertical Fluted Moru Glass Renderer
 * Recreates hero_glass.png procedurally via exact 2D isotropic SDFs, physical thick-bevel
 * Fresnel optics, sheet-to-sheet light caustics, and 38-rod cylindrical Moru glass refraction.
 */
(function () {
  "use strict";

  const VERT_SRC = `
    attribute vec2 aPos;
    void main() {
      gl_Position = vec4(aPos, 0.0, 1.0);
    }
  `;

  const FRAG_SRC = `
    precision highp float;

    uniform vec2 uResolution;
    uniform vec4 uStageRect;     // (leftPx, topPx, widthPx, heightPx) in framebuffer pixels
    uniform vec2 uMouse;         // (-1..1, -1..1) smooth pointer
    uniform float uTime;         // gentle ambient breathing
    uniform float uFan;          // 0..1 3D sheet separation on scroll start
    uniform float uWhip;         // 0..1 upward whip-pan exit

    const float ASPECT = 1.77875; // 5692 / 3200

    // Polynomial smooth minimum for authentic molded concave glass tab fillets
    float smin(float a, float b, float k) {
      float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
      return mix(b, a, h) - k * h * (1.0 - h);
    }

    // Subtle film/optical sensor grain (eliminates banding & synthetic vector look)
    float hash12(vec2 p) {
      vec3 p3 = fract(vec3(p.xyx) * 0.1031);
      p3 += dot(p3, p3.yzx + 33.33);
      return fract((p3.x + p3.y) * p3.z);
    }

    // Exact isotropic SDF for a rounded-top-corners half-infinite sheet: x in [xL, xR], y >= yTop
    float sdOpenBoxTop(vec2 p, float xL, float xR, float yTop, float r) {
      float cx = 0.5 * (xL + xR);
      float hw = 0.5 * (xR - xL) - r;
      float dx = abs(p.x - cx) - hw;
      float dy = (yTop + r) - p.y; // > 0 above top interior edge
      vec2 q = vec2(dx, dy);
      return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
    }

    // Exact isotropic SDF for a sloped-shoulder rounded folder tab
    float sdFolderTab(vec2 p, float tL, float tR, float yTab, float yBody, float slope, float r) {
      float cx = 0.5 * (tL + tR);
      float px = abs(p.x - cx);
      float h = max(0.004, yBody - yTab);
      float topHalf = 0.5 * (tR - tL) - r;
      float botHalf = topHalf + slope;

      // Signed distance to symmetric trapezoid with top at yTab+r, extending deeply into body (no internal seam!)
      float y0 = yTab + r;
      float y1 = yBody + 0.18;
      float t = clamp((p.y - y0) / max(0.001, (yBody - y0)), 0.0, 1.0);
      float halfW = mix(topHalf, botHalf, t);

      // Sloped side segment distance (from (topHalf, y0) to (botHalf, yBody))
      vec2 a = vec2(topHalf, y0);
      vec2 b = vec2(botHalf, yBody);
      vec2 ab = b - a;
      vec2 ap = vec2(px, p.y) - a;
      float segT = clamp(dot(ap, ab) / max(1e-6, dot(ab, ab)), 0.0, 1.0);
      vec2 closest = a + ab * segT;
      float dSide = length(vec2(px, p.y) - closest);

      if (p.y > yBody) {
        dSide = min(dSide, abs(px - botHalf));
      }

      // Inside check
      bool inside = (p.y >= y0 && p.y <= y1 && px <= halfW);

      float d;
      if (inside) {
        d = -min(min(p.y - y0, y1 - p.y), dSide);
      } else if (p.y < y0 && px <= topHalf) {
        d = y0 - p.y;
      } else if (p.y > y1 && px <= botHalf) {
        d = p.y - y1;
      } else if (p.y > yBody && p.y <= y1) {
        d = px - botHalf;
      } else {
        d = dSide;
      }
      return d - r;
    }

    // Complete folder sheet SDF in isotropic coordinates p = vec2(uv.x, uv.y / ASPECT)
    float sdFolderSheet(vec2 p, float xL, float xR, float yBody, float tL, float tR, float yTab) {
      float yB = yBody / ASPECT;
      float yT = yTab / ASPECT;
      float dBody = sdOpenBoxTop(p, xL, xR, yB, 0.0135);
      float dTab  = sdFolderTab(p, tL, tR, yT, yB, 0.0145, 0.0095);
      return smin(dBody, dTab, 0.0115);
    }

    // Sheet parameters matching hero_glass.png exact staggered 6-tab geometry
    float evalSheetSDF(vec2 p, int idx) {
      // Subtle 3D fan parallax + whip-pan stagger per sheet
      float fi = float(idx);
      float yShift = (-0.012 * fi * uFan - (0.68 + fi * 0.09) * uWhip) / ASPECT;
      float xShift = uMouse.x * (fi - 2.5) * 0.0024 * (1.0 - uWhip);
      vec2 q = p - vec2(xShift, yShift + uMouse.y * (fi - 2.5) * 0.0014 * (1.0 - uWhip));

      if (idx == 0) return sdFolderSheet(q, 0.149, 0.851, 0.228, 0.224, 0.414, 0.159);
      if (idx == 1) return sdFolderSheet(q, 0.141, 0.859, 0.302, 0.535, 0.728, 0.244);
      if (idx == 2) return sdFolderSheet(q, 0.133, 0.867, 0.376, 0.614, 0.822, 0.318);
      if (idx == 3) return sdFolderSheet(q, 0.125, 0.875, 0.451, 0.371, 0.587, 0.389);
      if (idx == 4) return sdFolderSheet(q, 0.117, 0.883, 0.534, 0.574, 0.799, 0.471);
      return sdFolderSheet(q, 0.108, 0.892, 0.625, 0.582, 0.808, 0.554);
    }

    // Analytical gradient normal of sheet SDF via central differences
    vec2 sheetNormal(vec2 p, int idx) {
      float eps = 0.0012;
      float dx = evalSheetSDF(p + vec2(eps, 0.0), idx) - evalSheetSDF(p - vec2(eps, 0.0), idx);
      float dy = evalSheetSDF(p + vec2(0.0, eps), idx) - evalSheetSDF(p - vec2(0.0, eps), idx);
      return normalize(vec2(dx, dy) + vec2(1e-6));
    }

    // Deep, moody, saturated crimson-ruby light core radiating from bottom-center (matches hero_glass.png!)
    vec3 evalRedCoreLight(vec2 uv) {
      float breathe = 0.95 + 0.05 * sin(uTime * 0.85);
      vec2 corePos = vec2(0.50 + uMouse.x * 0.045, 0.99 + uMouse.y * 0.015);
      vec2 d = (uv - corePos) * vec2(3.65, 3.35);
      float r2 = dot(d, d);

      // Tight intense crimson heart -> rich deep ruby -> falls smoothly to pitch-black glass at left/right & top tab!
      float coreHot  = exp(-r2 * 2.4);
      float coreMid  = exp(-r2 * 0.85);
      float coreWide = exp(-r2 * 0.34);

      // Horizontal containment envelope so far-left, far-right & Performance tab stay dark obsidian-silver glass
      float horizEnv = smoothstep(0.14, 0.34, uv.x) * smoothstep(0.86, 0.66, uv.x);
      float vertEnv  = smoothstep(0.56, 0.78, uv.y);

      vec3 col = vec3(0.0);
      col += vec3(1.00, 0.055, 0.085) * coreHot * 1.10;
      col += vec3(0.72, 0.020, 0.045) * coreMid * 0.82;
      col += vec3(0.32, 0.006, 0.018) * coreWide * 0.45 * horizEnv;

      return col * (0.18 + 0.82 * vertEnv) * breathe;
    }

    // Composite one crisp, crystal-clear dark obsidian glass sheet (Sheets 0..4 — matches hero_glass.png!)
    vec3 compositeClearSheet(vec3 bgCol, vec2 p, vec2 uv, int idx) {
      float d = evalSheetSDF(p, idx);
      float aa = 1.25 / max(640.0, uStageRect.z);

      // Subtle physical occlusion shadow behind each sheet
      float shadowMask = smoothstep(0.018, -0.001, d) * (1.0 - smoothstep(-aa, aa, d));
      bgCol *= (1.0 - shadowMask * 0.38);

      if (d > 0.005) return bgCol;
      float insideMask = 1.0 - smoothstep(-aa, aa, d);
      if (insideMask <= 0.001) return bgCol;

      vec2 n = sheetNormal(p, idx);
      float edgeDist = max(0.0, -d);

      // Overhead softbox direction (tilts subtly with pointer)
      vec2 lightDir = normalize(vec2(-0.16 + uMouse.x * 0.22, -0.98 + uMouse.y * 0.10));
      float topCatch = clamp(dot(n, lightDir), 0.0, 1.0);
      float sideCatch = abs(n.x);

      // 1) Crystal-clear dark optical glass transmission (clean dark transparency, zero milky haze!)
      vec3 glassCol = bgCol * 0.76 + vec3(0.014, 0.014, 0.015);

      // Very delicate studio top specular sheen right near the upper glass bevel
      float topBand = exp(-edgeDist * 48.0) * (0.04 + 0.08 * topCatch);
      glassCol += vec3(0.84, 0.87, 0.92) * topBand * 0.34;

      // Subtle diagonal glass surface reflection
      float diag = (uv.x * 0.72 + uv.y * 0.55) - (0.58 + float(idx) * 0.04 + uMouse.x * 0.08);
      glassCol += vec3(0.88, 0.91, 0.96) * exp(-diag * diag * 44.0) * 0.022;

      // Faint ghosted fluted internal reflection visible through clear back sheets 2, 3, 4
      if (idx >= 2) {
        float flutePhase = fract((uv.x - 0.108) / (0.892 - 0.108) * 38.0);
        float fluteBounce = pow(sin(flutePhase * 3.14159), 6.0);
        float nearFront = smoothstep(0.36, 0.62, uv.y) * smoothstep(0.14, 0.24, uv.x) * smoothstep(0.86, 0.76, uv.x);
        float strength = (idx == 4) ? 0.065 : ((idx == 3) ? 0.036 : 0.018);
        glassCol += vec3(0.74, 0.78, 0.84) * fluteBounce * nearFront * strength;
      }

      // Very subtle deep-ruby internal caustic bounce on Sheet 4 right above the crimson core
      if (idx >= 3) {
        vec3 redBounce = evalRedCoreLight(vec2(uv.x, uv.y + 0.28));
        float redMask = (idx == 4) ? 0.14 : 0.04;
        glassCol += redBounce * redMask * smoothstep(0.34, 0.62, uv.y);
      }

      // 2) Razor-Crisp Physical Cut-Glass Bevel Thickness (matches hero_glass.png thin crystal double-edge!)
      float outerLip   = exp(-pow((edgeDist - 0.0005) / 0.00085, 2.0));
      float darkTrench = exp(-pow((edgeDist - 0.0024) / 0.0011, 2.0));
      float innerRim   = exp(-pow((edgeDist - 0.0044) / 0.0012, 2.0));

      glassCol *= (1.0 - darkTrench * 0.68);

      // Sharp specular light catching the polished glass rim (brightest on top curves & vertical edges)
      float rimIntensity = 0.24 + 0.66 * pow(topCatch, 0.85) + 0.24 * sideCatch;
      vec3 rimTint = vec3(0.90, 0.92, 0.95);
      if (idx == 4) {
        float bottomCaustic = smoothstep(0.46, 0.56, uv.y) * smoothstep(0.24, 0.50, uv.x) * smoothstep(0.76, 0.50, uv.x);
        rimTint = mix(rimTint, vec3(0.96, 0.22, 0.24), bottomCaustic * 0.55);
      }

      glassCol += rimTint * outerLip * rimIntensity * 0.78;
      glassCol += vec3(0.72, 0.76, 0.82) * innerRim * (0.14 + 0.24 * topCatch);

      return mix(bgCol, glassCol, insideMask);
    }

    // Composite Front Sheet 5: Real 38-Rod Crystal Vertical Fluted Moru Glass (matches hero_glass.png!)
    vec3 compositeMoruFrontSheet(vec3 bgCol, vec2 p, vec2 uv) {
      float d = evalSheetSDF(p, 5);
      float aa = 1.25 / max(640.0, uStageRect.z);

      float shadowMask = smoothstep(0.022, -0.001, d) * (1.0 - smoothstep(-aa, aa, d));
      bgCol *= (1.0 - shadowMask * 0.56);

      if (d > 0.005) return bgCol;
      float insideMask = 1.0 - smoothstep(-aa, aa, d);
      if (insideMask <= 0.001) return bgCol;

      vec2 nEdge = sheetNormal(p, 5);
      float edgeDist = max(0.0, -d);

      // 38 crisp vertical cylindrical glass rods across [0.108 .. 0.892]
      const float NUM_FLUTES = 38.0;
      float normX = (uv.x - 0.108) / (0.892 - 0.108);
      float fluteIdx = floor(normX * NUM_FLUTES);
      float u = fract(normX * NUM_FLUTES) * 2.0 - 1.0; // -1..+1 across each semi-cylinder

      float edgeBlend = smoothstep(0.0012, 0.0095, edgeDist);
      float cylX = u * 0.94 * edgeBlend;

      float bevelFactor = exp(-edgeDist * 145.0);
      vec2 bevelXY = nEdge * bevelFactor * 0.82;
      vec3 N = normalize(vec3(
        cylX + bevelXY.x,
        bevelXY.y,
        sqrt(max(0.06, 1.0 - clamp(cylX * cylX, 0.0, 0.94)))
      ));

      vec3 V = normalize(vec3(uMouse.x * 0.07, uMouse.y * 0.05, 1.0));

      // Real Snell's Law refraction (glass IOR = 1.52) through each cylindrical rod
      vec3 refracted = refract(-V, N, 1.0 / 1.52);
      float fluteJitter = sin(fluteIdx * 1.73) * 0.008;
      vec2 sampleUV = uv + refracted.xy * vec2(0.068, 0.048) + vec2(0.0, fluteJitter);

      vec3 redLight = evalRedCoreLight(sampleUV);

      // Crystal cylinder optics: dark obsidian base + luminous ruby focused down the center of each rod
      float grooveDark = smoothstep(0.96, 0.42, abs(u));
      float rodFocus = 0.22 + 1.05 * pow(max(0.0, 1.0 - u * u), 0.95);
      float grooveRim = exp(-pow((abs(u) - 0.78) / 0.09, 2.0));

      // Dark obsidian glass body (lets dark transparent background read cleanly on edges & Performance tab!)
      vec3 glassBody = bgCol * (0.24 + 0.34 * grooveDark) + vec3(0.010, 0.009, 0.011);

      // Refracted saturated crimson glow inside each glass cylinder
      glassBody += redLight * rodFocus * (0.30 + 0.95 * grooveDark);
      glassBody += redLight * grooveRim * 0.26;

      // Razor-sharp studio glass specular hairlines (high exponent -> crisp crystal, NOT plastic!)
      vec3 L1 = normalize(vec3(-0.34 + uMouse.x * 0.22, -0.45 + uMouse.y * 0.14, 0.82));
      vec3 L2 = normalize(vec3( 0.46 + uMouse.x * 0.18, -0.32, 0.83));
      vec3 H1 = normalize(L1 + V);
      vec3 H2 = normalize(L2 + V);

      float specSharp1 = pow(max(dot(N, H1), 0.0), 135.0);
      float specSharp2 = pow(max(dot(N, H2), 0.0), 160.0);
      float specSoft   = pow(max(dot(N, H1), 0.0), 26.0);
      float fresnel    = pow(1.0 - max(dot(N, V), 0.0), 3.6);

      // Cool silver-chrome specular is strongest near top rim, Performance tab, and outer left/right flanks
      float topSpecBoost = 0.48 + 0.90 * exp(-edgeDist * 16.0);
      float edgeChrome   = 0.36 + 0.84 * smoothstep(0.14, 0.46, abs(normX - 0.5));
      vec3 studioSilver  = vec3(0.88, 0.91, 0.96);
      vec3 specTint      = mix(studioSilver, vec3(1.0, 0.46, 0.48), clamp(redLight.r * 0.65, 0.0, 0.65));

      glassBody += studioSilver * specSharp1 * 0.62 * topSpecBoost * edgeChrome;
      glassBody += specTint     * specSharp2 * 0.42 * topSpecBoost;
      glassBody += studioSilver * specSoft   * 0.12 * edgeChrome;

      // Iconic scalloped meniscus reflection right along the top edge of every single Moru flute!
      float meniscusBand = exp(-pow((edgeDist - 0.0042) / 0.0036, 2.0)) * clamp(-nEdge.y, 0.0, 1.0);
      float centerWarm = smoothstep(0.18, 0.45, 1.0 - abs(normX - 0.5) * 2.0) * smoothstep(0.58, 0.64, uv.y);
      vec3 meniscusCol = mix(vec3(0.88, 0.91, 0.96), vec3(0.95, 0.12, 0.16), centerWarm * 0.78);
      glassBody += meniscusCol * meniscusBand * (0.18 + 0.68 * pow(max(0.0, 1.0 - u * u), 0.85));

      // Subtle cool/crimson Fresnel rim reflection along curved cylinders
      glassBody += mix(studioSilver, vec3(0.95, 0.18, 0.22), clamp(redLight.r * 0.85, 0.0, 0.80)) * fresnel * 0.18 * grooveDark;

      // Deep pitch-black total-internal-reflection valleys separating every glass rod
      float valleyLine = exp(-pow((1.0 - abs(u)) / 0.16, 2.0)) * edgeBlend;
      glassBody *= (1.0 - valleyLine * 0.84);

      // Razor-crisp physical thick cut-glass bevel around Sheet 5 perimeter
      float outerLip   = exp(-pow((edgeDist - 0.00055) / 0.0009, 2.0));
      float darkTrench = exp(-pow((edgeDist - 0.0025) / 0.0012, 2.0));
      float innerRim   = exp(-pow((edgeDist - 0.0047) / 0.0013, 2.0));
      float topCatch   = clamp(dot(nEdge, normalize(vec2(-0.14 + uMouse.x * 0.2, -0.98))), 0.0, 1.0);

      glassBody *= (1.0 - darkTrench * 0.66);
      vec3 frontRimCol = mix(vec3(0.92, 0.94, 0.98), vec3(1.0, 0.24, 0.28), clamp(redLight.r * 0.42, 0.0, 0.45));
      glassBody += frontRimCol * outerLip * (0.30 + 0.66 * topCatch + 0.28 * abs(nEdge.x));
      glassBody += studioSilver * innerRim * (0.14 + 0.24 * topCatch);

      return mix(bgCol, glassBody, insideMask);
    }

    void main() {
      // Exact pixel coordinates matching CSS top-down layout of .hero-plate-stage
      vec2 pPx = vec2(gl_FragCoord.x, uResolution.y - gl_FragCoord.y);
      vec2 uv = (pPx - uStageRect.xy) / max(vec2(1.0), uStageRect.zw);
      vec2 pIso = vec2(uv.x, uv.y / ASPECT);

      // Pure seamless #101010 dark obsidian studio backdrop (matches hero_glass.png exact tone)
      vec3 col = vec3(0.063, 0.063, 0.065);

      // Subtle ambient radial studio falloff only behind the glass stack (keeps edges uniform #101010!)
      vec2 dBg = (uv - vec2(0.50, 0.65)) * vec2(1.25, 1.45);
      col += vec3(0.018, 0.018, 0.020) * exp(-dot(dBg, dBg) * 2.2) * (1.0 - uWhip);

      // Composite all 5 crystal-clear architectural back glass sheets (back-to-front: 0 -> 4)
      col = compositeClearSheet(col, pIso, uv, 0);
      col = compositeClearSheet(col, pIso, uv, 1);
      col = compositeClearSheet(col, pIso, uv, 2);
      col = compositeClearSheet(col, pIso, uv, 3);
      col = compositeClearSheet(col, pIso, uv, 4);

      // Composite front 38-rod fluted Moru glass cover with glowing crimson internal refraction (Sheet 5)
      col = compositeMoruFrontSheet(col, pIso, uv);

      // Filmic highlight rolloff preserving deep #101010 studio blacks (slope 1.0 near 0)
      col = col / (1.0 + col * 0.42);
      col = clamp(col, 0.0, 1.0);

      // Subtle photographic micro-grain
      float grain = (hash12(gl_FragCoord.xy + fract(uTime) * 17.0) - 0.5) * 0.016;
      col = clamp(col + grain, 0.0, 1.0);

      // Smooth fade-out near end of Beat 1 Whip-Pan
      float masterAlpha = 1.0 - smoothstep(0.58, 0.98, uWhip);
      gl_FragColor = vec4(col, masterAlpha);
    }
  `;

  function compileShader(gl, type, source) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, source);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.warn("HeroGlassGL shader error:", gl.getShaderInfoLog(sh));
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  }

  window.createHeroGlassGL = function createHeroGlassGL(canvas, stageRefEl) {
    if (!canvas) return null;
    const gl = canvas.getContext("webgl", {
      alpha: true,
      antialias: true,
      premultipliedAlpha: false,
      powerPreference: "high-performance"
    });
    if (!gl) return null;

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vs || !fs) return null;

    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.warn("HeroGlassGL link error:", gl.getProgramInfoLog(prog));
      return null;
    }

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const aPos = gl.getAttribLocation(prog, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const uResolution = gl.getUniformLocation(prog, "uResolution");
    const uStageRect  = gl.getUniformLocation(prog, "uStageRect");
    const uMouse      = gl.getUniformLocation(prog, "uMouse");
    const uTime       = gl.getUniformLocation(prog, "uTime");
    const uFan        = gl.getUniformLocation(prog, "uFan");
    const uWhip       = gl.getUniformLocation(prog, "uWhip");

    const state = {
      mx: 0,
      my: 0,
      fan: 0,
      whip: 0,
      visible: true,
      dpr: 1,
      w: 0,
      h: 0,
      stageRect: [0, 0, 1280, 720]
    };

    function resize() {
      const parent = canvas.parentElement || document.documentElement;
      const cssW = parent.clientWidth || window.innerWidth || 1280;
      const cssH = parent.clientHeight || window.innerHeight || 720;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const fbW = Math.max(2, Math.round(cssW * dpr));
      const fbH = Math.max(2, Math.round(cssH * dpr));

      if (canvas.width !== fbW || canvas.height !== fbH) {
        canvas.width = fbW;
        canvas.height = fbH;
      }
      state.dpr = dpr;
      state.w = fbW;
      state.h = fbH;

      // Compute exact 1:1 stage rect matching .hero-plate-stage in framebuffer pixels
      const refEl = stageRefEl || document.getElementById("hero-plate-stage");
      if (refEl) {
        const cRect = canvas.getBoundingClientRect();
        const sRect = refEl.getBoundingClientRect();
        if (sRect.width > 10 && sRect.height > 10) {
          state.stageRect = [
            (sRect.left - cRect.left) * dpr,
            (sRect.top - cRect.top) * dpr,
            sRect.width * dpr,
            sRect.height * dpr
          ];
          return;
        }
      }
      const sw = Math.min(cssW, cssH * (5692 / 3200));
      const sh = sw * (3200 / 5692);
      state.stageRect = [
        (cssW - sw) * 0.5 * dpr,
        (cssH - sh) * 0.5 * dpr,
        sw * dpr,
        sh * dpr
      ];
    }

    function render(timeSec) {
      if (!state.visible || state.w <= 0 || state.h <= 0) return;
      gl.viewport(0, 0, state.w, state.h);
      gl.useProgram(prog);
      gl.uniform2f(uResolution, state.w, state.h);
      gl.uniform4f(
        uStageRect,
        state.stageRect[0],
        state.stageRect[1],
        state.stageRect[2],
        state.stageRect[3]
      );
      gl.uniform2f(uMouse, state.mx, state.my);
      gl.uniform1f(uTime, timeSec);
      gl.uniform1f(uFan, state.fan);
      gl.uniform1f(uWhip, state.whip);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    }

    resize();
    render(0);

    // Gentle ambient crimson breathing loop while Hero is visible (pauses automatically when scrolled past Hero!)
    const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t0 = performance.now();
    function loop(now) {
      if (state.visible && !reduced) {
        render((now - t0) * 0.001);
      }
      requestAnimationFrame(loop);
    }
    if (!reduced) {
      requestAnimationFrame(loop);
    }

    return {
      resize,
      update(mx, my, fan, whip, visible) {
        state.mx = mx;
        state.my = my;
        state.fan = fan;
        state.whip = whip;
        state.visible = visible;
        if (visible) {
          render((performance.now() - t0) * 0.001);
        }
      }
    };
  };
})();
