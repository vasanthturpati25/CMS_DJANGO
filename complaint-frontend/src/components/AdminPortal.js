import React, { useState, useEffect } from 'react';

const AdminPortal = ({ user, onLogout }) => {
  const [complaints, setComplaints] = useState([]);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    loadComplaints();
  }, []);

  const loadComplaints = async () => {
    try {
      const response = await fetch('http://localhost:8000/api/complaints/');
      const data = await response.json();
      setComplaints(data);
    } catch (error) {
      alert('Failed to load complaints');
    }
  };

  const updateStatus = async (id, status) => {
    try {
      const response = await fetch(`http://localhost:8000/api/complaints/${id}/`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });

      const data = await response.json();
      
      if (data.message) {
        loadComplaints();
      }
    } catch (error) {
      alert('Failed to update status');
    }
  };

  const deleteComplaint = async (id) => {
    if (!window.confirm('Are you sure you want to delete this complaint?')) return;

    try {
      const response = await fetch(`http://localhost:8000/api/complaints/${id}/`, {
        method: 'DELETE'
      });

      const data = await response.json();
      
      if (data.message) {
        loadComplaints();
      }
    } catch (error) {
      alert('Failed to delete complaint');
    }
  };

  const createSampleData = async () => {
    try {
      const response = await fetch('http://localhost:8000/api/create-sample-data/', {
        method: 'POST'
      });
      const data = await response.json();
      alert(data.message);
      loadComplaints();
    } catch (error) {
      alert('Failed to create sample data');
    }
  };

  const filteredComplaints = complaints.filter(complaint => {
    if (filter === 'all') return true;
    return complaint.status === filter;
  });

  const stats = {
    total: complaints.length,
    open: complaints.filter(c => c.status === 'open').length,
    closed: complaints.filter(c => c.status === 'closed').length
  };

  return (
    <div>
      <div className="portal-header">
        <div>
          <h2>Admin Dashboard</h2>
          <p>Welcome, {user.username} (Administrator)</p>
        </div>
        <div>
          <button className="btn btn-info" onClick={createSampleData} style={{marginRight: '10px'}}>
            Create Sample Data
          </button>
          <button className="btn btn-secondary" onClick={onLogout}>Logout</button>
        </div>
      </div>

      <div className="stats">
        <div className="stat-card">
          <span className="stat-number">{stats.total}</span>
          <span className="stat-label">Total Complaints</span>
        </div>
        <div className="stat-card">
          <span className="stat-number">{stats.open}</span>
          <span className="stat-label">Open</span>
        </div>
        <div className="stat-card">
          <span className="stat-number">{stats.closed}</span>
          <span className="stat-label">Resolved</span>
        </div>
      </div>

      <div className="portal-header">
        <h3>All Complaints</h3>
        <select 
          value={filter} 
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="all">All Complaints</option>
          <option value="open">Open Only</option>
          <option value="closed">Resolved</option>
        </select>
      </div>

      <div className="complaint-list">
        {filteredComplaints.length === 0 ? (
          <div className="no-complaints">
            <p>No complaints found.</p>
            <button className="btn btn-primary" onClick={createSampleData}>
              Create Sample Data
            </button>
          </div>
        ) : (
          filteredComplaints.map(complaint => (
            <div key={complaint.id} className="complaint-card">
              <div className="complaint-header">
                <div>
                  <div className="complaint-title">{complaint.title}</div>
                  <span className="complaint-category">#{complaint.category}</span>
                </div>
                <span className={`status-badge status-${complaint.status}`}>
                  {complaint.status === 'open' ? '🔴 OPEN' : '✅ CLOSED'}
                </span>
              </div>
              <div className="complaint-description">{complaint.description}</div>
              <div className="complaint-meta">
                <span>ID: #{complaint.id}</span>
                <span>Date: {new Date(complaint.created_at).toLocaleDateString()}</span>
              </div>
              <div className="complaint-actions">
                <button 
                  className={`btn ${complaint.status === 'open' ? 'btn-success' : 'btn-warning'}`}
                  onClick={() => updateStatus(complaint.id, complaint.status === 'open' ? 'closed' : 'open')}
                >
                  {complaint.status === 'open' ? 'Mark Resolved' : 'Reopen'}
                </button>
                <button 
                  className="btn btn-danger"
                  onClick={() => deleteComplaint(complaint.id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default AdminPortal;