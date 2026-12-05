import React, { useEffect, useState } from 'react';

export default function LiveClock() {
  const [timeStr, setTimeStr] = useState('PKT · UTC+5');

  useEffect(() => {
    const updateClock = () => {
      try {
        const formatted = new Intl.DateTimeFormat('en-US', {
          timeZone: 'Asia/Karachi',
          hour: '2-digit',
          minute: '2-digit',
          hour12: true,
        }).format(new Date());
        setTimeStr(`${formatted} PKT`);
      } catch {
        setTimeStr('PKT · UTC+5');
      }
    };

    updateClock();
    const id = setInterval(updateClock, 30000);
    return () => clearInterval(id);
  }, []);

  return (
    <span
      className="font-mono text-xs text-ink-muted tabular-nums"
      title="Local Time — Lahore, Pakistan (UTC+5)"
    >
      {timeStr}
    </span>
  );
}

