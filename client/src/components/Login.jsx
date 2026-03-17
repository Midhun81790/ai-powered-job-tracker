import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';

export default function Login() {
  const { login, uploadResume } = useAuth();
  const [email, setEmail] = useState('test@gmail.com');
  const [password, setPassword] = useState('test@123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState('login'); // 'login' | 'resume'
  const [resumeFile, setResumeFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  async function handleLogin(e) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const data = await login(email, password);
      if (!data.user.hasResume) {
        setStep('resume');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleUpload() {
    if (!resumeFile) return;
    setUploading(true);
    setError('');
    try {
      await uploadResume(resumeFile);
      // Auth state will update automatically
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  }

  if (step === 'resume') {
    return (
      <div className="login-page">
        <div className="login-bg-orbs">
          <div className="orb orb-1"></div>
          <div className="orb orb-2"></div>
          <div className="orb orb-3"></div>
        </div>
        <div className="login-card glass animate-scale-in">
          <div className="login-header">
            <div className="login-logo">
              <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
                <rect width="40" height="40" rx="10" fill="url(#logoGrad)" />
                <path d="M12 20L18 26L28 14" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                <defs><linearGradient id="logoGrad" x1="0" y1="0" x2="40" y2="40"><stop stopColor="#6366f1" /><stop offset="1" stopColor="#8b5cf6" /></linearGradient></defs>
              </svg>
            </div>
            <h1>Upload Your Resume</h1>
            <p>Upload your resume to get AI-powered job matching</p>
          </div>

          <div className="resume-upload-area">
            <input
              type="file"
              id="resume-file"
              accept=".pdf,.txt"
              onChange={(e) => setResumeFile(e.target.files[0])}
              style={{ display: 'none' }}
            />
            <label htmlFor="resume-file" className="upload-dropzone">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12" />
              </svg>
              <span className="upload-text">
                {resumeFile ? resumeFile.name : 'Click to upload PDF or TXT'}
              </span>
              <span className="upload-hint">Max 10MB</span>
            </label>
          </div>

          {error && <div className="login-error">{error}</div>}

          <button
            className="btn btn-primary btn-lg login-btn"
            onClick={handleUpload}
            disabled={!resumeFile || uploading}
          >
            {uploading ? (
              <><span className="spinner"></span> Uploading...</>
            ) : (
              <><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12" /></svg> Upload Resume</>
            )}
          </button>

          <button className="btn btn-ghost login-skip" onClick={() => window.location.reload()}>
            Skip for now →
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="login-page">
      <div className="login-bg-orbs">
        <div className="orb orb-1"></div>
        <div className="orb orb-2"></div>
        <div className="orb orb-3"></div>
      </div>
      <div className="login-card glass animate-scale-in">
        <div className="login-header">
          <div className="login-logo">
            <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
              <rect width="40" height="40" rx="10" fill="url(#logoGrad2)" />
              <path d="M12 20L18 26L28 14" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
              <defs><linearGradient id="logoGrad2" x1="0" y1="0" x2="40" y2="40"><stop stopColor="#6366f1" /><stop offset="1" stopColor="#8b5cf6" /></linearGradient></defs>
            </svg>
          </div>
          <h1>Welcome to JobMatch AI</h1>
          <p>Your AI-powered job tracking platform</p>
        </div>

        <form onSubmit={handleLogin} className="login-form">
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              className="input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="test@gmail.com"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              className="input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>

          {error && <div className="login-error">{error}</div>}

          <button type="submit" className="btn btn-primary btn-lg login-btn" disabled={loading}>
            {loading ? (
              <><span className="spinner"></span> Signing in...</>
            ) : (
              'Sign In'
            )}
          </button>
        </form>

        <div className="login-footer">
          <p>Demo: test@gmail.com / test@123</p>
        </div>
      </div>
    </div>
  );
}
