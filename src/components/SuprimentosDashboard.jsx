import { useState, useEffect } from 'react';
import { LogOut, ClipboardList, Check, X, Image as ImageIcon, MessageSquare, Trash2, TrendingUp } from 'lucide-react';
import { db } from '../firebase';
import { collection, onSnapshot, query, updateDoc, doc, deleteDoc } from 'firebase/firestore';
import SuprimentosEstatisticas from './SuprimentosEstatisticas';

const APPS_SCRIPT_URL = import.meta.env.VITE_APPS_SCRIPT_URL || '';

function SuprimentosDashboard({ user, onLogout, demoPedidos = [], setDemoPedidos }) {
  const [pedidosFirebase, setPedidosFirebase] = useState([]);
  const [activeTab, setActiveTab] = useState('pedidos');

  useEffect(() => {
    if (user.isDemo || !db) return;

    const q = query(collection(db, 'pedidos_ajuste'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const pedidosData = snapshot.docs.map(document => {
        const data = document.data();
        let dataStr = 'Agora';
        if (data.dataCriacao) {
          dataStr = data.dataCriacao.toDate().toLocaleDateString('pt-BR');
        }
        return {
          id: document.id,
          ...data,
          dataStr,
          timestamp: data.dataCriacao ? data.dataCriacao.toMillis() : Date.now()
        };
      });
      pedidosData.sort((a, b) => b.timestamp - a.timestamp);
      setPedidosFirebase(pedidosData);
    });

    return () => unsubscribe();
  }, [user.isDemo]);

  const pedidos = user.isDemo ? demoPedidos : pedidosFirebase;

  const alterarStatus = async (id, novoStatus) => {
    try {
      let motivoRecusa = '';
      if (novoStatus === 'Recusado') {
        motivoRecusa = window.prompt('Opcional: Digite o motivo da recusa para a gestora saber o porquê:');
        if (motivoRecusa === null) return;
      }

      if (user.isDemo) {
        if (setDemoPedidos) {
          setDemoPedidos((prev) =>
            prev.map((p) =>
              p.id === id
                ? { ...p, status: novoStatus, ...(motivoRecusa ? { motivoRecusa } : {}) }
                : p
            )
          );
        }
        return;
      }

      const pedidoRef = doc(db, 'pedidos_ajuste', id);
      const updateData = { status: novoStatus };
      if (motivoRecusa && motivoRecusa.trim() !== '') {
        updateData.motivoRecusa = motivoRecusa;
      }

      await updateDoc(pedidoRef, updateData);

      // Buscar dados do pedido para enviar notificação via Apps Script
      const pedido = pedidos.find(p => p.id === id);
      if (pedido && pedido.solicitanteEmail && APPS_SCRIPT_URL) {
        fetch(APPS_SCRIPT_URL, {
          method: 'POST',
          redirect: 'follow',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({
            tipo: 'notificar_gestora',
            emailGestora: pedido.solicitanteEmail,
            loja: pedido.loja,
            sku: pedido.sku,
            acao: pedido.acao,
            quantidade: pedido.quantidade,
            novoStatus: novoStatus,
            motivoRecusa: motivoRecusa || ''
          })
        }).catch(err => console.warn('Erro ao notificar gestora:', err));
      }
    } catch (err) {
      console.error(err);
      alert('Erro ao atualizar status.');
    }
  };

  const excluirPedido = async (id) => {
    if (!window.confirm('Tem certeza que deseja excluir este pedido? Esta ação não pode ser desfeita.')) return;
    try {
      if (user.isDemo) {
        if (setDemoPedidos) {
          setDemoPedidos((prev) => prev.filter((p) => p.id !== id));
        }
        return;
      }
      await deleteDoc(doc(db, 'pedidos_ajuste', id));
    } catch (err) {
      console.error(err);
      alert('Erro ao excluir pedido.');
    }
  };

  const getStatusBadge = (status) => {
    if (status === 'Concluído') return <span style={{ background: 'rgba(16, 185, 129, 0.2)', color: '#10b981', padding: '0.2rem 0.6rem', borderRadius: '12px', fontSize: '0.8rem' }}>Concluído</span>;
    if (status === 'Recusado') return <span style={{ background: 'rgba(239, 68, 68, 0.2)', color: '#ef4444', padding: '0.2rem 0.6rem', borderRadius: '12px', fontSize: '0.8rem' }}>Recusado</span>;
    return <span style={{ background: 'rgba(245, 158, 11, 0.2)', color: '#f59e0b', padding: '0.2rem 0.6rem', borderRadius: '12px', fontSize: '0.8rem' }}>Pendente</span>;
  };

  return (
    <div style={{ width: '100%', maxWidth: '1040px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '2rem' }}>

      {/* HEADER DE USUÁRIO */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--card-bg)', padding: '1rem 2rem', borderRadius: '16px', border: 'var(--glass-border)' }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '1.2rem', color: '#38bdf8' }}>
            Painel Central de Suprimentos {user.isDemo && <span style={{ fontSize: '0.75rem', background: 'rgba(56,189,248,0.2)', color: '#38bdf8', padding: '2px 8px', borderRadius: '999px', marginLeft: '8px' }}>DEMO</span>}
          </h2>
          <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)' }}>{user.email} (Acesso Admin)</p>
        </div>
        <button onClick={onLogout} style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.2)', color: 'white', padding: '0.5rem 1rem', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <LogOut size={16} /> Sair
        </button>
      </div>

      <div className="app-container" style={{ maxWidth: '100%', padding: '2rem' }}>
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '1rem' }}>
          <button
            onClick={() => setActiveTab('pedidos')}
            style={{
              background: activeTab === 'pedidos' ? 'rgba(56, 189, 248, 0.1)' : 'transparent',
              color: activeTab === 'pedidos' ? '#38bdf8' : 'var(--text-muted)',
              border: 'none',
              padding: '0.5rem 1rem',
              borderRadius: '8px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              fontWeight: activeTab === 'pedidos' ? 'bold' : 'normal',
              transition: 'all 0.2s'
            }}>
            <ClipboardList size={18} /> Gestão de Pedidos
          </button>
          <button
            onClick={() => setActiveTab('estatisticas')}
            style={{
              background: activeTab === 'estatisticas' ? 'rgba(56, 189, 248, 0.1)' : 'transparent',
              color: activeTab === 'estatisticas' ? '#38bdf8' : 'var(--text-muted)',
              border: 'none',
              padding: '0.5rem 1rem',
              borderRadius: '8px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              fontWeight: activeTab === 'estatisticas' ? 'bold' : 'normal',
              transition: 'all 0.2s'
            }}>
            <TrendingUp size={18} /> Estatísticas e Relatórios
          </button>
        </div>

        {activeTab === 'pedidos' ? (
          <div style={{ overflowX: 'auto', animation: 'fadeIn 0.3s ease' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)' }}>
                  <th style={{ padding: '1rem' }}>Data</th>
                  <th style={{ padding: '1rem' }}>Loja / Gestora</th>
                  <th style={{ padding: '1rem' }}>SKU</th>
                  <th style={{ padding: '1rem' }}>Ação/Qtd</th>
                  <th style={{ padding: '1rem', textAlign: 'center' }}>Detalhes</th>
                  <th style={{ padding: '1rem' }}>Status</th>
                  <th style={{ padding: '1rem', textAlign: 'center' }}>Gerenciar</th>
                </tr>
              </thead>
              <tbody>
                {pedidos.map(pedido => (
                  <tr key={pedido.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', transition: 'background 0.2s' }}>
                    <td style={{ padding: '1rem', fontSize: '0.9rem' }}>{pedido.dataStr}</td>
                    <td style={{ padding: '1rem' }}>
                      <div style={{ fontWeight: '500' }}>{pedido.loja}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{pedido.solicitanteEmail}</div>
                    </td>
                    <td style={{ padding: '1rem', fontSize: '0.9rem', minWidth: '280px' }}>{pedido.sku}</td>
                    <td style={{ padding: '1rem' }}>
                      {pedido.acao === 'adicionar'
                        ? <span style={{ color: '#10b981', fontWeight: 'bold' }}>+{pedido.quantidade}</span>
                        : <span style={{ color: '#ef4444', fontWeight: 'bold' }}>-{pedido.quantidade}</span>
                      }
                    </td>
                    <td style={{ padding: '1rem', textAlign: 'center' }}>
                      <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
                        {pedido.justificativa && (
                          <div title={pedido.justificativa} style={{ color: '#38bdf8', cursor: 'help' }}>
                            <MessageSquare size={18} />
                          </div>
                        )}
                        {pedido.fotoUrl && (
                          <a href={pedido.fotoUrl} target="_blank" rel="noreferrer" title="Ver Comprovante" style={{ color: '#10b981' }}>
                            <ImageIcon size={18} />
                          </a>
                        )}
                      </div>
                    </td>
                    <td style={{ padding: '1rem' }}>{getStatusBadge(pedido.status)}</td>
                    <td style={{ padding: '1rem', display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
                      {pedido.status === 'Pendente' && (
                        <>
                          <button
                            onClick={() => alterarStatus(pedido.id, 'Concluído')}
                            title="Aprovar/Concluído"
                            style={{ background: 'rgba(16, 185, 129, 0.1)', border: '1px solid #10b981', color: '#10b981', padding: '0.4rem', borderRadius: '8px', cursor: 'pointer' }}>
                            <Check size={18} />
                          </button>
                          <button
                            onClick={() => alterarStatus(pedido.id, 'Recusado')}
                            title="Recusar"
                            style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid #ef4444', color: '#ef4444', padding: '0.4rem', borderRadius: '8px', cursor: 'pointer' }}>
                            <X size={18} />
                          </button>
                        </>
                      )}
                      <button
                        onClick={() => excluirPedido(pedido.id)}
                        title="Excluir pedido"
                        style={{ background: 'rgba(239, 68, 68, 0.05)', border: '1px solid rgba(239, 68, 68, 0.3)', color: '#94a3b8', padding: '0.4rem', borderRadius: '8px', cursor: 'pointer' }}>
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <SuprimentosEstatisticas pedidos={pedidos} />
        )}
      </div>
    </div>
  );
}

export default SuprimentosDashboard;
