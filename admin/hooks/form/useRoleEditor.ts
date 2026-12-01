"use client";
import {
  handleCreateRole,
  handleUpdateRole,
} from "@/api/services/access/serve-action";
import { Route } from "@/constants/web-routes";
import type { RoleItem } from "@/types/access/models";
import { useRouter } from "next/navigation";
import { useState } from "react";
import useApiError from "@/hooks/useApiError";
import { toast } from "@/utils/toast";
import { reach } from "@/utils/reach";

const useRoleEditor = (role: RoleItem | null, allRoles: RoleItem[]) => {
  const router = useRouter();
  const [direct, setDirect] = useState(() => new Set(role?.permissions ?? []));
  const [parent, setParent] = useState(role?.parent ?? "");
  const [pending, setPending] = useState(false);
  const [error, setError] = useApiError();

  const parentRole = allRoles.find((candidate) => candidate.code === parent);
  const inherited = new Set(
    parentRole
      ? [...parentRole.permissions, ...parentRole.inherited_permissions]
      : [],
  );

  const toggle = (code: string) =>
    setDirect((current) => {
      const next = new Set(current);
      if (!next.delete(code)) next.add(code);
      return next;
    });

  const save = async (fields: {
    name: string;
    description: string;
    is_active?: boolean;
  }) => {
    setPending(true);
    setError(null);
    const body = {
      ...fields,
      parent: parent || null,
      permissions: [...direct].filter((code) => !inherited.has(code)),
    };
    const { error } = role
      ? await reach(handleUpdateRole(role.code, body))
      : await reach(handleCreateRole(body));
    setPending(false);
    setError(error);
    if (error) return;
    toast.success("Role saved");
    router.push(Route.admin.roles_tab);
    router.refresh();
  };

  return { direct, inherited, parent, setParent, toggle, save, pending, error };
};

export default useRoleEditor;
