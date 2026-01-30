import { format } from 'date-fns';
import type { Screenshot } from '../../stores/logStore';

interface ScreenshotItemProps {
  screenshot: Screenshot;
  onClick: () => void;
}

export default function ScreenshotItem({ screenshot, onClick }: ScreenshotItemProps) {
  return (
    <div className="screenshot-item" onClick={onClick}>
      <div className="screenshot-thumbnail">
        <img
          src={screenshot.thumbnailUrl}
          alt={`Screenshot from ${screenshot.workstationName}`}
          loading="lazy"
        />
        <div className="screenshot-overlay">
          <span>View Full Size</span>
        </div>
      </div>
      
      <div className="screenshot-info">
        <h4>{screenshot.workstationName}</h4>
        <p className="screenshot-time">
          {format(new Date(screenshot.timestamp), 'yyyy-MM-dd HH:mm:ss')}
        </p>
        {screenshot.userName && (
          <p className="screenshot-user">{screenshot.userName}</p>
        )}
      </div>
    </div>
  );
}
