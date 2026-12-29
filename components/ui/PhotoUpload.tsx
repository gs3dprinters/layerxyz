'use client';

import { useEffect, useRef, useState } from 'react';
import { AlertCircle, ImagePlus, Loader2, RotateCw, X } from 'lucide-react';
import { MAX_STATUE_PHOTOS, STATUE_PHOTO_RETENTION_DAYS } from '@/lib/statue-photos';

const MAX_SIDE_PX = 2000;

interface Photo {
  key: string;
  name: string;
  file: File;
  preview: string;
  status: 'uploading' | 'ready' | 'failed';
  link?: string;
}

/** Shrinks a photo to a JPEG that uploads quickly. Redrawing it also removes the location a phone saves in it. */
async function toSmallJpeg(file: File): Promise<Blob> {
  const image = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const scale = Math.min(1, MAX_SIDE_PX / Math.max(image.width, image.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas is unavailable');
  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Photo conversion failed'))), 'image/jpeg', 0.85)
  );
}

/** Uploads photos as soon as they are chosen, so WhatsApp can open straight from the submit click. */
export function usePhotoUploads() {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [error, setError] = useState('');
  const previews = useRef(new Set<string>());

  useEffect(() => {
    const urls = previews.current;
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  const patch = (key: string, change: Partial<Photo>) =>
    setPhotos((current) => current.map((photo) => (photo.key === key ? { ...photo, ...change } : photo)));

  const send = async (key: string, jpeg: Blob) => {
    try {
      const response = await fetch('/api/statue-photos', {
        method: 'POST',
        headers: { 'Content-Type': 'image/jpeg' },
        body: jpeg,
      });
      if (!response.ok) throw new Error(`Upload failed with ${response.status}`);
      const { path } = (await response.json()) as { path: string };
      patch(key, { status: 'ready', link: new URL(path, window.location.origin).href });
    } catch {
      patch(key, { status: 'failed' });
    }
  };

  const add = async (files: File[]) => {
    setError('');
    const room = MAX_STATUE_PHOTOS - photos.length;
    if (files.length > room) {
      setError(`You can add up to ${MAX_STATUE_PHOTOS} photos. Send any others in the WhatsApp chat.`);
    }
    await Promise.all(
      files.slice(0, Math.max(0, room)).map(async (file) => {
        let jpeg: Blob;
        try {
          jpeg = await toSmallJpeg(file);
        } catch {
          setError(`We could not open "${file.name}". Please choose a JPG or PNG photo.`);
          return;
        }
        const preview = URL.createObjectURL(jpeg);
        previews.current.add(preview);
        const key = crypto.randomUUID();
        const small = new File([jpeg], file.name, { type: 'image/jpeg' });
        // Checked again here because a second batch can be chosen while the first is still being shrunk
        setPhotos((current) =>
          current.length >= MAX_STATUE_PHOTOS
            ? current
            : [...current, { key, name: file.name, file: small, preview, status: 'uploading' }]
        );
        await send(key, jpeg);
      })
    );
  };

  const remove = (key: string) => {
    setError('');
    setPhotos((current) => current.filter((photo) => photo.key !== key));
  };

  const retry = (photo: Photo) => {
    patch(photo.key, { status: 'uploading' });
    void send(photo.key, photo.file);
  };

  return {
    photos,
    error,
    add,
    remove,
    retry,
    links: photos.flatMap((photo) => (photo.link ? [photo.link] : [])),
    isUploading: photos.some((photo) => photo.status === 'uploading'),
    hasFailed: photos.some((photo) => photo.status === 'failed'),
  };
}

export function PhotoUpload({ uploads }: { uploads: ReturnType<typeof usePhotoUploads> }) {
  const { photos, error, add, remove, retry } = uploads;
  const [isDragging, setIsDragging] = useState(false);
  const isFull = photos.length >= MAX_STATUE_PHOTOS;

  return (
    <div>
      <div className="flex items-center justify-between gap-4 mb-2">
        <label
          htmlFor="statue-photos"
          className="text-xs font-mono uppercase tracking-wider text-[#242321] font-semibold"
        >
          Reference Photos (Optional)
        </label>
        <span className="text-xs text-[#6F6B63]" aria-live="polite">
          {photos.length} of {MAX_STATUE_PHOTOS}
        </span>
      </div>

      {!isFull && (
        <label
          htmlFor="statue-photos"
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            void add(Array.from(e.dataTransfer.files));
          }}
          className={`flex flex-col items-center justify-center p-7 rounded-2xl border-2 border-dashed text-center cursor-pointer transition-colors focus-within:ring-2 focus-within:ring-[#242321] ${
            isDragging ? 'bg-[#E8DCCB]/40 border-[#242321]' : 'bg-white border-[#D4C5B0] hover:border-[#242321]'
          }`}
        >
          <ImagePlus size={26} className="text-[#6F6B63] mb-2" aria-hidden="true" />
          <span className="text-sm font-semibold text-[#242321]">Add photos</span>
          <span className="text-xs text-[#6F6B63] mt-1 max-w-sm leading-relaxed">
            A clear front view, a side view and a photo of the clothing give the best likeness.
          </span>
          <input
            id="statue-photos"
            type="file"
            accept="image/*"
            multiple
            className="sr-only"
            onChange={(e) => {
              const files = Array.from(e.target.files ?? []);
              e.target.value = '';
              void add(files);
            }}
          />
        </label>
      )}

      {error && (
        <p role="alert" className="mt-3 flex items-start gap-2 text-xs text-red-700">
          <AlertCircle size={14} className="mt-0.5 flex-shrink-0" aria-hidden="true" />
          {error}
        </p>
      )}

      {photos.length > 0 && (
        <ul className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-4">
          {photos.map((photo) => (
            <li key={photo.key} className="relative bg-white p-2 rounded-2xl border border-[#E8DCCB]">
              <div className="relative h-28 rounded-xl overflow-hidden bg-[#EDE5D8]">
                {/* A local preview, so next/image has nothing to optimise */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={photo.preview} alt={photo.name} className="w-full h-full object-contain" />
                {photo.status === 'uploading' && (
                  <span className="absolute inset-0 flex items-center justify-center bg-white/70" role="status">
                    <Loader2 size={22} className="animate-spin text-[#242321]" aria-hidden="true" />
                    <span className="sr-only">Uploading {photo.name}</span>
                  </span>
                )}
              </div>
              {photo.status === 'failed' ? (
                <button
                  type="button"
                  onClick={() => retry(photo)}
                  className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-red-700 hover:underline"
                >
                  <RotateCw size={12} aria-hidden="true" />
                  Failed. Try again
                </button>
              ) : (
                <span className="block text-xs text-[#6F6B63] mt-1.5 truncate">
                  {photo.status === 'ready' ? 'Added' : 'Uploading'}
                </span>
              )}
              <button
                type="button"
                onClick={() => remove(photo.key)}
                aria-label={`Remove ${photo.name}`}
                className="absolute -top-2 -right-2 bg-[#242321] text-white p-1.5 rounded-full shadow-sm hover:bg-red-700"
              >
                <X size={14} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <p className="mt-3 text-xs text-[#6F6B63] leading-relaxed">
        Your WhatsApp message will include links to these photos. Anyone with a link can open that photo.
        We delete uploaded photos after {STATUE_PHOTO_RETENTION_DAYS} days.
      </p>
    </div>
  );
}
