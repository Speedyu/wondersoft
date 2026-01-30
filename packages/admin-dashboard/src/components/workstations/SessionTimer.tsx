import { useEffect, useState } from 'react';
import { formatDistanceToNow, differenceInSeconds } from 'date-fns';

interface SessionTimerProps {
  startTime: string;
}

export default function SessionTimer({ startTime }: SessionTimerProps) {
  const [elapsed, setElapsed] = useState('');

  useEffect(() => {
    const updateElapsed = () => {
      const start = new Date(startTime);
      const seconds = differenceInSeconds(new Date(), start);
      const hours = Math.floor(seconds / 3600);
      const minutes = Math.floor((seconds % 3600) / 60);
      const secs = seconds % 60;
      
      setElapsed(`${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`);
    };

    updateElapsed();
    const interval = setInterval(updateElapsed, 1000);

    return () => clearInterval(interval);
  }, [startTime]);

  return (
    <div className="session-timer">
      <span className="timer-label">Session Duration:</span>
      <span className="timer-value">{elapsed}</span>
      <span className="timer-started">
        Started {formatDistanceToNow(new Date(startTime), { addSuffix: true })}
      </span>
    </div>
  );
}
