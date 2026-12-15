import { X } from "lucide-react";
import { useId, useLayoutEffect, useRef } from "react";
import type { PointerEvent, ReactNode, RefObject } from "react";
import { useTranslation } from "react-i18next";
import { createPortal } from "react-dom";

interface ModalProps {
  children: ReactNode;
  initialFocusRef?: RefObject<HTMLElement | null>;
  onClose: () => void;
  isOpen: boolean;
  /** Wider dialog for content laid out in columns. */
  isWide?: boolean;
  title: string;
}

function clickedBackdrop(event: PointerEvent<HTMLDialogElement>) {
  if (event.button !== 0 || event.target !== event.currentTarget) return false;
  const { left, right, top, bottom } = event.currentTarget.getBoundingClientRect();
  return (
    event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom
  );
}

function Modal({ children, initialFocusRef, isOpen, isWide = false, onClose, title }: ModalProps) {
  const { t } = useTranslation();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const pressedBackdropRef = useRef(false);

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
      className={isWide ? "modal modal--wide" : "modal"}
      inert={!isOpen}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onPointerDown={(event) => {
        pressedBackdropRef.current = clickedBackdrop(event);
      }}
      onPointerUp={(event) => {
        if (pressedBackdropRef.current && clickedBackdrop(event)) onClose();
        pressedBackdropRef.current = false;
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
          data-tooltip={t("closeDialogLabel")}
          onClick={onClose}
          type="button"
        >
          <X aria-hidden="true" className="icon icon--lg" />
        </button>
      </div>
      <div className="modal__body">{children}</div>
    </dialog>,
    document.body,
  );
}

export default Modal;
