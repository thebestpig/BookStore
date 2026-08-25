import React from 'react';
import './ConfirmModal.css';

interface Props {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

const ConfirmModal: React.FC<Props> = ({
  title, message, confirmText = 'Подтвердить', cancelText = 'Отмена',
  danger = false, onConfirm, onCancel,
}) => (
  <div className="modal-overlay" onClick={onCancel}>
    <div className="modal-box" onClick={e => e.stopPropagation()}>
      <h3 className="modal-title">{title}</h3>
      <p className="modal-message">{message}</p>
      <div className="modal-actions">
        <button className="btn-outline" onClick={onCancel}>{cancelText}</button>
        <button className={danger ? 'btn-danger' : 'btn-primary'} onClick={onConfirm}>
          {confirmText}
        </button>
      </div>
    </div>
  </div>
);

export default ConfirmModal;
