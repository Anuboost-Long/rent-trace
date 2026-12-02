import Button from "@/components/common/button";
import SelectInput from "@/components/common/inputs/select-input";
import TextInput from "@/components/common/inputs/text-input";
import {
  labelOptions,
  PropertyRoutes,
  PropertyStatusLabel,
} from "@/constants/properties";
import type { PropertyAudience } from "@/types/properties/models";
import clsx from "clsx";
import Form from "next/form";

type PropertiesFilterProp = Readonly<{
  audience: PropertyAudience;
  q?: string;
  status?: string;
}>;

export default function PropertiesFilter({
  audience,
  q,
  status,
}: PropertiesFilterProp) {
  return (
    <Form
      scroll={false}
      action={PropertyRoutes[audience].list}
      className={clsx(
        "grid gap-4",
        audience === "landlord"
          ? "md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_auto] md:items-end"
          : "mb-4 sm:grid-cols-[1fr_12rem_auto] sm:items-end",
      )}
    >
      <TextInput
        label="Search"
        name="q"
        type="search"
        placeholder={
          audience === "landlord" ? "Name or address" : "Name, address or owner"
        }
        defaultValue={q}
      />
      <SelectInput
        label="Status"
        name="status"
        defaultValue={status ?? ""}
        options={[
          { value: "", label: "All statuses" },
          ...labelOptions(PropertyStatusLabel),
        ]}
      />
      <Button type="submit">Search</Button>
    </Form>
  );
}
