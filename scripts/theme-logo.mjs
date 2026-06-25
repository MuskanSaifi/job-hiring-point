import sharp from "sharp";
import { join, dirname } from "path";
import { fileURLToPath } from "url";
import { access, copyFile } from "fs/promises";

const __dirname = dirname(fileURLToPath(import.meta.url));
const assets = join(__dirname, "../public/assets");

const BRAND = {
  dark: [0, 40, 48],
  main: [0, 59, 73],
  light: [0, 140, 161],
  lighter: [0, 163, 186],
  pale: [102, 205, 219],
  white: [255, 255, 255],
};

function rgbToHsl(r, g, b) {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
        break;
      case g:
        h = ((b - r) / d + 2) / 6;
        break;
      default:
        h = ((r - g) / d + 4) / 6;
    }
  }
  return [h * 360, s, l];
}

function mixRgb([r, g, b], target, amount) {
  return [
    Math.round(r + (target[0] - r) * amount),
    Math.round(g + (target[1] - g) * amount),
    Math.round(b + (target[2] - b) * amount),
  ];
}

function recolorPixel(r, g, b, a, mode) {
  if (a < 12) return [r, g, b, 0];

  const [h, s, l] = rgbToHsl(r, g, b);

  if (s < 0.12) {
    if (mode === "light") {
      if (l < 0.35) return [...mixRgb([r, g, b], BRAND.pale, 0.9), a];
      if (l < 0.7) return [...mixRgb([r, g, b], BRAND.white, 0.75), a];
      return [r, g, b, a];
    }
    if (l > 0.82) return [r, g, b, a];
    if (l < 0.28) return [...mixRgb([r, g, b], BRAND.dark, 0.85), a];
    return [...mixRgb([r, g, b], BRAND.main, 0.7), a];
  }

  if (h >= 70 && h <= 165 && s > 0.18) {
    const target =
      mode === "light"
        ? l > 0.55
          ? BRAND.pale
          : BRAND.lighter
        : l > 0.62
          ? BRAND.lighter
          : l > 0.4
            ? BRAND.light
            : BRAND.main;
    return [...mixRgb([r, g, b], target, 0.88), a];
  }

  if (h >= 15 && h < 70 && s > 0.12) {
    const target =
      mode === "light"
        ? l > 0.5
          ? BRAND.white
          : BRAND.pale
        : l > 0.55
          ? BRAND.lighter
          : BRAND.light;
    return [...mixRgb([r, g, b], target, 0.96), a];
  }

  if (h >= 165 && h < 260 && s > 0.15) {
    const target =
      mode === "light"
        ? l > 0.55
          ? BRAND.pale
          : BRAND.light
        : l > 0.62
          ? BRAND.light
          : l > 0.38
            ? BRAND.main
            : BRAND.dark;
    return [...mixRgb([r, g, b], target, 0.9), a];
  }

  return [r, g, b, a];
}

async function recolorFile(input, output, mode) {
  const { data, info } = await sharp(input)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const px = Buffer.from(data);
  for (let i = 0; i < px.length; i += 4) {
    const [nr, ng, nb, na] = recolorPixel(
      px[i],
      px[i + 1],
      px[i + 2],
      px[i + 3],
      mode
    );
    px[i] = nr;
    px[i + 1] = ng;
    px[i + 2] = nb;
    px[i + 3] = na;
  }

  await sharp(px, {
    raw: { width: info.width, height: info.height, channels: 4 },
  })
    .png()
    .toFile(output);
}

const baseHeader = join(assets, "logo-header-base.png");
const baseIcon = join(assets, "logo-icon-base.png");
const headerSrc = join(assets, "logo-header.png");
const iconSrc = join(assets, "logo-icon.png");

try {
  await access(baseHeader);
} catch {
  await copyFile(headerSrc, baseHeader);
}
try {
  await access(baseIcon);
} catch {
  await copyFile(iconSrc, baseIcon);
}

await recolorFile(baseHeader, join(assets, "logo-header.png"), "default");
await recolorFile(baseHeader, join(assets, "logo-header-light.png"), "light");
await recolorFile(baseIcon, join(assets, "logo-icon.png"), "default");

console.log("Themed logos saved.");
