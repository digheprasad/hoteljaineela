import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { FiArrowLeft, FiLock } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Helmet } from 'react-helmet-async';
import restaurantMark from '../assets/restaurant-mark.svg';

export default function AdminLogin() {
  const { admin, checking, authError, signIn } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (checking) return <div className="admin-loading"><span className="spinner" /> Checking your session…</div>;
  if (admin) return <Navigate to="/admin" replace />;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await signIn({ email, password });
      navigate('/admin', { replace: true });
    } catch (loginError) {
      setError(loginError.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="login-page">
      <Helmet><title>Admin Sign In | Jaineela</title><meta name="robots" content="noindex, nofollow" /></Helmet>
      <Link to="/" className="login-back"><FiArrowLeft /> Back to the restaurant</Link>
      <div className="login-card">
        <Link className="brand login-brand" to="/"><span className="brand-mark"><img src={restaurantMark} alt="" /></span><span className="brand-copy"><strong>Jaineela</strong><small>ADMIN STUDIO</small></span></Link>
        <span className="eyebrow">A GOOD EVENING STARTS HERE</span>
        <h1>Welcome <i>back.</i></h1>
        <p>Sign in to manage your menu and restaurant details.</p>
        <form onSubmit={handleSubmit} className="login-form">
          <label>Email address<input type="email" autoComplete="username" required maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@restaurant.com" /></label>
          <label>Password<input type="password" autoComplete="current-password" required maxLength={128} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Your password" /></label>
          {(error || authError) && <div className="form-error" role="alert">{error || authError}</div>}
          <button className="button button-gold login-submit" disabled={submitting}>{submitting ? 'Signing in…' : 'Sign in'} <FiLock /></button>
        </form>
        <span className="login-footnote">Authorised restaurant staff only</span>
      </div>
    </main>
  );
}
