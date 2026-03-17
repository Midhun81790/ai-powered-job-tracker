import { useState, useRef } from 'react';
import { useAuth } from '../context/AuthContext.jsx';

export default function Navbar({ currentView, onViewChange }) {
  const { user, logout, uploadResume } = useAuth();
  const [showProfile, setShowProfile] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef();

  async function handleResumeUpload(e) {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      await uploadResume(file);
      alert('Resume uploaded successfully!');
    } catch (err) {
      alert('Upload failed: ' + err.message);
    } finally {
      setUploading(false);
    }
  }

  return (
    <nav className="navbar glass">
      <div className="nav-left">
        <div className="nav-logo" onClick={() => onViewChange('jobs')}>
          <svg width="32" height="32" viewBox="0 0 40 40" fill="none">
            <rect width="40" height="40" rx="10" fill="url(#navLogo)" />
            <path d="M12 20L18 26L28 14" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            <defs><linearGradient id="navLogo" x1="0" y1="0" x2="40" y2="40"><stop stopColor="#6366f1" /><stop offset="1" stopColor="#8b5cf6" /></linearGradient></defs>
          </svg>
          <span className="nav-title">JobMatch <span className="nav-title-ai">AI</span></span>
        </div>

        <div className="nav-tabs">
          <button
            className={`nav-tab ${currentView === 'jobs' ? 'active' : ''}`}
            onClick={() => onViewChange('jobs')}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="2" y="7" width="20" height="14" rx="2" /><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" />
            </svg>
            Jobs
          </button>
          <button
            className={`nav-tab ${currentView === 'applications' ? 'active' : ''}`}
            onClick={() => onViewChange('applications')}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
              <rect x="9" y="3" width="6" height="4" rx="1" />
              <path d="M9 14l2 2 4-4" />
            </svg>
            Applications
          </button>
        </div>
      </div>

      <div className="nav-right">
        <div className="nav-profile">
          <button
            className="nav-profile-btn"
            onClick={() => setShowProfile(!showProfile)}
            title="Profile"
          >
            <div className="avatar">
              {user?.name?.charAt(0) || 'U'}
            </div>
          </button>

          {showProfile && (
            <div className="profile-dropdown glass animate-scale-in">
              <div className="profile-info">
                <div className="avatar avatar-lg">{user?.name?.charAt(0) || 'U'}</div>
                <div>
                  <div className="profile-name">{user?.name}</div>
                  <div className="profile-email">{user?.email}</div>
                </div>
              </div>

              <div className="profile-divider"></div>

              <div className="profile-resume">
                <div className="profile-resume-label">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14,2 14,8 20,8" />
                  </svg>
                  Resume
                </div>
                {user?.hasResume ? (
                  <div className="profile-resume-status">
                    <span className="badge badge-green">✓ Uploaded</span>
                    <span className="profile-resume-name">{user.resumeFileName}</span>
                  </div>
                ) : (
                  <span className="badge badge-yellow">Not uploaded</span>
                )}
                <input
                  ref={fileRef}
                  type="file"
                  accept=".pdf,.txt"
                  style={{ display: 'none' }}
                  onChange={handleResumeUpload}
                />
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => fileRef.current?.click()}
                  disabled={uploading}
                >
                  {uploading ? 'Uploading...' : user?.hasResume ? 'Replace' : 'Upload'}
                </button>
              </div>

              <div className="profile-divider"></div>

              <button className="btn btn-ghost profile-logout" onClick={logout}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
                </svg>
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
