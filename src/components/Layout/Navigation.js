// src/components/Layout/Navigation.js
import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  Home, 
  Upload, 
  List, 
  BarChart3, 
  LogOut, 
  Menu, 
  X,
  User,
  DollarSign
} from 'lucide-react';


const Navigation = ({ user, onSignOut }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();

  const navItems = [
    { path: '/dashboard', icon: Home, label: 'Dashboard' },
    { path: '/upload', icon: Upload, label: 'Upload Receipt' },
    { path: '/expenses', icon: List, label: 'Expenses' },
    { path: '/reports', icon: BarChart3, label: 'Reports' }
  ];

  const isActive = (path) => location.pathname === path;

  const handleSignOut = () => {
    setIsMobileMenuOpen(false);
    onSignOut();
  };

  return (
    <nav className="navigation">
      <div className="nav-container">
        <div className="nav-brand">
          <DollarSign size={24} />
          <span>ExpenseTracker</span>
        </div>

        {/* Desktop Menu */}
        <div className="nav-menu">
          {navItems.map(({ path, icon: Icon, label }) => (
            <Link
              key={path}
              to={path}
              className={`nav-item ${isActive(path) ? 'active' : ''}`}
            >
              <Icon size={20} />
              <span>{label}</span>
            </Link>
          ))}
        </div>

        {/* User Menu */}
        <div className="nav-user">
          <div className="user-info">
            <User size={20} />
            <span className="user-email">
              {user?.attributes?.email || user?.email || 'User'}
            </span>
          </div>
          <button onClick={handleSignOut} className="sign-out-button">
            <LogOut size={18} />
            <span>Sign Out</span>
          </button>
        </div>

        {/* Mobile Menu Toggle */}
        <button
          className="mobile-menu-toggle"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        >
          {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="mobile-menu">
          <div className="mobile-user-info">
            <User size={20} />
            <span>{user?.attributes?.email || user?.email || 'User'}</span>
          </div>
          
          {navItems.map(({ path, icon: Icon, label }) => (
            <Link
              key={path}
              to={path}
              className={`mobile-nav-item ${isActive(path) ? 'active' : ''}`}
              onClick={() => setIsMobileMenuOpen(false)}
            >
              <Icon size={20} />
              <span>{label}</span>
            </Link>
          ))}
          
          <button onClick={handleSignOut} className="mobile-sign-out">
            <LogOut size={18} />
            <span>Sign Out</span>
          </button>
        </div>
      )}
    </nav>
  );
};

export default Navigation;

