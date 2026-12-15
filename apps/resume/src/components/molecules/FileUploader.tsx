import { Upload } from "lucide-react";
import type { ChangeEvent, DragEvent } from "react";

interface FileUploaderProps {
  label: string;
  hint: string;
  onFileSelect: (file: File | null) => void;
}

/** File input for uploading JSON resume data, with a label and hint text. */
function FileUploader({ label, hint, onFileSelect }: FileUploaderProps) {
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
    <label
      className="file-uploader__button"
      onDragOver={(event) => event.preventDefault()}
      onDrop={handleDrop}
    >
      <span aria-hidden="true" className="backup-row__icon">
        <Upload className="icon" />
      </span>
      <span className="backup-row__text">
        <span className="backup-row__title">{label}</span>
        <span className="backup-row__hint">{hint}</span>
      </span>
      <input
        accept=".json,application/json"
        aria-label={label}
        className="file-uploader__input"
        onChange={handleChange}
        type="file"
      />
    </label>
  );
}

export default FileUploader;
