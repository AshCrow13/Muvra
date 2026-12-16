#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const LOGO_SVG = path.join(ROOT, 'art', 'brand', 'logo.svg');
const MONO_SVG = path.join(ROOT, 'art', 'brand', 'monochrome.svg');
const ASSETS_DIR = path.join(ROOT, 'assets');

const BG_DARK = { r: 9, g: 9, b: 11, alpha: 1 }; // #09090B
const TRANSPARENT = { r: 0, g: 0, b: 0, alpha: 0 };

async function main() {
  if (!fs.existsSync(LOGO_SVG) || !fs.existsSync(MONO_SVG)) {
    throw new Error('Faltan SVGs maestros en art/brand/.');
  }

  // 1. icon.png (1024x1024 fondo #09090B)
  await sharp(LOGO_SVG, { density: 200 })
    .resize(1024, 1024, { fit: 'contain', background: BG_DARK })
    .flatten({ background: BG_DARK })
    .png()
    .toFile(path.join(ASSETS_DIR, 'icon.png'));

  // 2. splash-icon.png (1024x1024 transparente)
  await sharp(LOGO_SVG, { density: 200 })
    .resize(1024, 1024, { fit: 'contain', background: TRANSPARENT })
    .png()
    .toFile(path.join(ASSETS_DIR, 'splash-icon.png'));

  // 3. android-icon-foreground.png (1024x1024 con margen seguro adaptativo ~68%)
  const fgInner = await sharp(LOGO_SVG, { density: 200 })
    .resize(696, 696, { fit: 'contain', background: TRANSPARENT })
    .png()
    .toBuffer();

  await sharp({
    create: { width: 1024, height: 1024, channels: 4, background: TRANSPARENT },
  })
    .composite([{ input: fgInner, gravity: 'center' }])
    .png()
    .toFile(path.join(ASSETS_DIR, 'android-icon-foreground.png'));

  // 4. android-icon-background.png (1024x1024 sólido #09090B)
  await sharp({
    create: { width: 1024, height: 1024, channels: 4, background: BG_DARK },
  })
    .png()
    .toFile(path.join(ASSETS_DIR, 'android-icon-background.png'));

  // 5. android-icon-monochrome.png (1024x1024 glifo blanco centrado)
  const monoInner = await sharp(MONO_SVG, { density: 200 })
    .resize(696, 696, { fit: 'contain', background: TRANSPARENT })
    .png()
    .toBuffer();

  await sharp({
    create: { width: 1024, height: 1024, channels: 4, background: TRANSPARENT },
  })
    .composite([{ input: monoInner, gravity: 'center' }])
    .png()
    .toFile(path.join(ASSETS_DIR, 'android-icon-monochrome.png'));

  // 6. favicon.png (64x64)
  await sharp(LOGO_SVG, { density: 150 })
    .resize(64, 64, { fit: 'contain', background: BG_DARK })
    .flatten({ background: BG_DARK })
    .png()
    .toFile(path.join(ASSETS_DIR, 'favicon.png'));

  console.log('[brand:build] Generados 6 assets de marca en assets/.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
