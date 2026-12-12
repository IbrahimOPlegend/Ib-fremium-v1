import { NextResponse } from 'next/server';
import fs from 'fs';
import { getActor } from '@/lib/auth';
import { db, imagePath } from '@/lib/db';
export const dynamic = 'force-dynamic';

const MIME: Record<string, string> = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp' };

export async function GET(req: Request, { params }: { params: { id: string } }) {
  const actor = getActor(false);
  const g = db.getGeneration(params.id);
  if (!g || (!g.isPublic && g.ownerId !== actor.key)) return NextResponse.json({ error: 'Not found.' }, { status: 404 });
  const p = imagePath(g.file);
  if (!fs.existsSync(p)) return NextResponse.json({ error: 'File missing.' }, { status: 404 });
  const data = fs.readFileSync(p);
  const ext = g.file.slice(g.file.lastIndexOf('.')).toLowerCase();
  const download = new URL(req.url).searchParams.get('download') === '1';
  const headers: Record<string, string> = {
    'Content-Type': MIME[ext] || 'image/jpeg',
    'Content-Length': String(data.length),
    'Cache-Control': g.isPublic ? 'public, max-age=86400, immutable' : 'private, no-store',
  };
  if (download) headers['Content-Disposition'] = `attachment; filename="ib-ai-${g.id}${ext}"`;
  return new NextResponse(data, { headers });
}
