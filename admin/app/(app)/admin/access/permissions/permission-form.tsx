"use client";
import Button from "@/components/common/button";
import ButtonLink from "@/components/common/button-link";
import CheckInput from "@/components/common/inputs/check-input";
import TextInput from "@/components/common/inputs/text-input";
import { Route } from "@/constants/web-routes";
import usePermissionForm from "@/hooks/form/usePermissionForm";
import type { PermissionItem } from "@/types/access/models";

export default function PermissionForm({
  permission,
}: Readonly<{ permission: PermissionItem | null }>) {
  const { pending, error, save } = usePermissionForm(permission);

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        save({
          code: String(form.get("code") ?? ""),
          name: String(form.get("name")),
          is_admin_only: form.get("is_admin_only") === "on",
          is_active: form.get("is_active") === "on",
        });
      }}
      className="flex flex-col gap-6"
    >
      <section className="rounded-xl border border-default bg-background p-5 sm:p-6">
        <h2 className="text-section">Permission details</h2>
        <p className="mt-1 text-body-sm text-fg-secondary">
          Choose a clear name and a unique code for this permission.
        </p>
        <div className="mt-5 grid max-w-2xl gap-4 sm:grid-cols-2">
          <TextInput
            label="Code"
            name="code"
            placeholder="module.action"
            defaultValue={permission?.code}
            disabled={permission !== null}
            required={permission === null}
            error={error?.fields.code}
          />
          <TextInput
            label="Name"
            name="name"
            defaultValue={permission?.name}
            required
            error={error?.fields.name}
          />
        </div>
        {permission === null && (
          <p className="mt-3 text-sm text-fg-secondary">
            Use lowercase, like reports.export. The code cannot be changed
            later.
          </p>
        )}
      </section>
      <section className="rounded-xl border border-default bg-background p-5 sm:p-6">
        <h2 className="text-section">Access settings</h2>
        <p className="mt-1 mb-5 text-body-sm text-fg-secondary">
          Control who can receive this permission and whether it is available.
        </p>
        <div className="flex flex-col gap-4">
          <CheckInput
            name="is_admin_only"
            label="Only admins can hold it"
            defaultChecked={permission?.is_admin_only}
          />
          {error?.fields.is_admin_only && (
            <p className="text-sm text-error">{error.fields.is_admin_only}</p>
          )}
          {permission && (
            <CheckInput
              name="is_active"
              label="Active"
              defaultChecked={permission.is_active}
            />
          )}
        </div>
      </section>
      {error && Object.keys(error.fields).length === 0 && (
        <p role="alert" className="text-sm text-error">
          {error.message}
        </p>
      )}
      <div className="flex gap-3">
        <Button type="submit" pending={pending}>
          {pending
            ? "Saving…"
            : permission
              ? "Save changes"
              : "Create permission"}
        </Button>
        <ButtonLink href={Route.admin.permissions_tab} variant="quiet">
          Cancel
        </ButtonLink>
      </div>
    </form>
  );
}
