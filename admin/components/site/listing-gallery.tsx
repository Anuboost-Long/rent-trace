"use client";
import clsx from "clsx";
import { ChevronLeft, ChevronRight, ImageIcon } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

type GalleryPhoto = { id: number; url: string; caption: string | null };

type ListingGalleryProp = Readonly<{
  title: string;
  photos: GalleryPhoto[];
  priority?: boolean;
}>;

export default function ListingGallery({
  title,
  photos,
  priority,
}: ListingGalleryProp) {
  const [index, setIndex] = useState(0);

  if (photos.length === 0) {
    return (
      <div className="flex aspect-16/10 items-center justify-center rounded-2xl bg-subtle">
        <ImageIcon
          aria-hidden
          className="size-10 text-fg-tertiary"
          strokeWidth={1.5}
        />
        <span className="sr-only">No photos yet</span>
      </div>
    );
  }

  const current = photos[index];
  const go = (step: number) =>
    setIndex((value) => (value + step + photos.length) % photos.length);

  return (
    <div>
      <div className="relative aspect-16/10 overflow-hidden rounded-2xl bg-subtle">
        <Image
          key={current.id}
          src={current.url}
          alt={current.caption ?? title}
          fill
          unoptimized
          priority={priority}
          sizes="(min-width: 1024px) 60vw, 100vw"
          className="animate-panel-in object-cover motion-reduce:animate-none"
        />
        {photos.length > 1 && (
          <>
            <button
              type="button"
              aria-label="Previous photo"
              onClick={() => go(-1)}
              className="absolute top-1/2 left-3 flex size-11 -translate-y-1/2 items-center justify-center rounded-full border border-default bg-background hover:bg-brand hover:text-on-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-border"
            >
              <ChevronLeft aria-hidden className="size-5" />
            </button>
            <button
              type="button"
              aria-label="Next photo"
              onClick={() => go(1)}
              className="absolute top-1/2 right-3 flex size-11 -translate-y-1/2 items-center justify-center rounded-full border border-default bg-background hover:bg-brand hover:text-on-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-border"
            >
              <ChevronRight aria-hidden className="size-5" />
            </button>
            <span className="absolute right-3 bottom-3 rounded-md bg-background px-2 py-0.5 text-xs font-medium">
              {index + 1} of {photos.length}
            </span>
          </>
        )}
      </div>
      {photos.length > 1 && (
        <ul className="mt-2 flex gap-2 overflow-x-auto overscroll-x-contain p-1 sm:mt-3">
          {photos.map((photo, position) => (
            <li key={photo.id} className="w-12 shrink-0 sm:w-16">
              <button
                type="button"
                aria-label={`Show photo ${position + 1}`}
                aria-current={position === index}
                onClick={() => setIndex(position)}
                className={clsx(
                  "relative block aspect-square w-full overflow-hidden rounded-lg",
                  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-border",
                  position === index
                    ? "ring-2 ring-brand-border"
                    : "opacity-70 hover:opacity-100",
                )}
              >
                <Image
                  src={photo.url}
                  alt=""
                  fill
                  unoptimized
                  sizes="(min-width: 640px) 64px, 48px"
                  className="object-cover"
                />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
