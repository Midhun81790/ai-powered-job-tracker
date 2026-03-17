import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.jsx';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

export default function ApplicationsDashboard() {
  const { token } = useAuth();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchApplications();
  }, []);

  async function fetchApplications() {
    try {
      const res = await fetch(`${API_BASE}/applications`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setApplications(data);
      }
    } catch (err) {
      console.error('Failed to fetch applications:', err);
    } finally {
      setLoading(false);
    }
  }

  async function updateStatus(appId, newStatus) {
    try {
      const res = await fetch(`${API_BASE}/applications/${appId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        const updated = await res.json();
        setApplications((prev) =>
          prev.map((a) => (a.id === appId ? updated : a))
        );
      }
    } catch (err) {
      console.error('Failed to update status:', err);
    }
  }

  const statusColors = {
    Applied: 'blue',
    Interview: 'yellow',
    Offer: 'green',
    Rejected: 'red',
  };

  const statusIcons = {
    Applied: '📨',
    Interview: '🎤',
    Offer: '🎉',
    Rejected: '❌',
  };

  if (loading) {
    return (
      <div className="dashboard">
        <div className="loading-state">
          <div className="loading-spinner"></div>
          <p>Loading applications...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard animate-fade-in">
      <div className="section-header">
        <h2>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
            <rect x="9" y="3" width="6" height="4" rx="1" />
          </svg>
          My Applications
        </h2>
        <span className="section-subtitle">{applications.length} applications tracked</span>
      </div>

      {/* Status Summary */}
      <div className="dashboard-stats">
        {['Applied', 'Interview', 'Offer', 'Rejected'].map((status) => {
          const count = applications.filter((a) => a.status === status).length;
          return (
            <div key={status} className={`stat-card glass`}>
              <span className="stat-icon">{statusIcons[status]}</span>
              <span className="stat-count">{count}</span>
              <span className="stat-label">{status}</span>
            </div>
          );
        })}
      </div>

      {applications.length === 0 ? (
        <div className="empty-state">
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="1">
            <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
            <rect x="9" y="3" width="6" height="4" rx="1" />
          </svg>
          <h3>No applications yet</h3>
          <p>Click "Apply" on job cards to start tracking your applications</p>
        </div>
      ) : (
        <div className="app-list">
          {applications.map((app) => (
            <div key={app.id} className="app-card glass animate-fade-in">
              <div className="app-card-main">
                <div className="app-card-info">
                  <h3 className="app-card-title">{app.jobTitle}</h3>
                  <div className="app-card-company">{app.company}</div>
                  {app.location && <div className="app-card-location">📍 {app.location}</div>}
                  <div className="app-card-applied">
                    Applied {new Date(app.appliedAt).toLocaleDateString('en-US', {
                      month: 'short', day: 'numeric', year: 'numeric'
                    })}
                  </div>
                </div>

                <div className="app-card-right">
                  {app.matchScore > 0 && (
                    <div className={`score-circle score-${app.matchScore > 70 ? 'green' : app.matchScore >= 40 ? 'yellow' : 'gray'}`} style={{ width: 48, height: 48 }}>
                      <span className="score-value" style={{ fontSize: '0.75rem' }}>{app.matchScore}%</span>
                    </div>
                  )}
                  <span className={`badge badge-${statusColors[app.status]}`}>
                    {statusIcons[app.status]} {app.status}
                  </span>
                </div>
              </div>

              {/* Status Update Buttons */}
              <div className="app-card-actions">
                <span className="app-card-actions-label">Update:</span>
                {['Applied', 'Interview', 'Offer', 'Rejected'].map((s) => (
                  <button
                    key={s}
                    className={`btn btn-sm ${app.status === s ? 'btn-primary' : 'btn-ghost'}`}
                    onClick={() => updateStatus(app.id, s)}
                    disabled={app.status === s}
                  >
                    {statusIcons[s]} {s}
                  </button>
                ))}
              </div>

              {/* Timeline */}
              <div className="app-timeline">
                {app.timeline.map((entry, idx) => (
                  <div key={idx} className="timeline-item">
                    <div className={`timeline-dot bg-${statusColors[entry.status]}`}></div>
                    <div className="timeline-content">
                      <span className="timeline-status">{entry.status}</span>
                      <span className="timeline-date">
                        {new Date(entry.timestamp).toLocaleString('en-US', {
                          month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
                        })}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
