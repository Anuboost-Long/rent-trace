import Button from "@/components/common/button";
import SelectInput from "@/components/common/inputs/select-input";
import TextInput from "@/components/common/inputs/text-input";
import { Route } from "@/constants/web-routes";
import Form from "next/form";

type AuditFilterProp = Readonly<{ q?: string; source?: string }>;

export default function AuditFilter({ q, source }: AuditFilterProp) {
  return (
    <Form
      scroll={false}
      action={Route.admin.audit}
      className="mb-4 grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,12rem)_auto] sm:items-end"
    >
      <TextInput
        label="Search"
        name="q"
        type="search"
        placeholder="Person, role, action or reason"
        defaultValue={q}
      />
      <SelectInput
        label="What changed"
        name="source"
        defaultValue={source ?? ""}
        options={[
          { value: "", label: "Accounts and roles" },
          { value: "ACCOUNT", label: "Accounts" },
          { value: "ROLE", label: "Roles" },
        ]}
      />
      <Button type="submit">Search</Button>
    </Form>
  );
}
