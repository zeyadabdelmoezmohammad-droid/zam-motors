import fs from 'node:fs/promises';
import path from 'node:path';
import { NextResponse, type NextRequest } from 'next/server';
import { UPLOAD_DIR } from '@/lib/paths';

const CONTENT_TYPES: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
};

type RouteContext = { params: Promise<{ filename: string }> };

export async function GET(_request: NextRequest, context: RouteContext) {
  const { filename } = await context.params;
  if (!/^[a-zA-Z0-9._-]+$/.test(filename)) {
    return NextResponse.json({ error: 'ملف غير صالح' }, { status: 400 });
  }

  const extension = path.extname(filename).slice(1).toLowerCase();
  const contentType = CONTENT_TYPES[extension];
  if (!contentType) {
    return NextResponse.json({ error: 'ملف غير صالح' }, { status: 400 });
  }

  try {
    const file = await fs.readFile(path.join(UPLOAD_DIR, filename));
    return new Response(file, {
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  } catch {
    return NextResponse.json({ error: 'الصورة غير موجودة' }, { status: 404 });
  }
}
