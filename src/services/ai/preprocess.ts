export const MAX_IMAGE_PIXELS = 40_000_000;
export const MAX_ASPECT_RATIO = 20.0;
export const MAX_FILE_BYTES = 25 * 1024 * 1024;
export const RESIZE_SHORTER_SIDE = 256;
export const CROP_SIZE = 224;
export const IMAGENET_MEAN: readonly [number, number, number] = [0.485, 0.456, 0.406];
export const IMAGENET_STD: readonly [number, number, number] = [0.229, 0.224, 0.225];

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/bmp',
  'image/gif',
]);

export class InvalidImageError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'InvalidImageError';
  }
}

export function validateImageFile(file: Pick<File, 'name' | 'type' | 'size'>): void {
  if (file.size <= 0) {
    throw new InvalidImageError('The selected file is empty.');
  }
  if (file.size > MAX_FILE_BYTES) {
    throw new InvalidImageError('Image file exceeds 25 MB. Please choose a smaller photo.');
  }
  const normalizedType = file.type.toLowerCase();
  const hasAllowedExtension = /\.(jpe?g|png|webp|bmp|gif)$/i.test(file.name);
  if (normalizedType && !ALLOWED_MIME_TYPES.has(normalizedType)) {
    throw new InvalidImageError(`Unsupported image format (${file.type}). Use JPG, PNG, or WebP.`);
  }
  if (!normalizedType && !hasAllowedExtension) {
    throw new InvalidImageError('Could not verify image file type. Please use JPG, PNG, or WebP.');
  }
}

export function validateImageDimensions(width: number, height: number): void {
  if (!Number.isFinite(width) || !Number.isFinite(height) || width < 1 || height < 1) {
    throw new InvalidImageError('Could not read the image. It has no valid pixels.');
  }
  if (width * height > MAX_IMAGE_PIXELS) {
    throw new InvalidImageError(`Image is too large (${width}x${height} pixels; limit is 40 MP).`);
  }
  const maxDim = Math.max(width, height);
  const minDim = Math.min(width, height);
  if (maxDim > MAX_ASPECT_RATIO * minDim) {
    throw new InvalidImageError(
      `The image is too narrow or too wide (${width}x${height} pixels; max aspect ratio 20:1).`,
    );
  }
}

export function computeShorterSideResize(
  width: number,
  height: number,
  targetShorter = RESIZE_SHORTER_SIDE,
): { width: number; height: number } {
  validateImageDimensions(width, height);
  if (width <= height) {
    return {
      width: targetShorter,
      height: Math.floor((targetShorter * height) / width),
    };
  }
  return {
    width: Math.floor((targetShorter * width) / height),
    height: targetShorter,
  };
}

/**
 * Composites RGBA over solid white (255, 255, 255) and performs bilinear resize
 * to match Pillow Image.alpha_composite + Image.BILINEAR behavior deterministically.
 */
export function compositeWhiteAndResizeBilinear(
  rgba: Uint8ClampedArray,
  srcW: number,
  srcH: number,
  dstW: number,
  dstH: number,
): Uint8ClampedArray {
  if (rgba.length !== srcW * srcH * 4) {
    throw new InvalidImageError('Decoded pixel buffer size does not match image dimensions.');
  }

  // First composite transparent pixels onto white so alpha edges blend cleanly during bilinear sampling
  const rgb = new Uint8ClampedArray(srcW * srcH * 3);
  for (let i = 0, j = 0; i < rgba.length; i += 4, j += 3) {
    const a = rgba[i + 3]! / 255;
    const invA = 1 - a;
    rgb[j] = Math.round(rgba[i]! * a + 255 * invA);
    rgb[j + 1] = Math.round(rgba[i + 1]! * a + 255 * invA);
    rgb[j + 2] = Math.round(rgba[i + 2]! * a + 255 * invA);
  }

  if (dstW === srcW && dstH === srcH) {
    return rgb;
  }

  const out = new Uint8ClampedArray(dstW * dstH * 3);
  const scaleX = srcW / dstW;
  const scaleY = srcH / dstH;

  for (let dy = 0; dy < dstH; dy++) {
    const sy = (dy + 0.5) * scaleY - 0.5;
    const y0 = Math.max(0, Math.floor(sy));
    const y1 = Math.min(srcH - 1, y0 + 1);
    const wy = Math.max(0, Math.min(1, sy - y0));

    for (let dx = 0; dx < dstW; dx++) {
      const sx = (dx + 0.5) * scaleX - 0.5;
      const x0 = Math.max(0, Math.floor(sx));
      const x1 = Math.min(srcW - 1, x0 + 1);
      const wx = Math.max(0, Math.min(1, sx - x0));

      const i00 = (y0 * srcW + x0) * 3;
      const i10 = (y0 * srcW + x1) * 3;
      const i01 = (y1 * srcW + x0) * 3;
      const i11 = (y1 * srcW + x1) * 3;
      const dstIdx = (dy * dstW + dx) * 3;

      for (let c = 0; c < 3; c++) {
        const top = rgb[i00 + c]! * (1 - wx) + rgb[i10 + c]! * wx;
        const bot = rgb[i01 + c]! * (1 - wx) + rgb[i11 + c]! * wx;
        out[dstIdx + c] = Math.round(top * (1 - wy) + bot * wy);
      }
    }
  }
  return out;
}

/**
 * Center crops RGB buffer to cropSize x cropSize and produces Float32 NCHW [1, 3, 224, 224].
 */
export function centerCropAndNormalizeNCHW(
  rgb: Uint8ClampedArray,
  width: number,
  height: number,
  cropSize = CROP_SIZE,
): Float32Array {
  if (width < cropSize || height < cropSize) {
    throw new InvalidImageError(`Resized image (${width}x${height}) is smaller than ${cropSize}x${cropSize}.`);
  }

  const top = Math.round((height - cropSize) / 2);
  const left = Math.round((width - cropSize) / 2);
  const channelArea = cropSize * cropSize;
  const tensor = new Float32Array(3 * channelArea);

  const [m0, m1, m2] = IMAGENET_MEAN;
  const [s0, s1, s2] = IMAGENET_STD;

  for (let y = 0; y < cropSize; y++) {
    const srcRow = (top + y) * width;
    const dstRow = y * cropSize;
    for (let x = 0; x < cropSize; x++) {
      const srcIdx = (srcRow + left + x) * 3;
      const dstIdx = dstRow + x;
      tensor[dstIdx] = (rgb[srcIdx]! / 255 - m0) / s0;
      tensor[channelArea + dstIdx] = (rgb[srcIdx + 1]! / 255 - m1) / s1;
      tensor[2 * channelArea + dstIdx] = (rgb[srcIdx + 2]! / 255 - m2) / s2;
    }
  }

  return tensor;
}

/**
 * Decodes an image file in the browser respecting EXIF orientation ONCE (via createImageBitmap),
 * then executes exact resize, center crop, and ImageNet normalization.
 */
export async function preprocessBrowserImage(file: File): Promise<{
  tensor: Float32Array;
  originalWidth: number;
  originalHeight: number;
}> {
  validateImageFile(file);

  let bitmap: ImageBitmap | null = null;
  try {
    // 'from-image' ensures browser applies EXIF orientation exactly once without double-rotation
    bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
    const origW = bitmap.width;
    const origH = bitmap.height;
    validateImageDimensions(origW, origH);

    const { width: dstW, height: dstH } = computeShorterSideResize(origW, origH);

    // Draw into an intermediate canvas at source (or downsampled intermediate if > 1024px for speed + anti-aliasing)
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) {
      throw new InvalidImageError('Browser 2D canvas context is unavailable.');
    }

    // If image is very large (> 1024px shorter side), step-downsample cleanly via canvas high-quality filter
    // to ~512px shorter side before final exact bilinear pass to avoid Moiré aliasing.
    const shorter = Math.min(origW, origH);
    let drawW = origW;
    let drawH = origH;
    if (shorter > 768) {
      const preScale = 512 / shorter;
      drawW = Math.round(origW * preScale);
      drawH = Math.round(origH * preScale);
    }

    canvas.width = drawW;
    canvas.height = drawH;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, drawW, drawH);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(bitmap, 0, 0, drawW, drawH);

    const imgData = ctx.getImageData(0, 0, drawW, drawH);
    const rgb = compositeWhiteAndResizeBilinear(imgData.data, drawW, drawH, dstW, dstH);
    const tensor = centerCropAndNormalizeNCHW(rgb, dstW, dstH);

    return {
      tensor,
      originalWidth: origW,
      originalHeight: origH,
    };
  } catch (err) {
    if (err instanceof InvalidImageError) throw err;
    throw new InvalidImageError(
      err instanceof Error ? `Could not decode image: ${err.message}` : 'Could not decode image.',
    );
  } finally {
    bitmap?.close();
  }
}
