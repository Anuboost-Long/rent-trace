"use client";
import { UserAtom } from "@/api/services/auth/jotai";
import Button from "@/components/common/button";
import useRequestActions from "@/hooks/form/useRequestActions";
import { useAtomValue } from "jotai";

type WithdrawForRequesterProp = Readonly<{
  kind: "correction" | "removal";
  id: number;
  requesterName: string;
  waiting: boolean;
}>;

export default function WithdrawForRequester({
  kind,
  id,
  requesterName,
  waiting,
}: WithdrawForRequesterProp) {
  const me = useAtomValue(UserAtom);
  const { pending, error, withdrawCorrection, withdrawRemoval } =
    useRequestActions(undefined, true);

  if (!waiting || me?.is_top_level_admin !== true) return null;

  return (
    <div>
      <Button
        variant="secondary"
        className="w-full"
        pending={pending}
        onClick={() =>
          void (kind === "correction"
            ? withdrawCorrection(id)
            : withdrawRemoval(id))
        }
      >
        Withdraw for {requesterName}
      </Button>
      {error && (
        <p role="alert" className="mt-2 text-body-sm text-error">
          {error.message}
        </p>
      )}
    </div>
  );
}
