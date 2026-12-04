"use client";
import { spawnRipple } from "@/utils/ripple";
import clsx from "clsx";
import { LoaderCircle } from "lucide-react";

import {
  buttonClassName,
  type ButtonSize,
  type ButtonVariant,
} from "./button-class-name";

type ButtonProp = Readonly<
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: ButtonVariant;
    size?: ButtonSize;
    pending?: boolean;
    /** What the button says while it is working, for example "Sending…". */
    pendingLabel?: string;
  }
>;

export default function Button({
  variant,
  size,
  pending,
  pendingLabel,
  className,
  disabled,
  children,
  onPointerDown,
  ...props
}: ButtonProp) {
  let content = children;
  if (pending) content = size === "icon" ? null : (pendingLabel ?? children);
  return (
    <button
      {...props}
      onPointerDown={(event) => {
        spawnRipple(event);
        onPointerDown?.(event);
      }}
      disabled={disabled || pending}
      aria-busy={pending || undefined}
      className={clsx(
        buttonClassName(variant, size),
        pending && "gap-2",
        className,
      )}
    >
      {pending && (
        <LoaderCircle
          aria-hidden
          className="size-4 shrink-0 animate-spin motion-reduce:animate-none"
        />
      )}
      {content}
    </button>
  );
}
