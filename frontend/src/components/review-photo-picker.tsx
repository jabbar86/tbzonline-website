"use client";

import { useEffect, useRef, useState } from "react";
import { Camera, X } from "lucide-react";

export const MAX_REVIEW_PHOTOS = 3;

/** Longest side after shrinking: plenty for a review photo. */
const MAX_SIDE = 1600;
const QUALITY = 0.82;

export type ReviewPhoto = { file: File; preview: string };

/**
 * Phone photos are often 3–8MB. Shrunk here to a JPEG of about 200–500KB, so
 * three of them upload quickly and fit in one request.
 */
async function shrink(file: File): Promise<File> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", QUALITY),
  );
  if (!blob) throw new Error("Could not process the photo");
  const name = file.name.replace(/\.[^.]+$/, "") || "photo";
  return new File([blob], `${name}.jpg`, { type: "image/jpeg" });
}

/** Picks up to three photos, with thumbnails and a remove button on each. */
export function ReviewPhotoPicker({
  photos,
  onChange,
}: {
  photos: ReviewPhoto[];
  onChange: (photos: ReviewPhoto[]) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Free the thumbnails' memory when the form goes away.
  const latest = useRef(photos);
  useEffect(() => {
    latest.current = photos;
  }, [photos]);
  useEffect(
    () => () => latest.current.forEach((p) => URL.revokeObjectURL(p.preview)),
    [],
  );

  const add = async (files: FileList | null) => {
    if (!files?.length) return;
    setError(null);
    const room = MAX_REVIEW_PHOTOS - photos.length;
    const picked = Array.from(files).filter((f) => f.type.startsWith("image/"));
    if (picked.length > room) {
      setError(`You can add up to ${MAX_REVIEW_PHOTOS} photos.`);
    }

    setBusy(true);
    const added: ReviewPhoto[] = [];
    for (const file of picked.slice(0, room)) {
      try {
        const small = await shrink(file);
        added.push({ file: small, preview: URL.createObjectURL(small) });
      } catch {
        setError("One photo could not be read. Try a JPEG or PNG.");
      }
    }
    setBusy(false);
    onChange([...photos, ...added]);
    if (input.current) input.current.value = "";
  };

  const remove = (index: number) => {
    URL.revokeObjectURL(photos[index].preview);
    onChange(photos.filter((_, i) => i !== index));
  };

  return (
    <div className="flex flex-col gap-1.5 text-sm">
      <span>
        Photos <span className="text-ink-muted">(optional, up to 3)</span>
      </span>
      <div className="flex flex-wrap gap-2">
        {photos.map((photo, index) => (
          <div
            key={photo.preview}
            className="thumb-in relative size-20 overflow-hidden border border-border-subtle"
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- local preview */}
            <img
              src={photo.preview}
              alt={`Photo ${index + 1}`}
              className="size-full object-cover"
            />
            <button
              type="button"
              onClick={() => remove(index)}
              aria-label={`Remove photo ${index + 1}`}
              className="absolute top-1 right-1 flex size-6 items-center justify-center rounded-full bg-ink/75 text-white"
            >
              <X className="size-3.5" aria-hidden />
            </button>
          </div>
        ))}
        {photos.length < MAX_REVIEW_PHOTOS ? (
          <button
            type="button"
            onClick={() => input.current?.click()}
            disabled={busy}
            className="flex size-20 flex-col items-center justify-center gap-1 border border-dashed border-border-subtle text-xs text-ink-muted hover:border-ink hover:text-ink disabled:opacity-60"
          >
            <Camera className="size-5" aria-hidden />
            {busy ? "Adding…" : "Add photo"}
          </button>
        ) : null}
      </div>
      <input
        ref={input}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(event) => add(event.target.files)}
      />
      {error ? (
        <p className="text-xs text-red-700" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

/** Puts the chosen photos on the form data the review action receives. */
export function withPhotos(formData: FormData, photos: ReviewPhoto[]) {
  formData.delete("photos");
  for (const photo of photos) formData.append("photos", photo.file);
  return formData;
}
