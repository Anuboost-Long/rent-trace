import Button from "@/components/common/button";
import SelectInput from "@/components/common/inputs/select-input";
import TextInput from "@/components/common/inputs/text-input";
import { Route } from "@/constants/web-routes";
import { Search } from "lucide-react";
import Form from "next/form";

type UsersFilterProp = Readonly<{ q?: string; role?: string; status?: string }>;

export default function UsersFilter({ q, role, status }: UsersFilterProp) {
  return (
    <Form
      scroll={false}
      action={Route.admin.users}
      role="search"
      className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.5fr)_minmax(0,0.5fr)_auto] lg:items-end"
    >
      <TextInput
        name="q"
        label="Search"
        type="search"
        placeholder="Name or email"
        defaultValue={q}
        rightSlot={<Search aria-hidden className="size-4 text-fg-tertiary" />}
      />
      <SelectInput
        name="role"
        label="Role"
        defaultValue={role ?? ""}
        options={[
          { value: "", label: "All roles" },
          { value: "TENANT", label: "Tenants" },
          { value: "LANDLORD", label: "Landlords" },
          { value: "ADMIN", label: "Admins" },
        ]}
      />
      <SelectInput
        name="status"
        label="Status"
        defaultValue={status ?? ""}
        options={[
          { value: "", label: "All statuses" },
          { value: "ACTIVE", label: "Active" },
          { value: "SUSPENDED", label: "Suspended" },
        ]}
      />
      <Button type="submit">Apply filters</Button>
    </Form>
  );
}
