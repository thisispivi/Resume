import { ImageUp, Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import type { ChangeEvent } from "react";
import { useTranslation } from "react-i18next";
import Button from "@/components/atoms/Button";
import Avatar from "@/components/molecules/Avatar";
import PhotoEditorModal from "@/components/molecules/PhotoEditorModal";

interface PhotoFieldProps {
  name: string;
  photo?: string;
  /** Receives the cropped photo, or an empty string when it is removed. */
  onChange: (photo: string) => void;
}

/** Picks, crops and removes the resume photo. */
function PhotoField({ name, onChange, photo }: PhotoFieldProps) {
  const { t } = useTranslation();
  const [picked, setPicked] = useState<{ file: File; id: number; isOpen: boolean } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSelect = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    event.target.value = "";
    if (file) setPicked((current) => ({ file, id: (current?.id ?? 0) + 1, isOpen: true }));
  };

  return (
    <div className="entry-fields__field entry-fields__field--wide">
      <span className="text-input__label">{t("editor.photo")}</span>
      <p className="text-input__hint">{t("help.basics.photo.hint")}</p>
      <div className="content-panel__photo">
        <Avatar name={name} photo={photo} />
        <div className="content-panel__photo-actions">
          <span data-tooltip={t("tips.upload")}>
            <Button onClick={() => inputRef.current?.click()} size="sm" variant="ghost">
              <ImageUp aria-hidden="true" className="icon icon--sm" />
              {t("editor.uploadPhoto")}
            </Button>
          </span>
          {photo ? (
            <Button onClick={() => onChange("")} size="sm" variant="ghost">
              <Trash2 aria-hidden="true" className="icon icon--sm" />
              {t("editor.removePhoto")}
            </Button>
          ) : null}
        </div>
      </div>
      <input accept="image/*" hidden onChange={handleSelect} ref={inputRef} type="file" />
      {picked ? (
        <PhotoEditorModal
          image={picked.file}
          isOpen={picked.isOpen}
          key={picked.id}
          onCancel={() => setPicked({ ...picked, isOpen: false })}
          onSave={(dataUrl) => {
            onChange(dataUrl);
            setPicked({ ...picked, isOpen: false });
          }}
        />
      ) : null}
    </div>
  );
}

export default PhotoField;
