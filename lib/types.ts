export type AspectKey = '1:1' | '3:4' | '4:3' | '16:9' | '9:16';
export type QualityKey = 'standard' | 'high' | 'ultra';
export type StyleKey = 'realistic' | 'anime' | 'cinematic' | '3d' | 'digital' | 'fantasy' | 'minimalist' | 'watercolor' | 'pixel' | 'custom';

export interface GenerationRecord {
  id: string;
  prompt: string;          // prompt as shown to user (without server style suffix kept separately)
  fullPrompt: string;      // actual prompt sent to model
  style: StyleKey | string;
  aspect: AspectKey | string;
  quality: QualityKey | string;
  seed: number | null;
  model: string;
  provider: string;
  ownerId: string;         // user id or anon:<sessionId>
  ownerName: string;
  isPublic: boolean;
  category: string;
  likes: number;           // count
  likedBy: string[];       // ownerIds / session keys
  width: number;
  height: number;
  file: string;            // filename under data/images
  createdAt: number;
}

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  passwordHash: string | null; // null for Google-only accounts
  avatarColor: string;
  googleSub: string | null;
  defaultAspect: string;
  defaultStyle: string;
  defaultQuality: string;
  defaultPublic: boolean;
  createdAt: number;
}

export interface SessionRecord {
  token: string;
  userId: string | null;   // null = anonymous session
  createdAt: number;
  expiresAt: number;
}

export interface GenerateRequest {
  prompt: string;
  aspect?: string;
  quality?: string;
  count?: number;
  style?: string;
  negativePrompt?: string;
  seed?: number | null;
  model?: string;
  isPublic?: boolean;
  category?: string;
}
