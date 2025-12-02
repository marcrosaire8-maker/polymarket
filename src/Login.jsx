import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { supabase } from './supabaseClient';
import { ShoppingBag, Mail, Lock, ArrowRight, Loader2, AlertCircle } from 'lucide-react';

export default function Login() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState(null);

  // Animation fond
  useEffect(() => {
    const handleMouseMove = (e) => {
      const blobs = document.querySelectorAll('.blob');
      blobs.forEach(blob => {
        const speed = blob.getAttribute('data-speed');
        const x = (window.innerWidth - e.pageX * speed) / 100;
        const y = (window.innerHeight - e.pageY * speed) / 100;
        blob.style.transform = `translateX(${x}px) translateY(${y}px)`;
      });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const handleAuth = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);

    try {
      let authData;

      if (isSignUp) {
        // --- INSCRIPTION ---
        const { data, error } = await supabase.auth.signUp({
          email: email,
          password: password,
        });
        if (error) throw error;
        authData = data;
        alert("Inscription réussie !");
      } else {
        // --- CONNEXION ---
        const { data, error } = await supabase.auth.signInWithPassword({
          email: email,
          password: password,
        });
        if (error) throw error;
        authData = data;
      }

      // --- LE MOMENT CRUCIAL : L'AIGUILLAGE ---
      if (authData.user) {
        // 1. On va chercher le profil de la personne connectée
        const { data: profile } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', authData.user.id)
          .maybeSingle();

        // 2. On vérifie son rôle et on redirige
        if (profile && profile.role === 'admin') {
          console.log("C'est un Admin -> Dashboard");
          navigate('/dashboard');
        } else {
          console.log("C'est un Client -> Espace Client");
          navigate('/client');
        }
      }

    } catch (error) {
      setErrorMsg(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;700;900&display=swap');
        :root { --primary: #6366f1; --secondary: #ec4899; --dark: #0f172a; --gradient: linear-gradient(135deg, #6366f1 0%, #ec4899 100%); }
        * { box-sizing: border-box; }
        body { font-family: 'Outfit', sans-serif; margin: 0; overflow: hidden; }
        .blob-container { position: fixed; top: 0; left: 0; width: 100%; height: 100vh; z-index: -1; pointer-events: none; }
        .blob { position: absolute; border-radius: 50%; filter: blur(80px); opacity: 0.5; animation: pulse 8s infinite alternate; }
        .blob-1 { top: 10%; left: 10%; width: 400px; height: 400px; background: #a5b4fc; }
        .blob-2 { bottom: 10%; right: 10%; width: 500px; height: 500px; background: #fbcfe8; }
        .auth-wrapper { min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 20px; }
        .auth-card { background: rgba(255, 255, 255, 0.85); backdrop-filter: blur(20px); padding: 50px 40px; border-radius: 40px; box-shadow: 0 20px 60px rgba(0,0,0,0.1); width: 100%; max-width: 450px; border: 1px solid rgba(255,255,255,0.6); animation: slideUp 0.6s cubic-bezier(0.16, 1, 0.3, 1); }
        @keyframes slideUp { from { opacity: 0; transform: translateY(30px); } to { opacity: 1; transform: translateY(0); } }
        .header { text-align: center; margin-bottom: 30px; }
        .title { font-size: 2rem; font-weight: 900; color: var(--dark); margin-bottom: 10px; }
        .subtitle { color: #64748b; font-size: 1rem; }
        .input-group { position: relative; margin-bottom: 20px; }
        .input-icon { position: absolute; left: 20px; top: 50%; transform: translateY(-50%); color: #94a3b8; transition: 0.3s; }
        .custom-input { width: 100%; padding: 18px 20px 18px 50px; border-radius: 20px; border: 2px solid #e2e8f0; background: #f8fafc; font-size: 1rem; outline: none; transition: 0.3s; font-family: 'Outfit', sans-serif; }
        .custom-input:focus { border-color: var(--primary); background: white; box-shadow: 0 0 0 4px rgba(99, 102, 241, 0.1); }
        .custom-input:focus + .input-icon { color: var(--primary); }
        .submit-btn { width: 100%; padding: 18px; border-radius: 20px; border: none; background: var(--gradient); color: white; font-size: 1.1rem; font-weight: 700; cursor: pointer; transition: 0.3s; margin-top: 10px; display: flex; justify-content: center; align-items: center; gap: 10px; }
        .submit-btn:hover { transform: translateY(-3px); box-shadow: 0 15px 30px rgba(99, 102, 241, 0.3); }
        .submit-btn:disabled { opacity: 0.7; cursor: not-allowed; }
        .toggle-text { text-align: center; margin-top: 25px; color: #64748b; font-size: 0.95rem; }
        .toggle-link { color: var(--primary); font-weight: 700; cursor: pointer; text-decoration: none; margin-left: 5px; }
        .toggle-link:hover { text-decoration: underline; }
        .error-box { background: #fee2e2; color: #ef4444; padding: 15px; border-radius: 15px; margin-bottom: 20px; display: flex; align-items: center; gap: 10px; font-size: 0.9rem; }
      `}</style>

      <div className="blob-container">
        <div className="blob blob-1" data-speed="2"></div>
        <div className="blob blob-2" data-speed="-2"></div>
      </div>

      <div className="auth-card">
        <div className="header">
          <Link to="/" style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '8px', color: 'var(--primary)', fontWeight: '900', fontSize: '1.2rem', marginBottom: '20px' }}>
            <ShoppingBag size={24} /> POLYMARKET
          </Link>
          <h1 className="title">{isSignUp ? 'Créer un compte' : 'Bon retour !'}</h1>
          <p className="subtitle">
            {isSignUp ? 'Rejoignez la communauté du style.' : 'Connectez-vous pour accéder à votre espace.'}
          </p>
        </div>

        {errorMsg && (
          <div className="error-box">
            <AlertCircle size={20} />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleAuth}>
          <div className="input-group">
            <input type="email" placeholder="Votre email" className="custom-input" value={email} onChange={(e) => setEmail(e.target.value)} required />
            <Mail className="input-icon" size={20} />
          </div>
          <div className="input-group">
            <input type="password" placeholder="Mot de passe" className="custom-input" value={password} onChange={(e) => setPassword(e.target.value)} required />
            <Lock className="input-icon" size={20} />
          </div>
          <button type="submit" className="submit-btn" disabled={loading}>
            {loading ? <Loader2 className="animate-spin" /> : <>{isSignUp ? "S'inscrire" : "Se Connecter"} <ArrowRight size={20} /></>}
          </button>
        </form>

        <p className="toggle-text">
          {isSignUp ? "Déjà un compte ?" : "Pas encore membre ?"}
          <span className="toggle-link" onClick={() => setIsSignUp(!isSignUp)}>
            {isSignUp ? "Se connecter" : "Créer un compte"}
          </span>
        </p>
      </div>
    </div>
  );
}
