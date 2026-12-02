"use client";
import { handleSignOut } from "@/api/services/auth/serve-action";
import { useTransition } from "react";

import ConfirmDialog from "./confirm-dialog";

type LogOutDialogProp = Readonly<{ open: boolean; onClose: () => void }>;

// The one confirmation before logging out, shared by the sidebar shell and the site header.
export default function LogOutDialog({ open, onClose }: LogOutDialogProp) {
  const [pending, startLogOut] = useTransition();

  return (
    <ConfirmDialog
      open={open}
      title="Log out?"
      message="You'll be logged out on this device and need to sign in again."
      confirmLabel={pending ? "Logging out…" : "Log out"}
      confirmVariant="danger"
      pending={pending}
      onConfirm={() => startLogOut(() => handleSignOut())}
      onCancel={() => {
        if (!pending) onClose();
      }}
    />
  );
}
