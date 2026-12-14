import { Check, X } from "lucide-react";
import { useRef } from "react";
import { useTranslation } from "react-i18next";
import Button from "@/components/atoms/Button";
import Modal from "@/components/atoms/Modal";

interface ConfirmModalProps {
  actionLabel: string;
  isOpen: boolean;
  message: string;
  onCancel: () => void;
  onConfirm: () => void;
}

function ConfirmModal({ actionLabel, isOpen, message, onCancel, onConfirm }: ConfirmModalProps) {
  const { t } = useTranslation();
  const cancelRef = useRef<HTMLButtonElement>(null);

  return (
    <Modal initialFocusRef={cancelRef} isOpen={isOpen} onClose={onCancel} title={actionLabel}>
      <p>{message}</p>
      <div className="modal__footer">
        <Button onClick={onCancel} ref={cancelRef} variant="ghost">
          <X aria-hidden="true" className="icon icon--sm" />
          {t("editor.cancel")}
        </Button>
        <Button onClick={onConfirm} variant="primary">
          <Check aria-hidden="true" className="icon icon--sm" />
          {actionLabel}
        </Button>
      </div>
    </Modal>
  );
}

export default ConfirmModal;
