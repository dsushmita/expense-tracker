// src/components/Auth/Register.js
import React, { useState } from 'react';
import { signUp, confirmSignUp, signIn, getCurrentUser } from 'aws-amplify/auth';
import { Link } from 'react-router-dom';

const Register = ({ onRegister }) => {
  const [step, setStep] = useState('register'); // 'register' or 'confirm'
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [confirmationCode, setConfirmationCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    if (error) setError('');
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (formData.password.length < 8) {
      setError('Password must be at least 8 characters long');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const { isSignUpComplete, userId, nextStep } = await signUp({
        username: formData.email,
        password: formData.password,
        options: {
          userAttributes: {
            email: formData.email,
          }
        }
      });

      if (nextStep.signUpStep === 'CONFIRM_SIGN_UP') {
        setStep('confirm');
      } else if (isSignUpComplete) {
        // Auto sign in if no confirmation needed
        await handleAutoSignIn();
      }
    } catch (error) {
      console.error('Registration error:', error);
      setError(error.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmation = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const { isSignUpComplete } = await confirmSignUp({
        username: formData.email,
        confirmationCode: confirmationCode
      });

      if (isSignUpComplete) {
        await handleAutoSignIn();
      }
    } catch (error) {
      console.error('Confirmation error:', error);
      setError(error.message || 'Invalid confirmation code. Please try again.');
      setLoading(false);
    }
  };

  const handleAutoSignIn = async () => {
    try {
      const { isSignedIn } = await signIn({
        username: formData.email,
        password: formData.password
      });

      if (isSignedIn) {
        const user = await getCurrentUser();
        onRegister(user);
      }
    } catch (error) {
      console.error('Auto sign-in error:', error);
      setError('Account created successfully! Please sign in manually.');
      setLoading(false);
    }
  };

  const resendConfirmationCode = async () => {
    try {
      await signUp({
        username: formData.email,
        password: formData.password
      });
      setError('');
      alert('Confirmation code resent to your email!');
    } catch (error) {
      setError('Failed to resend confirmation code');
    }
  };

  if (step === 'confirm') {
    return (
      <div className="auth-container">
        <div className="auth-card">
          <div className="auth-header">
            <h1>Confirm Your Email</h1>
            <p>We sent a confirmation code to {formData.email}</p>
          </div>

          {error && (
            <div className="error-message">
              <span className="error-icon">⚠️</span>
              {error}
            </div>
          )}

          <form onSubmit={handleConfirmation} className="auth-form">
            <div className="form-group">
              <label htmlFor="confirmationCode">Confirmation Code</label>
              <input
                type="text"
                id="confirmationCode"
                name="confirmationCode"
                value={confirmationCode}
                onChange={(e) => setConfirmationCode(e.target.value)}
                placeholder="Enter 6-digit code"
                required
                disabled={loading}
                maxLength={6}
              />
            </div>

            <button 
              type="submit" 
              className="auth-button"
              disabled={loading || !confirmationCode}
            >
              {loading ? 'Confirming...' : 'Confirm Account'}
            </button>

            <button 
              type="button" 
              className="auth-button-secondary"
              onClick={resendConfirmationCode}
              disabled={loading}
            >
              Resend Code
            </button>
          </form>

          <div className="auth-footer">
            <button 
              onClick={() => setStep('register')}
              className="auth-link"
            >
              ← Back to Registration
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <h1>Create Account</h1>
          <p>Start tracking your expenses today</p>
        </div>

        {error && (
          <div className="error-message">
            <span className="error-icon">⚠️</span>
            {error}
          </div>
        )}

        <form onSubmit={handleRegister} className="auth-form">
          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter your email"
              required
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter password (min 8 characters)"
              required
              disabled={loading}
              minLength={8}
            />
          </div>

          <div className="form-group">
            <label htmlFor="confirmPassword">Confirm Password</label>
            <input
              type="password"
              id="confirmPassword"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="Confirm your password"
              required
              disabled={loading}
            />
          </div>

          <button 
            type="submit" 
            className="auth-button"
            disabled={loading || !formData.email || !formData.password || !formData.confirmPassword}
          >
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <div className="auth-footer">
          <p>
            Already have an account? {' '}
            <Link to="/login" className="auth-link">
              Sign in here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;