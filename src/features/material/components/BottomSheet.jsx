import AppIcon from '@/components/common/AppIcon';
import Modal from '@/components/ui/Modal';

// Bottom sheet on phones, centered dialog from 640 px up (ui/Modal placement="bottom"):
// dimmed backdrop (click or Escape to close), a title with a close button, and content.
export default function BottomSheet({ visible, title, onClose, children }) {
  return (
    <Modal open={visible} title={title} placement="bottom" onClose={onClose}>
      <div className="px-4 pt-3 pb-5 sm:pb-3">
        <div className="mb-1 flex items-center justify-between">
          <p
            aria-hidden="true"
            className="mr-3 flex-1 text-sm font-bold break-words text-slate-900">
            {title}
          </p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-full p-1 hover:bg-slate-100">
            <AppIcon name="close" color="#475569" size={18} />
          </button>
        </div>
        {children}
      </div>
    </Modal>
  );
}
