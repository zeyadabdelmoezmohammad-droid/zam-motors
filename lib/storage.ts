import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { UPLOAD_DIR } from './paths';

function cloudConfig() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (cloudName && apiKey && apiSecret) return { cloudName, apiKey, apiSecret };
  return null;
}

export async function saveImage(buffer: Buffer, extension: string): Promise<string> {
  const cloud = cloudConfig();
  if (cloud) return uploadToCloudinary(buffer, extension, cloud);
  return saveLocally(buffer, extension);
}

async function saveLocally(buffer: Buffer, extension: string): Promise<string> {
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  const filename = `${crypto.randomUUID()}.${extension}`;
  await fs.writeFile(path.join(UPLOAD_DIR, filename), buffer);
  return `/api/media/${filename}`;
}

async function uploadToCloudinary(
  buffer: Buffer,
  extension: string,
  { cloudName, apiKey, apiSecret }: { cloudName: string; apiKey: string; apiSecret: string }
): Promise<string> {
  const timestamp = Math.floor(Date.now() / 1000);
  const folder = 'zam-motors';
  const signature = crypto
    .createHash('sha1')
    .update(`folder=${folder}&timestamp=${timestamp}${apiSecret}`)
    .digest('hex');

  const mime = extension === 'jpg' ? 'image/jpeg' : `image/${extension}`;
  const form = new FormData();
  form.append('file', new Blob([new Uint8Array(buffer)], { type: mime }), `upload.${extension}`);
  form.append('api_key', apiKey);
  form.append('timestamp', String(timestamp));
  form.append('folder', folder);
  form.append('signature', signature);

  const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
    method: 'POST',
    body: form,
  });
  if (!response.ok) {
    const detail = (await response.text()).slice(0, 300);
    throw new Error(`Cloudinary upload failed (${response.status}): ${detail}`);
  }
  const data = (await response.json()) as { secure_url?: string };
  if (!data.secure_url) throw new Error('Cloudinary response missing secure_url');
  return data.secure_url.replace('/upload/', '/upload/f_auto,q_auto/');
}
