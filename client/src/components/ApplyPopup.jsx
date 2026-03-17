import { useState, useEffect } from 'react';

export default function ApplyPopup({ job, onConfirm, onDismiss }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Animate in
    requestAnimationFrame(() => setVisible(true));
  }, []);

  function handleAction(action) {
    setVisible(false);
    setTimeout(() => {
      if (action === 'yes') {
        onConfirm(job, 'Applied');
      } else if (action === 'earlier') {
        onConfirm(job, 'Applied');
      } else {
        onDismiss();
      }
    }, 300);
  }

  return (
    <div className={`popup-overlay ${visible ? 'visible' : ''}`}>
      <div className={`popup-card glass ${visible ? 'animate-scale-in' : ''}`}>
        <div className="popup-header">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--accent-primary)" strokeWidth="1.5">
            <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
            <rect x="9" y="3" width="6" height="4" rx="1" />
            <path d="M9 14l2 2 4-4" />
          </svg>
          <h3>Did you apply?</h3>
        </div>

        <div className="popup-body">
          <p>Did you apply to <strong>{job?.title}</strong> at <strong>{job?.company}</strong>?</p>
        </div>

        <div className="popup-actions">
          <button className="btn btn-primary" onClick={() => handleAction('yes')}>
            ✅ Yes, Applied
          </button>
          <button className="btn btn-secondary" onClick={() => handleAction('no')}>
            👀 No, just browsing
          </button>
          <button className="btn btn-ghost" onClick={() => handleAction('earlier')}>
            📝 Applied Earlier
          </button>
        </div>
      </div>
    </div>
  );
}
