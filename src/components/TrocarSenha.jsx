import { useState } from 'react';
import { KeyRound, Eye, EyeOff, CheckCircle } from 'lucide-react';
import { auth } from '../firebase';
import { updatePassword } from 'firebase/auth';

function TrocarSenha({ user, onSenhaTrocada }) {
  const [novaSenha, setNovaSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleTrocar = async (e) => {
    e.preventDefault();
    setError('');

    if (novaSenha.length < 6) {
      setError('A senha deve ter pelo menos 6 caracteres.');
      return;
    }

    if (novaSenha !== confirmarSenha) {
      setError('As senhas não coincidem.');
      return;
    }

    setLoading(true);
    try {
      await updatePassword(auth.currentUser, novaSenha);
      onSenhaTrocada();
    } catch (err) {
      console.error(err);
      if (err.code === 'auth/requires-recent-login') {
        setError('Por segurança, faça login novamente antes de trocar a senha.');
      } else {
        setError('Erro ao trocar a senha. Tente novamente.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-container" style={{ maxWidth: '420px' }}>
      <div className="header">
        <div className="header-icon-wrapper">
          <KeyRound size={32} />
        </div>
        <h1>Primeiro Acesso</h1>
        <p>Bem-vindo, {user.email}! Por segurança, crie uma senha pessoal para continuar.</p>
      </div>

      <form onSubmit={handleTrocar}>
        {error && (
          <div style={{ color: 'var(--danger)', marginBottom: '1rem', textAlign: 'center', fontSize: '0.9rem', background: 'rgba(239,68,68,0.1)', padding: '0.75rem', borderRadius: '8px' }}>
            {error}
          </div>
        )}

        <div className="form-group">
          <label className="form-label">Nova Senha</label>
          <div style={{ position: 'relative' }}>
            <input
              type={showPass ? 'text' : 'password'}
              className="form-control"
              placeholder="Mínimo 6 caracteres"
              value={novaSenha}
              onChange={(e) => setNovaSenha(e.target.value)}
              required
              style={{ paddingRight: '3rem' }}
            />
            <button
              type="button"
              onClick={() => setShowPass(!showPass)}
              style={{ position: 'absolute', right: '1rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#64748b', cursor: 'pointer' }}
            >
              {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Confirmar Nova Senha</label>
          <input
            type={showPass ? 'text' : 'password'}
            className="form-control"
            placeholder="Repita a nova senha"
            value={confirmarSenha}
            onChange={(e) => setConfirmarSenha(e.target.value)}
            required
          />
        </div>

        {/* Indicador de força da senha */}
        {novaSenha.length > 0 && (
          <div style={{ marginBottom: '1rem' }}>
            <div style={{ height: '4px', borderRadius: '2px', background: '#1e293b', overflow: 'hidden' }}>
              <div style={{
                height: '100%',
                borderRadius: '2px',
                width: novaSenha.length < 6 ? '33%' : novaSenha.length < 10 ? '66%' : '100%',
                background: novaSenha.length < 6 ? '#ef4444' : novaSenha.length < 10 ? '#f59e0b' : '#10b981',
                transition: 'all 0.3s ease'
              }} />
            </div>
            <small style={{ color: '#64748b', fontSize: '0.8rem' }}>
              {novaSenha.length < 6 ? 'Fraca' : novaSenha.length < 10 ? 'Média' : 'Forte'}
            </small>
          </div>
        )}

        <button type="submit" className="btn-submit" disabled={loading}>
          {loading ? 'Salvando...' : (
            <>
              <CheckCircle size={20} />
              Definir Senha e Acessar
            </>
          )}
        </button>
      </form>
    </div>
  );
}

export default TrocarSenha;
