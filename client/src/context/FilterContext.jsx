import { createContext, useContext, useReducer, useCallback } from 'react';

const FilterContext = createContext(null);

const initialFilters = {
  role: '',
  skills: [],
  datePosted: 'all',
  jobType: 'All',
  workMode: 'All',
  location: '',
  matchScore: 'all',
};

function filterReducer(state, action) {
  switch (action.type) {
    case 'SET_ROLE':
      return { ...state, role: action.value };
    case 'SET_SKILLS':
      return { ...state, skills: Array.isArray(action.value) ? action.value : [action.value] };
    case 'ADD_SKILL':
      return { ...state, skills: state.skills.includes(action.value) ? state.skills : [...state.skills, action.value] };
    case 'REMOVE_SKILL':
      return { ...state, skills: state.skills.filter((s) => s !== action.value) };
    case 'SET_DATE_POSTED':
      return { ...state, datePosted: action.value };
    case 'SET_JOB_TYPE':
      return { ...state, jobType: action.value };
    case 'SET_WORK_MODE':
      return { ...state, workMode: action.value };
    case 'SET_LOCATION':
      return { ...state, location: action.value };
    case 'SET_MATCH_SCORE':
      return { ...state, matchScore: action.value };
    case 'CLEAR_ALL':
      return { ...initialFilters };
    case 'SET_MULTIPLE':
      return { ...state, ...action.value };
    default:
      return state;
  }
}

export function FilterProvider({ children }) {
  const [filters, dispatch] = useReducer(filterReducer, initialFilters);

  const applyFilterActions = useCallback((actions) => {
    if (!actions || !Array.isArray(actions)) return;
    actions.forEach((action) => {
      dispatch(action);
    });
  }, []);

  return (
    <FilterContext.Provider value={{ filters, dispatch, applyFilterActions }}>
      {children}
    </FilterContext.Provider>
  );
}

export function useFilters() {
  const ctx = useContext(FilterContext);
  if (!ctx) throw new Error('useFilters must be used within FilterProvider');
  return ctx;
}
