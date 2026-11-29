import Button from "@/components/common/button";
import SelectInput from "@/components/common/inputs/select-input";
import TextInput from "@/components/common/inputs/text-input";
import { Route } from "@/constants/web-routes";
import type { PermissionItem } from "@/types/access/models";
import Form from "next/form";

type GrantsFilterProp = Readonly<{
  q?: string;
  permission?: string;
  permissions: PermissionItem[];
  workspace?: boolean;
}>;

export default function GrantsFilter({
  q,
  permission,
  permissions,
  workspace = false,
}: GrantsFilterProp) {
  return (
    <Form
      scroll={false}
      action={workspace ? Route.admin.access : Route.admin.grants}
      className="mb-4 grid gap-4 rounded-xl border border-default bg-background p-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,16rem)_auto] sm:items-end"
    >
      {workspace && <input type="hidden" name="tab" value="grants" />}
      <TextInput
        label="Person"
        name="q"
        type="search"
        placeholder="Name or email"
        defaultValue={q}
      />
      <SelectInput
        label="Permission"
        name="permission"
        defaultValue={permission ?? ""}
        options={[
          { value: "", label: "All permissions" },
          ...permissions.map((item) => ({
            value: item.code,
            label: item.name,
          })),
        ]}
      />
      <Button type="submit">Search</Button>
    </Form>
  );
}
