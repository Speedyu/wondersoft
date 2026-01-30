import { useEffect } from 'react';
import { useQueueStore } from '../stores/queueStore';
import { useWebSocketStore } from '../stores/websocketStore';
import QueueEntry from '../components/queue/QueueEntry';
import LoadingSpinner from '../components/ui/LoadingSpinner';

export default function QueuePage() {
  const { entries, loading, error, fetchQueue, updateQueue } = useQueueStore();
  const onMessage = useWebSocketStore((state) => state.onMessage);

  useEffect(() => {
    fetchQueue();

    onMessage((message) => {
      if (message.type === 'queue_update') {
        updateQueue(message.data);
      }
    });
  }, [fetchQueue, updateQueue, onMessage]);

  if (loading && entries.length === 0) {
    return (
      <div className="page-loading">
        <LoadingSpinner />
        <p>Loading queue...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-error">
        <p>Error: {error}</p>
        <button onClick={fetchQueue} className="btn-secondary">
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="queue-page">
      <div className="page-header">
        <h1>Queue Management</h1>
        <div className="page-stats">
          <div className="stat">
            <span className="stat-label">Waiting</span>
            <span className="stat-value">
              {entries.filter((e) => e.status === 'waiting').length}
            </span>
          </div>
          <div className="stat">
            <span className="stat-label">Assigned</span>
            <span className="stat-value">
              {entries.filter((e) => e.status === 'assigned').length}
            </span>
          </div>
        </div>
      </div>

      <div className="queue-list">
        {entries.map((entry, index) => (
          <QueueEntry key={entry.id} entry={entry} position={index + 1} />
        ))}
      </div>

      {entries.length === 0 && (
        <div className="empty-state">
          <p>No users in queue</p>
        </div>
      )}
    </div>
  );
}
