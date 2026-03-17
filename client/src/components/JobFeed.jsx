import { useState, useCallback, useEffect, useRef } from 'react';
import { useJobs } from '../context/JobContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import JobCard from './JobCard.jsx';
import BestMatches from './BestMatches.jsx';
import ApplyPopup from './ApplyPopup.jsx';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

export default function JobFeed() {
  const { jobs, loading, error, bestMatches, hasResume } = useJobs();
  const { token } = useAuth();
  const [pendingJob, setPendingJob] = useState(null);
  const [showPopup, setShowPopup] = useState(false);
  const pendingJobRef = useRef(null);

  // Track when user clicks Apply and returns
  useEffect(() => {
    function handleVisibilityChange() {
      if (document.visibilityState === 'visible' && pendingJobRef.current) {
        setShowPopup(true);
      }
    }
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, []);

  const handleApplyClick = useCallback((job) => {
    setPendingJob(job);
    pendingJobRef.current = job;
  }, []);

  async function handleConfirmApply(job, status) {
    try {
      await fetch(`${API_BASE}/applications`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          jobId: job.id,
          jobTitle: job.title,
          company: job.company,
          location: job.location,
          url: job.url,
          matchScore: job.matchScore,
        }),
      });
    } catch (err) {
      console.error('Failed to save application:', err);
    }
    setShowPopup(false);
    setPendingJob(null);
    pendingJobRef.current = null;
  }

  function handleDismissPopup() {
    setShowPopup(false);
    setPendingJob(null);
    pendingJobRef.current = null;
  }

  if (loading) {
    return (
      <div className="job-feed">
        <div className="loading-state">
          <div className="loading-spinner"></div>
          <p>Loading jobs & calculating match scores...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="job-feed">
        <div className="error-state">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--red)" strokeWidth="1.5">
            <circle cx="12" cy="12" r="10" /><path d="M15 9l-6 6M9 9l6 6" />
          </svg>
          <h3>Something went wrong</h3>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="job-feed">
      {!hasResume && (
        <div className="resume-banner glass animate-slide-up">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--yellow)" strokeWidth="2">
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
            <line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" />
          </svg>
          <div>
            <strong>Upload your resume</strong> to see AI-powered match scores on every job.
            Click the profile icon in the top-right to upload.
          </div>
        </div>
      )}

      {/* Best Matches Section */}
      {bestMatches.length > 0 && (
        <BestMatches jobs={bestMatches} onApply={handleApplyClick} />
      )}

      {/* All Jobs */}
      <section className="all-jobs">
        <div className="section-header">
          <h2>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="2" y="7" width="20" height="14" rx="2" /><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" />
            </svg>
            All Jobs
          </h2>
          <span className="section-subtitle">{jobs.length} jobs found</span>
        </div>

        {jobs.length === 0 ? (
          <div className="empty-state">
            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="1">
              <circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" />
            </svg>
            <h3>No jobs found</h3>
            <p>Try adjusting your filters or search terms</p>
          </div>
        ) : (
          <div className="job-list">
            {jobs.map((job, idx) => (
              <div key={job.id} style={{ animationDelay: `${idx * 0.05}s` }}>
                <JobCard job={job} onApply={handleApplyClick} />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Apply Popup */}
      {showPopup && pendingJob && (
        <ApplyPopup
          job={pendingJob}
          onConfirm={handleConfirmApply}
          onDismiss={handleDismissPopup}
        />
      )}
    </div>
  );
}
