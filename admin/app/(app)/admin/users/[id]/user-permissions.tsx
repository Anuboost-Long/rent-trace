"use client";
import Button from "@/components/common/button";
import Card from "@/components/common/card";
import SelectInput from "@/components/common/inputs/select-input";
import TextInput from "@/components/common/inputs/text-input";
import LocalTime from "@/components/common/local-time";
import ConfirmDialog from "@/components/common/modal/confirm-dialog";
import useGrants from "@/hooks/form/useGrants";
import type { PermissionItem, UserPermissions } from "@/types/access/models";
import {
  Check,
  ChevronDown,
  KeyRound,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { useState } from "react";

type UserPermissionsProp = Readonly<{
  userId: number;
  name: string;
  data: UserPermissions;
  allPermissions: PermissionItem[];
}>;

export default function UserPermissionsSection({
  userId,
  name,
  data,
  allPermissions,
}: UserPermissionsProp) {
  const { pending, error, grant, revoke } = useGrants(userId);
  const [revoking, setRevoking] = useState<string | null>(null);
  const [formKey, setFormKey] = useState(0);
  const [openModules, setOpenModules] = useState<string[]>([]);

  const activeGrants = data.grants.filter((item) => item.is_active);
  const available = allPermissions
    .filter((permission) => !data.effective.includes(permission.code))
    .toSorted((a, b) => a.module.localeCompare(b.module))
    .map((permission) => ({
      value: permission.code,
      label: permission.name,
      hint: permission.code,
      group: permission.module,
    }));
  const throughRoles = Object.entries(
    Object.groupBy(data.through_roles, (permission) => permission.module),
  );

  return (
    <>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
        <Card>
          <div className="mb-3 flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-brand-subtle text-fg-brand">
              <ShieldCheck aria-hidden className="size-5" />
            </span>
            <div>
              <h3 className="font-semibold">Role permissions</h3>
              <p className="text-body-sm text-fg-secondary">
                Access included through {data.roles.join(", ") || "their role"}.
                Open an area to see its permissions.
              </p>
            </div>
          </div>
          {throughRoles.length === 0 ? (
            <p className="rounded-lg bg-subtle p-4 text-body-sm text-fg-secondary">
              No permissions from their role.
            </p>
          ) : (
            <div className="overflow-hidden rounded-xl border border-default">
              {throughRoles.map(([module, items]) => {
                const open = openModules.includes(module);
                const panelId = `permissions-${userId}-${module}`;
                return (
                  <div
                    key={module}
                    className="border-b border-default last:border-b-0"
                  >
                    <button
                      type="button"
                      aria-expanded={open}
                      aria-controls={panelId}
                      onClick={() =>
                        setOpenModules((current) =>
                          open
                            ? current.filter((item) => item !== module)
                            : [...current, module],
                        )
                      }
                      className="flex min-h-14 w-full items-center justify-between gap-3 px-4 py-3 text-left hover:bg-subtle focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-border"
                    >
                      <span className="font-medium capitalize">{module}</span>
                      <span className="flex shrink-0 items-center gap-3 text-body-sm text-fg-secondary">
                        {items?.length ?? 0}{" "}
                        {(items?.length ?? 0) === 1
                          ? "permission"
                          : "permissions"}
                        <ChevronDown
                          aria-hidden
                          className={`size-4 transition-transform duration-300 motion-reduce:transition-none ${open ? "rotate-180" : ""}`}
                        />
                      </span>
                    </button>
                    <div
                      id={panelId}
                      aria-hidden={!open}
                      className={`grid transition-[grid-template-rows,opacity] duration-300 ease-in-out motion-reduce:transition-none ${open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
                    >
                      <div className="min-h-0 overflow-hidden">
                        <ul className="grid gap-x-6 gap-y-3 border-t border-default bg-subtle px-4 py-4 sm:grid-cols-2 xl:grid-cols-3">
                          {items?.map((item) => (
                            <li
                              key={item.code}
                              className="flex min-w-0 items-start gap-2 text-body-sm"
                            >
                              <Check
                                aria-hidden
                                className="mt-0.5 size-4 shrink-0 text-success"
                              />
                              <span className="min-w-0 break-words">
                                {item.name}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        <Card>
          <div className="mb-3 flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-muted text-fg-secondary">
              <KeyRound aria-hidden className="size-5" />
            </span>
            <div>
              <h3 className="font-semibold">Individual grants</h3>
              <p className="text-body-sm text-fg-secondary">
                Extra permissions granted directly to {name}.
              </p>
            </div>
          </div>
          <div className="rounded-xl border border-default">
            {activeGrants.length === 0 ? (
              <p className="p-4 text-body-sm text-fg-secondary">
                No individual grants yet.
              </p>
            ) : (
              <ul className="divide-y divide-default">
                {activeGrants.map((item) => (
                  <li
                    key={item.code}
                    className="flex items-start justify-between gap-4 p-4"
                  >
                    <div className="min-w-0 text-body-sm">
                      <p className="font-medium">{item.name}</p>
                      <p className="text-fg-secondary">
                        {item.reason} · <LocalTime iso={item.created_at} />
                      </p>
                    </div>
                    <Button
                      variant="quiet"
                      size="icon"
                      title="Revoke"
                      aria-label={`Revoke ${item.name}`}
                      onClick={() => setRevoking(item.code)}
                    >
                      <Trash2 aria-hidden className="size-4" />
                    </Button>
                  </li>
                ))}
              </ul>
            )}
            <form
              key={formKey}
              onSubmit={async (event) => {
                event.preventDefault();
                const form = new FormData(event.currentTarget);
                const ok = await grant(
                  String(form.get("permission")),
                  String(form.get("reason")),
                );
                if (ok) setFormKey((key) => key + 1);
              }}
              className="grid grid-cols-1 gap-4 border-t border-default p-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end lg:grid-cols-1"
            >
              <SelectInput
                className="sm:col-span-2 lg:col-span-1"
                label="Permission"
                name="permission"
                options={available}
                error={error?.fields.permission}
              />
              <TextInput
                label="Reason"
                name="reason"
                placeholder="Why they need it"
                required
                error={error?.fields.reason}
              />
              <Button
                type="submit"
                pending={pending}
                disabled={available.length === 0}
                className="max-sm:w-full lg:w-full"
              >
                Add grant
              </Button>
              {error && Object.keys(error.fields).length === 0 && (
                <p
                  role="alert"
                  className="text-sm text-error sm:col-span-2 lg:col-span-1"
                >
                  {error.message}
                </p>
              )}
            </form>
          </div>
        </Card>
      </div>

      {revoking && (
        <ConfirmDialog
          open
          title="Revoke this grant?"
          message={`${name} loses this permission unless their role gives it.`}
          confirmLabel="Revoke"
          pending={pending}
          error={error?.message}
          onConfirm={async () => {
            if (await revoke(revoking)) setRevoking(null);
          }}
          onCancel={() => setRevoking(null)}
        />
      )}
    </>
  );
}
