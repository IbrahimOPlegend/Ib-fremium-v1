import type { GenerationRecord } from './types';
export function serialize(g: GenerationRecord, actorKey: string) {
  return {
    id: g.id, prompt: g.prompt, style: g.style, aspect: g.aspect, quality: g.quality,
    seed: g.seed, model: g.model, provider: g.provider, ownerName: g.ownerName,
    ownerId: g.ownerId, isPublic: g.isPublic, category: g.category,
    likes: g.likes, liked: g.likedBy.includes(actorKey), isMine: g.ownerId === actorKey,
    width: g.width, height: g.height, createdAt: g.createdAt,
    url: `/api/images/${g.id}/file`,
  };
}
export function aspectClass(aspect: string): string {
  switch (aspect) {
    case '16:9': return 'aspect-video';
    case '3:4': case '9:16': return 'aspect-[3/4]';
    case '4:3': return 'aspect-[4/3]';
    default: return 'aspect-square';
  }
}
export function timeAgo(ts: number): string {
  const s = Math.floor((Date.now() - ts) / 1000);
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}
