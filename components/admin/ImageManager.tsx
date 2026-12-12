'use client';

import { useRef, useState, type ChangeEvent } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowDownIcon, ArrowUpIcon, ImageIcon, TrashIcon } from '@/components/icons';

interface ImageManagerProps {
  images: string[];
  onChange: (images: string[]) => void;
}

export function ImageManager({ images, onChange }: ImageManagerProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const handleFiles = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    setError('');
    setUploading(true);
    try {
      const formData = new FormData();
      Array.from(files).forEach((file) => formData.append('files', file));

      const response = await fetch('/api/upload', { method: 'POST', body: formData });
      if (response.status === 401) {
        router.replace('/admin/login');
        return;
      }
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(data.error || 'تعذر رفع الصور، جرّب مرة أخرى');
        return;
      }
      onChange([...images, ...(data.urls as string[])]);
    } catch {
      setError('تعذر الاتصال بالسيرفر أثناء رفع الصور');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const move = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= images.length) return;
    const next = [...images];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };

  const remove = (index: number) => {
    onChange(images.filter((_, itemIndex) => itemIndex !== index));
  };

  return (
    <div>
      {error && (
        <div className="alert alert-error" style={{ marginBottom: 12 }}>
          {error}
        </div>
      )}

      <div className="images-grid">
        {images.map((url, index) => (
          <div
            key={`${url}-${index}`}
            className={`image-item${index === 0 ? ' is-cover' : ''}`}
          >
            <img src={url} alt={`صورة السيارة ${index + 1}`} />
            <div className="image-actions">
              {index > 0 && (
                <button
                  type="button"
                  className="image-action"
                  onClick={() => move(index, -1)}
                  title="تقديم الصورة"
                  aria-label="تقديم الصورة"
                >
                  <ArrowUpIcon size={14} />
                </button>
              )}
              {index < images.length - 1 && (
                <button
                  type="button"
                  className="image-action"
                  onClick={() => move(index, 1)}
                  title="تأخير الصورة"
                  aria-label="تأخير الصورة"
                >
                  <ArrowDownIcon size={14} />
                </button>
              )}
              <button
                type="button"
                className="image-action danger"
                onClick={() => remove(index)}
                title="حذف الصورة"
                aria-label="حذف الصورة"
              >
                <TrashIcon size={14} />
              </button>
            </div>
          </div>
        ))}

        <label className={`image-upload${uploading ? ' is-loading' : ''}`}>
          {uploading ? <span className="spinner" /> : <ImageIcon size={26} />}
          <span>{uploading ? 'جارٍ رفع الصور...' : 'إضافة صور'}</span>
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            onChange={handleFiles}
            disabled={uploading}
          />
        </label>
      </div>

      <p className="field-hint" style={{ marginTop: 10 }}>
        الصورة الأولى هي الصورة الرئيسية في الكارت. يمكنك رفع أكثر من صورة في المرة الواحدة (JPG أو
        PNG أو WebP، بحد أقصى 8 ميجابايت للصورة).
      </p>
    </div>
  );
}
