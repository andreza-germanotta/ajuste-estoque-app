import { useState, useEffect } from 'react';
import { PackageSearch, UploadCloud, CheckCircle, PackagePlus, PackageMinus, RefreshCw, LogOut, List } from 'lucide-react';
import Papa from 'papaparse';
import { db } from '../firebase';
import { collection, addDoc, serverTimestamp, query, where, onSnapshot } from 'firebase/firestore';
import { DEMO_LOJAS, DEMO_PRODUTOS } from '../demoData';

const APPS_SCRIPT_URL = import.meta.env.VITE_APPS_SCRIPT_URL || '';
const PRODUTOS_CSV_URL = import.meta.env.VITE_PRODUTOS_CSV_URL || '';
const LOJAS_CSV_URL = import.meta.env.VITE_LOJAS_CSV_URL || '';

function GestoraDashboard({ user, onLogout, demoPedidos = [], setDemoPedidos }) {
  const [formData, setFormData] = useState({
    loja: user.isDemo ? DEMO_LOJAS[0] : '',
    sku: '',
    acao: 'retirar',
    quantidade: '',
    justificativa: '',
    foto: null
  });

  const [preview, setPreview] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const [lojasPermitidas, setLojasPermitidas] = useState(user.isDemo ? DEMO_LOJAS.slice(0, 2) : []);
  const [produtos, setProdutos] = useState(user.isDemo ? DEMO_PRODUTOS : []);
  const [isLoadingData, setIsLoadingData] = useState(!user.isDemo);

  // Pedidos reais do Firebase
  const [meusPedidosFirebase, setMeusPedidosFirebase] = useState([]);

  useEffect(() => {
    if (user.isDemo || !db || !user.email) return;

    const q = query(
      collection(db, 'pedidos_ajuste'),
      where('solicitanteEmail', '==', user.email)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const pedidosData = snapshot.docs.map(docItem => {
        const data = docItem.data();
        let dataStr = 'Agora';
        if (data.dataCriacao) {
          dataStr = data.dataCriacao.toDate().toLocaleDateString('pt-BR');
        }
        return {
          id: docItem.id,
          ...data,
          dataStr,
          timestamp: data.dataCriacao ? data.dataCriacao.toMillis() : Date.now()
        };
      });

      pedidosData.sort((a, b) => b.timestamp - a.timestamp);
      setMeusPedidosFirebase(pedidosData);
    });

    return () => unsubscribe();
  }, [user.email, user.isDemo]);

  useEffect(() => {
    if (user.isDemo) return;

    const fetchData = async () => {
      if (!PRODUTOS_CSV_URL || !LOJAS_CSV_URL) {
        setProdutos(DEMO_PRODUTOS);
        setLojasPermitidas(DEMO_LOJAS);
        setIsLoadingData(false);
        return;
      }

      try {
        // 1. Carregar Produtos
        Papa.parse(PRODUTOS_CSV_URL, {
          download: true,
          header: true,
          complete: (results) => {
            const listaProdutos = results.data
              .filter(row => row.SKU && row.Descrição)
              .map(row => ({
                sku: row.SKU,
                descricao: row.Descrição
              }));
            setProdutos(listaProdutos);
          }
        });

        // 2. Carregar e Filtrar Lojas por perfil de acesso
        Papa.parse(LOJAS_CSV_URL, {
          download: true,
          header: true,
          complete: (results) => {
            let lojasFiltradas;
            const userEmail = user.email ? user.email.toLowerCase().trim() : '';

            // E-mails de gerentes regionais configuráveis via variáveis de ambiente
            const emailGerenteLojas = (import.meta.env.VITE_GERENTE_LOJAS_EMAIL || '').toLowerCase().trim();
            const emailGerenteVds = (import.meta.env.VITE_GERENTE_VDS_EMAIL || '').toLowerCase().trim();

            if (emailGerenteLojas && userEmail === emailGerenteLojas) {
              lojasFiltradas = results.data.filter(row => row.Canal === 'Loja').map(row => `${row.PDV} - ${row.Loja}`);
            } else if (emailGerenteVds && userEmail === emailGerenteVds) {
              lojasFiltradas = results.data.filter(row => row.Canal === 'VD').map(row => `${row.PDV} - ${row.Loja}`);
            } else {
              lojasFiltradas = results.data
                .filter(row => row.Email_Gestora && row.Email_Gestora.toLowerCase().includes(userEmail))
                .map(row => `${row.PDV} - ${row.Loja}`);
            }

            const lojasUnicas = [...new Set(lojasFiltradas.filter(loja => loja && loja.trim() !== ''))];

            setLojasPermitidas(lojasUnicas);
            if (lojasUnicas.length === 1) {
              setFormData(prev => ({ ...prev, loja: lojasUnicas[0] }));
            }

            setIsLoadingData(false);
          }
        });
      } catch (error) {
        console.error('Erro ao carregar dados:', error);
        setIsLoadingData(false);
      }
    };

    fetchData();
  }, [user.email, user.isDemo]);

  const meusPedidos = user.isDemo
    ? demoPedidos.filter((p) => p.solicitanteEmail === user.email)
    : meusPedidosFirebase;

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData(prev => ({ ...prev, foto: file }));
      const objectUrl = URL.createObjectURL(file);
      setPreview(objectUrl);
    }
  };

  const convertBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const fileReader = new FileReader();
      fileReader.readAsDataURL(file);
      fileReader.onload = () => resolve(fileReader.result);
      fileReader.onerror = (error) => reject(error);
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      if (user.isDemo) {
        const novoPedido = {
          id: `demo-${Date.now()}`,
          loja: formData.loja,
          sku: formData.sku,
          acao: formData.acao,
          quantidade: Number(formData.quantidade),
          justificativa: formData.justificativa,
          fotoUrl: preview || '',
          status: 'Pendente',
          solicitanteEmail: user.email,
          dataStr: new Date().toLocaleDateString('pt-BR'),
          timestamp: Date.now()
        };
        if (setDemoPedidos) {
          setDemoPedidos((prev) => [novoPedido, ...prev]);
        }
        setIsSuccess(true);
        return;
      }

      let urlFoto = '';

      // 1. Fazer o upload da foto via Google Apps Script se configurado
      if (formData.foto && APPS_SCRIPT_URL) {
        const base64 = await convertBase64(formData.foto);
        const payload = {
          tipo: 'upload_foto',
          arquivo: base64,
          nome: `${Date.now()}_${formData.foto.name}`,
          tipoArquivo: formData.foto.type
        };

        const response = await fetch(APPS_SCRIPT_URL, {
          method: 'POST',
          redirect: 'follow',
          headers: {
            'Content-Type': 'text/plain;charset=utf-8',
          },
          body: JSON.stringify(payload)
        });
        const data = await response.json();

        if (data.sucesso) {
          urlFoto = data.link;
        } else {
          throw new Error('Erro no upload: ' + data.erro);
        }
      }

      // 2. Salvar no Firestore
      await addDoc(collection(db, 'pedidos_ajuste'), {
        loja: formData.loja,
        sku: formData.sku,
        acao: formData.acao,
        quantidade: Number(formData.quantidade),
        justificativa: formData.justificativa,
        fotoUrl: urlFoto,
        status: 'Pendente',
        solicitanteEmail: user.email,
        dataCriacao: serverTimestamp()
      });

      // 3. Notificar Suprimentos por e-mail
      if (APPS_SCRIPT_URL) {
        fetch(APPS_SCRIPT_URL, {
          method: 'POST',
          redirect: 'follow',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({
            tipo: 'notificar_suprimentos',
            loja: formData.loja,
            sku: formData.sku,
            acao: formData.acao,
            quantidade: formData.quantidade,
            justificativa: formData.justificativa,
            fotoUrl: urlFoto,
            solicitante: user.email
          })
        }).catch(err => console.warn('Erro ao notificar suprimentos:', err));
      }

      setIsSuccess(true);
    } catch (error) {
      console.error(error);
      alert('Houve um erro ao enviar o pedido: ' + error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setFormData(prev => ({
      ...prev,
      sku: '',
      acao: 'retirar',
      quantidade: '',
      justificativa: '',
      foto: null
    }));
    setPreview(null);
    setIsSuccess(false);
  };

  const getStatusColor = (status) => {
    if (status === 'Concluído') return '#10b981';
    if (status === 'Recusado') return '#ef4444';
    return '#f59e0b';
  };

  return (
    <div style={{ width: '100%', maxWidth: '860px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '2rem' }}>

      {/* HEADER DE USUÁRIO */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--card-bg)', padding: '1rem 2rem', borderRadius: '16px', border: 'var(--glass-border)' }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '1.2rem' }}>
            Painel da Gestora {user.isDemo && <span style={{ fontSize: '0.75rem', background: 'rgba(16,185,129,0.2)', color: '#10b981', padding: '2px 8px', borderRadius: '999px', marginLeft: '8px' }}>DEMO</span>}
          </h2>
          <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)' }}>{user.email}</p>
        </div>
        <button onClick={onLogout} style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.2)', color: 'white', padding: '0.5rem 1rem', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <LogOut size={16} /> Sair
        </button>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2rem' }}>

        {/* FORMULÁRIO */}
        <div className="app-container" style={{ flex: '1 1 400px', margin: 0 }}>
          <div className="header" style={{ marginBottom: '1.5rem' }}>
            <div className="header-icon-wrapper" style={{ width: '48px', height: '48px', marginBottom: '0.5rem' }}>
              <PackageSearch size={24} />
            </div>
            <h1 style={{ fontSize: '1.4rem' }}>Novo Ajuste</h1>
          </div>

          {isLoadingData ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: '#94a3b8' }}>
              <RefreshCw className="spinner" size={24} style={{ marginBottom: '1rem' }} />
              <p>Carregando produtos...</p>
            </div>
          ) : isSuccess ? (
            <div className="success-state" style={{ padding: '1rem' }}>
              <CheckCircle size={48} color="var(--primary)" style={{ marginBottom: '1rem' }} />
              <h3 style={{ marginBottom: '1rem' }}>Pedido Registrado!</h3>
              <button onClick={resetForm} className="btn-secondary" style={{ width: '100%' }}>Novo Pedido</button>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Loja Responsável</label>
                <select name="loja" className="form-control" value={formData.loja} onChange={handleInputChange} required>
                  <option value="" disabled>Selecione a loja...</option>
                  {lojasPermitidas.map((loja, idx) => (
                    <option key={idx} value={loja}>{loja}</option>
                  ))}
                </select>
                <small style={{ color: '#64748b', fontSize: '0.8rem', marginTop: '0.2rem', display: 'block' }}>Você só vê as lojas vinculadas ao seu perfil.</small>
              </div>

              <div className="form-group">
                <label className="form-label">SKU ou Produto</label>
                <input type="text" name="sku" list="produtos-list" className="form-control" placeholder="Digite o código ou nome do produto..." value={formData.sku} onChange={handleInputChange} required autoComplete="off" />
                <datalist id="produtos-list">
                  {produtos.map((prod, idx) => (
                    <option key={idx} value={`${prod.sku} - ${prod.descricao}`} />
                  ))}
                </datalist>
              </div>

              <div className="form-group">
                <div className="radio-group">
                  <label className="radio-option">
                    <input type="radio" name="acao" value="adicionar" checked={formData.acao === 'adicionar'} onChange={handleInputChange} />
                    <div className="radio-label"><PackagePlus size={16} /> Adic.</div>
                  </label>
                  <label className="radio-option">
                    <input type="radio" name="acao" value="retirar" checked={formData.acao === 'retirar'} onChange={handleInputChange} />
                    <div className="radio-label"><PackageMinus size={16} /> Retirar</div>
                  </label>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Quantidade</label>
                <input type="number" name="quantidade" className="form-control" placeholder="0" min="1" value={formData.quantidade} onChange={handleInputChange} required />
              </div>

              <div className="form-group">
                <label className="form-label">Motivo/Justificativa (Opcional)</label>
                <textarea
                  name="justificativa"
                  className="form-control"
                  placeholder="Escreva um breve motivo para a solicitação..."
                  value={formData.justificativa}
                  onChange={handleInputChange}
                  rows="3"
                  style={{ resize: 'vertical' }}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Foto do Produto/Comprovante (Opcional)</label>
                <label className="file-upload-area">
                  <input
                    type="file"
                    className="file-upload-input"
                    accept="image/*"
                    onChange={handleFileChange}
                  />
                  <div className="file-upload-content">
                    {preview ? (
                      <>
                        <img src={preview} alt="Preview" className="preview-image" style={{ maxWidth: '100%', maxHeight: '150px', borderRadius: '8px', marginTop: '1rem', objectFit: 'cover' }} />
                        <span style={{ marginTop: '0.5rem', fontSize: '0.85rem' }}>Clique para alterar a foto</span>
                      </>
                    ) : (
                      <>
                        <UploadCloud size={32} className="file-upload-icon" color="#64748b" style={{ marginBottom: '0.5rem' }} />
                        <span>Clique ou arraste uma foto aqui</span>
                      </>
                    )}
                  </div>
                </label>
              </div>

              <button type="submit" className="btn-submit" disabled={isSubmitting}>
                {isSubmitting ? 'Enviando...' : 'Solicitar Ajuste'}
              </button>
            </form>
          )}
        </div>

        {/* LISTA DE PEDIDOS */}
        <div className="app-container" style={{ flex: '1 1 320px', margin: 0, padding: '1.5rem', display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '1rem' }}>
            <List size={20} color="var(--primary)" />
            <h2 style={{ fontSize: '1.2rem', margin: 0 }}>Meus Pedidos</h2>
          </div>

          <div style={{ overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {meusPedidos.map(pedido => (
              <div key={pedido.id} style={{ background: 'rgba(15, 23, 42, 0.4)', padding: '1rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span style={{ fontSize: '0.85rem', color: '#94a3b8' }}>{pedido.dataStr} • {pedido.loja}</span>
                  <span style={{ fontSize: '0.85rem', fontWeight: 'bold', color: getStatusColor(pedido.status) }}>{pedido.status}</span>
                </div>
                <div style={{ fontWeight: '600', marginBottom: '0.5rem', fontSize: '0.95rem' }}>SKU: {pedido.sku}</div>
                {pedido.justificativa && (
                  <div style={{ fontSize: '0.82rem', color: '#94a3b8', marginBottom: '0.5rem' }}>{pedido.justificativa}</div>
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.9rem' }}>
                  <span>
                    Ação: {pedido.acao === 'adicionar' ? <span style={{ color: 'var(--primary)' }}>+{pedido.quantidade} (Adicionar)</span> : <span style={{ color: 'var(--danger)' }}>-{pedido.quantidade} (Retirar)</span>}
                  </span>
                  {pedido.fotoUrl && (
                    <a href={pedido.fotoUrl} target="_blank" rel="noreferrer" style={{ fontSize: '0.8rem', color: '#38bdf8', textDecoration: 'none' }}>Ver Foto</a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}

export default GestoraDashboard;
