import { useState } from 'react';
import Login from './components/Login';
import TrocarSenha from './components/TrocarSenha';
import GestoraDashboard from './components/GestoraDashboard';
import SuprimentosDashboard from './components/SuprimentosDashboard';

function App() {
  const [user, setUser] = useState(null);

  const handleLoginSuccess = (userData) => {
    setUser(userData);
  };

  const handleSenhaTrocada = () => {
    // Após trocar a senha, marca primeiroAcesso como false
    setUser(prev => ({ ...prev, primeiroAcesso: false }));
  };

  const handleLogout = () => {
    setUser(null);
  };

  if (!user) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  // Interceptar primeiro acesso e forçar troca de senha
  if (user.primeiroAcesso) {
    return <TrocarSenha user={user} onSenhaTrocada={handleSenhaTrocada} />;
  }

  if (user.perfil === 'suprimentos') {
    return <SuprimentosDashboard user={user} onLogout={handleLogout} />;
  }

  return <GestoraDashboard user={user} onLogout={handleLogout} />;
}

export default App;
