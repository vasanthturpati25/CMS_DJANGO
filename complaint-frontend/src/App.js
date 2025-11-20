import React, { useState } from 'react';
import Login from './components/Login';
import Register from './components/Register';
import StudentPortal from './components/StudentPortal';
import AdminPortal from './components/AdminPortal';
import './App.css';

function App() {
  const [currentView, setCurrentView] = useState('login');
  const [user, setUser] = useState(null);

  const handleLogin = (userData) => {
    setUser(userData);
    setCurrentView(userData.role);
  };

  const handleRegister = () => {
    setCurrentView('login');
    alert('Registration successful! Please login.');
  };

  const handleLogout = () => {
    setUser(null);
    setCurrentView('login');
  };

  return (
    <div className="App">
      <div className="header">
        <h1>Complaint Management System</h1>
      </div>

      <div className="container">
        {!user && currentView === 'login' && (
          <Login 
            onLogin={handleLogin}
            onSwitchToRegister={() => setCurrentView('register')}
          />
        )}

        {!user && currentView === 'register' && (
          <Register 
            onRegister={handleRegister}
            onSwitchToLogin={() => setCurrentView('login')}
          />
        )}

        {user && user.role === 'student' && (
          <StudentPortal user={user} onLogout={handleLogout} />
        )}

        {user && user.role === 'admin' && (
          <AdminPortal user={user} onLogout={handleLogout} />
        )}
      </div>
    </div>
  );
}

export default App;