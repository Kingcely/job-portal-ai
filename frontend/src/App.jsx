import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import API from './api/axiosClient';
import JobFeed from './pages/JobFeed';
import AppliedJobs from './pages/AppliedJobs';
import Profile from './pages/Profile';
import Auth from './pages/Auth';
import { Sparkles, Briefcase, Building2, Users, PlusCircle, MapPin, IndianRupee, Power, CheckCircle, X, User, LogOut } from 'lucide-react';

function RecruiterView() {
  const [activeTab, setActiveTab] = useState('jobs');
  const [jobs, setJobs] = useState([]);
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [msg, setMsg] = useState('');

  const [formData, setFormData] = useState({
    title: '',
    companyName: '',
    description: '',
    city: 'Bengaluru',
    isRemote: false,
    minSalary: 600000,
    maxSalary: 1200000,
    jobType: 'Full-time',
    skills: ''
  });

  const fetchData = async () => {
    try {
      const [jobsRes, applicantsRes] = await Promise.allSettled([
        API.get('/jobs'),
        API.get('/applications/recruiter/all')
      ]);

      if (jobsRes.status === 'fulfilled') {
        setJobs(jobsRes.value.data?.data?.jobs || jobsRes.value.data?.jobs || []);
      }

      if (applicantsRes.status === 'fulfilled') {
        setApplicants(applicantsRes.value.data?.data || []);
      }
    } catch (err) {
      console.warn('Recruiter fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleToggleStatus = async (jobId) => {
    try {
      await API.patch(`/jobs/${jobId}/status`);
      setJobs((prev) =>
        prev.map((j) => (j._id === jobId ? { ...j, status: j.status === 'active' ? 'closed' : 'active' } : j))
      );
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateStage = async (applicantId, newStatus) => {
    try {
      await API.patch(`/applications/${applicantId}/stage`, { status: newStatus });
      setApplicants((prev) =>
        prev.map((a) => (a._id === applicantId ? { ...a, status: newStatus } : a))
      );
      setMsg(`Applicant stage updated to ${newStatus}`);
      setTimeout(() => setMsg(''), 2500);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateJob = async (e) => {
    e.preventDefault();
    const payload = {
      title: formData.title,
      companyName: formData.companyName,
      description: formData.description,
      skillsRequired: formData.skills.split(',').map((s) => s.trim()).filter(Boolean),
      location: { city: formData.city, country: 'India', isRemote: formData.isRemote },
      salaryRange: { min: Number(formData.minSalary), max: Number(formData.maxSalary) },
      jobType: formData.jobType
    };

    try {
      const res = await API.post('/jobs', payload);
      const created = res.data?.data || res.data;
      if (created) {
        setJobs((prev) => [created, ...prev]);
      }
      setMsg('Job vacancy posted successfully!');
      setShowModal(false);
      setFormData({
        title: '',
        companyName: '',
        description: '',
        city: 'Bengaluru',
        isRemote: false,
        minSalary: 600000,
        maxSalary: 1200000,
        jobType: 'Full-time',
        skills: ''
      });
    } catch (err) {
      console.error('Error posting job:', err);
    }
    setTimeout(() => setMsg(''), 3000);
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 0', color: '#94a3b8' }}>
        Loading Recruiter Console...
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '960px', margin: '0 auto', padding: '24px 16px 60px', color: '#f8fafc' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h2 style={{ fontSize: '26px', fontWeight: 'bold', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Building2 style={{ width: '24px', height: '24px', color: '#818cf8' }} />
            Recruiter Workspace
          </h2>
          <p style={{ margin: '6px 0 0', color: '#94a3b8', fontSize: '14px' }}>
            Manage published job vacancies and track applicant review pipeline.
          </p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            backgroundColor: '#4f46e5',
            color: '#ffffff',
            border: 'none',
            borderRadius: '8px',
            padding: '10px 18px',
            fontSize: '14px',
            fontWeight: '600',
            cursor: 'pointer'
          }}
        >
          <PlusCircle style={{ width: '18px', height: '18px' }} />
          Post New Job
        </button>
      </div>

      <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', borderBottom: '1px solid #1e293b', paddingBottom: '10px' }}>
        <button
          onClick={() => setActiveTab('jobs')}
          style={{
            background: activeTab === 'jobs' ? '#1e293b' : 'transparent',
            color: activeTab === 'jobs' ? '#818cf8' : '#94a3b8',
            border: activeTab === 'jobs' ? '1px solid #334155' : '1px solid transparent',
            padding: '8px 16px',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: '600',
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}
        >
          <Building2 style={{ width: '16px', height: '16px' }} />
          Vacancies ({jobs.length})
        </button>

        <button
          onClick={() => setActiveTab('applicants')}
          style={{
            background: activeTab === 'applicants' ? '#1e293b' : 'transparent',
            color: activeTab === 'applicants' ? '#818cf8' : '#94a3b8',
            border: activeTab === 'applicants' ? '1px solid #334155' : '1px solid transparent',
            padding: '8px 16px',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: '600',
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}
        >
          <Users style={{ width: '16px', height: '16px' }} />
          Candidate Pipeline ({applicants.length})
        </button>
      </div>

      {msg && (
        <div
          style={{
            backgroundColor: '#064e3b',
            border: '1px solid #059669',
            color: '#6ee7b7',
            padding: '12px 16px',
            borderRadius: '8px',
            marginBottom: '20px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '14px'
          }}
        >
          <CheckCircle style={{ width: '18px', height: '18px' }} />
          {msg}
        </div>
      )}

      {activeTab === 'jobs' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {jobs.length === 0 ? (
            <div style={{ padding: '40px 20px', textAlign: 'center', backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px', color: '#94a3b8' }}>
              No active job postings found. Click "Post New Job" to create one.
            </div>
          ) : (
            jobs.map((job) => {
              const isActive = job.status === 'active';
              const locStr = job.location?.city ? `${job.location.city}${job.location.isRemote ? ' (Remote)' : ''}` : 'India';
              const salStr = job.salaryRange?.min ? `₹${(job.salaryRange.min / 100000).toFixed(1)}L - ₹${(job.salaryRange.max / 100000).toFixed(1)}L` : 'Competitive';

              return (
                <div
                  key={job._id}
                  style={{
                    backgroundColor: '#0f172a',
                    border: `1px solid ${isActive ? '#1e293b' : '#334155'}`,
                    borderRadius: '12px',
                    padding: '20px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '16px',
                    opacity: isActive ? 1 : 0.65
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                      <h3 style={{ fontSize: '18px', fontWeight: 'bold', margin: 0, color: '#ffffff' }}>
                        {job.title}
                      </h3>
                      <span
                        style={{
                          fontSize: '11px',
                          padding: '2px 8px',
                          borderRadius: '9999px',
                          fontWeight: '600',
                          backgroundColor: isActive ? 'rgba(6, 78, 59, 0.5)' : 'rgba(75, 85, 99, 0.5)',
                          color: isActive ? '#34d399' : '#9ca3af',
                          border: `1px solid ${isActive ? '#059669' : '#4b5563'}`
                        }}
                      >
                        {isActive ? 'Active' : 'Closed'}
                      </span>
                    </div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', fontSize: '13px', color: '#94a3b8' }}>
                      <span style={{ color: '#818cf8', fontWeight: '500' }}>{job.companyName}</span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <MapPin style={{ width: '14px', height: '14px' }} />
                        {locStr}
                      </span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <IndianRupee style={{ width: '14px', height: '14px' }} />
                        {salStr}
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => handleToggleStatus(job._id)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '8px 14px',
                      borderRadius: '8px',
                      fontSize: '13px',
                      fontWeight: '600',
                      cursor: 'pointer',
                      border: '1px solid #334155',
                      backgroundColor: isActive ? '#1e293b' : '#374151',
                      color: isActive ? '#f87171' : '#34d399'
                    }}
                  >
                    <Power style={{ width: '14px', height: '14px' }} />
                    {isActive ? 'Close Job' : 'Reactivate'}
                  </button>
                </div>
              );
            })
          )}
        </div>
      )}

      {activeTab === 'applicants' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {applicants.length === 0 ? (
            <div style={{ padding: '40px 20px', textAlign: 'center', backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px', color: '#94a3b8' }}>
              No candidates have applied yet.
            </div>
          ) : (
            applicants.map((app) => (
              <div
                key={app._id}
                style={{
                  backgroundColor: '#0f172a',
                  border: '1px solid #1e293b',
                  borderRadius: '12px',
                  padding: '20px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '16px'
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
                    <h4 style={{ fontSize: '16px', fontWeight: 'bold', margin: 0, color: '#ffffff' }}>
                      {app.candidateName}
                    </h4>
                    <span
                      style={{
                        fontSize: '11px',
                        padding: '2px 8px',
                        borderRadius: '9999px',
                        fontWeight: '600',
                        border: '1px solid #065f46',
                        backgroundColor: 'rgba(6, 78, 59, 0.5)',
                        color: '#34d399'
                      }}
                    >
                      {app.matchScore}% AI Match
                    </span>
                  </div>
                  <div style={{ fontSize: '13px', color: '#818cf8', marginBottom: '4px' }}>
                    Applied for: <span style={{ color: '#f8fafc', fontWeight: '500' }}>{app.jobId?.title || 'Job Position'}</span>
                  </div>
                  <div style={{ fontSize: '12px', color: '#64748b' }}>
                    {app.candidateEmail} • Received {new Date(app.createdAt).toLocaleDateString()}
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  {app.resumeUrl && (
                    <a
                      href={app.resumeUrl}
                      target="_blank"
                      rel="noreferrer"
                      style={{
                        padding: '6px 12px',
                        backgroundColor: '#1e293b',
                        color: '#38bdf8',
                        border: '1px solid #334155',
                        borderRadius: '8px',
                        fontSize: '12px',
                        fontWeight: '600',
                        textDecoration: 'none'
                      }}
                    >
                      View Resume
                    </a>
                  )}

                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '12px', color: '#94a3b8' }}>Stage:</span>
                    <select
                      value={app.status}
                      onChange={(e) => handleUpdateStage(app._id, e.target.value)}
                      style={{
                        backgroundColor: '#020617',
                        color: '#ffffff',
                        border: '1px solid #334155',
                        borderRadius: '8px',
                        padding: '6px 12px',
                        fontSize: '13px',
                        outline: 'none',
                        cursor: 'pointer'
                      }}
                    >
                      <option value="Applied">Applied</option>
                      <option value="In Review">In Review</option>
                      <option value="Shortlisted">Shortlisted</option>
                      <option value="Interview">Interview</option>
                      <option value="Rejected">Rejected</option>
                    </select>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {showModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.7)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 50,
            padding: '16px'
          }}
        >
          <div
            style={{
              backgroundColor: '#0f172a',
              border: '1px solid #334155',
              borderRadius: '12px',
              padding: '24px',
              maxWidth: '520px',
              width: '100%',
              maxHeight: '90vh',
              overflowY: 'auto'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 'bold', margin: 0, color: '#ffffff' }}>Create Job Vacancy</h3>
              <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}>
                <X style={{ width: '20px', height: '20px' }} />
              </button>
            </div>

            <form onSubmit={handleCreateJob} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <input
                type="text"
                required
                placeholder="Job Title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                style={{ padding: '10px', backgroundColor: '#020617', border: '1px solid #334155', borderRadius: '6px', color: '#fff' }}
              />

              <input
                type="text"
                required
                placeholder="Company Name"
                value={formData.companyName}
                onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                style={{ padding: '10px', backgroundColor: '#020617', border: '1px solid #334155', borderRadius: '6px', color: '#fff' }}
              />

              <textarea
                required
                rows={3}
                placeholder="Job Description..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                style={{ padding: '10px', backgroundColor: '#020617', border: '1px solid #334155', borderRadius: '6px', color: '#fff' }}
              />

              <input
                type="text"
                placeholder="Skills (comma separated, e.g. React, Node.js)"
                value={formData.skills}
                onChange={(e) => setFormData({ ...formData, skills: e.target.value })}
                style={{ padding: '10px', backgroundColor: '#020617', border: '1px solid #334155', borderRadius: '6px', color: '#fff' }}
              />

              <div style={{ display: 'flex', gap: '10px' }}>
                <input
                  type="text"
                  placeholder="City"
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  style={{ flex: 1, padding: '10px', backgroundColor: '#020617', border: '1px solid #334155', borderRadius: '6px', color: '#fff' }}
                />
                <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: '#cbd5e1' }}>
                  <input
                    type="checkbox"
                    checked={formData.isRemote}
                    onChange={(e) => setFormData({ ...formData, isRemote: e.target.checked })}
                  />
                  Remote
                </label>
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <input
                  type="number"
                  placeholder="Min Salary"
                  value={formData.minSalary}
                  onChange={(e) => setFormData({ ...formData, minSalary: e.target.value })}
                  style={{ flex: 1, padding: '10px', backgroundColor: '#020617', border: '1px solid #334155', borderRadius: '6px', color: '#fff' }}
                />
                <input
                  type="number"
                  placeholder="Max Salary"
                  value={formData.maxSalary}
                  onChange={(e) => setFormData({ ...formData, maxSalary: e.target.value })}
                  style={{ flex: 1, padding: '10px', backgroundColor: '#020617', border: '1px solid #334155', borderRadius: '6px', color: '#fff' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  style={{ padding: '10px 16px', background: 'transparent', border: '1px solid #334155', borderRadius: '6px', color: '#cbd5e1', cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{ padding: '10px 20px', backgroundColor: '#4f46e5', border: 'none', borderRadius: '6px', color: '#ffffff', fontWeight: 'bold', cursor: 'pointer' }}
                >
                  Publish Role
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function NavigationHeader({ user, onLogout }) {
  const location = useLocation();

  const navLinkStyle = (path) => {
    const isActive = location.pathname === path;
    return {
      display: 'flex',
      alignItems: 'center',
      gap: '6px',
      padding: '8px 14px',
      borderRadius: '8px',
      textDecoration: 'none',
      fontSize: '14px',
      fontWeight: '500',
      color: isActive ? '#ffffff' : '#94a3b8',
      backgroundColor: isActive ? '#1e293b' : 'transparent',
      border: isActive ? '1px solid #334155' : '1px solid transparent'
    };
  };

  return (
    <header style={{ borderBottom: '1px solid #1e293b', backgroundColor: '#0b0f19', position: 'sticky', top: 0, zIndex: 40 }}>
      <div style={{ maxWidth: '960px', margin: '0 auto', padding: '12px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '18px', fontWeight: 'bold', color: '#ffffff', letterSpacing: '-0.5px' }}>
            JobPortal<span style={{ color: '#818cf8' }}>AI</span>
          </span>
        </div>

        <nav style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Link to="/jobs" style={navLinkStyle('/jobs')}>
            <Sparkles style={{ width: '16px', height: '16px', color: '#818cf8' }} />
            Jobs
          </Link>
          <Link to="/applications" style={navLinkStyle('/applications')}>
            <Briefcase style={{ width: '16px', height: '16px', color: '#818cf8' }} />
            Applications
          </Link>
          {user?.role === 'recruiter' && (
            <Link to="/recruiter" style={navLinkStyle('/recruiter')}>
              <Building2 style={{ width: '16px', height: '16px', color: '#818cf8' }} />
              Recruiter
            </Link>
          )}
          <Link to="/profile" style={navLinkStyle('/profile')}>
            <User style={{ width: '16px', height: '16px', color: '#818cf8' }} />
            Profile
          </Link>

          <button
            onClick={onLogout}
            title="Log Out"
            style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 12px', borderRadius: '8px', background: 'transparent', border: '1px solid #334155', color: '#f87171', fontSize: '13px', cursor: 'pointer' }}
          >
            <LogOut style={{ width: '15px', height: '15px' }} />
            Logout
          </button>
        </nav>
      </div>
    </header>
  );
}

export default function App() {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      localStorage.removeItem('user');
      return null;
    }
  });

  const handleAuthSuccess = (userData) => {
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  if (!user) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: '#020617', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Auth onAuthSuccess={handleAuthSuccess} />
      </div>
    );
  }

  return (
    <BrowserRouter>
      <div style={{ minHeight: '100vh', backgroundColor: '#020617', color: '#f8fafc' }}>
        <NavigationHeader user={user} onLogout={handleLogout} />
        <main>
          <Routes>
            <Route path="/" element={<Navigate to="/jobs" replace />} />
            <Route path="/jobs" element={<JobFeed />} />
            <Route path="/applications" element={<AppliedJobs />} />
            <Route
              path="/recruiter"
              element={user.role === 'recruiter' ? <RecruiterView /> : <Navigate to="/jobs" replace />}
            />
            <Route path="/profile" element={<Profile />} />
            <Route path="*" element={<Navigate to="/jobs" replace />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}