import { useState } from 'react';
import { LogIn, User, Mail } from 'lucide-react';
import { auth } from '../firebase';
import { signInWithEmailAndPassword, sendPasswordResetEmail } from 'firebase/auth';

const SENHA_PADRAO = 'Boti@2026'; // Senha padrão que você define para todos os novos usuários

function Login({ onLoginSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showReset, setShowReset] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetSent, setResetSent] = useState(false);

  const emailsSuprimentos = [
    'compras@cplara.com.br',
    'pedidos.auxiliar@cplara.com.br',
    'pedidos@cplara.com.br'
  ];

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      
      const emailLogado = userCredential.user.email.toLowerCase().trim();
      const perfil = emailsSuprimentos.includes(emailLogado) ? 'suprimentos' : 'gestora';

      // Verificar se é o primeiro acesso (senha padrão)
      const primeiroAcesso = password === SENHA_PADRAO;

      onLoginSuccess({
        email: userCredential.user.email,
        uid: userCredential.user.uid,
        perfil: perfil,
        primeiroAcesso: primeiroAcesso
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
      <div className="app-container" style={{ maxWidth: '400px' }}>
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
                placeholder="Digite seu e-mail"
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
    <div className="app-container" style={{ maxWidth: '400px' }}>
      <div className="header">
        <div className="header-icon-wrapper">
          <User size={32} />
        </div>
        <h1>Bem-vindo</h1>
        <p>Acesse o Sistema de Ajuste de Estoque</p>
      </div>

      <form onSubmit={handleLogin}>
        {error && (
          <div style={{ color: 'var(--danger)', marginBottom: '1rem', textAlign: 'center', fontSize: '0.9rem', background: 'rgba(239,68,68,0.1)', padding: '0.75rem', borderRadius: '8px' }}>
            {error}
          </div>
        )}
        
        <div className="form-group">
          <label className="form-label">E-mail</label>
          <input 
            type="email" 
            className="form-control" 
            placeholder="Digite seu e-mail" 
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
    </div>
  );
}

export default Login;
