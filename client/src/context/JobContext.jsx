import { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import { useAuth } from './AuthContext.jsx';
import { useFilters } from './FilterContext.jsx';

const JobContext = createContext(null);

const API_BASE = import.meta.env.VITE_API_URL || '/api';
const FETCH_TIMEOUT_MS = 25000;

export function JobProvider({ children }) {
  const { token } = useAuth();
  const { filters } = useFilters();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [hasResume, setHasResume] = useState(false);
  const fetchRef = useRef(0);

  const fetchJobs = useCallback(async () => {
    if (!token) return;
    const fetchId = ++fetchRef.current;
    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams();
      if (filters.role) params.append('role', filters.role);
      if (filters.location) params.append('location', filters.location);
      if (filters.jobType && filters.jobType !== 'All') params.append('jobType', filters.jobType);
      if (filters.workMode && filters.workMode !== 'All') params.append('workMode', filters.workMode);
      if (filters.skills.length) params.append('skills', filters.skills.join(','));
      if (filters.datePosted && filters.datePosted !== 'all') params.append('datePosted', filters.datePosted);

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
      const res = await fetch(`${API_BASE}/jobs?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
        signal: controller.signal,
      }).finally(() => clearTimeout(timeoutId));
      if (!res.ok) throw new Error('Failed to fetch jobs');
      const data = await res.json();

      if (fetchId === fetchRef.current) {
        let filteredJobs = data.jobs || [];
        // Client-side match score filter
        if (filters.matchScore === 'high') {
          filteredJobs = filteredJobs.filter((j) => j.matchScore > 70);
        } else if (filters.matchScore === 'medium') {
          filteredJobs = filteredJobs.filter((j) => j.matchScore >= 40 && j.matchScore <= 70);
        }
        setJobs(filteredJobs);
        setHasResume(data.hasResume);
      }
    } catch (err) {
      if (fetchId === fetchRef.current) {
        const isAbort = err?.name === 'AbortError';
        setError(isAbort ? 'Request timed out. Please try again.' : err.message);
      }
    } finally {
      if (fetchId === fetchRef.current) {
        setLoading(false);
      }
    }
  }, [token, filters]);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  const bestMatches = jobs.filter((j) => j.matchScore > 70).slice(0, 8);

  return (
    <JobContext.Provider value={{ jobs, loading, error, hasResume, bestMatches, fetchJobs }}>
      {children}
    </JobContext.Provider>
  );
}

export function useJobs() {
  const ctx = useContext(JobContext);
  if (!ctx) throw new Error('useJobs must be used within JobProvider');
  return ctx;
}
