import { useEffect } from 'react';
import { useWorkstationStore } from '../stores/workstationStore';
import { useWebSocketStore } from '../stores/websocketStore';
import WorkstationCard from '../components/workstations/WorkstationCard';
import LoadingSpinner from '../components/ui/LoadingSpinner';

export default function WorkstationsPage() {
  const { workstations, loading, error, fetchWorkstations, updateWorkstation } = useWorkstationStore();
  const onMessage = useWebSocketStore((state) => state.onMessage);

  useEffect(() => {
    fetchWorkstations();

    onMessage((message) => {
      if (message.type === 'workstation_update') {
        updateWorkstation(message.data.id, message.data);
      }
    });
  }, [fetchWorkstations, updateWorkstation, onMessage]);

  if (loading && workstations.length === 0) {
    return (
      <div className="page-loading">
        <LoadingSpinner />
        <p>Loading workstations...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-error">
        <p>Error: {error}</p>
        <button onClick={fetchWorkstations} className="btn-secondary">
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="workstations-page">
      <div className="page-header">
        <h1>Workstations</h1>
        <div className="page-stats">
          <div className="stat">
            <span className="stat-label">Total</span>
            <span className="stat-value">{workstations.length}</span>
          </div>
          <div className="stat">
            <span className="stat-label">Online</span>
            <span className="stat-value">
              {workstations.filter((ws) => ws.status === 'online').length}
            </span>
          </div>
          <div className="stat">
            <span className="stat-label">Busy</span>
            <span className="stat-value">
              {workstations.filter((ws) => ws.status === 'busy').length}
            </span>
          </div>
        </div>
      </div>

      <div className="workstation-grid">
        {workstations.map((workstation) => (
          <WorkstationCard key={workstation.id} workstation={workstation} />
        ))}
      </div>

      {workstations.length === 0 && (
        <div className="empty-state">
          <p>No workstations found</p>
        </div>
      )}
    </div>
  );
}
