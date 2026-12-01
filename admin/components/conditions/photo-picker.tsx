"use client";
import { ImagePlus, X } from "lucide-react";
import { MAX_FILE_BYTES } from "@/utils/property-files";
import { useRef, useState } from "react";

const MAX_PHOTOS = 5;

type PhotoPickerProp = Readonly<{
  photos: File[];
  onChange: (photos: File[]) => void;
}>;

export default function PhotoPicker({ photos, onChange }: PhotoPickerProp) {
  const picker = useRef<HTMLInputElement>(null);
  const [skipped, setSkipped] = useState<string[]>([]);

  return (
    <div>
      <p className="text-body-sm font-medium">Photos</p>
      <input
        ref={picker}
        type="file"
        accept="image/jpeg,image/png"
        multiple
        hidden
        onChange={(event) => {
          const picked = Array.from(event.target.files ?? []);
          const fits = (file: File) =>
            file.size > 0 && file.size <= MAX_FILE_BYTES;
          setSkipped(picked.filter((file) => !fits(file)).map((f) => f.name));
          onChange([...photos, ...picked.filter(fits)].slice(0, MAX_PHOTOS));
          event.target.value = "";
        }}
      />
      <ul className="mt-2 flex flex-wrap gap-2">
        {photos.map((photo, index) => (
          <li
            key={`${photo.name}-${photo.size}-${index}`}
            className="flex min-w-0 items-center gap-1 rounded-full border border-default bg-subtle py-1 pr-1 pl-3 text-caption"
          >
            <span className="max-w-32 truncate">{photo.name}</span>
            <button
              type="button"
              aria-label={`Remove ${photo.name}`}
              onClick={() => onChange(photos.filter((_, i) => i !== index))}
              className="grid size-5 shrink-0 place-items-center rounded-full hover:bg-muted focus-visible:outline-2 focus-visible:outline-brand-border"
            >
              <X aria-hidden className="size-3" />
            </button>
          </li>
        ))}
        {photos.length < MAX_PHOTOS && (
          <li>
            <button
              type="button"
              onClick={() => picker.current?.click()}
              className="inline-flex h-8 items-center gap-1.5 rounded-full border border-dashed border-strong px-3 text-caption text-fg-brand hover:bg-brand-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-border"
            >
              <ImagePlus aria-hidden className="size-4" />
              Add photos
            </button>
          </li>
        )}
      </ul>
      {skipped.length > 0 && (
        <p role="alert" className="mt-1.5 text-caption text-error">
          Left out because they are over 10 MB: {skipped.join(", ")}.
        </p>
      )}
      <p className="mt-1.5 text-caption text-fg-tertiary">
        Up to {MAX_PHOTOS} JPEG or PNG images, 10 MB each.
      </p>
    </div>
  );
}
