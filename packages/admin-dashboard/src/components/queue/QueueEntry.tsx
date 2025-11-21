import { useState } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { useQueueStore, type QueueEntry as QueueEntryType } from '../../stores/queueStore';
import { useToastStore } from '../../stores/toastStore';

interface QueueEntryProps {
  entry: QueueEntryType;
  position: number;
}

export default function QueueEntry({ entry, position }: QueueEntryProps) {
  const { reorderQueue, assignToWorkstation, removeFromQueue } = useQueueStore();
  const addToast = useToastStore((state) => state.addToast);
  const [loading, setLoading] = useState(false);
  const [workstationId, setWorkstationId] = useState('');

  const handleReorder = async (newPosition: number) => {
    if (newPosition < 1) return;
    
    setLoading(true);
    try {
      await reorderQueue(entry.id, newPosition - 1);
      addToast({
        message: 'Queue reordered successfully',
        type: 'success',
      });
    } catch (error) {
      addToast({
        message: (error as Error).message,
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAssign = async () => {
    if (!workstationId) {
      addToast({
        message: 'Please enter a workstation ID',
        type: 'warning',
      });
      return;
    }

    setLoading(true);
    try {
      await assignToWorkstation(entry.id, workstationId);
      addToast({
        message: 'User assigned to workstation',
        type: 'success',
      });
      setWorkstationId('');
    } catch (error) {
      addToast({
        message: (error as Error).message,
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async () => {
    if (!confirm('Are you sure you want to remove this user from the queue?')) {
      return;
    }

    setLoading(true);
    try {
      await removeFromQueue(entry.id);
      addToast({
        message: 'User removed from queue',
        type: 'success',
      });
    } catch (error) {
      addToast({
        message: (error as Error).message,
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`queue-entry ${entry.status}`}>
      <div className="entry-position">
        <span className="position-number">#{position}</span>
        <div className="position-controls">
          <button
            onClick={() => handleReorder(position - 1)}
            disabled={loading || position === 1}
            className="btn-icon"
            title="Move up"
          >
            ▲
          </button>
          <button
            onClick={() => handleReorder(position + 1)}
            disabled={loading}
            className="btn-icon"
            title="Move down"
          >
            ▼
          </button>
        </div>
      </div>

      <div className="entry-info">
        <div className="entry-user">
          <h4>{entry.userName}</h4>
          <p>{entry.email}</p>
        </div>
        <div className="entry-details">
          <span className="entry-time">
            Waiting {formatDistanceToNow(new Date(entry.requestedAt), { addSuffix: true })}
          </span>
          <span className="entry-estimate">
            Est. wait: {Math.round(entry.estimatedWaitTime / 60)} min
          </span>
          <span className={`entry-status status-${entry.status}`}>
            {entry.status}
          </span>
        </div>
      </div>

      <div className="entry-actions">
        {entry.status === 'waiting' && (
          <div className="assign-controls">
            <input
              type="text"
              placeholder="Workstation ID"
              value={workstationId}
              onChange={(e) => setWorkstationId(e.target.value)}
              disabled={loading}
              className="input-sm"
            />
            <button
              onClick={handleAssign}
              disabled={loading || !workstationId}
              className="btn-primary btn-sm"
            >
              Assign
            </button>
          </div>
        )}
        <button
          onClick={handleRemove}
          disabled={loading}
          className="btn-danger btn-sm"
        >
          Remove
        </button>
      </div>
    </div>
  );
}
