import { useState } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { useWorkstationStore, type Workstation } from '../../stores/workstationStore';
import { useToastStore } from '../../stores/toastStore';
import SessionTimer from './SessionTimer';

interface WorkstationCardProps {
  workstation: Workstation;
}

export default function WorkstationCard({ workstation }: WorkstationCardProps) {
  const { stopSession, changePricingMode, remoteAction } = useWorkstationStore();
  const addToast = useToastStore((state) => state.addToast);
  const [loading, setLoading] = useState(false);

  const handleStopSession = async () => {
    setLoading(true);
    try {
      await stopSession(workstation.id);
      addToast({
        message: 'Session stopped successfully',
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

  const handleChangePricingMode = async (mode: string) => {
    setLoading(true);
    try {
      await changePricingMode(workstation.id, mode);
      addToast({
        message: `Pricing mode changed to ${mode}`,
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

  const handleRemoteAction = async (action: 'shutdown' | 'reboot' | 'screenshot') => {
    if (!confirm(`Are you sure you want to ${action} this workstation?`)) {
      return;
    }

    setLoading(true);
    try {
      await remoteAction(workstation.id, action);
      addToast({
        message: `${action} command sent successfully`,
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

  const getStatusClass = (status: string) => {
    switch (status) {
      case 'online':
        return 'status-online';
      case 'busy':
        return 'status-busy';
      case 'offline':
        return 'status-offline';
      case 'maintenance':
        return 'status-maintenance';
      default:
        return '';
    }
  };

  return (
    <div className={`workstation-card ${getStatusClass(workstation.status)}`}>
      <div className="card-header">
        <h3>{workstation.name}</h3>
        <span className={`status-badge ${getStatusClass(workstation.status)}`}>
          {workstation.status}
        </span>
      </div>

      <div className="card-body">
        <div className="specs">
          <div className="spec-item">
            <span className="spec-label">CPU:</span>
            <span className="spec-value">{workstation.specs.cpu}</span>
          </div>
          <div className="spec-item">
            <span className="spec-label">GPU:</span>
            <span className="spec-value">{workstation.specs.gpu}</span>
          </div>
          <div className="spec-item">
            <span className="spec-label">RAM:</span>
            <span className="spec-value">{workstation.specs.ram}</span>
          </div>
          <div className="spec-item">
            <span className="spec-label">Storage:</span>
            <span className="spec-value">{workstation.specs.storage}</span>
          </div>
        </div>

        {workstation.currentSession && (
          <div className="session-info">
            <h4>Active Session</h4>
            <p>User: {workstation.currentSession.userName}</p>
            <SessionTimer startTime={workstation.currentSession.startTime} />
            <div className="pricing-mode">
              <label>Pricing Mode:</label>
              <select
                value={workstation.currentSession.pricingMode}
                onChange={(e) => handleChangePricingMode(e.target.value)}
                disabled={loading}
                className="pricing-select"
              >
                <option value="hourly">Hourly</option>
                <option value="daily">Daily</option>
                <option value="monthly">Monthly</option>
              </select>
            </div>
          </div>
        )}

        <div className="last-heartbeat">
          Last seen: {formatDistanceToNow(new Date(workstation.lastHeartbeat), { addSuffix: true })}
        </div>
      </div>

      <div className="card-actions">
        {workstation.currentSession && (
          <button
            onClick={handleStopSession}
            disabled={loading}
            className="btn-danger btn-sm"
          >
            Stop Session
          </button>
        )}
        <button
          onClick={() => handleRemoteAction('screenshot')}
          disabled={loading}
          className="btn-secondary btn-sm"
        >
          Screenshot
        </button>
        <button
          onClick={() => handleRemoteAction('reboot')}
          disabled={loading}
          className="btn-secondary btn-sm"
        >
          Reboot
        </button>
        <button
          onClick={() => handleRemoteAction('shutdown')}
          disabled={loading}
          className="btn-danger btn-sm"
        >
          Shutdown
        </button>
      </div>
    </div>
  );
}
