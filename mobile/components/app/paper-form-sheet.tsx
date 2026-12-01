import { isException } from "@/api/api-helper";
import {
  PaperFields,
  handleAddPaperVersion,
  handleUploadPaper,
} from "@/api/services/tenancy/file-action";
import BottomSheet from "@/components/bottomsheet/bottom-sheet";
import Button from "@/components/button/button";
import Banner from "@/components/common/banner";
import Chip from "@/components/common/chip";
import FadingScroll from "@/components/common/fading-scroll";
import AttachmentField from "@/components/input/attachment-field";
import LabelInput from "@/components/input/label-input";
import { ErrorMessage, FieldErrors } from "@/utils/error-message-helper";
import { PickedFile, pickPaper } from "@/utils/file-helper";
import { FormValidation } from "@/utils/form-validation-helper";
import { useState } from "react";
import { View } from "react-native";

const TYPES = [
  { value: "NOTICE", label: "Notice" },
  { value: "RECEIPT", label: "Receipt" },
  { value: "OTHER", label: "Other paper" },
];

type PaperFormSheetProp = {
  tenancyId: number;
  documentId?: number;
  initialTitle?: string;
  /** Adds the paper as a receipt for this repair. */
  issueId?: number;
  /** Landlords publish papers through their own endpoints and may choose more kinds. */
  submitter?: (fields: PaperFields, file: PickedFile) => Promise<unknown>;
  typeOptions?: { value: string; label: string }[];
  onClose: () => void;
};

export default function PaperFormSheet({
  tenancyId,
  documentId,
  initialTitle = "",
  issueId,
  submitter,
  typeOptions = TYPES,
  onClose,
}: Readonly<PaperFormSheetProp>) {
  const isVersion = documentId !== undefined;
  const [type, setType] = useState("NOTICE");
  const [title, setTitle] = useState(initialTitle);
  const [description, setDescription] = useState("");
  const [date, setDate] = useState("");
  const [file, setFile] = useState<PickedFile | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const submit = async () => {
    const missing = {
      title: FormValidation.isFilled(title) ? "" : "Enter a title.",
      file: file ? "" : "Choose a PDF, JPEG or PNG file up to 10 MB.",
      document_date:
        !date || /^\d{4}-\d{2}-\d{2}$/.test(date)
          ? ""
          : "Use the format 2026-12-31.",
    };
    if (Object.values(missing).some(Boolean) || !file)
      return setErrors(missing);
    const fields = {
      title: title.trim(),
      description: description.trim() || undefined,
      document_date: date || undefined,
    };
    const result = submitter
      ? await submitter({ ...fields, document_type: type }, file)
      : isVersion
        ? await handleAddPaperVersion(tenancyId, documentId, fields, file)
        : await handleUploadPaper(
            tenancyId,
            {
              ...fields,
              document_type: issueId ? "RECEIPT" : type,
              maintenance_issue_id: issueId ? String(issueId) : undefined,
            },
            file,
          );
    if (result && isException(result)) {
      return setErrors({
        ...FieldErrors(result),
        form: ErrorMessage(result).title,
      });
    }
    onClose();
  };

  return (
    <BottomSheet
      visible
      title={
        isVersion
          ? "Add a new version"
          : issueId
            ? "Add a receipt"
            : submitter
              ? "Publish a paper"
              : "Upload a paper"
      }
      onClose={onClose}
      footer={
        <Button
          label={
            isVersion
              ? "Add version"
              : issueId
                ? "Add receipt"
                : submitter
                  ? "Publish paper"
                  : "Upload paper"
          }
          onPress={submit}
        />
      }
    >
      {errors.form && !errors.title && !errors.file ? (
        <Banner title={errors.form} />
      ) : null}
      {isVersion || issueId ? null : (
        <View>
          <FadingScroll>
            {typeOptions.map((item) => (
              <Chip
                key={item.value}
                label={item.label}
                selected={type === item.value}
                onPress={() => setType(item.value)}
              />
            ))}
          </FadingScroll>
        </View>
      )}
      <LabelInput
        label="Title"
        value={title}
        onChangeText={(value) => {
          setTitle(value);
          setErrors({});
        }}
        errorMessage={errors.title}
      />
      <LabelInput
        label="About this paper (optional)"
        value={description}
        onChangeText={setDescription}
        isMultiline
      />
      <LabelInput
        label="Date on the paper (optional)"
        value={date}
        onChangeText={setDate}
        errorMessage={errors.document_date}
        helperText="Year, month, day, for example 2026-12-31."
        keyboardType="numbers-and-punctuation"
      />
      <AttachmentField
        label="File"
        files={file ? [file] : []}
        addLabel={file ? "Choose a different file" : "Choose a file"}
        onAdd={async () => setFile((await pickPaper()) ?? file)}
        onRemove={() => setFile(null)}
        errorMessage={errors.file}
        helperText="A PDF, JPEG or PNG file, up to 10 MB."
      />
    </BottomSheet>
  );
}
