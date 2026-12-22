import { useState, useMemo } from 'react';
import { Download, TrendingUp, Filter, ChevronDown, ChevronRight, Store } from 'lucide-react';

function SuprimentosEstatisticas({ pedidos }) {
  const [anoSelecionado, setAnoSelecionado] = useState(new Date().getFullYear().toString());
  const [mesExpandido, setMesExpandido] = useState(null);

  const stats = useMemo(() => {
    const dados = {};
    const anosDisponiveis = new Set();

    pedidos.forEach(pedido => {
      if (!pedido.timestamp) return;
      const data = new Date(pedido.timestamp);
      const ano = data.getFullYear().toString();
      const mes = data.toLocaleString('pt-BR', { month: 'long' });
      anosDisponiveis.add(ano);

      const isVD = pedido.loja && pedido.loja.toUpperCase().includes('VD ');
      const canal = isVD ? 'VD' : 'LOJA';
      const nomeLoja = pedido.loja || 'Desconhecida';

      if (!dados[ano]) dados[ano] = {};
      if (!dados[ano][mes]) dados[ano][mes] = {
        LOJA: { total: 0, concluido: 0, recusado: 0, pendente: 0, lojas: {} },
        VD: { total: 0, concluido: 0, recusado: 0, pendente: 0, lojas: {} }
      };

      // Totais do canal
      dados[ano][mes][canal].total += 1;
      if (pedido.status === 'Concluído') dados[ano][mes][canal].concluido += 1;
      else if (pedido.status === 'Recusado') dados[ano][mes][canal].recusado += 1;
      else dados[ano][mes][canal].pendente += 1;

      // Detalhe por loja
      if (!dados[ano][mes][canal].lojas[nomeLoja]) {
        dados[ano][mes][canal].lojas[nomeLoja] = { total: 0, concluido: 0, recusado: 0, pendente: 0 };
      }
      dados[ano][mes][canal].lojas[nomeLoja].total += 1;
      if (pedido.status === 'Concluído') dados[ano][mes][canal].lojas[nomeLoja].concluido += 1;
      else if (pedido.status === 'Recusado') dados[ano][mes][canal].lojas[nomeLoja].recusado += 1;
      else dados[ano][mes][canal].lojas[nomeLoja].pendente += 1;
    });

    return { dados, anos: Array.from(anosDisponiveis).sort((a, b) => b - a) };
  }, [pedidos]);

  const anoAtual = stats.anos.includes(anoSelecionado) ? anoSelecionado : (stats.anos[0] || new Date().getFullYear().toString());
  const dadosDoAno = stats.dados[anoAtual] || {};

  const mesesOrdenados = [
    'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
    'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'
  ].filter(mes => dadosDoAno[mes]);

  const exportarCSV = () => {
    let csvContent = "Ano;Mês;Canal;Loja;Total;Aceitas;Recusadas;Pendentes\n";
    stats.anos.forEach(ano => {
      const dadosAno = stats.dados[ano] || {};
      Object.keys(dadosAno).forEach(mes => {
        ['LOJA', 'VD'].forEach(canal => {
          const canalData = dadosAno[mes][canal];
          // Linha total do canal
          if (canalData.total > 0) {
            csvContent += `${ano};${mes};${canal};TOTAL;${canalData.total};${canalData.concluido};${canalData.recusado};${canalData.pendente}\n`;
          }
          // Linhas por loja
          Object.entries(canalData.lojas).forEach(([loja, d]) => {
            csvContent += `${ano};${mes};${canal};${loja};${d.total};${d.concluido};${d.recusado};${d.pendente}\n`;
          });
        });
      });
    });

    const blob = new Blob(["\uFEFF" + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    link.setAttribute("href", URL.createObjectURL(blob));
    link.setAttribute("download", `estatisticas_ajustes_${anoAtual}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const MiniTabela = ({ lojas }) => {
    const entries = Object.entries(lojas).sort((a, b) => b[1].total - a[1].total);
    if (entries.length === 0) return null;
    return (
      <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '0.75rem', fontSize: '0.85rem' }}>
        <thead>
          <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.08)', color: 'var(--text-muted)' }}>
            <th style={{ padding: '0.4rem 0.5rem', textAlign: 'left' }}>Loja / VD</th>
            <th style={{ padding: '0.4rem 0.5rem', textAlign: 'center' }}>Total</th>
            <th style={{ padding: '0.4rem 0.5rem', textAlign: 'center', color: '#10b981' }}>Aceitas</th>
            <th style={{ padding: '0.4rem 0.5rem', textAlign: 'center', color: '#ef4444' }}>Recusadas</th>
            <th style={{ padding: '0.4rem 0.5rem', textAlign: 'center', color: '#f59e0b' }}>Pendentes</th>
          </tr>
        </thead>
        <tbody>
          {entries.map(([loja, d]) => (
            <tr key={loja} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
              <td style={{ padding: '0.4rem 0.5rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <Store size={13} color="var(--text-muted)" />
                {loja}
              </td>
              <td style={{ padding: '0.4rem 0.5rem', textAlign: 'center', fontWeight: 'bold' }}>{d.total}</td>
              <td style={{ padding: '0.4rem 0.5rem', textAlign: 'center', color: '#10b981' }}>{d.concluido}</td>
              <td style={{ padding: '0.4rem 0.5rem', textAlign: 'center', color: '#ef4444' }}>{d.recusado}</td>
              <td style={{ padding: '0.4rem 0.5rem', textAlign: 'center', color: '#f59e0b' }}>{d.pendente}</td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  };

  return (
    <div style={{ animation: 'fadeIn 0.3s ease' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ background: 'rgba(56, 189, 248, 0.1)', padding: '0.5rem', borderRadius: '8px' }}>
            <TrendingUp size={24} color="#38bdf8" />
          </div>
          <h2 style={{ margin: 0 }}>Estatísticas de Ajustes</h2>
        </div>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(255,255,255,0.05)', padding: '0.5rem 1rem', borderRadius: '8px' }}>
            <Filter size={16} color="var(--text-muted)" />
            <select
              value={anoAtual}
              onChange={(e) => setAnoSelecionado(e.target.value)}
              style={{ background: 'transparent', border: 'none', color: 'white', outline: 'none', cursor: 'pointer', fontSize: '1rem' }}
            >
              {stats.anos.length > 0 ? stats.anos.map(ano => (
                <option key={ano} value={ano} style={{ background: '#1e293b' }}>Ano: {ano}</option>
              )) : <option style={{ background: '#1e293b' }}>{anoAtual}</option>}
            </select>
          </div>
          <button onClick={exportarCSV} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', borderRadius: '8px', cursor: 'pointer' }}>
            <Download size={18} />
            Exportar CSV
          </button>
        </div>
      </div>

      {/* Meses */}
      {mesesOrdenados.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)', background: 'rgba(255,255,255,0.02)', borderRadius: '12px' }}>
          Nenhum dado para o ano de {anoAtual}.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {mesesOrdenados.map(mes => {
            const expanded = mesExpandido === mes;
            const d = dadosDoAno[mes];
            return (
              <div key={mes} style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '12px', overflow: 'hidden' }}>
                {/* Cabeçalho do mês */}
                <button
                  onClick={() => setMesExpandido(expanded ? null : mes)}
                  style={{ width: '100%', background: 'rgba(255,255,255,0.03)', border: 'none', borderBottom: '1px solid rgba(255,255,255,0.05)', padding: '0.85rem 1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', color: 'white' }}
                >
                  <span style={{ fontWeight: 'bold', textTransform: 'capitalize', color: '#38bdf8' }}>{mes} de {anoAtual}</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    <span>Lojas: <strong style={{ color: 'white' }}>{d.LOJA.total}</strong></span>
                    <span>VDs: <strong style={{ color: 'white' }}>{d.VD.total}</strong></span>
                    {expanded ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                  </div>
                </button>

                {/* Resumo sempre visível */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1px', background: 'rgba(255,255,255,0.05)' }}>
                  {[['LOJA', 'Lojas Físicas', '#8b5cf6'], ['VD', 'Venda Direta (VD)', '#ec4899']].map(([canal, label, cor]) => (
                    <div key={canal} style={{ background: 'var(--card-bg)', padding: '1.25rem 1.5rem' }}>
                      <h4 style={{ margin: '0 0 0.75rem 0', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span style={{ display: 'inline-block', width: '8px', height: '8px', borderRadius: '50%', background: cor }}></span>
                        {label}
                      </h4>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.5rem', textAlign: 'center' }}>
                        {[['Total', d[canal].total, 'white'], ['Aceitas', d[canal].concluido, '#10b981'], ['Recusadas', d[canal].recusado, '#ef4444'], ['Pendentes', d[canal].pendente, '#f59e0b']].map(([label2, val, color]) => (
                          <div key={label2}>
                            <div style={{ fontSize: '1.4rem', fontWeight: 'bold', color }}>{val}</div>
                            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{label2}</div>
                          </div>
                        ))}
                      </div>
                      {/* Detalhe por loja expandido */}
                      {expanded && Object.keys(d[canal].lojas).length > 0 && (
                        <MiniTabela lojas={d[canal].lojas} />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default SuprimentosEstatisticas;
