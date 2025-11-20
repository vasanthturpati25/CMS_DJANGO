import React, { useState, useEffect } from 'react';

const StudentPortal = ({ user, onLogout }) => {
  const [complaints, setComplaints] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    category: 'Academic',
    description: ''
  });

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

  const handleSubmitComplaint = async (e) => {
    e.preventDefault();
    
    try {
      const complaintData = {
        title: formData.title,
        category: formData.category,
        description: formData.description,
        created_by: user.id
      };

      const response = await fetch('http://localhost:8000/api/complaints/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(complaintData)
      });

      const data = await response.json();
      
      if (data.message) {
        setShowForm(false);
        setFormData({ title: '', category: 'Academic', description: '' });
        loadComplaints();
        alert('Complaint submitted successfully!');
      }
    } catch (error) {
      alert('Failed to submit complaint');
    }
  };

  const myComplaints = complaints.filter(comp => comp.created_by === user.id);

  return (
    <div>
      <div className="portal-header">
        <div>
          <h2>Student Portal</h2>
          <p>Welcome, {user.username}!</p>
        </div>
        <button className="btn btn-secondary" onClick={onLogout}>Logout</button>
      </div>

      <div className="stats">
        <div className="stat-card">
          <span className="stat-number">{myComplaints.length}</span>
          <span className="stat-label">My Complaints</span>
        </div>
        <div className="stat-card">
          <span className="stat-number">
            {myComplaints.filter(c => c.status === 'open').length}
          </span>
          <span className="stat-label">Open</span>
        </div>
        <div className="stat-card">
          <span className="stat-number">
            {myComplaints.filter(c => c.status === 'closed').length}
          </span>
          <span className="stat-label">Resolved</span>
        </div>
      </div>

      <div className="portal-header">
        <h3>My Complaints</h3>
        <button 
          className={`btn ${showForm ? 'btn-secondary' : 'btn-primary'}`}
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? 'Cancel' : 'New Complaint'}
        </button>
      </div>

      {showForm && (
        <div className="form-container">
          <h3>Submit Complaint</h3>
          <form onSubmit={handleSubmitComplaint}>
            <div className="form-group">
              <label>Title *</label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({...formData, title: e.target.value})}
                required
                placeholder="Enter complaint title"
              />
            </div>

            <div className="form-group">
              <label>Category</label>
              <select 
                value={formData.category}
                onChange={(e) => setFormData({...formData, category: e.target.value})}
              >
                <option value="Academic">Academic</option>
                <option value="Administrative">Administrative</option>
                <option value="Facility">Facility</option>
                <option value="Technical">Technical</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="form-group">
              <label>Description *</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                required
                placeholder="Describe your complaint in detail"
                rows="4"
              />
            </div>

            <button type="submit" className="btn btn-primary">Submit Complaint</button>
          </form>
        </div>
      )}

      <div className="complaint-list">
        {myComplaints.length === 0 ? (
          <div className="no-complaints">
            <p>No complaints submitted yet.</p>
            <p>Click "New Complaint" to submit your first complaint.</p>
          </div>
        ) : (
          myComplaints.map(complaint => (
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
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default StudentPortal;