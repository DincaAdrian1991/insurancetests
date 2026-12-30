import { useLayoutEffect, useRef, type ReactNode } from 'react';

import Icon from '../Icon';
import './styles.css';

interface DialogProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
}

/** Modal for as long as it is rendered. The browser traps focus and gives it back on close. */
const Dialog = ({ title, onClose, children }: DialogProps) => {
  const ref = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={ref}
      className="dialog"
      aria-labelledby="dialog-title"
      onClose={onClose}
      // The content fills the dialog, so only the backdrop can be the target itself.
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <div className="dialog__content">
        <div className="dialog__header">
          <h2 id="dialog-title">{title}</h2>
          <button type="button" className="button button--quiet button--icon" aria-label="Închide" onClick={onClose}>
            <Icon name="close" />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
};

export default Dialog;
