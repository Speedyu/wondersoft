import { format } from 'date-fns';
import type { LogEntry } from '../../stores/logStore';

interface LogEntryItemProps {
  log: LogEntry;
}

export default function LogEntryItem({ log }: LogEntryItemProps) {
  const getLevelClass = (level: string) => {
    switch (level) {
      case 'error':
        return 'log-error';
      case 'warning':
        return 'log-warning';
      case 'info':
      default:
        return 'log-info';
    }
  };

  const getLevelIcon = (level: string) => {
    switch (level) {
      case 'error':
        return '❌';
      case 'warning':
        return '⚠️';
      case 'info':
      default:
        return 'ℹ️';
    }
  };

  return (
    <div className={`log-entry ${getLevelClass(log.level)}`}>
      <div className="log-icon">{getLevelIcon(log.level)}</div>
      
      <div className="log-content">
        <div className="log-header">
          <span className="log-timestamp">
            {format(new Date(log.timestamp), 'yyyy-MM-dd HH:mm:ss')}
          </span>
          <span className="log-workstation">{log.workstationName}</span>
          {log.userName && (
            <span className="log-user">{log.userName}</span>
          )}
        </div>
        
        <div className="log-action">{log.action}</div>
        
        {log.details && (
          <div className="log-details">{log.details}</div>
        )}
      </div>
      
      <div className="log-level">
        <span className={`level-badge ${getLevelClass(log.level)}`}>
          {log.level}
        </span>
      </div>
    </div>
  );
}
