import { useState } from 'react';

export default function JobCard({ job, onApply, compact = false }) {
  const [expanded, setExpanded] = useState(false);

  const scoreClass = job.matchScore > 70 ? 'green' : job.matchScore >= 40 ? 'yellow' : 'gray';
  const scoreEmoji = job.matchScore > 70 ? '🟢' : job.matchScore >= 40 ? '🟡' : '⚪';

  function handleApply() {
    // Open external link
    window.open(job.url || '#', '_blank');
    // Notify parent for tracking
    if (onApply) onApply(job);
  }

  return (
    <div className={`job-card glass animate-fade-in ${compact ? 'job-card-compact' : ''}`}>
      <div className="job-card-header">
        <div className="job-card-info">
          <h3 className="job-card-title">{job.title}</h3>
          <div className="job-card-company">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
            </svg>
            {job.company}
          </div>
          <div className="job-card-meta">
            <span className="job-meta-item">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" />
              </svg>
              {job.location}
            </span>
            <span className={`badge badge-purple`}>{job.type}</span>
            <span className={`badge badge-blue`}>{job.workMode}</span>
          </div>
        </div>

        <div className="job-card-score">
          <div className={`score-circle score-${scoreClass}`}>
            <span className="score-emoji">{scoreEmoji}</span>
            <span className="score-value">{job.matchScore}%</span>
          </div>
          <span className="score-label">Match</span>
        </div>
      </div>

      {/* Skills */}
      {job.matchingSkills && job.matchingSkills.length > 0 && (
        <div className="job-card-skills">
          {job.matchingSkills.map((skill) => (
            <span key={skill} className="badge badge-green">{skill}</span>
          ))}
        </div>
      )}

      {/* Match explanation */}
      {job.experienceRelevance && job.matchScore > 0 && (
        <div className="job-card-match-info">
          <p>{job.experienceRelevance}</p>
          {job.keywordsAlignment && <p className="match-keywords">{job.keywordsAlignment}</p>}
        </div>
      )}

      {/* Description */}
      {!compact && (
        <div className={`job-card-desc ${expanded ? 'expanded' : ''}`}>
          <p>{job.description}</p>
          {job.description && job.description.length > 200 && (
            <button className="btn btn-ghost btn-sm" onClick={() => setExpanded(!expanded)}>
              {expanded ? 'Show less' : 'Show more'}
            </button>
          )}
        </div>
      )}

      {/* Footer */}
      <div className="job-card-footer">
        <span className="job-card-date">
          {new Date(job.created).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
        </span>
        <button className="btn btn-primary btn-sm" onClick={handleApply}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14L21 3" />
          </svg>
          Apply
        </button>
      </div>
    </div>
  );
}
