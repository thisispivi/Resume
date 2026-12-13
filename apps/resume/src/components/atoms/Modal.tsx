import { useId, useLayoutEffect, useRef } from "react";
import type { ReactNode, RefObject } from "react";
import { useTranslation } from "react-i18next";
import { createPortal } from "react-dom";
import CloseIcon from "@/assets/icons/close.svg?react";

interface ModalProps {
  children: ReactNode;
  initialFocusRef?: RefObject<HTMLElement | null>;
  onClose: () => void;
  isOpen: boolean;
  title: string;
}

function Modal({ children, initialFocusRef, isOpen, onClose, title }: ModalProps) {
  const { t } = useTranslation();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!isOpen || !dialog) return;

    const overflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = "hidden";
    initialFocusRef?.current?.focus();

    return () => {
      dialog.close();
      document.body.style.overflow = overflow;
    };
  }, [initialFocusRef, isOpen]);

  return createPortal(
    <dialog
      aria-labelledby={titleId}
      className="modal"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target !== event.currentTarget) return;
        const { left, right, top, bottom } = event.currentTarget.getBoundingClientRect();
        if (
          event.clientX < left ||
          event.clientX > right ||
          event.clientY < top ||
          event.clientY > bottom
        ) {
          onClose();
        }
      }}
      ref={dialogRef}
    >
      <div className="modal__header">
        <h2 className="modal__title" id={titleId}>
          {title}
        </h2>
        <button
          aria-label={t("closeDialogLabel")}
          className="modal__close"
          onClick={onClose}
          type="button"
        >
          <CloseIcon aria-hidden="true" height={18} width={18} />
        </button>
      </div>
      <div className="modal__body">{children}</div>
    </dialog>,
    document.body,
  );
}

export default Modal;
