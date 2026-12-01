import React, { useState, useEffect } from 'react';
import API from '../api/axiosClient';
import { Sparkles, MapPin, IndianRupee, Search, CheckCircle, Briefcase, Filter, Building2, CheckCheck, Clock } from 'lucide-react';

export default function JobFeed() {
  const [jobs, setJobs] = useState([]);
  const [myApplications, setMyApplications] = useState([]);
  const [profile, setProfile] = useState({
    name: '',
    email: '',
    skills: []
  });
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');

  // Filters & Tabs
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSkill, setSelectedSkill] = useState('All');
  const [onlyRemote, setOnlyRemote] = useState(false);
  const [activeViewTab, setActiveViewTab] = useState('all'); // 'all' | 'not_applied' | 'applied'

  const calculateMatch = (jobSkills = [], candidateSkills = []) => {
    if (!jobSkills || jobSkills.length === 0) return 80;
    const cLower = candidateSkills.map((s) => s.toLowerCase());
    const matches = jobSkills.filter((s) => cLower.includes(s.toLowerCase())).length;
    return Math.min(99, Math.max(50, Math.round(50 + (matches / jobSkills.length) * 49)));
  };

  const fetchJobsAndUserData = async () => {
    try {
      const [jobsRes, applicationsRes, profileRes] = await Promise.allSettled([
        API.get('/jobs/recommended'),
        API.get('/applications/my-applications'),
        API.get('/profile')
      ]);

      let currentProfile = { name: 'Candidate', email: '', skills: [] };
      if (profileRes.status === 'fulfilled' && profileRes.value.data?.data) {
        currentProfile = profileRes.value.data.data;
        setProfile(currentProfile);
      }

      let appsList = [];
      if (applicationsRes.status === 'fulfilled') {
        appsList = applicationsRes.value.data?.data || [];
        setMyApplications(appsList);
      }

      let jobList = [];
      if (jobsRes.status === 'fulfilled') {
        jobList = jobsRes.value.data?.data?.jobs || jobsRes.value.data?.jobs || [];
      }

      // Map each job to the candidate's latest application status for it
      const latestAppMap = {};
      appsList.forEach((app) => {
        const jId = (app.jobId?._id || app.jobId || '').toString();
        if (jId) {
          if (!latestAppMap[jId] || new Date(app.createdAt) > new Date(latestAppMap[jId].createdAt)) {
            latestAppMap[jId] = app;
          }
        }
      });

      const evaluatedJobs = jobList.map((job) => {
        const score = calculateMatch(job.skillsRequired || [], currentProfile.skills || []);
        const appRecord = latestAppMap[job._id?.toString()];
        const isLocked = appRecord && appRecord.status !== 'Rejected';

        return {
          ...job,
          matchScore: score,
          applicationRecord: appRecord || null,
          hasApplied: Boolean(isLocked)
        };
      });

      evaluatedJobs.sort((a, b) => b.matchScore - a.matchScore);
      setJobs(evaluatedJobs);
    } catch (err) {
      console.warn('Job feed loading warning:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobsAndUserData();
  }, []);

  const handleApply = async (jobId, matchScore) => {
    try {
      const res = await API.post(`/applications/apply/${jobId}`, {
        matchScore: matchScore || 85
      });
      setMsg('Application successfully submitted!');
      const newApp = res.data?.data;

      setJobs((prev) =>
        prev.map((j) =>
          j._id === jobId
            ? { ...j, hasApplied: true, applicationRecord: newApp }
            : j
        )
      );

      if (newApp) {
        setMyApplications((prev) => [newApp, ...prev]);
      }
    } catch (err) {
      const serverMsg = err.response?.data?.message || err.message;
      setMsg(serverMsg);
    }
    setTimeout(() => setMsg(''), 3500);
  };

  const appliedCount = jobs.filter((j) => j.hasApplied).length;
  const notAppliedCount = jobs.length - appliedCount;
  const availableSkills = ['All', ...new Set(jobs.flatMap((j) => j.skillsRequired || []))];

  // Filtering Logic
  const filteredJobs = jobs.filter((job) => {
    const matchesSearch =
      job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.description.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesSkill =
      selectedSkill === 'All' ||
      (job.skillsRequired && job.skillsRequired.some((s) => s.toLowerCase() === selectedSkill.toLowerCase()));

    const matchesRemote = !onlyRemote || job.location?.isRemote;

    const matchesTab =
      activeViewTab === 'all'
        ? true
        : activeViewTab === 'applied'
        ? job.hasApplied
        : !job.hasApplied;

    return matchesSearch && matchesSkill && matchesRemote && matchesTab;
  });

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 0', color: '#94a3b8' }}>
        Loading Personalized Job Feed...
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '960px', margin: '0 auto', padding: '24px 16px 60px', color: '#f8fafc' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px', marginBottom: '20px' }}>
        <div>
          <h2 style={{ fontSize: '26px', fontWeight: 'bold', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Sparkles style={{ width: '24px', height: '24px', color: '#818cf8' }} />
            AI Opportunity Feed
          </h2>
          <p style={{ margin: '6px 0 0', color: '#94a3b8', fontSize: '14px' }}>
            Personalized for <strong style={{ color: '#f8fafc' }}>{profile.name || profile.email}</strong>
          </p>
        </div>

        {/* Application Counters Summary */}
        <div style={{ display: 'flex', gap: '10px' }}>
          <div style={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '10px', padding: '8px 14px', textAlign: 'center' }}>
            <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#38bdf8' }}>{appliedCount}</div>
            <div style={{ fontSize: '11px', color: '#94a3b8' }}>Companies Applied</div>
          </div>
          <div style={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '10px', padding: '8px 14px', textAlign: 'center' }}>
            <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#34d399' }}>{notAppliedCount}</div>
            <div style={{ fontSize: '11px', color: '#94a3b8' }}>Unapplied Roles</div>
          </div>
        </div>
      </div>

      {msg && (
        <div
          style={{
            backgroundColor: msg.includes('already') ? '#78350f' : '#064e3b',
            border: `1px solid ${msg.includes('already') ? '#d97706' : '#059669'}`,
            color: msg.includes('already') ? '#fde68a' : '#6ee7b7',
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

      {/* Applied vs Unapplied Tabs */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', borderBottom: '1px solid #1e293b', paddingBottom: '10px' }}>
        <button
          onClick={() => setActiveViewTab('all')}
          style={{
            background: activeViewTab === 'all' ? '#1e293b' : 'transparent',
            color: activeViewTab === 'all' ? '#818cf8' : '#94a3b8',
            border: activeViewTab === 'all' ? '1px solid #334155' : '1px solid transparent',
            padding: '8px 16px',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: '600'
          }}
        >
          All Vacancies ({jobs.length})
        </button>
        <button
          onClick={() => setActiveViewTab('not_applied')}
          style={{
            background: activeViewTab === 'not_applied' ? '#1e293b' : 'transparent',
            color: activeViewTab === 'not_applied' ? '#34d399' : '#94a3b8',
            border: activeViewTab === 'not_applied' ? '1px solid #334155' : '1px solid transparent',
            padding: '8px 16px',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: '600'
          }}
        >
          Not Applied ({notAppliedCount})
        </button>
        <button
          onClick={() => setActiveViewTab('applied')}
          style={{
            background: activeViewTab === 'applied' ? '#1e293b' : 'transparent',
            color: activeViewTab === 'applied' ? '#38bdf8' : '#94a3b8',
            border: activeViewTab === 'applied' ? '1px solid #334155' : '1px solid transparent',
            padding: '8px 16px',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: '600'
          }}
        >
          Applied Companies ({appliedCount})
        </button>
      </div>

      {/* Search & Filters */}
      <div style={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px', padding: '16px', marginBottom: '24px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', flex: 1, minWidth: '220px' }}>
            <Search style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', width: '18px', height: '18px', color: '#64748b' }} />
            <input
              type="text"
              placeholder="Search by company, role, or keywords..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ width: '100%', padding: '10px 12px 10px 38px', backgroundColor: '#020617', border: '1px solid #334155', borderRadius: '8px', color: '#ffffff', fontSize: '14px', boxSizing: 'border-box' }}
            />
          </div>

          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: '#cbd5e1', cursor: 'pointer', userSelect: 'none', padding: '0 8px' }}>
            <input
              type="checkbox"
              checked={onlyRemote}
              onChange={(e) => setOnlyRemote(e.target.checked)}
              style={{ accentColor: '#4f46e5', width: '16px', height: '16px' }}
            />
            Remote Only
          </label>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
          <span style={{ fontSize: '12px', color: '#64748b', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Filter style={{ width: '12px', height: '12px' }} />
            Filter by Skill:
          </span>
          {availableSkills.map((skill) => {
            const isSelected = selectedSkill === skill;
            return (
              <button
                key={skill}
                onClick={() => setSelectedSkill(skill)}
                style={{
                  fontSize: '12px',
                  padding: '4px 10px',
                  borderRadius: '9999px',
                  cursor: 'pointer',
                  border: isSelected ? '1px solid #818cf8' : '1px solid #334155',
                  backgroundColor: isSelected ? '#312e81' : '#020617',
                  color: isSelected ? '#c7d2fe' : '#94a3b8'
                }}
              >
                {skill}
              </button>
            );
          })}
        </div>
      </div>

      {/* Jobs List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {filteredJobs.length === 0 ? (
          <div style={{ padding: '40px 20px', textAlign: 'center', backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px', color: '#94a3b8' }}>
            No roles match the selected filter.
          </div>
        ) : (
          filteredJobs.map((job) => {
            const locStr = job.location?.city ? `${job.location.city}${job.location.isRemote ? ' (Remote)' : ''}` : 'India';
            const salStr = job.salaryRange?.min ? `₹${(job.salaryRange.min / 100000).toFixed(1)}L - ₹${(job.salaryRange.max / 100000).toFixed(1)}L` : 'Competitive';

            return (
              <div
                key={job._id}
                style={{
                  backgroundColor: '#0f172a',
                  border: job.hasApplied ? '1px solid #1e3a8a' : '1px solid #1e293b',
                  borderRadius: '12px',
                  padding: '20px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  flexWrap: 'wrap',
                  gap: '16px'
                }}
              >
                <div style={{ flex: 1, minWidth: '260px' }}>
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
                        border: '1px solid #065f46',
                        backgroundColor: 'rgba(6, 78, 59, 0.5)',
                        color: '#34d399'
                      }}
                    >
                      {job.matchScore}% AI Match
                    </span>

                    {job.hasApplied && (
                      <span
                        style={{
                          fontSize: '11px',
                          padding: '2px 8px',
                          borderRadius: '9999px',
                          fontWeight: '600',
                          backgroundColor: 'rgba(30, 58, 138, 0.5)',
                          color: '#60a5fa',
                          border: '1px solid #2563eb'
                        }}
                      >
                        Status: {job.applicationRecord?.status || 'Applied'}
                      </span>
                    )}
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', fontSize: '13px', color: '#94a3b8', marginBottom: '12px' }}>
                    <span style={{ color: '#818cf8', fontWeight: '500', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Building2 style={{ width: '14px', height: '14px' }} />
                      {job.companyName}
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <MapPin style={{ width: '14px', height: '14px' }} />
                      {locStr}
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <IndianRupee style={{ width: '14px', height: '14px' }} />
                      {salStr}
                    </span>
                  </div>

                  <p style={{ fontSize: '14px', color: '#cbd5e1', lineHeight: '1.5', margin: '0 0 12px' }}>
                    {job.description}
                  </p>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    {(job.skillsRequired || []).map((skill, index) => (
                      <span
                        key={index}
                        style={{
                          fontSize: '11px',
                          padding: '3px 8px',
                          borderRadius: '6px',
                          backgroundColor: '#1e293b',
                          color: '#94a3b8',
                          border: '1px solid #334155'
                        }}
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
                  <button
                    onClick={() => handleApply(job._id, job.matchScore)}
                    disabled={job.hasApplied}
                    style={{
                      padding: '10px 18px',
                      borderRadius: '8px',
                      border: 'none',
                      fontWeight: '600',
                      fontSize: '14px',
                      cursor: job.hasApplied ? 'not-allowed' : 'pointer',
                      backgroundColor: job.hasApplied ? '#1e293b' : '#4f46e5',
                      color: job.hasApplied ? '#64748b' : '#ffffff',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px'
                    }}
                  >
                    {job.hasApplied ? <CheckCheck style={{ width: '16px', height: '16px' }} /> : <Briefcase style={{ width: '16px', height: '16px' }} />}
                    {job.hasApplied ? 'Applied' : 'Apply Now'}
                  </button>
                  {job.hasApplied && job.applicationRecord?.createdAt && (
                    <span style={{ fontSize: '11px', color: '#64748b', display: 'flex', alignItems: 'center', gap: '3px' }}>
                      <Clock style={{ width: '11px', height: '11px' }} />
                      {new Date(job.applicationRecord.createdAt).toLocaleDateString()}
                    </span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}