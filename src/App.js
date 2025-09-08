// src/App.js - Complete without authentication
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import './App.css';

import Dashboard from './components/Dashboard/Dashboard';
import ExpenseUpload from './components/Expenses/ExpenseUpload';
import ExpenseList from './components/Expenses/ExpenseList';
import Reports from './components/Reports/Reports';
import Navigation from './components/Layout/Navigation';

// Mock user for components
const mockUser = {
  userId: 'demo-user-123',
  attributes: { email: 'demo@example.com' },
  email: 'demo@example.com'
};

function App() {
  return (
    <Router>
      <div className="App">
        <Navigation user={mockUser} onSignOut={() => console.log('Demo mode')} />
        <main className="main-content">
          <Routes>
            <Route path="/dashboard" element={<Dashboard user={mockUser} />} />
            <Route path="/upload" element={<ExpenseUpload user={mockUser} />} />
            <Route path="/expenses" element={<ExpenseList user={mockUser} />} />
            <Route path="/reports" element={<Reports user={mockUser} />} />
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="*" element={
              <div className="not-found">
                <h2>Page Not Found</h2>
                <p>The page you're looking for doesn't exist.</p>
                <button onClick={() => window.history.back()}>Go Back</button>
              </div>
            } />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;