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
    uniform float uFan;          // 0..1 3D spilling/fanning glass file cascade on scroll
    uniform float uWhip;         // 0..1 staggered upward whip-pan exit
    uniform float uLight;        // 0.0 = Dark Mode (#101010), 1.0 = Light Mode (#f3f2ee)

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

    // Per-sheet staggered downward gravity spill (Sheet 5 front Moru spills FIRST -> 4 -> 3 -> 2 -> 1 -> 0!)
    // Matches the exact downward gravity drop of the 5 editable tab words!
    vec2 sheetLocalIso(vec2 p, int idx) {
      float fi = float(idx);
      float fromFront = 5.0 - fi; // 0 for front Sheet 5, 5 for back Sheet 0
      float rel = fi - 2.5;

      // Combined spill progress driven smoothly by scroll (uFan leads into uWhip)
      float spillMaster = clamp(uFan * 0.38 + uWhip * 0.82, 0.0, 1.2);
      float delay = fromFront * 0.085;
      float sp = clamp((spillMaster - delay) / 0.56, 0.0, 1.0);
      float fall = sp * sp; // authentic quadratic gravity acceleration (g * t^2)!

      // Alternating left/right spill tilt & scatter so the 6 glass sheets visibly pour & tumble apart!
      float dir = (mod(fi, 2.0) < 0.5) ? -1.0 : 1.0;
      float tx = dir * (0.09 + fromFront * 0.016) * pow(sp, 1.25)
               + uMouse.x * rel * 0.0024 * (1.0 - sp);

      // Plunge steeply DOWNWARD (+y) off the bottom of the screen!
      float dropY = fall * (1.28 + (5.0 - fromFront) * 0.14);
      float ty = (dropY + uMouse.y * rel * 0.0014 * (1.0 - sp)) / ASPECT;

      vec2 q = p - vec2(tx, ty);

      // Dramatic tumbling tilt + slight forward perspective rush as each glass file tips & pours out
      float angle = dir * (0.28 + abs(rel) * 0.045) * pow(sp, 1.30);
      float sc = 1.0 + (0.09 - fromFront * 0.012) * sp;

      vec2 pivot = vec2(0.50, 0.56 / ASPECT);
      vec2 d = (q - pivot) / max(0.60, sc);
      float c = cos(-angle);
      float s = sin(-angle);
      d = vec2(c * d.x - s * d.y, s * d.x + c * d.y);
      return d + pivot;
    }

    // Sheet parameters: expanded asymmetric right-bleed composition (starts at left ~14..18%, sweeps seamlessly off right edge!)
    float evalSheetSDF(vec2 p, int idx) {
      vec2 q = sheetLocalIso(p, idx);
      if (idx == 0) return sdFolderSheet(q, 0.184, 2.60, 0.106, 0.360, 0.545, 0.044);
      if (idx == 1) return sdFolderSheet(q, 0.174, 2.60, 0.200, 0.578, 0.748, 0.132);
      if (idx == 2) return sdFolderSheet(q, 0.166, 2.60, 0.304, 0.728, 2.600, 0.232);
      if (idx == 3) return sdFolderSheet(q, 0.158, 2.60, 0.412, 0.432, 0.625, 0.338);
      if (idx == 4) return sdFolderSheet(q, 0.150, 2.60, 0.514, 0.680, 0.882, 0.436);
      return sdFolderSheet(q, 0.140, 2.60, 0.642, 0.678, 0.882, 0.568);
    }

    // Analytical gradient normal of sheet SDF via central differences
    vec2 sheetNormal(vec2 p, int idx) {
      float eps = 0.0012;
      float dx = evalSheetSDF(p + vec2(eps, 0.0), idx) - evalSheetSDF(p - vec2(eps, 0.0), idx);
      float dy = evalSheetSDF(p + vec2(0.0, eps), idx) - evalSheetSDF(p - vec2(0.0, eps), idx);
      return normalize(vec2(dx, dy) + vec2(1e-6));
    }

    // Deep, moody, saturated crimson-ruby light core radiating from bottom-center of expanded right-bleed Moru cover
    vec3 evalRedCoreLight(vec2 uv) {
      float breathe = 0.95 + 0.05 * sin(uTime * 0.85);
      vec2 corePos = vec2(0.55 + uMouse.x * 0.045, 0.99 + uMouse.y * 0.015);
      vec2 d = (uv - corePos) * vec2(3.15, 3.25);
      float r2 = dot(d, d);

      // Tight intense crimson heart -> rich deep ruby -> falls smoothly to dark obsidian-silver glass at left flank & top tab!
      float coreHot  = exp(-r2 * 2.3);
      float coreMid  = exp(-r2 * 0.82);
      float coreWide = exp(-r2 * 0.30);

      // Keep left edge & top Performance tab crisp dark obsidian-silver glass; let ruby glow softly toward right bleed
      float horizEnv = smoothstep(0.16, 0.36, uv.x) * smoothstep(1.18, 0.82, uv.x);
      float vertEnv  = smoothstep(0.58, 0.80, uv.y);

      vec3 col = vec3(0.0);
      col += vec3(1.00, 0.055, 0.085) * coreHot * 1.12;
      col += vec3(0.72, 0.020, 0.045) * coreMid * 0.84;
      col += vec3(0.32, 0.006, 0.018) * coreWide * 0.48 * horizEnv;

      return col * (0.18 + 0.82 * vertEnv) * breathe;
    }

    // Composite one crisp, crystal-clear architectural glass sheet (Sheets 0..4 — Dark Obsidian & Light Alabaster!)
    vec3 compositeClearSheet(vec3 bgCol, vec2 p, vec2 uv, int idx) {
      float d = evalSheetSDF(p, idx);
      float blurBoost = sin(clamp(uWhip, 0.0, 1.0) * 3.14159) * 0.0045;
      float aa = (1.25 / max(640.0, uStageRect.z)) + blurBoost;

      // Subtle physical occlusion shadow behind each sheet
      float shadowMask = smoothstep(0.018 + blurBoost, -0.001, d) * (1.0 - smoothstep(-aa, aa, d));
      bgCol *= (1.0 - shadowMask * mix(0.38, 0.085, uLight));

      if (d > 0.006 + blurBoost) return bgCol;
      float insideMask = 1.0 - smoothstep(-aa, aa, d);
      if (insideMask <= 0.001) return bgCol;

      vec2 n = sheetNormal(p, idx);
      vec2 qIso = sheetLocalIso(p, idx);
      vec2 uvLoc = vec2(qIso.x, qIso.y * ASPECT);
      float edgeDist = max(0.0, -d);

      // Overhead softbox direction (tilts subtly with pointer)
      vec2 lightDir = normalize(vec2(-0.16 + uMouse.x * 0.22, -0.98 + uMouse.y * 0.10));
      float topCatch = clamp(dot(n, lightDir), 0.0, 1.0);
      float sideCatch = abs(n.x);

      // 1) Crystal-clear optical glass transmission (Dark obsidian vs Bright gallery crystal!)
      vec3 darkGlass = bgCol * 0.76 + vec3(0.014, 0.014, 0.015);
      vec3 lightGlass = mix(bgCol * 0.968, vec3(0.99, 0.99, 0.985), 0.16);
      vec3 glassCol = mix(darkGlass, lightGlass, uLight);

      // Delicate studio top specular sheen right near the upper glass bevel
      float topBand = exp(-edgeDist * 48.0) * (0.04 + 0.08 * topCatch);
      glassCol += vec3(0.84, 0.87, 0.92) * topBand * mix(0.34, 0.42, uLight);

      // Subtle diagonal glass surface reflection
      float diag = (uvLoc.x * 0.72 + uvLoc.y * 0.55) - (0.58 + float(idx) * 0.04 + uMouse.x * 0.08);
      glassCol += vec3(0.92, 0.94, 0.98) * exp(-diag * diag * 44.0) * mix(0.022, 0.065, uLight);

      // Faint ghosted fluted internal reflection visible through clear back sheets 2, 3, 4 (fixed flute pitch)
      if (idx >= 2) {
        float flutePhase = fract((uvLoc.x - 0.140) / 0.0206);
        float fluteBounce = pow(sin(flutePhase * 3.14159), 6.0);
        float nearFront = smoothstep(0.34, 0.64, uvLoc.y) * smoothstep(0.16, 0.28, uvLoc.x);
        float strength = (idx == 4) ? 0.065 : ((idx == 3) ? 0.036 : 0.018);
        vec3 bounceCol = mix(vec3(0.74, 0.78, 0.84), vec3(-0.35, -0.35, -0.32), uLight);
        glassCol += bounceCol * fluteBounce * nearFront * strength;
      }

      // Very subtle deep-ruby internal caustic bounce on Sheet 4 right above the crimson core
      if (idx >= 3) {
        vec3 redBounce = evalRedCoreLight(vec2(uvLoc.x, uvLoc.y + 0.28));
        float redMask = (idx == 4) ? 0.14 : 0.04;
        float causticY = smoothstep(0.34, 0.62, uvLoc.y);
        // Dark mode adds red glow; Light mode tints crystal softly warm crimson
        vec3 darkCaustic = glassCol + redBounce * redMask * causticY;
        vec3 lightCaustic = mix(glassCol, vec3(0.94, 0.62, 0.64), clamp(redBounce.r * redMask * 1.4 * causticY, 0.0, 0.22));
        glassCol = mix(darkCaustic, lightCaustic, uLight);
      }

      // 2) Razor-Crisp Physical Cut-Glass Bevel Thickness (works in BOTH Dark & Light Mode!)
      float outerLip   = exp(-pow((edgeDist - 0.0005) / 0.00085, 2.0));
      float darkTrench = exp(-pow((edgeDist - 0.0024) / 0.0011, 2.0));
      float innerRim   = exp(-pow((edgeDist - 0.0044) / 0.0012, 2.0));

      // Internal refraction trench darkens cut glass edge (deep obsidian in Dark Mode, crisp graphite-glass in Light Mode!)
      glassCol *= (1.0 - darkTrench * mix(0.68, 0.26, uLight));

      // Sharp specular light catching the polished glass rim
      float rimIntensity = 0.24 + 0.66 * pow(topCatch, 0.85) + 0.24 * sideCatch;
      vec3 rimTintDark = vec3(0.90, 0.92, 0.95);
      if (idx == 4) {
        float bottomCaustic = smoothstep(0.46, 0.56, uvLoc.y) * smoothstep(0.24, 0.50, uvLoc.x) * smoothstep(0.76, 0.50, uvLoc.x);
        rimTintDark = mix(rimTintDark, vec3(0.96, 0.22, 0.24), bottomCaustic * 0.55);
      }
      // In Light Mode: crisp dark hairline glass outline + luminous white top bevel reflection!
      vec3 darkBevelResult = glassCol
        + rimTintDark * outerLip * rimIntensity * 0.78
        + vec3(0.72, 0.76, 0.82) * innerRim * (0.14 + 0.24 * topCatch);
      vec3 lightBevelResult = mix(glassCol, vec3(0.18, 0.19, 0.22), outerLip * (0.28 + 0.16 * sideCatch))
        + vec3(1.0) * innerRim * (0.38 + 0.42 * topCatch);

      glassCol = mix(darkBevelResult, lightBevelResult, uLight);

      return mix(bgCol, glassCol, insideMask);
    }

    // Composite Front Sheet 5: Real 38-Rod Crystal Vertical Fluted Moru Glass (Dark Obsidian & Light Crystal Gallery!)
    vec3 compositeMoruFrontSheet(vec3 bgCol, vec2 p, vec2 uv) {
      float d = evalSheetSDF(p, 5);
      float blurBoost = sin(clamp(uWhip, 0.0, 1.0) * 3.14159) * 0.0055;
      float aa = (1.25 / max(640.0, uStageRect.z)) + blurBoost;

      float shadowMask = smoothstep(0.022 + blurBoost, -0.001, d) * (1.0 - smoothstep(-aa, aa, d));
      bgCol *= (1.0 - shadowMask * mix(0.56, 0.14, uLight));

      if (d > 0.006 + blurBoost) return bgCol;
      float insideMask = 1.0 - smoothstep(-aa, aa, d);
      if (insideMask <= 0.001) return bgCol;

      vec2 nEdge = sheetNormal(p, 5);
      vec2 qIso = sheetLocalIso(p, 5);
      vec2 uvLoc = vec2(qIso.x, qIso.y * ASPECT);
      float edgeDist = max(0.0, -d);

      // Continuous crisp vertical cylindrical glass rods (fixed 0.0206 stage-width pitch -> seamless across ultrawide right bleed!)
      const float FLUTE_PITCH = 0.0206;
      float fluteCoord = (uvLoc.x - 0.140) / FLUTE_PITCH;
      float fluteIdx = floor(fluteCoord);
      float u = fract(fluteCoord) * 2.0 - 1.0;
      float normX = clamp((uvLoc.x - 0.140) / 0.860, 0.0, 1.0);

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
      vec2 sampleUV = uvLoc + refracted.xy * vec2(0.068, 0.048) + vec2(0.0, fluteJitter);

      vec3 redLight = evalRedCoreLight(sampleUV);

      float grooveDark = smoothstep(0.96, 0.42, abs(u));
      float rodFocus = 0.22 + 1.05 * pow(max(0.0, 1.0 - u * u), 0.95);
      float grooveRim = exp(-pow((abs(u) - 0.78) / 0.09, 2.0));

      vec3 L1 = normalize(vec3(-0.34 + uMouse.x * 0.22, -0.45 + uMouse.y * 0.14, 0.82));
      vec3 L2 = normalize(vec3( 0.46 + uMouse.x * 0.18, -0.32, 0.83));
      vec3 H1 = normalize(L1 + V);
      vec3 H2 = normalize(L2 + V);

      float specSharp1 = pow(max(dot(N, H1), 0.0), 135.0);
      float specSharp2 = pow(max(dot(N, H2), 0.0), 160.0);
      float specSoft   = pow(max(dot(N, H1), 0.0), 26.0);
      float fresnel    = pow(1.0 - max(dot(N, V), 0.0), 3.6);

      float topSpecBoost = 0.48 + 0.90 * exp(-edgeDist * 16.0);
      float edgeChrome   = 0.36 + 0.84 * smoothstep(0.14, 0.46, abs(normX - 0.5));
      float valleyLine   = exp(-pow((1.0 - abs(u)) / 0.16, 2.0)) * edgeBlend;

      float outerLip   = exp(-pow((edgeDist - 0.00055) / 0.0009, 2.0));
      float darkTrench = exp(-pow((edgeDist - 0.0025) / 0.0012, 2.0));
      float innerRim   = exp(-pow((edgeDist - 0.0047) / 0.0013, 2.0));
      float topCatch   = clamp(dot(nEdge, normalize(vec2(-0.14 + uMouse.x * 0.2, -0.98))), 0.0, 1.0);

      // --- DARK MODE MORU GLASS (exact hero_glass.png obsidian-chrome + glowing ruby) ---
      vec3 darkMoru = bgCol * (0.24 + 0.34 * grooveDark) + vec3(0.010, 0.009, 0.011);
      darkMoru += redLight * rodFocus * (0.30 + 0.95 * grooveDark);
      darkMoru += redLight * grooveRim * 0.26;

      vec3 studioSilver = vec3(0.88, 0.91, 0.96);
      vec3 specTint = mix(studioSilver, vec3(1.0, 0.46, 0.48), clamp(redLight.r * 0.65, 0.0, 0.65));
      darkMoru += studioSilver * specSharp1 * 0.62 * topSpecBoost * edgeChrome;
      darkMoru += specTint     * specSharp2 * 0.42 * topSpecBoost;
      darkMoru += studioSilver * specSoft   * 0.12 * edgeChrome;

      float meniscusBand = exp(-pow((edgeDist - 0.0042) / 0.0036, 2.0)) * clamp(-nEdge.y, 0.0, 1.0);
      float centerWarm = smoothstep(0.18, 0.45, 1.0 - abs(normX - 0.5) * 2.0) * smoothstep(0.58, 0.64, uvLoc.y);
      vec3 meniscusCol = mix(vec3(0.88, 0.91, 0.96), vec3(0.95, 0.12, 0.16), centerWarm * 0.78);
      darkMoru += meniscusCol * meniscusBand * (0.18 + 0.68 * pow(max(0.0, 1.0 - u * u), 0.85));
      darkMoru += mix(studioSilver, vec3(0.95, 0.18, 0.22), clamp(redLight.r * 0.85, 0.0, 0.80)) * fresnel * 0.18 * grooveDark;
      darkMoru *= (1.0 - valleyLine * 0.84);
      darkMoru *= (1.0 - darkTrench * 0.66);
      vec3 frontRimCol = mix(vec3(0.92, 0.94, 0.98), vec3(1.0, 0.24, 0.28), clamp(redLight.r * 0.42, 0.0, 0.45));
      darkMoru += frontRimCol * outerLip * (0.30 + 0.66 * topCatch + 0.28 * abs(nEdge.x));
      darkMoru += studioSilver * innerRim * (0.14 + 0.24 * topCatch);

      // --- LIGHT MODE MORU GLASS (bright translucent crystal fluted glass + luminous crimson inner glow over #f3f2ee!) ---
      vec3 lightMoru = mix(bgCol * 0.95, vec3(0.985, 0.982, 0.978), 0.22);
      // Translucent ruby-crimson light refracted through bright crystal rods (vibrant & luminous, never muddy!)
      float redAmt = clamp(redLight.r * rodFocus * (0.28 + 0.62 * grooveDark), 0.0, 0.86);
      vec3 crystalRuby = mix(vec3(0.94, 0.44, 0.46), vec3(0.84, 0.11, 0.16), smoothstep(0.15, 0.80, redLight.r));
      lightMoru = mix(lightMoru, crystalRuby, redAmt * 0.76);
      // Crisp cool-slate optical flute valleys & bright sunlit crystal rod crowns
      lightMoru *= (1.0 - valleyLine * 0.24);
      lightMoru += vec3(1.0) * (specSharp1 * 0.55 + specSharp2 * 0.35 + specSoft * 0.16);
      lightMoru = mix(lightMoru, vec3(0.98, 0.24, 0.28), meniscusBand * centerWarm * 0.35);
      lightMoru += vec3(1.0) * meniscusBand * (1.0 - centerWarm * 0.6) * 0.42;
      // Cut-glass perimeter bevel in Light Mode
      lightMoru *= (1.0 - darkTrench * 0.24);
      lightMoru = mix(lightMoru, vec3(0.16, 0.16, 0.18), outerLip * (0.36 + 0.18 * abs(nEdge.x)));
      lightMoru += vec3(1.0) * innerRim * (0.42 + 0.38 * topCatch);

      vec3 glassBody = mix(darkMoru, lightMoru, uLight);
      return mix(bgCol, glassBody, insideMask);
    }

    void main() {
      // Exact pixel coordinates matching CSS top-down layout of .hero-plate-stage
      vec2 pPx = vec2(gl_FragCoord.x, uResolution.y - gl_FragCoord.y);
      vec2 uv = (pPx - uStageRect.xy) / max(vec2(1.0), uStageRect.zw);
      vec2 pIso = vec2(uv.x, uv.y / ASPECT);

      // Seamless studio backdrop: Dark Mode (#101010) <-> Light Mode (#f3f2ee)
      vec3 darkBg  = vec3(0.063, 0.063, 0.065);
      vec3 lightBg = vec3(0.953, 0.949, 0.933);
      vec3 col = mix(darkBg, lightBg, uLight);

      // Subtle ambient radial studio depth behind dark glass stack only (keeps Light Mode pure flat #f3f2ee!)
      vec2 dBg = (uv - vec2(0.50, 0.65)) * vec2(1.25, 1.45);
      col += vec3(0.018, 0.018, 0.020) * exp(-dot(dBg, dBg) * 2.2) * (1.0 - uWhip) * (1.0 - uLight);

      // Composite all 5 crystal-clear architectural back glass sheets (back-to-front: 0 -> 4)
      col = compositeClearSheet(col, pIso, uv, 0);
      col = compositeClearSheet(col, pIso, uv, 1);
      col = compositeClearSheet(col, pIso, uv, 2);
      col = compositeClearSheet(col, pIso, uv, 3);
      col = compositeClearSheet(col, pIso, uv, 4);

      // Composite front 38-rod fluted Moru glass cover with glowing crimson internal refraction (Sheet 5)
      col = compositeMoruFrontSheet(col, pIso, uv);

      // Filmic highlight rolloff in Dark Mode; exact clean #f3f2ee gamut preservation in Light Mode
      vec3 darkMapped = col / (1.0 + col * 0.42);
      col = mix(darkMapped, clamp(col, 0.0, 1.0), uLight);
      col = clamp(col, 0.0, 1.0);

      // Subtle photographic micro-grain
      float grain = (hash12(gl_FragCoord.xy + fract(uTime) * 17.0) - 0.5) * mix(0.016, 0.008, uLight);
      col = clamp(col + grain, 0.0, 1.0);

      // Smooth fade-out only after all 6 staggered glass sheets have poured down off-screen
      float masterAlpha = 1.0 - smoothstep(0.78, 1.0, uWhip);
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
    const uLight      = gl.getUniformLocation(prog, "uLight");

    const initLight = document.documentElement.dataset.theme === "light" ? 1 : 0;
    const state = {
      mx: 0,
      my: 0,
      fan: 0,
      whip: 0,
      light: initLight,
      targetLight: initLight,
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
      gl.uniform1f(uLight, state.light);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    }

    resize();
    render(0);

    // Gentle ambient crimson breathing + smooth theme transition loop while Hero is visible
    const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t0 = performance.now();
    function loop(now) {
      const ld = state.targetLight - state.light;
      if (Math.abs(ld) > 0.002) {
        state.light = reduced ? state.targetLight : (state.light + ld * 0.16);
      } else {
        state.light = state.targetLight;
      }
      if (state.visible && (!reduced || Math.abs(ld) > 0.002)) {
        render((now - t0) * 0.001);
      }
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);

    return {
      resize,
      setLightMode(isLight) {
        state.targetLight = isLight ? 1 : 0;
        if (reduced) state.light = state.targetLight;
        if (state.visible) {
          render((performance.now() - t0) * 0.001);
        }
      },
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
