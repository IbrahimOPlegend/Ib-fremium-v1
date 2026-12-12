import type { AspectKey, QualityKey, StyleKey } from './types';

export const ASPECTS: { key: AspectKey; label: string; desc: string; w: number; h: number }[] = [
  { key: '1:1', label: 'Square', desc: '1:1', w: 1024, h: 1024 },
  { key: '3:4', label: 'Portrait', desc: '3:4', w: 768, h: 1024 },
  { key: '4:3', label: 'Landscape', desc: '4:3', w: 1024, h: 768 },
  { key: '16:9', label: 'Wide', desc: '16:9', w: 1280, h: 720 },
  { key: '9:16', label: 'Vertical', desc: '9:16', w: 720, h: 1280 },
];

export const QUALITIES: { key: QualityKey; label: string; desc: string; scale: number }[] = [
  { key: 'standard', label: 'Standard', desc: 'Fast · 512–768px', scale: 0.5 },
  { key: 'high', label: 'High', desc: 'Detailed · ~1024px', scale: 1 },
  { key: 'ultra', label: 'Ultra', desc: 'Largest · up to 1280px', scale: 1.25 },
];

export const STYLES: { key: StyleKey; label: string; suffix: string; emoji: string }[] = [
  { key: 'realistic', label: 'Realistic', suffix: 'photorealistic, natural light, shot on DSLR, 85mm lens, ultra detailed, realistic textures', emoji: '◐' },
  { key: 'anime', label: 'Anime', suffix: 'beautiful anime style, Studio Ghibli inspired, cel shading, vibrant colors, clean line art', emoji: '✿' },
  { key: 'cinematic', label: 'Cinematic', suffix: 'cinematic film still, dramatic lighting, shallow depth of field, anamorphic, movie color grade', emoji: '▣' },
  { key: '3d', label: '3D Render', suffix: '3D render, Octane render, soft studio lighting, smooth materials, Pixar quality render', emoji: '⬢' },
  { key: 'digital', label: 'Digital Art', suffix: 'digital painting, concept art, highly detailed illustration, trending on ArtStation', emoji: '✦' },
  { key: 'fantasy', label: 'Fantasy', suffix: 'epic fantasy art, magical atmosphere, glowing particles, richly detailed world, painterly', emoji: '✧' },
  { key: 'minimalist', label: 'Minimalist', suffix: 'minimalist flat design, simple shapes, lots of negative space, muted palette, clean vector style', emoji: '○' },
  { key: 'watercolor', label: 'Watercolor', suffix: 'delicate watercolor painting, soft washes, paper texture, gentle color bleeding, artistic', emoji: '≈' },
  { key: 'pixel', label: 'Pixel Art', suffix: 'detailed pixel art, 16-bit retro game art, crisp pixels, vibrant palette', emoji: '▦' },
  { key: 'custom', label: 'Custom', suffix: '', emoji: '✎' },
];

export function styleSuffix(style: string): string {
  return STYLES.find((s) => s.key === style)?.suffix || '';
}
export function dimensionsFor(aspect: string, quality: string): { width: number; height: number } {
  const a = ASPECTS.find((x) => x.key === aspect) || ASPECTS[0];
  const q = QUALITIES.find((x) => x.key === quality) || QUALITIES[1];
  const w = Math.round((a.w * q.scale) / 16) * 16;
  const h = Math.round((a.h * q.scale) / 16) * 16;
  return { width: Math.min(1536, Math.max(256, w)), height: Math.min(1536, Math.max(256, h)) };
}
export const CATEGORIES = ['Trending', 'Nature', 'Anime', 'Fantasy', 'Architecture', 'Technology', 'Space', 'Portraits', 'Animals', 'Product Design', 'Cinematic', 'Abstract Art'];
