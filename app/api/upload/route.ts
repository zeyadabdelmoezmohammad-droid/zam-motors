import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { NextResponse, type NextRequest } from 'next/server';
import { getAdminSession } from '@/lib/auth';
import { UPLOAD_DIR } from '@/lib/paths';

const ALLOWED_TYPES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

const MAX_FILE_SIZE = 8 * 1024 * 1024;
const MAX_FILES = 10;

export async function POST(request: NextRequest) {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: 'غير مصرح بالدخول' }, { status: 401 });
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: 'تعذر قراءة الملفات' }, { status: 400 });
  }

  const files = form.getAll('files').filter((value): value is File => value instanceof File);
  if (files.length === 0) {
    return NextResponse.json({ error: 'لم يتم اختيار أي صور' }, { status: 400 });
  }
  if (files.length > MAX_FILES) {
    return NextResponse.json({ error: `يمكن رفع ${MAX_FILES} صور كحد أقصى في المرة` }, { status: 400 });
  }

  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  const urls: string[] = [];

  for (const file of files) {
    const extension = ALLOWED_TYPES[file.type];
    if (!extension) {
      return NextResponse.json(
        { error: 'صيغة الصورة غير مدعومة. استخدم JPG أو PNG أو WebP' },
        { status: 400 }
      );
    }
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json({ error: 'حجم الصورة أكبر من 8 ميجابايت' }, { status: 400 });
    }

    const filename = `${crypto.randomUUID()}.${extension}`;
    const buffer = Buffer.from(await file.arrayBuffer());
    await fs.writeFile(path.join(UPLOAD_DIR, filename), buffer);
    urls.push(`/api/media/${filename}`);
  }

  return NextResponse.json({ urls });
}
