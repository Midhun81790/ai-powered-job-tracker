import { useFilters } from '../context/FilterContext.jsx';

const SKILL_OPTIONS = [
  'React', 'Node.js', 'Python', 'JavaScript', 'TypeScript', 'Java',
  'AWS', 'Docker', 'Kubernetes', 'SQL', 'MongoDB', 'PostgreSQL',
  'TensorFlow', 'PyTorch', 'Machine Learning', 'GraphQL', 'Go', 'Rust',
  'Vue.js', 'Angular', 'Next.js', 'Django', 'Flask', 'Spring Boot',
  'Git', 'Linux', 'C++', 'Ruby', 'PHP', 'Swift', 'Kotlin',
  'React Native', 'Flutter', 'Figma', 'HTML', 'CSS',
];

export default function FilterPanel() {
  const { filters, dispatch } = useFilters();

  function handleSkillToggle(skill) {
    if (filters.skills.includes(skill)) {
      dispatch({ type: 'REMOVE_SKILL', value: skill });
    } else {
      dispatch({ type: 'ADD_SKILL', value: skill });
    }
  }

  const activeCount = [
    filters.role,
    filters.skills.length > 0,
    filters.datePosted !== 'all',
    filters.jobType !== 'All',
    filters.workMode !== 'All',
    filters.location,
    filters.matchScore !== 'all',
  ].filter(Boolean).length;

  return (
    <aside className="filter-panel glass animate-fade-in">
      <div className="filter-header">
        <h3>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polygon points="22,3 2,3 10,12.46 10,19 14,21 14,12.46" />
          </svg>
          Filters
          {activeCount > 0 && <span className="filter-count">{activeCount}</span>}
        </h3>
        {activeCount > 0 && (
          <button className="btn btn-ghost btn-sm" onClick={() => dispatch({ type: 'CLEAR_ALL' })}>
            Clear all
          </button>
        )}
      </div>

      {/* Role / Title */}
      <div className="filter-group">
        <label className="filter-label">Role / Title</label>
        <input
          className="input"
          placeholder="e.g. React Developer"
          value={filters.role}
          onChange={(e) => dispatch({ type: 'SET_ROLE', value: e.target.value })}
        />
      </div>

      {/* Location */}
      <div className="filter-group">
        <label className="filter-label">Location</label>
        <input
          className="input"
          placeholder="e.g. Bangalore"
          value={filters.location}
          onChange={(e) => dispatch({ type: 'SET_LOCATION', value: e.target.value })}
        />
      </div>

      {/* Job Type */}
      <div className="filter-group">
        <label className="filter-label">Job Type</label>
        <select
          className="input"
          value={filters.jobType}
          onChange={(e) => dispatch({ type: 'SET_JOB_TYPE', value: e.target.value })}
        >
          <option value="All">All Types</option>
          <option value="Full-time">Full-time</option>
          <option value="Part-time">Part-time</option>
          <option value="Contract">Contract</option>
          <option value="Internship">Internship</option>
        </select>
      </div>

      {/* Work Mode */}
      <div className="filter-group">
        <label className="filter-label">Work Mode</label>
        <div className="filter-chips">
          {['All', 'Remote', 'Hybrid', 'On-site'].map((mode) => (
            <button
              key={mode}
              className={`filter-chip ${filters.workMode === mode ? 'active' : ''}`}
              onClick={() => dispatch({ type: 'SET_WORK_MODE', value: mode })}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      {/* Date Posted */}
      <div className="filter-group">
        <label className="filter-label">Date Posted</label>
        <select
          className="input"
          value={filters.datePosted}
          onChange={(e) => dispatch({ type: 'SET_DATE_POSTED', value: e.target.value })}
        >
          <option value="all">Any time</option>
          <option value="24h">Last 24 hours</option>
          <option value="week">Last week</option>
          <option value="month">Last month</option>
        </select>
      </div>

      {/* Match Score */}
      <div className="filter-group">
        <label className="filter-label">Match Score</label>
        <div className="filter-chips">
          {[
            { value: 'all', label: 'All' },
            { value: 'high', label: '🟢 High (>70%)' },
            { value: 'medium', label: '🟡 Medium (40-70%)' },
          ].map(({ value, label }) => (
            <button
              key={value}
              className={`filter-chip ${filters.matchScore === value ? 'active' : ''}`}
              onClick={() => dispatch({ type: 'SET_MATCH_SCORE', value })}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Skills */}
      <div className="filter-group">
        <label className="filter-label">Skills ({filters.skills.length} selected)</label>
        <div className="skill-tags">
          {SKILL_OPTIONS.map((skill) => (
            <button
              key={skill}
              className={`skill-tag ${filters.skills.includes(skill) ? 'active' : ''}`}
              onClick={() => handleSkillToggle(skill)}
            >
              {skill}
            </button>
          ))}
        </div>
      </div>
    </aside>
  );
}
