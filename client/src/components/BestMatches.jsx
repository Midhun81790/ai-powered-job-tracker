import JobCard from './JobCard.jsx';

export default function BestMatches({ jobs, onApply }) {
  if (!jobs || jobs.length === 0) return null;

  return (
    <section className="best-matches animate-slide-up">
      <div className="section-header">
        <h2>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26" />
          </svg>
          Best Matches
        </h2>
        <span className="section-subtitle">Top jobs matching your resume</span>
      </div>
      <div className="best-matches-grid">
        {jobs.map((job) => (
          <JobCard key={job.id} job={job} onApply={onApply} compact />
        ))}
      </div>
    </section>
  );
}
