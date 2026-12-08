import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function LoginPage() {
  const { isAuthenticated, user, login, register } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function getDefaultRoute(role) {
    if (role === 'admin') return '/admin';
    if (role === 'agent') return '/agent';
    return '/my-parcels';
  }

  function getPostAuthRoute(role) {
    const requestedRoute = location.state?.from?.pathname
      || new URLSearchParams(location.search).get('redirect');
    const isInternalRoute = requestedRoute?.startsWith('/') && !requestedRoute.startsWith('//');
    return isInternalRoute && requestedRoute !== '/'
      ? requestedRoute
      : getDefaultRoute(role);
  }

  const postAuthState = location.state?.from?.state
    || (location.state?.bookingDraft ? location.state : undefined);

  if (isAuthenticated) {
    return (
      <Navigate
        to={getPostAuthRoute(user?.role)}
        replace
        state={postAuthState}
      />
    );
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  }

  function validateForm() {
    const email = formData.email.trim();
    const emailRegex = mode === 'register'
      ? /^[^\s@]+@gmail\.com$/i
      : /^\S+@\S+\.\S+$/;

    if (!emailRegex.test(email)) {
      return mode === 'register'
        ? 'Please use a Gmail address ending with @gmail.com.'
        : 'Please enter a valid email address.';
    }

    if (formData.password.length < 6) {
      return 'Password must be at least 6 characters.';
    }

    if (mode === 'register') {
      const name = formData.name.trim();
      if (name.length < 2) {
        return 'Name must be at least 2 characters.';
      }
      if (!/^[\p{L}\p{M}]+(?: +[\p{L}\p{M}]+)*$/u.test(name)) {
        return 'Name can contain letters and spaces only.';
      }
      if (!/^[0-9]{10}$/.test(formData.phone.trim())) {
        return 'Phone number must contain exactly 10 digits.';
      }
    }

    return '';
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      setSubmitting(true);
      let loggedInUser;

      if (mode === 'login') {
        loggedInUser = await login({
          email: formData.email.trim(),
          password: formData.password,
        });
      } else {
        loggedInUser = await register({
          name: formData.name.trim(),
          email: formData.email.trim(),
          password: formData.password,
          phone: formData.phone.trim(),
        });
      }

      navigate(getPostAuthRoute(loggedInUser.role), {
        replace: true,
        state: postAuthState,
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="auth-wrapper">
      <div className="card auth-card">
        <div className="auth-tabs">
          <button
            type="button"
            className={`tab-btn ${mode === 'login' ? 'active' : ''}`}
            onClick={() => {
              setMode('login');
              setError('');
            }}
          >
            Login
          </button>
          <button
            type="button"
            className={`tab-btn ${mode === 'register' ? 'active' : ''}`}
            onClick={() => {
              setMode('register');
              setError('');
            }}
          >
            Register
          </button>
        </div>

        <h1 className="page-title">
          {mode === 'login' ? 'Welcome back' : 'Create a customer account'}
        </h1>
        <p className="page-subtitle">
          {mode === 'login'
            ? 'Sign in to book and track your Pahonch shipments.'
            : 'Register to start booking parcels with Pahonch.'}
        </p>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit} className="form-stack" noValidate>
          {mode === 'register' && (
            <div className="form-group">
              <label htmlFor="name">Full Name</label>
              <input
                id="name"
                name="name"
                type="text"
                placeholder="e.g. Aarav Patel"
                autoComplete="name"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>
          )}

          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              id="email"
              name="email"
              type="email"
              placeholder={mode === 'register' ? 'you@gmail.com' : 'you@example.com'}
              autoComplete="email"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          {mode === 'register' && (
            <div className="form-group">
              <label htmlFor="phone">Phone Number</label>
              <input
                id="phone"
                name="phone"
                type="tel"
                placeholder="10-digit mobile number"
                inputMode="numeric"
                pattern="[0-9]{10}"
                maxLength={10}
                autoComplete="tel"
                value={formData.phone}
                onChange={handleChange}
                required
              />
            </div>
          )}

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              placeholder="Minimum 6 characters"
              value={formData.password}
              onChange={handleChange}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary btn-full" disabled={submitting}>
            {submitting
              ? 'Please wait...'
              : mode === 'login'
              ? 'Login'
              : 'Create Account'}
          </button>
        </form>
      </div>
    </section>
  );
}

export default LoginPage;
