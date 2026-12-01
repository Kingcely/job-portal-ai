import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../api/axiosClient';
import {
  Briefcase,
  Building2,
  MapPin,
  IndianRupee,
  Clock,
  CheckCircle2,
  XCircle,
  Sparkles,
  FileText,
  ExternalLink,
  Trash2,
  ArrowRight,
  Filter
} from 'lucide-react';

const PIPELINE_STEPS = ['Applied', 'In Review', 'Shortlisted', 'Interview'];

export default function AppliedJobs() {
  const [applications, setApplications] = useState([]);
  const [filterStatus, setFilterStatus] = useState('All');
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');

  const fetchMyApplications = async () => {
    try {
      const res = await API.get('/applications/my-applications');
      const list = res.data?.data || res.data || [];
      setApplications(Array.isArray(list) ? list : []);
    } catch (err) {
      console.error('Error fetching applications:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyApplications();
  }, []);

  const handleWithdraw = async (applicationId) => {
    try {
      await API.delete(`/applications/${applicationId}`);
      setApplications((prev) => prev.filter((app) => app._id !== applicationId));
      setMsg('Application withdrawn successfully.');
    } catch (err) {
      setMsg(err.response?.data?.message || 'Could not withdraw application.');
    }
    setTimeout(() => setMsg(''), 3500);
  };

  const getStatusBadgeStyle = (status) => {
    switch (status) {
      case 'Shortlisted':
        return { bg: 'rgba(6, 78, 59, 0.55)', border: '#059669', color: '#34d399' };
      case 'Interview':
        return { bg: 'rgba(49, 46, 129, 0.55)', border: '#6366f1', color: '#a5b4fc' };
      case 'In Review':
        return { bg: 'rgba(120, 53, 15, 0.55)', border: '#d97706', color: '#fcd34d' };
      case 'Rejected':
        return { bg: 'rgba(127, 29, 29, 0.55)', border: '#dc2626', color: '#fca5a5' };
      default:
        return { bg: 'rgba(30, 41, 59, 0.8)', border: '#475569', color: '#cbd5e1' };
    }
  };

  const counts = {
    total: applications.length,
    inReview: applications.filter((a) => a.status === 'In Review').length,
    shortlisted: applications.filter((a) => a.status === 'Shortlisted' || a.status === 'Interview').length,
    rejected: applications.filter((a) => a.status === 'Rejected').length
  };

  const filteredApplications =
    filterStatus === 'All'
      ? applications
      : applications.filter((app) => app.status === filterStatus);

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 0', color: '#94a3b8' }}>
        Loading Your Application Tracker...
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '920px', margin: '0 auto', padding: '24px 16px 60px', color: '#f8fafc' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '22px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h2 style={{ fontSize: '26px', fontWeight: 'bold', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Briefcase style={{ width: '24px', height: '24px', color: '#818cf8' }} />
            My Application Tracker
          </h2>
          <p style={{ margin: '6px 0 0', color: '#94a3b8', fontSize: '14px' }}>
            Track every job you applied to, check your AI match score, and monitor live hiring progress.
          </p>
        </div>

        <Link
          to="/jobs"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            backgroundColor: '#4f46e5',
            color: '#ffffff',
            textDecoration: 'none',
            borderRadius: '8px',
            padding: '10px 16px',
            fontSize: '13px',
            fontWeight: '600'
          }}
        >
          Browse More Jobs <ArrowRight style={{ width: '15px', height: '15px' }} />
        </Link>
      </div>

      {/* Feedback Banner */}
      {msg && (
        <div
          style={{
            backgroundColor: '#064e3b',
            border: '1px solid #059669',
            color: '#6ee7b7',
            padding: '12px 16px',
            borderRadius: '8px',
            marginBottom: '20px',
            fontSize: '14px'
          }}
        >
          {msg}
        </div>
      )}

      {/* Candidate Summary Stats */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: '12px',
          marginBottom: '22px'
        }}
      >
        <div style={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '10px', padding: '16px' }}>
          <div style={{ fontSize: '12px', color: '#94a3b8' }}>Total Applied</div>
          <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#ffffff', marginTop: '4px' }}>{counts.total}</div>
        </div>
        <div style={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '10px', padding: '16px' }}>
          <div style={{ fontSize: '12px', color: '#94a3b8' }}>In Review</div>
          <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#fcd34d', marginTop: '4px' }}>{counts.inReview}</div>
        </div>
        <div style={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '10px', padding: '16px' }}>
          <div style={{ fontSize: '12px', color: '#94a3b8' }}>Shortlisted / Interview</div>
          <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#34d399', marginTop: '4px' }}>{counts.shortlisted}</div>
        </div>
        <div style={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '10px', padding: '16px' }}>
          <div style={{ fontSize: '12px', color: '#94a3b8' }}>Not Selected</div>
          <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#f87171', marginTop: '4px' }}>{counts.rejected}</div>
        </div>
      </div>

      {/* Status Filter Bar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px', flexWrap: 'wrap' }}>
        <span style={{ fontSize: '13px', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '4px', marginRight: '4px' }}>
          <Filter style={{ width: '14px', height: '14px' }} /> Filter:
        </span>
        {['All', 'Applied', 'In Review', 'Shortlisted', 'Interview', 'Rejected'].map((status) => {
          const active = filterStatus === status;
          return (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              style={{
                padding: '6px 12px',
                borderRadius: '9999px',
                fontSize: '12px',
                fontWeight: '600',
                cursor: 'pointer',
                border: active ? '1px solid #818cf8' : '1px solid #334155',
                backgroundColor: active ? '#1e293b' : 'transparent',
                color: active ? '#ffffff' : '#94a3b8'
              }}
            >
              {status}
            </button>
          );
        })}
      </div>

      {/* Application Cards */}
      {filteredApplications.length === 0 ? (
        <div
          style={{
            backgroundColor: '#0f172a',
            border: '1px solid #1e293b',
            borderRadius: '12px',
            padding: '48px 20px',
            textAlign: 'center',
            color: '#94a3b8'
          }}
        >
          <p style={{ margin: '0 0 14px', fontSize: '15px' }}>
            {applications.length === 0
              ? 'You have not applied to any jobs yet.'
              : `No applications currently in "${filterStatus}" status.`}
          </p>
          <Link
            to="/profile"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              backgroundColor: '#4f46e5',
              color: '#ffffff',
              textDecoration: 'none',
              padding: '10px 18px',
              borderRadius: '8px',
              fontSize: '13px',
              fontWeight: '600'
            }}
          >
            Upload Resume & Find Best Match
          </Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {filteredApplications.map((app) => {
            const job = app.jobId || {};
            const badge = getStatusBadgeStyle(app.status);
            const currentStepIdx = PIPELINE_STEPS.indexOf(app.status);
            const isRejected = app.status === 'Rejected';
            const locStr = job.location?.city
              ? `${job.location.city}${job.location.isRemote ? ' (Remote)' : ''}`
              : 'India';
            const salStr = job.salaryRange?.min
              ? `₹${(job.salaryRange.min / 100000).toFixed(1)}L - ₹${(job.salaryRange.max / 100000).toFixed(1)}L`
              : 'Competitive';

            return (
              <div
                key={app._id}
                style={{
                  backgroundColor: '#0f172a',
                  border: '1px solid #1e293b',
                  borderRadius: '12px',
                  padding: '20px'
                }}
              >
                {/* Top Row: Role + Match Score + Status Pill */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px', marginBottom: '12px' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '6px' }}>
                      <h3 style={{ fontSize: '18px', fontWeight: 'bold', margin: 0, color: '#ffffff' }}>
                        {job.title || 'Software Role'}
                      </h3>
                      {app.matchScore && (
                        <span
                          style={{
                            fontSize: '12px',
                            padding: '2px 9px',
                            borderRadius: '9999px',
                            fontWeight: '600',
                            backgroundColor: 'rgba(16, 185, 129, 0.15)',
                            color: '#34d399',
                            border: '1px solid #059669',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px'
                          }}
                        >
                          <Sparkles style={{ width: '12px', height: '12px' }} />
                          {app.matchScore}% AI Match
                        </span>
                      )}
                    </div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', fontSize: '13px', color: '#94a3b8' }}>
                      <span style={{ color: '#818cf8', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Building2 style={{ width: '14px', height: '14px' }} />
                        {job.companyName || 'Company'}
                      </span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <MapPin style={{ width: '14px', height: '14px' }} />
                        {locStr}
                      </span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <IndianRupee style={{ width: '14px', height: '14px' }} />
                        {salStr}
                      </span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Clock style={{ width: '14px', height: '14px' }} />
                        Applied {new Date(app.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  <span
                    style={{
                      fontSize: '12px',
                      padding: '4px 12px',
                      borderRadius: '9999px',
                      fontWeight: '700',
                      backgroundColor: badge.bg,
                      border: `1px solid ${badge.border}`,
                      color: badge.color
                    }}
                  >
                    {app.status}
                  </span>
                </div>

                {/* Candidate Visual Hiring Progress Stepper */}
                {isRejected ? (
                  <div
                    style={{
                      backgroundColor: 'rgba(127, 29, 29, 0.25)',
                      border: '1px solid #7f1d1d',
                      borderRadius: '8px',
                      padding: '10px 14px',
                      marginTop: '12px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: '10px',
                      fontSize: '13px',
                      color: '#fca5a5'
                    }}
                  >
                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <XCircle style={{ width: '16px', height: '16px' }} />
                      Application was not shortlisted. Update your resume skills to re-apply!
                    </span>
                    <Link to="/jobs" style={{ color: '#818cf8', fontWeight: '600', textDecoration: 'none' }}>
                      Re-apply from Jobs →
                    </Link>
                  </div>
                ) : (
                  <div
                    style={{
                      backgroundColor: '#020617',
                      border: '1px solid #1e293b',
                      borderRadius: '8px',
                      padding: '12px 14px',
                      marginTop: '12px'
                    }}
                  >
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px' }}>
                      {PIPELINE_STEPS.map((step, idx) => {
                        const completed = idx <= currentStepIdx;
                        return (
                          <div key={step} style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                            <div
                              style={{
                                height: '6px',
                                borderRadius: '9999px',
                                backgroundColor: completed ? '#10b981' : '#1e293b'
                              }}
                            />
                            <span
                              style={{
                                fontSize: '11px',
                                fontWeight: completed ? '700' : '500',
                                color: completed ? '#34d399' : '#64748b',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '4px'
                              }}
                            >
                              {completed && <CheckCircle2 style={{ width: '12px', height: '12px' }} />}
                              {step}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Bottom Actions: Submitted Resume + Withdraw Option */}
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginTop: '14px',
                    paddingTop: '12px',
                    borderTop: '1px solid #1e293b',
                    flexWrap: 'wrap',
                    gap: '10px'
                  }}
                >
                  <div>
                    {app.resumeUrl ? (
                      <a
                        href={app.resumeUrl}
                        target="_blank"
                        rel="noreferrer"
                        style={{
                          fontSize: '12px',
                          color: '#38bdf8',
                          textDecoration: 'none',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '5px',
                          fontWeight: '600'
                        }}
                      >
                        <FileText style={{ width: '14px', height: '14px' }} />
                        Submitted Resume <ExternalLink style={{ width: '12px', height: '12px' }} />
                      </a>
                    ) : (
                      <span style={{ fontSize: '12px', color: '#64748b' }}>Profile skills submitted</span>
                    )}
                  </div>

                  {!isRejected && app.status === 'Applied' && (
                    <button
                      onClick={() => handleWithdraw(app._id)}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px',
                        backgroundColor: 'transparent',
                        border: '1px solid #334155',
                        color: '#f87171',
                        borderRadius: '6px',
                        padding: '5px 10px',
                        fontSize: '12px',
                        cursor: 'pointer'
                      }}
                    >
                      <Trash2 style={{ width: '13px', height: '13px' }} />
                      Withdraw Application
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}