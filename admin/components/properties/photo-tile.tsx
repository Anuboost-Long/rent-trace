"use client";
import Button from "@/components/common/button";
import {
  InputBoxClassName,
  InputClassName,
} from "@/components/common/inputs/config";
import type { PropertyFile } from "@/types/properties/models";
import { fileUrl } from "@/utils/property-files";
import clsx from "clsx";
import { Check, Pencil, X } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

import HoverDeleteButton from "./hover-delete-button";

type PhotoTileProp = Readonly<{
  audience: string;
  propertyId: number;
  unitId?: number;
  file: PropertyFile;
  canManage: boolean;
  busy: boolean;
  removed: boolean;
  onMakeCover: () => void;
  onSaveCaption: (caption: string) => Promise<boolean>;
  onRemove: () => void;
  onUndoRemoval: () => void;
}>;

export default function PhotoTile({
  audience,
  propertyId,
  unitId,
  file,
  canManage,
  busy,
  removed,
  onMakeCover,
  onSaveCaption,
  onRemove,
  onUndoRemoval,
}: PhotoTileProp) {
  const [editing, setEditing] = useState(false);
  const description = file.caption ?? file.original_name;

  return (
    <li className="group overflow-hidden rounded-xl border border-default">
      <div className="relative aspect-[4/3] overflow-hidden bg-subtle">
        <Image
          src={fileUrl(audience, propertyId, file.id, unitId)}
          alt={description}
          fill
          unoptimized
          sizes="(min-width: 640px) 33vw, 50vw"
          className="object-cover object-center"
        />
        {file.is_cover && !removed && (
          <span className="absolute top-2 left-2 rounded-md border border-default bg-background px-2 py-0.5 text-xs font-medium">
            Cover
          </span>
        )}
        {canManage && !removed && !editing && (
          <HoverDeleteButton
            label={`Remove ${description}`}
            onClick={onRemove}
          />
        )}
        {removed && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-background/85 text-sm">
            <p className="font-medium">Removed when you save</p>
            <Button variant="quiet" size="sm" onClick={onUndoRemoval}>
              Undo
            </Button>
          </div>
        )}
      </div>
      <div className="flex flex-col gap-2 p-3">
        {editing ? (
          <form
            onSubmit={async (event) => {
              event.preventDefault();
              const caption = String(
                new FormData(event.currentTarget).get("caption") ?? "",
              );
              if (await onSaveCaption(caption)) setEditing(false);
            }}
            className="flex h-9 items-center gap-2"
          >
            <label htmlFor={`caption-${file.id}`} className="sr-only">
              Caption
            </label>
            <div
              className={clsx(InputBoxClassName, "h-9 min-w-0 flex-1 px-2.5")}
            >
              <input
                id={`caption-${file.id}`}
                name="caption"
                defaultValue={file.caption ?? ""}
                maxLength={200}
                autoFocus
                placeholder="Add a caption"
                className={InputClassName}
              />
            </div>
            <Button
              type="submit"
              size="icon"
              className="shrink-0"
              aria-label="Save caption"
              pending={busy}
            >
              <Check aria-hidden className="size-4" />
            </Button>
            <Button
              type="button"
              variant="quiet"
              size="icon"
              className="shrink-0"
              aria-label="Cancel"
              onClick={() => setEditing(false)}
            >
              <X aria-hidden className="size-4" />
            </Button>
          </form>
        ) : (
          <p className="flex h-9 min-w-0 items-center truncate text-sm">
            {file.caption ?? (
              <span className="text-fg-tertiary">No caption</span>
            )}
          </p>
        )}
        <div className="flex h-9 items-center gap-2">
          {canManage && !editing && !removed && (
            <>
              {!file.is_cover && (
                <Button
                  variant="quiet"
                  size="sm"
                  onClick={onMakeCover}
                  disabled={busy}
                >
                  Make cover
                </Button>
              )}
              <Button
                variant="quiet"
                size="icon"
                className="ml-auto shrink-0"
                aria-label={`Edit caption of ${description}`}
                title="Edit caption"
                onClick={() => setEditing(true)}
              >
                <Pencil aria-hidden className="size-4" />
              </Button>
            </>
          )}
        </div>
      </div>
    </li>
  );
}
