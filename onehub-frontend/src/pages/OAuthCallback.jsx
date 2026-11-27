import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function OAuthCallback() {
  const navigate = useNavigate();
  const { checkAuth } = useAuth();
  const started = useRef(false);
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const params = new URLSearchParams(window.location.hash.slice(1));
    const accessToken = params.get('access_token');
    if (!accessToken) {
      navigate('/login?oauth=failed', { replace: true });
      return;
    }
    localStorage.setItem('onehub_token', accessToken);
    window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
    checkAuth().then((user) => navigate(user ? '/overview' : '/login?oauth=failed', { replace: true })).catch(() => navigate('/login?oauth=failed', { replace: true }));
  }, [checkAuth, navigate]);
  return <main className="auth-page"><p role="status">Completing secure sign in…</p></main>;
}
