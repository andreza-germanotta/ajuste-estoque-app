import { useState } from 'react';
import { LogIn, User, Mail, Sparkles } from 'lucide-react';
import { auth, isFirebaseConfigured } from '../firebase';
import { signInWithEmailAndPassword, sendPasswordResetEmail } from 'firebase/auth';

const SENHA_PADRAO = import.meta.env.VITE_DEFAULT_TEMP_PASSWORD || 'Trocar@123';

const parseEmailsConfig = (raw) =>
  (raw || 'suprimentos@empresa-exemplo.com')
    .split(',')
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);

function Login({ onLoginSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showReset, setShowReset] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetSent, setResetSent] = useState(false);

  const emailsSuprimentos = parseEmailsConfig(import.meta.env.VITE_SUPRIMENTOS_EMAILS);

  const entrarModoDemo = (perfil) => {
    onLoginSuccess({
      email:
        perfil === 'suprimentos'
          ? 'suprimentos.demo@empresa-exemplo.com'
          : 'gestora.loja101@empresa-exemplo.com',
      uid: `demo-${perfil}`,
      perfil,
      primeiroAcesso: false,
      isDemo: true
    });
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!isFirebaseConfigured || !auth) {
      setError('Firebase não configurado (.env). Utilize os botões do Modo Demonstração abaixo para testar a interface.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);

      const emailLogado = userCredential.user.email.toLowerCase().trim();
      const perfil = emailsSuprimentos.includes(emailLogado) ? 'suprimentos' : 'gestora';

      // Verificar se é o primeiro acesso (senha temporária padrão)
      const primeiroAcesso = password === SENHA_PADRAO;

      onLoginSuccess({
        email: userCredential.user.email,
        uid: userCredential.user.uid,
        perfil,
        primeiroAcesso,
        isDemo: false
      });
    } catch (err) {
      console.error(err);
      setError('E-mail ou senha inválidos.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetSenha = async (e) => {
    e.preventDefault();
    if (!isFirebaseConfigured || !auth) {
      setError('Configure o Firebase no arquivo .env para habilitar o envio real de e-mails.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await sendPasswordResetEmail(auth, resetEmail);
      setResetSent(true);
    } catch (err) {
      console.error(err);
      setError('E-mail não encontrado. Verifique se está correto.');
    } finally {
      setLoading(false);
    }
  };

  // Tela de "Esqueci minha senha"
  if (showReset) {
    return (
      <div className="app-container" style={{ maxWidth: '420px' }}>
        <div className="header">
          <div className="header-icon-wrapper">
            <Mail size={32} />
          </div>
          <h1>Recuperar Senha</h1>
          <p>Digite seu e-mail para receber o link de redefinição.</p>
        </div>

        {resetSent ? (
          <div style={{ textAlign: 'center', padding: '1rem' }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📧</div>
            <h3 style={{ marginBottom: '0.5rem' }}>E-mail enviado!</h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>
              Verifique a caixa de entrada de <strong>{resetEmail}</strong> e siga as instruções.
            </p>
            <button onClick={() => { setShowReset(false); setResetSent(false); }} className="btn-secondary" style={{ width: '100%' }}>
              Voltar ao Login
            </button>
          </div>
        ) : (
          <form onSubmit={handleResetSenha}>
            {error && (
              <div style={{ color: 'var(--danger)', marginBottom: '1rem', textAlign: 'center', fontSize: '0.9rem', background: 'rgba(239,68,68,0.1)', padding: '0.75rem', borderRadius: '8px' }}>
                {error}
              </div>
            )}
            <div className="form-group">
              <label className="form-label">Seu E-mail</label>
              <input
                type="email"
                className="form-control"
                placeholder="nome@empresa-exemplo.com"
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="btn-submit" disabled={loading}>
              {loading ? 'Enviando...' : 'Enviar Link de Recuperação'}
            </button>

            <button type="button" onClick={() => { setShowReset(false); setError(''); }} className="btn-secondary" style={{ width: '100%', marginTop: '1rem' }}>
              Voltar ao Login
            </button>
          </form>
        )}
      </div>
    );
  }

  // Tela de Login normal
  return (
    <div className="app-container" style={{ maxWidth: '440px' }}>
      <div className="header">
        <div className="header-icon-wrapper">
          <User size={32} />
        </div>
        <h1>Ajuste de Estoque</h1>
        <p>Governança e Conciliação de Inventário Multicanal</p>
      </div>

      <form onSubmit={handleLogin}>
        {error && (
          <div style={{ color: 'var(--danger)', marginBottom: '1rem', textAlign: 'center', fontSize: '0.9rem', background: 'rgba(239,68,68,0.1)', padding: '0.75rem', borderRadius: '8px' }}>
            {error}
          </div>
        )}

        <div className="form-group">
          <label className="form-label">E-mail Corporativo</label>
          <input
            type="email"
            className="form-control"
            placeholder="nome@empresa-exemplo.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label">Senha</label>
          <input
            type="password"
            className="form-control"
            placeholder="Sua senha"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        <button type="submit" className="btn-submit" disabled={loading}>
          {loading ? 'Acessando...' : (
            <>
              <LogIn size={20} />
              Entrar
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => { setShowReset(true); setResetEmail(email); setError(''); }}
          style={{ width: '100%', marginTop: '1rem', background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', fontSize: '0.9rem' }}
        >
          Esqueci minha senha
        </button>
      </form>

      {/* Acesso Rápido para Demonstração de Portfólio */}
      <div style={{ marginTop: '1.75rem', paddingTop: '1.25rem', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem', fontSize: '0.8rem', color: '#38bdf8', marginBottom: '0.75rem', fontWeight: 500 }}>
          <Sparkles size={14} />
          <span>Modo Demonstração Interativo (Dados Fictícios)</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem' }}>
          <button
            type="button"
            onClick={() => entrarModoDemo('gestora')}
            className="btn-secondary"
            style={{ padding: '0.65rem 0.5rem', fontSize: '0.82rem' }}
          >
            Visão Gestora (PDV)
          </button>
          <button
            type="button"
            onClick={() => entrarModoDemo('suprimentos')}
            className="btn-secondary"
            style={{ padding: '0.65rem 0.5rem', fontSize: '0.82rem', borderColor: 'rgba(56, 189, 248, 0.35)', color: '#38bdf8' }}
          >
            Visão Suprimentos
          </button>
        </div>
      </div>
    </div>
  );
}

export default Login;
