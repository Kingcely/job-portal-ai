import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../api/axiosClient';
import {
  User,
  Mail,
  Briefcase,
  Code,
  CheckCircle,
  Save,
  Upload,
  FileText,
  ExternalLink,
  Sparkles,
  Building2,
  MapPin,
  IndianRupee,
  Award,
  ArrowRight
} from 'lucide-react';

export default function Profile() {
  const [profile, setProfile] = useState({
    name: '',
    email: '',
    title: '',
    bio: '',
    skills: [],
    resumeUrl: '',
    resumeOriginalName: ''
  });
  const [skillsInput, setSkillsInput] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [topMatches, setTopMatches] = useState([]);
  const [appliedJobIds, setAppliedJobIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');

  const fetchProfileAndApps = async () => {
    try {
      const [profRes, appsRes] = await Promise.allSettled([
        API.get('/profile'),
        API.get('/applications/my-applications')
      ]);

      if (profRes.status === 'fulfilled' && profRes.value.data?.data) {
        const data = profRes.value.data.data;
        setProfile(data);
        setSkillsInput((data.skills || []).join(', '));
      }

      if (appsRes.status === 'fulfilled' && appsRes.value.data?.data) {
        const activeIds = appsRes.value.data.data
          .filter((a) => a.status !== 'Rejected')
          .map((a) => (a.jobId?._id || a.jobId || '').toString());
        setAppliedJobIds(activeIds);
      }
    } catch (err) {
      console.warn('Profile fetch warning:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfileAndApps();
  }, []);

  const handleResumeUpload = async (e) => {
    e.preventDefault();
    if (!selectedFile) return;

    const formData = new FormData();
    formData.append('resume', selectedFile);

    setUploading(true);
    try {
      const res = await API.post('/profile/upload-resume', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (res.data?.data) {
        const updated = res.data.data;
        setProfile(updated);
        setSkillsInput((updated.skills || []).join(', '));
        setSelectedFile(null);

        const stored = localStorage.getItem('user');
        if (stored) {
          localStorage.setItem('user', JSON.stringify({ ...JSON.parse(stored), ...updated }));
        }
      }

      if (res.data?.topMatches) {
        setTopMatches(res.data.topMatches);
      }

      setMsg(res.data?.message || 'Resume analyzed and best jobs matched!');
    } catch (err) {
      setMsg(err.response?.data?.message || 'Resume upload failed.');
    } finally {
      setUploading(false);
      setTimeout(() => setMsg(''), 5000);
    }
  };

  const handleQuickApply = async (jobId, matchScore) => {
    try {
      await API.post(`/applications/apply/${jobId}`, { matchScore });
      setAppliedJobIds((prev) => [...prev, jobId]);
      setMsg('Applied directly to your top resume match!');
    } catch (err) {
      setMsg(err.response?.data?.message || 'Application failed.');
    }
    setTimeout(() => setMsg(''), 3500);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const parsedSkills = skillsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    try {
      const res = await API.put('/profile', {
        name: profile.name,
        title: profile.title,
        bio: profile.bio,
        skills: parsedSkills
      });

      if (res.data?.data) {
        const updated = res.data.data;
        setProfile(updated);
        setSkillsInput((updated.skills || []).join(', '));

        const stored = localStorage.getItem('user');
        if (stored) {
          localStorage.setItem('user', JSON.stringify({ ...JSON.parse(stored), ...updated }));
        }
      }
      setMsg('Profile & skills updated successfully!');
    } catch (err) {
      setMsg('Failed to update profile.');
    }
    setTimeout(() => setMsg(''), 3500);
  };

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '80px 0', color: '#94a3b8' }}>Loading Profile...</div>;
  }

  return (
    <div style={{ maxWidth: '760px', margin: '0 auto', padding: '24px 16px 60px', color: '#f8fafc' }}>
      <div style={{ marginBottom: '24px' }}>
        <h2 style={{ fontSize: '26px', fontWeight: 'bold', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
          <User style={{ width: '24px', height: '24px', color: '#818cf8' }} />
          Candidate Profile & AI Resume Matcher
        </h2>
        <p style={{ margin: '6px 0 0', color: '#94a3b8', fontSize: '14px' }}>
          Upload your PDF resume to extract skills and immediately find the best matched job for your profile.
        </p>
      </div>

      {msg && (
        <div
          style={{
            backgroundColor: msg.includes('failed') || msg.includes('Failed') ? '#7f1d1d' : '#064e3b',
            border: `1px solid ${msg.includes('failed') || msg.includes('Failed') ? '#dc2626' : '#059669'}`,
            color: msg.includes('failed') || msg.includes('Failed') ? '#fca5a5' : '#6ee7b7',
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

      <div
        style={{
          backgroundColor: '#0f172a',
          border: '1px solid #312e81',
          borderRadius: '12px',
          padding: '20px',
          marginBottom: '24px'
        }}
      >
        <h3 style={{ fontSize: '16px', fontWeight: 'bold', margin: '0 0 12px', display: 'flex', alignItems: 'center', gap: '8px', color: '#c7d2fe' }}>
          <FileText style={{ width: '18px', height: '18px', color: '#818cf8' }} />
          Step 1: Upload Resume Document (PDF / DOCX)
        </h3>

        {profile.resumeUrl && (
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              backgroundColor: '#020617',
              border: '1px solid #1e293b',
              padding: '10px 14px',
              borderRadius: '8px',
              marginBottom: '14px',
              fontSize: '13px'
            }}
          >
            <span style={{ color: '#34d399', fontWeight: '500' }}>
              Active File: {profile.resumeOriginalName || 'Uploaded_Resume.pdf'}
            </span>
            <a
              href={profile.resumeUrl}
              target="_blank"
              rel="noreferrer"
              style={{ color: '#818cf8', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '4px', fontWeight: '600' }}
            >
              View Resume <ExternalLink style={{ width: '14px', height: '14px' }} />
            </a>
          </div>
        )}

        <form onSubmit={handleResumeUpload} style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
          <input
            type="file"
            accept=".pdf,.doc,.docx"
            onChange={(e) => setSelectedFile(e.target.files[0])}
            style={{
              flex: 1,
              fontSize: '13px',
              color: '#94a3b8',
              backgroundColor: '#020617',
              padding: '8px',
              borderRadius: '8px',
              border: '1px solid #334155'
            }}
          />
          <button
            type="submit"
            disabled={!selectedFile || uploading}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              backgroundColor: !selectedFile ? '#1e293b' : '#4f46e5',
              color: !selectedFile ? '#64748b' : '#ffffff',
              border: 'none',
              borderRadius: '8px',
              padding: '10px 18px',
              fontSize: '13px',
              fontWeight: '600',
              cursor: !selectedFile ? 'not-allowed' : 'pointer'
            }}
          >
            <Upload style={{ width: '15px', height: '15px' }} />
            {uploading ? 'Analyzing Resume...' : 'Upload & Find Best Job'}
          </button>
        </form>
      </div>

      {topMatches.length > 0 && (
        <div
          style={{
            backgroundColor: '#0f172a',
            border: '1px solid #059669',
            borderRadius: '12px',
            padding: '20px',
            marginBottom: '24px'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '8px' }}>
            <h3 style={{ fontSize: '17px', fontWeight: 'bold', margin: 0, display: 'flex', alignItems: 'center', gap: '8px', color: '#34d399' }}>
              <Sparkles style={{ width: '18px', height: '18px' }} />
              Best Matched Jobs Found for Your Resume
            </h3>
            <Link
              to="/jobs"
              style={{ fontSize: '13px', color: '#818cf8', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '4px', fontWeight: '600' }}
            >
              View All Ranked Jobs <ArrowRight style={{ width: '14px', height: '14px' }} />
            </Link>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {topMatches.map((job, idx) => {
              const isApplied = appliedJobIds.includes(job._id?.toString());
              const isTopPick = idx === 0;
              const locStr = job.location?.city ? `${job.location.city}${job.location.isRemote ? ' (Remote)' : ''}` : 'India';
              const salStr = job.salaryRange?.min ? `₹${(job.salaryRange.min / 100000).toFixed(1)}L - ₹${(job.salaryRange.max / 100000).toFixed(1)}L` : 'Competitive';

              return (
                <div
                  key={job._id}
                  style={{
                    backgroundColor: isTopPick ? 'rgba(6, 78, 59, 0.25)' : '#020617',
                    border: isTopPick ? '1px solid #10b981' : '1px solid #1e293b',
                    borderRadius: '10px',
                    padding: '16px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '12px'
                  }}
                >
                  <div style={{ flex: 1, minWidth: '240px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px', flexWrap: 'wrap' }}>
                      {isTopPick && (
                        <span
                          style={{
                            fontSize: '11px',
                            padding: '2px 8px',
                            borderRadius: '9999px',
                            fontWeight: '700',
                            backgroundColor: '#10b981',
                            color: '#022c22',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px'
                          }}
                        >
                          <Award style={{ width: '12px', height: '12px' }} />
                          #1 BEST MATCH
                        </span>
                      )}
                      <span style={{ fontSize: '16px', fontWeight: 'bold', color: '#ffffff' }}>{job.title}</span>
                      <span
                        style={{
                          fontSize: '12px',
                          padding: '2px 8px',
                          borderRadius: '9999px',
                          fontWeight: '600',
                          backgroundColor: 'rgba(16, 185, 129, 0.15)',
                          color: '#34d399',
                          border: '1px solid #059669'
                        }}
                      >
                        {job.matchScore}% Match
                      </span>
                    </div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px', fontSize: '12px', color: '#94a3b8', marginBottom: '8px' }}>
                      <span style={{ color: '#818cf8', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Building2 style={{ width: '13px', height: '13px' }} />
                        {job.companyName}
                      </span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <MapPin style={{ width: '13px', height: '13px' }} />
                        {locStr}
                      </span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <IndianRupee style={{ width: '13px', height: '13px' }} />
                        {salStr}
                      </span>
                    </div>

                    {job.matchedSkills && job.matchedSkills.length > 0 && (
                      <div style={{ fontSize: '12px', color: '#cbd5e1' }}>
                        <span style={{ color: '#94a3b8' }}>Matched Resume Skills: </span>
                        <strong style={{ color: '#6ee7b7' }}>{job.matchedSkills.join(', ')}</strong>
                      </div>
                    )}
                  </div>

                  <button
                    onClick={() => handleQuickApply(job._id, job.matchScore)}
                    disabled={isApplied}
                    style={{
                      padding: '9px 16px',
                      borderRadius: '8px',
                      border: 'none',
                      fontWeight: '600',
                      fontSize: '13px',
                      cursor: isApplied ? 'not-allowed' : 'pointer',
                      backgroundColor: isApplied ? '#1e293b' : '#10b981',
                      color: isApplied ? '#64748b' : '#022c22'
                    }}
                  >
                    {isApplied ? 'Applied ✓' : 'Apply Now'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <form
        onSubmit={handleSave}
        style={{
          backgroundColor: '#0f172a',
          border: '1px solid #1e293b',
          borderRadius: '12px',
          padding: '24px',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px'
        }}
      >
        <div>
          <label style={{ display: 'block', fontSize: '13px', color: '#94a3b8', marginBottom: '6px' }}>Full Name</label>
          <div style={{ position: 'relative' }}>
            <User style={{ position: 'absolute', left: '12px', top: '12px', width: '16px', height: '16px', color: '#64748b' }} />
            <input
              type="text"
              required
              value={profile.name || ''}
              onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              style={{ width: '100%', padding: '10px 12px 10px 38px', backgroundColor: '#020617', border: '1px solid #334155', borderRadius: '8px', color: '#fff', fontSize: '14px', boxSizing: 'border-box' }}
            />
          </div>
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '13px', color: '#94a3b8', marginBottom: '6px' }}>Email Address</label>
          <div style={{ position: 'relative' }}>
            <Mail style={{ position: 'absolute', left: '12px', top: '12px', width: '16px', height: '16px', color: '#64748b' }} />
            <input
              type="email"
              disabled
              value={profile.email || ''}
              style={{ width: '100%', padding: '10px 12px 10px 38px', backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px', color: '#94a3b8', fontSize: '14px', boxSizing: 'border-box' }}
            />
          </div>
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '13px', color: '#94a3b8', marginBottom: '6px' }}>Professional Headline</label>
          <div style={{ position: 'relative' }}>
            <Briefcase style={{ position: 'absolute', left: '12px', top: '12px', width: '16px', height: '16px', color: '#64748b' }} />
            <input
              type="text"
              value={profile.title || ''}
              onChange={(e) => setProfile({ ...profile, title: e.target.value })}
              style={{ width: '100%', padding: '10px 12px 10px 38px', backgroundColor: '#020617', border: '1px solid #334155', borderRadius: '8px', color: '#fff', fontSize: '14px', boxSizing: 'border-box' }}
            />
          </div>
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '13px', color: '#94a3b8', marginBottom: '6px' }}>
            Extracted Resume Skills (Comma-separated)
          </label>
          <div style={{ position: 'relative' }}>
            <Code style={{ position: 'absolute', left: '12px', top: '12px', width: '16px', height: '16px', color: '#64748b' }} />
            <input
              type="text"
              value={skillsInput}
              onChange={(e) => setSkillsInput(e.target.value)}
              style={{ width: '100%', padding: '10px 12px 10px 38px', backgroundColor: '#020617', border: '1px solid #334155', borderRadius: '8px', color: '#fff', fontSize: '14px', boxSizing: 'border-box' }}
            />
          </div>
        </div>

        <div>
          <span style={{ fontSize: '12px', color: '#94a3b8' }}>Active Skills Detected from Resume:</span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '8px' }}>
            {skillsInput
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean)
              .map((skill, idx) => (
                <span
                  key={idx}
                  style={{ backgroundColor: '#1e293b', color: '#818cf8', border: '1px solid #334155', padding: '3px 10px', borderRadius: '9999px', fontSize: '12px' }}
                >
                  {skill}
                </span>
              ))}
          </div>
        </div>

        <button
          type="submit"
          style={{ marginTop: '10px', alignSelf: 'flex-end', display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: '#4f46e5', color: '#fff', border: 'none', borderRadius: '8px', padding: '10px 20px', fontSize: '14px', fontWeight: '600', cursor: 'pointer' }}
        >
          <Save style={{ width: '16px', height: '16px' }} />
          Save Profile
        </button>
      </form>
    </div>
  );
}