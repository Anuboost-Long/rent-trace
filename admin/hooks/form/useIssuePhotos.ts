"use client";
import {
  handleAddIssuePhoto,
  handleRemoveIssuePhoto,
} from "@/api/services/maintenance/serve-action";
import useApiError from "@/hooks/useApiError";
import { MAX_FILE_BYTES, formatBytes } from "@/utils/property-files";
import { toast } from "@/utils/toast";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { reach } from "@/utils/reach";

const useIssuePhotos = (issueId: number) => {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useApiError();

  const finish = (failure: Parameters<typeof setError>[0], done: string) => {
    setPending(false);
    setError(failure);
    if (!failure) {
      toast.success(done);
      router.refresh();
    }
  };

  const add = async (photo: File) => {
    if (photo.size === 0 || photo.size > MAX_FILE_BYTES) {
      const message = `Photos can be up to 10 MB. This one is ${formatBytes(photo.size)}.`;
      setError({
        status: 400,
        message,
        fields: { file: message },
        is_unauth: false,
      });
      return;
    }
    setPending(true);
    setError(null);
    const formData = new FormData();
    formData.set("file", photo);
    const { error } = await reach(handleAddIssuePhoto(issueId, formData));
    finish(error, "Photo added");
  };

  const remove = async (fileId: number) => {
    setPending(true);
    setError(null);
    const { error } = await reach(handleRemoveIssuePhoto(issueId, fileId));
    finish(error, "Photo removed");
  };

  return { pending, error, add, remove };
};

export default useIssuePhotos;
