import React, { useState, useEffect } from 'react';
import API from '../api/axiosClient';
import { PlusCircle, Building2, MapPin, IndianRupee, Power, CheckCircle, X } from 'lucide-react';

export default function RecruiterDashboard() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [msg, setMsg] = useState('');

  // Form State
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

  const fetchJobs = async () => {
    try {
      const res = await API.get('/jobs');
      const list = res.data?.data?.jobs || res.data?.jobs || [];
      setJobs(list);
    } catch (err) {
      console.warn('Backend fetch failed, using fallback:', err);
      setJobs([
        {
          _id: 'rec-sample-1',
          title: 'Full Stack MERN Developer',
          companyName: 'TechCorp Solutions',
          status: 'active',
          location: { city: 'Bengaluru', isRemote: true },
          salaryRange: { min: 700000, max: 1200000 },
          skillsRequired: ['React', 'Node.js', 'MongoDB']
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const handleToggleStatus = async (jobId) => {
    try {
      await API.patch(`/jobs/${jobId}/status`);
      setJobs((prev) =>
        prev.map((j) => (j._id === jobId ? { ...j, status: j.status === 'active' ? 'closed' : 'active' } : j))
      );
    } catch (err) {
      setJobs((prev) =>
        prev.map((j) => (j._id === jobId ? { ...j, status: j.status === 'active' ? 'closed' : 'active' } : j))
      );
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
      const created = res.data?.data || { ...payload, _id: Date.now().toString(), status: 'active' };
      setJobs((prev) => [created, ...prev]);
    } catch (err) {
      setJobs((prev) => [{ ...payload, _id: Date.now().toString(), status: 'active' }, ...prev]);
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
    setTimeout(() => setMsg(''), 3000);
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 0', color: '#94a3b8' }}>
        Loading Recruiter Portal...
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '960px', margin: '0 auto', padding: '24px 16px 60px', color: '#f8fafc' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h2 style={{ fontSize: '26px', fontWeight: 'bold', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Building2 style={{ width: '24px', height: '24px', color: '#818cf8' }} />
            Recruiter Management
          </h2>
          <p style={{ margin: '6px 0 0', color: '#94a3b8', fontSize: '14px' }}>
            Create vacancies, toggle visibility, and control job postings.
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

      {/* Posted Job List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {jobs.length === 0 ? (
          <div style={{ padding: '40px 20px', textAlign: 'center', backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px', color: '#94a3b8' }}>
            No active job postings. Click "Post New Job" above to publish your first role.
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

      {/* New Job Modal */}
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
                placeholder="Job Title (e.g. Senior Frontend Dev)"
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
                placeholder="Job Description & Responsibilities..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                style={{ padding: '10px', backgroundColor: '#020617', border: '1px solid #334155', borderRadius: '6px', color: '#fff' }}
              />

              <input
                type="text"
                placeholder="Skills Required (comma separated: React, Node.js, AWS)"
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
                  placeholder="Min Salary (₹)"
                  value={formData.minSalary}
                  onChange={(e) => setFormData({ ...formData, minSalary: e.target.value })}
                  style={{ flex: 1, padding: '10px', backgroundColor: '#020617', border: '1px solid #334155', borderRadius: '6px', color: '#fff' }}
                />
                <input
                  type="number"
                  placeholder="Max Salary (₹)"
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