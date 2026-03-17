import { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import { FilterProvider } from './context/FilterContext.jsx';
import { JobProvider } from './context/JobContext.jsx';
import Login from './components/Login.jsx';
import Navbar from './components/Navbar.jsx';
import FilterPanel from './components/FilterPanel.jsx';
import JobFeed from './components/JobFeed.jsx';
import ApplicationsDashboard from './components/ApplicationsDashboard.jsx';
import ChatBubble from './components/ChatBubble.jsx';
import './App.css';

function AppContent() {
  const { user, loading } = useAuth();
  const [currentView, setCurrentView] = useState('jobs');

  if (loading) {
    return (
      <div className="app-loading">
        <div className="loading-spinner"></div>
        <p>Loading JobMatch AI...</p>
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  return (
    <FilterProvider>
      <JobProvider>
        <div className="app-layout">
          <Navbar currentView={currentView} onViewChange={setCurrentView} />
          <main className="app-main">
            {currentView === 'jobs' ? (
              <div className="jobs-layout">
                <FilterPanel />
                <JobFeed />
              </div>
            ) : (
              <ApplicationsDashboard />
            )}
          </main>
          <ChatBubble />
        </div>
      </JobProvider>
    </FilterProvider>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
