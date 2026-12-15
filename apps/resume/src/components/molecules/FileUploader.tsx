import { Upload } from "lucide-react";
import type { ChangeEvent, DragEvent } from "react";
import { useTranslation } from "react-i18next";

interface FileUploaderProps {
  label: string;
  hint: string;
  onFileSelect: (file: File | null) => void;
}

/** File input for uploading JSON resume data, with a label and hint text. */
function FileUploader({ label, hint, onFileSelect }: FileUploaderProps) {
  const { t } = useTranslation();
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    onFileSelect(file);
    event.target.value = "";
  };

  const handleDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    onFileSelect(event.dataTransfer.files[0] ?? null);
  };

  return (
    <div className="file-uploader">
      <label
        className="file-uploader__button btn btn--ghost btn--md"
        onDragOver={(event) => event.preventDefault()}
        onDrop={handleDrop}
      >
        <Upload aria-hidden="true" className="icon icon--sm" />
        {t("backupOpenAction")}
        <input
          accept=".json,application/json"
          aria-label={label}
          className="file-uploader__input"
          onChange={handleChange}
          type="file"
        />
      </label>
      <span className="file-uploader__hint">{hint}</span>
    </div>
  );
}

export default FileUploader;
