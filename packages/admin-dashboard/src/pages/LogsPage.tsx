import { useEffect, useState } from 'react';
import { useLogStore } from '../stores/logStore';
import { useWebSocketStore } from '../stores/websocketStore';
import LogEntryItem from '../components/logs/LogEntryItem';
import LoadingSpinner from '../components/ui/LoadingSpinner';

export default function LogsPage() {
  const { logs, loading, error, fetchLogs, addLog } = useLogStore();
  const onMessage = useWebSocketStore((state) => state.onMessage);
  const [levelFilter, setLevelFilter] = useState<string>('');

  useEffect(() => {
    fetchLogs({ level: levelFilter || undefined });

    onMessage((message) => {
      if (message.type === 'log_entry') {
        addLog(message.data);
      }
    });
  }, [levelFilter, fetchLogs, addLog, onMessage]);

  if (loading && logs.length === 0) {
    return (
      <div className="page-loading">
        <LoadingSpinner />
        <p>Loading logs...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-error">
        <p>Error: {error}</p>
        <button onClick={() => fetchLogs()} className="btn-secondary">
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="logs-page">
      <div className="page-header">
        <h1>Usage Logs</h1>
        <div className="filters">
          <select
            value={levelFilter}
            onChange={(e) => setLevelFilter(e.target.value)}
            className="filter-select"
          >
            <option value="">All Levels</option>
            <option value="info">Info</option>
            <option value="warning">Warning</option>
            <option value="error">Error</option>
          </select>
        </div>
      </div>

      <div className="logs-list">
        {logs.map((log) => (
          <LogEntryItem key={log.id} log={log} />
        ))}
      </div>

      {logs.length === 0 && (
        <div className="empty-state">
          <p>No logs found</p>
        </div>
      )}
    </div>
  );
}
