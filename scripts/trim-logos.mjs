import sharp from "sharp";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { renameSync } from "node:fs";

const assets = join(dirname(fileURLToPath(import.meta.url)), "../public/assets");

function removeBlackBackground(data) {
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    if (r <= 35 && g <= 35 && b <= 35) {
      data[i + 3] = 0;
    }
  }
  return data;
}

async function trimLogo(inputName, maxWidth) {
  const input = join(assets, inputName);
  const tmp = join(assets, `${inputName}.tmp`);
  const { data, info } = await sharp(input)
    .trim({ threshold: 10 })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  removeBlackBackground(data);

  const width = info.width;
  const height = info.height;
  const scale = width > maxWidth ? maxWidth / width : 1;
  const outW = Math.round(width * scale);
  const outH = Math.round(height * scale);

  await sharp(data, {
    raw: { width: info.width, height: info.height, channels: 4 },
  })
    .resize(outW, outH, { fit: "inside", withoutEnlargement: true })
    .png({ compressionLevel: 9, palette: false })
    .toFile(tmp);

  renameSync(tmp, input);
  console.log(`${inputName}: ${outW}x${outH} (trimmed)`);
}

async function trimFavicon(input, output, size) {
  const { data, info } = await sharp(input)
    .trim({ threshold: 10 })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  removeBlackBackground(data);

  await sharp(data, {
    raw: { width: info.width, height: info.height, channels: 4 },
  })
    .resize(size, size, {
      fit: "contain",
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .png({ compressionLevel: 9, palette: false })
    .toFile(output);

  console.log(`${output}: ${size}x${size}`);
}

await trimLogo("logo.png", 520);
await trimLogo("footerlogo.png", 520);

const faviconSrc = join(assets, "logo.png");
await trimFavicon(faviconSrc, join(assets, "favicon-32.png"), 32);
await trimFavicon(faviconSrc, join(assets, "favicon-48.png"), 48);
await trimFavicon(faviconSrc, join(assets, "favicon.png"), 48);
await trimFavicon(faviconSrc, join(assets, "apple-touch-icon.png"), 180);
