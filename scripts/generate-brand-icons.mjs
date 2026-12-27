import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const outDir = path.resolve(process.cwd(), 'assets', 'images');
fs.mkdirSync(outDir, { recursive: true });

// Minimal PNG encoder (RGBA, 8-bit) using Node built-in zlib
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function writePng(filePath, width, height, pixelFn) {
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y++) {
    const rowStart = y * (width * 4 + 1);
    raw[rowStart] = 0; // filter: None
    for (let x = 0; x < width; x++) {
      const [r, g, b, a] = pixelFn(x, y, width, height);
      const i = rowStart + 1 + x * 4;
      raw[i] = Math.max(0, Math.min(255, Math.round(r)));
      raw[i + 1] = Math.max(0, Math.min(255, Math.round(g)));
      raw[i + 2] = Math.max(0, Math.min(255, Math.round(b)));
      raw[i + 3] = Math.max(0, Math.min(255, Math.round(a)));
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const compressed = zlib.deflateSync(raw, { level: 9 });
  const png = Buffer.concat([
    sig,
    chunk('IHDR', ihdr),
    chunk('IDAT', compressed),
    chunk('IEND', Buffer.alloc(0)),
  ]);
  fs.writeFileSync(filePath, png);
}

const NAVY = [16, 28, 57]; // #101C39
const ROYAL = [27, 49, 90]; // #1B315A
const GOLD = [213, 174, 89]; // #D5AE59
const GOLD_LIGHT = [243, 217, 152]; // #F3D998
const PEACOCK = [40, 124, 114]; // #287C72
const PEACOCK_DEEP = [20, 74, 70]; // #144A46
const CREAM = [255, 248, 231]; // #FFF8E7

function mix(a, b, t) {
  const k = Math.max(0, Math.min(1, t));
  return [
    a[0] + (b[0] - a[0]) * k,
    a[1] + (b[1] - a[1]) * k,
    a[2] + (b[2] - a[2]) * k,
  ];
}

function blend(dst, src, alpha) {
  const a = Math.max(0, Math.min(1, alpha));
  return [
    dst[0] * (1 - a) + src[0] * a,
    dst[1] * (1 - a) + src[1] * a,
    dst[2] * (1 - a) + src[2] * a,
  ];
}

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function featherPixel(nx, ny, transparentBg, monochrome) {
  // nx, ny in [-1, 1]
  const dist = Math.hypot(nx, ny);
  let color = NAVY;
  let alpha = transparentBg ? 0 : 1;

  if (!transparentBg) {
    const bgT = Math.min(1, dist * 1.15);
    color = mix(ROYAL, NAVY, bgT);
    // Subtle golden ambient aura
    const aura = Math.exp(-dist * dist * 4.2) * 0.16;
    color = blend(color, GOLD, aura);
  }

  // Rotate slightly for graceful peacock feather slant
  const angle = 0.24;
  const rx = nx * Math.cos(angle) - (ny + 0.04) * Math.sin(angle);
  const ry = nx * Math.sin(angle) + (ny + 0.04) * Math.cos(angle);

  // Outer golden mandala ring
  const ringDist = Math.abs(dist - 0.68);
  if (ringDist < 0.025) {
    const ringAlpha = (1 - smoothstep(0.008, 0.022, ringDist)) * (transparentBg ? 0.9 : 0.72);
    const ringColor = monochrome ? [255, 255, 255] : GOLD;
    if (transparentBg) {
      color = ringColor;
      alpha = Math.max(alpha, ringAlpha);
    } else {
      color = blend(color, ringColor, ringAlpha);
    }
  }

  // Subtle thin inner halo ring
  const innerRing = Math.abs(dist - 0.62);
  if (innerRing < 0.012 && !monochrome) {
    const a = (1 - smoothstep(0.002, 0.01, innerRing)) * 0.35;
    if (transparentBg) {
      color = GOLD_LIGHT;
      alpha = Math.max(alpha, a);
    } else {
      color = blend(color, GOLD_LIGHT, a);
    }
  }

  // Feather plume teardrop (centered slightly above center)
  const fx = rx;
  const fy = (ry + 0.14) / 1.22;
  const widthFactor = 1.0 - smoothstep(-0.32, 0.42, fy) * 0.58;
  const plumeR = Math.hypot(fx / (0.30 * widthFactor), (fy + 0.04) / 0.36);
  if (plumeR < 1.02) {
    const a = 1 - smoothstep(0.92, 1.02, plumeR);
    // Subtle barb shimmer lines
    const barb = 0.5 + 0.5 * Math.sin(Math.abs(fx) * 85 - fy * 45);
    const baseTeal = mix(PEACOCK_DEEP, PEACOCK, 0.45 + barb * 0.35);
    const edgeColor = monochrome
      ? [255, 255, 255]
      : mix(baseTeal, GOLD, smoothstep(0.68, 1.0, plumeR) * 0.62);
    if (transparentBg) {
      color = mix(color, edgeColor, a);
      alpha = Math.max(alpha, a);
    } else {
      color = blend(color, edgeColor, a * 0.96);
    }
  }

  // Subtle horizontal golden bansuri flute resting below the feather
  const fluteY = ny - 0.36;
  if (Math.abs(nx) < 0.45 && Math.abs(fluteY) < 0.032) {
    const endFade = 1 - smoothstep(0.41, 0.45, Math.abs(nx));
    const a = (1 - smoothstep(0.014, 0.029, Math.abs(fluteY))) * endFade;
    const c = monochrome
      ? [255, 255, 255]
      : mix(GOLD, CREAM, Math.max(0, 1 - Math.abs(fluteY) / 0.022) * 0.4);
    if (transparentBg) {
      color = alpha > 0 ? blend(color, c, a) : c;
      alpha = Math.max(alpha, a);
    } else {
      color = blend(color, c, a);
    }
    for (const hx of [-0.21, -0.105, 0.0, 0.105, 0.21]) {
      const holeR = Math.hypot(nx - hx, fluteY);
      if (holeR < 0.013) {
        const ha = 1 - smoothstep(0.007, 0.013, holeR);
        color = blend(color, NAVY, ha * 0.92);
      }
    }
  }

  // Elegant golden curved stem behind the eye, tapering neatly to the flute
  if (ry > 0.03 && ry < 0.32) {
    const t = (ry - 0.03) / 0.29;
    const curveX = Math.sin(t * 1.9) * 0.028;
    const stemDist = Math.abs(rx - curveX);
    const thickness = 0.014 * (1 - t * 0.45);
    if (stemDist < thickness + 0.008) {
      const tipFade = 1 - smoothstep(0.86, 1.0, t);
      const a = (1 - smoothstep(thickness * 0.35, thickness + 0.007, stemDist)) * tipFade;
      const c = monochrome ? [255, 255, 255] : GOLD_LIGHT;
      if (transparentBg) {
        color = alpha > 0 ? blend(color, c, a) : c;
        alpha = Math.max(alpha, a);
      } else {
        color = blend(color, c, a);
      }
    }
  }

  // Inner peacock teal & gold eye (drawn on top of stem start)
  const eye1R = Math.hypot(rx / 0.18, (ry + 0.20) / 0.21);
  if (eye1R < 1.02) {
    const a = 1 - smoothstep(0.9, 1.02, eye1R);
    const c = monochrome ? [255, 255, 255] : GOLD;
    color = transparentBg ? (alpha > 0 ? blend(color, c, a) : c) : blend(color, c, a);
    if (transparentBg) alpha = Math.max(alpha, a);
  }

  const eye2R = Math.hypot(rx / 0.125, (ry + 0.21) / 0.15);
  if (eye2R < 1.02) {
    const a = 1 - smoothstep(0.88, 1.02, eye2R);
    const c = monochrome ? NAVY : PEACOCK_DEEP;
    color = blend(color, c, a);
    if (transparentBg) alpha = Math.max(alpha, a);
  }

  const eye3R = Math.hypot(rx / 0.072, (ry + 0.225) / 0.088);
  if (eye3R < 1.02) {
    const a = 1 - smoothstep(0.85, 1.02, eye3R);
    const c = monochrome ? [255, 255, 255] : NAVY;
    color = blend(color, c, a);
  }

  // Cream specular highlight inside eye
  const specR = Math.hypot(rx - 0.02, ry + 0.25);
  if (specR < 0.028 && !monochrome) {
    const a = 1 - smoothstep(0.01, 0.027, specR);
    color = blend(color, CREAM, a * 0.92);
  }

  return [color[0], color[1], color[2], alpha * 255];
}

// 1. Main app icon (512x512)
writePng(path.join(outDir, 'icon.png'), 512, 512, (x, y, w, h) =>
  featherPixel((x / (w - 1)) * 2 - 1, (y / (h - 1)) * 2 - 1, false, false),
);

// 2. Android adaptive icon background (512x512)
writePng(path.join(outDir, 'android-icon-background.png'), 512, 512, (x, y, w, h) => {
  const nx = (x / (w - 1)) * 2 - 1;
  const ny = (y / (h - 1)) * 2 - 1;
  const dist = Math.hypot(nx, ny);
  let c = mix(ROYAL, NAVY, Math.min(1, dist * 1.1));
  c = blend(c, GOLD, Math.exp(-dist * dist * 3.8) * 0.18);
  return [c[0], c[1], c[2], 255];
});

// 3. Android adaptive icon foreground (512x512, safe-zone padded)
writePng(path.join(outDir, 'android-icon-foreground.png'), 512, 512, (x, y, w, h) => {
  const nx = ((x / (w - 1)) * 2 - 1) * 1.35;
  const ny = ((y / (h - 1)) * 2 - 1) * 1.35;
  return featherPixel(nx, ny, true, false);
});

// 4. Android monochrome icon (512x512)
writePng(path.join(outDir, 'android-icon-monochrome.png'), 512, 512, (x, y, w, h) => {
  const nx = ((x / (w - 1)) * 2 - 1) * 1.35;
  const ny = ((y / (h - 1)) * 2 - 1) * 1.35;
  return featherPixel(nx, ny, true, true);
});

// 5. Splash icon (512x512 transparent emblem)
writePng(path.join(outDir, 'splash-icon.png'), 512, 512, (x, y, w, h) =>
  featherPixel((x / (w - 1)) * 2 - 1, (y / (h - 1)) * 2 - 1, true, false),
);

// 6. Favicon (64x64)
writePng(path.join(outDir, 'favicon.png'), 64, 64, (x, y, w, h) =>
  featherPixel((x / (w - 1)) * 2 - 1, (y / (h - 1)) * 2 - 1, false, false),
);

console.log('Generated MADHAVA brand PNG assets successfully.');
