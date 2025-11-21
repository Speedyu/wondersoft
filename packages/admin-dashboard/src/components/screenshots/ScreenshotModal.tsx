import { format } from 'date-fns';
import { useLogStore, type Screenshot } from '../../stores/logStore';
import { useToastStore } from '../../stores/toastStore';

interface ScreenshotModalProps {
  screenshot: Screenshot;
  onClose: () => void;
}

export default function ScreenshotModal({ screenshot, onClose }: ScreenshotModalProps) {
  const downloadScreenshot = useLogStore((state) => state.downloadScreenshot);
  const addToast = useToastStore((state) => state.addToast);

  const handleDownload = async () => {
    try {
      await downloadScreenshot(screenshot.id);
      addToast({
        message: 'Screenshot downloaded successfully',
        type: 'success',
      });
    } catch (error) {
      addToast({
        message: (error as Error).message,
        type: 'error',
      });
    }
  };

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div className="modal-backdrop" onClick={handleBackdropClick}>
      <div className="modal-content screenshot-modal">
        <div className="modal-header">
          <h2>Screenshot - {screenshot.workstationName}</h2>
          <button onClick={onClose} className="btn-close">
            ×
          </button>
        </div>

        <div className="modal-body">
          <img
            src={screenshot.url}
            alt={`Screenshot from ${screenshot.workstationName}`}
            className="screenshot-full"
          />
          
          <div className="screenshot-metadata">
            <div className="metadata-item">
              <span className="metadata-label">Timestamp:</span>
              <span className="metadata-value">
                {format(new Date(screenshot.timestamp), 'yyyy-MM-dd HH:mm:ss')}
              </span>
            </div>
            {screenshot.userName && (
              <div className="metadata-item">
                <span className="metadata-label">User:</span>
                <span className="metadata-value">{screenshot.userName}</span>
              </div>
            )}
          </div>
        </div>

        <div className="modal-footer">
          <button onClick={handleDownload} className="btn-primary">
            Download
          </button>
          <button onClick={onClose} className="btn-secondary">
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
