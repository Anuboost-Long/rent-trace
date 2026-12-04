"use client";
import { UserAtom } from "@/api/services/auth/jotai";
import Button from "@/components/common/button";
import ButtonLink from "@/components/common/button-link";
import CheckInput from "@/components/common/inputs/check-input";
import SelectInput from "@/components/common/inputs/select-input";
import TextInput from "@/components/common/inputs/text-input";
import { Route } from "@/constants/web-routes";
import useRoleEditor from "@/hooks/form/useRoleEditor";
import type { PermissionItem, RoleItem } from "@/types/access/models";
import { useAtomValue } from "jotai";
import { ChevronDown, ShieldCheck, SlidersHorizontal } from "lucide-react";
import { useState } from "react";

type RoleEditorProp = Readonly<{
  role: RoleItem | null;
  roles: RoleItem[];
  permissions: PermissionItem[];
}>;

const HIDDEN_RECORDS = "access.view_hidden_records";

export default function RoleEditor({
  role,
  roles,
  permissions,
}: RoleEditorProp) {
  const me = useAtomValue(UserAtom);
  const [openModules, setOpenModules] = useState<string[]>([]);
  const { direct, inherited, parent, setParent, toggle, save, pending, error } =
    useRoleEditor(role, roles);
  const kind = role?.kind ?? "ADMIN";
  const parentOptions = [
    { value: "", label: "No parent" },
    ...roles
      .filter(
        (candidate) =>
          candidate.kind === kind &&
          candidate.is_active &&
          candidate.code !== role?.code,
      )
      .map((candidate) => ({ value: candidate.code, label: candidate.name })),
  ];
  const parentName = roles.find((candidate) => candidate.code === parent)?.name;
  const holds = (code: string) =>
    me?.is_top_level_admin || me?.permissions.includes(code);
  const sides = [
    {
      label: "Platform administration",
      hint: "Users, access, bans and sessions. Only admin roles can hold these.",
      adminOnly: true,
    },
    {
      label: "Renting activity",
      hint: "Properties, tenancies, maintenance and reviews. Landlords and tenants use these; an admin role can hold them to act on someone's behalf.",
      adminOnly: false,
    },
  ].map(({ label, hint, adminOnly }) => ({
    label,
    hint,
    modules: Object.entries(
      Object.groupBy(
        permissions.filter(
          (permission) => permission.is_admin_only === adminOnly,
        ),
        (permission) => permission.module,
      ),
    ) as [string, PermissionItem[]][],
  }));

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        save({
          name: String(form.get("name")),
          description: String(form.get("description") ?? ""),
          ...(role &&
            !role.is_system && { is_active: form.get("is_active") === "on" }),
        });
      }}
      className="flex flex-col gap-6"
    >
      <section className="rounded-xl border border-default bg-background p-5 sm:p-6">
        <div className="mb-5 flex items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-brand-subtle text-fg-brand">
            <SlidersHorizontal aria-hidden className="size-5" />
          </span>
          <div>
            <h2 className="text-section">Role details</h2>
            <p className="mt-1 text-body-sm text-fg-secondary">
              Name this role and choose whether it inherits access from another
              role.
            </p>
          </div>
        </div>
        <div className="grid max-w-2xl gap-4 sm:grid-cols-2">
          <TextInput
            label="Name"
            name="name"
            defaultValue={role?.name}
            required
            error={error?.fields.name}
          />
          <TextInput
            label="Description"
            name="description"
            defaultValue={role?.description ?? ""}
            error={error?.fields.description}
          />
          <SelectInput
            label="Inherits from"
            name="parent"
            options={parentOptions}
            value={parent}
            onValueChange={setParent}
            disabled={role?.is_system}
            error={error?.fields.parent}
          />
          {role && !role.is_system && (
            <CheckInput
              name="is_active"
              label="Active"
              defaultChecked={role.is_active}
            />
          )}
          {error?.fields.is_active && (
            <p className="text-sm text-error">{error.fields.is_active}</p>
          )}
        </div>
      </section>

      <section className="rounded-xl border border-default bg-background p-5 sm:p-6">
        <div className="flex items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-brand-subtle text-fg-brand">
            <ShieldCheck aria-hidden className="size-5" />
          </span>
          <h2 className="text-section">Permissions</h2>
        </div>
        <p className="mt-1 mb-3 text-sm text-fg-secondary">
          Greyed out: inherited from {parentName ?? "the parent role"}, not
          available to this kind of role, or not held by you, so you can&apos;t
          hand it out.
        </p>
        <div className="flex flex-col gap-6">
          {sides
            .filter((side) => side.modules.length > 0)
            .map((side) => (
              <div key={side.label}>
                <h3 className="text-sm font-semibold">{side.label}</h3>
                <p className="mt-0.5 mb-2 text-sm text-fg-secondary">
                  {side.hint}
                </p>
                <div className="divide-y divide-default rounded-xl border border-default">
                  {side.modules.map(([module, items]) => (
                    <div key={module}>
                      <button
                        type="button"
                        aria-expanded={openModules.includes(
                          `${side.label}:${module}`,
                        )}
                        onClick={() =>
                          setOpenModules((open) =>
                            open.includes(module)
                              ? open.filter(
                                  (item) => item !== `${side.label}:${module}`,
                                )
                              : [...open, `${side.label}:${module}`],
                          )
                        }
                        className="flex min-h-14 w-full cursor-pointer items-center justify-between gap-3 px-4 py-3 text-left hover:bg-subtle focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-border"
                      >
                        <span className="font-medium capitalize">{module}</span>
                        <span className="flex items-center gap-3 text-body-sm text-fg-secondary">
                          {items.length}{" "}
                          {items.length === 1 ? "permission" : "permissions"}{" "}
                          <ChevronDown
                            aria-hidden
                            className={`size-4 transition-transform motion-reduce:transition-none ${openModules.includes(`${side.label}:${module}`) ? "rotate-180" : ""}`}
                          />
                        </span>
                      </button>
                      <div
                        inert={!openModules.includes(`${side.label}:${module}`)}
                        className={`grid transition-[grid-template-rows] duration-300 ease-in-out motion-reduce:transition-none ${openModules.includes(`${side.label}:${module}`) ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
                      >
                        <div className="min-h-0 overflow-hidden">
                          <fieldset className="border-t border-default bg-subtle p-4">
                            <legend className="sr-only">
                              {module} permissions
                            </legend>
                            <div className="grid gap-3 sm:grid-cols-2">
                              {items.map((permission) => {
                                const isInherited = inherited.has(
                                  permission.code,
                                );
                                const unavailable =
                                  permission.code === HIDDEN_RECORDS ||
                                  (permission.is_admin_only &&
                                    kind !== "ADMIN");
                                const disabled =
                                  isInherited ||
                                  unavailable ||
                                  !holds(permission.code);
                                return (
                                  <CheckInput
                                    key={permission.code}
                                    label={
                                      isInherited
                                        ? `${permission.name} (inherited)`
                                        : permission.name
                                    }
                                    checked={
                                      isInherited || direct.has(permission.code)
                                    }
                                    disabled={disabled || pending}
                                    onChange={() => toggle(permission.code)}
                                  />
                                );
                              })}
                            </div>
                          </fieldset>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
        </div>
        {error?.fields.permissions && (
          <p className="mt-2 text-sm text-error">{error.fields.permissions}</p>
        )}
      </section>

      {error && Object.keys(error.fields).length === 0 && (
        <p role="alert" className="text-sm text-error">
          {error.message}
        </p>
      )}
      <div className="flex gap-3">
        <Button type="submit" pending={pending}>
          {pending ? "Saving…" : role ? "Save changes" : "Create role"}
        </Button>
        <ButtonLink href={Route.admin.roles_tab} variant="secondary">
          Cancel
        </ButtonLink>
      </div>
    </form>
  );
}
