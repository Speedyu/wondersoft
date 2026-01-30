import { useEffect, useState } from 'react';
import { useLogStore } from '../stores/logStore';
import { useWebSocketStore } from '../stores/websocketStore';
import ScreenshotItem from '../components/screenshots/ScreenshotItem';
import ScreenshotModal from '../components/screenshots/ScreenshotModal';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import type { Screenshot } from '../stores/logStore';

export default function ScreenshotsPage() {
  const { screenshots, loading, error, fetchScreenshots, addScreenshot } = useLogStore();
  const onMessage = useWebSocketStore((state) => state.onMessage);
  const [selectedScreenshot, setSelectedScreenshot] = useState<Screenshot | null>(null);

  useEffect(() => {
    fetchScreenshots();

    onMessage((message) => {
      if (message.type === 'screenshot_received') {
        addScreenshot(message.data);
      }
    });
  }, [fetchScreenshots, addScreenshot, onMessage]);

  if (loading && screenshots.length === 0) {
    return (
      <div className="page-loading">
        <LoadingSpinner />
        <p>Loading screenshots...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-error">
        <p>Error: {error}</p>
        <button onClick={() => fetchScreenshots()} className="btn-secondary">
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="screenshots-page">
      <div className="page-header">
        <h1>Screenshots</h1>
        <div className="page-stats">
          <div className="stat">
            <span className="stat-label">Total</span>
            <span className="stat-value">{screenshots.length}</span>
          </div>
        </div>
      </div>

      <div className="screenshots-grid">
        {screenshots.map((screenshot) => (
          <ScreenshotItem
            key={screenshot.id}
            screenshot={screenshot}
            onClick={() => setSelectedScreenshot(screenshot)}
          />
        ))}
      </div>

      {screenshots.length === 0 && (
        <div className="empty-state">
          <p>No screenshots found</p>
        </div>
      )}

      {selectedScreenshot && (
        <ScreenshotModal
          screenshot={selectedScreenshot}
          onClose={() => setSelectedScreenshot(null)}
        />
      )}
    </div>
  );
}
