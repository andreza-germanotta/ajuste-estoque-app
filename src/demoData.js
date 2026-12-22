export const DEMO_PRODUTOS = [
  { sku: '10420', descricao: 'Hidratante Corporal Karité 400ml' },
  { sku: '20815', descricao: 'Eau de Parfum Intenso 100ml' },
  { sku: '30190', descricao: 'Sérum Facial Vitamina C 30ml' },
  { sku: '40512', descricao: 'Kit Presente Clássico Especial' },
  { sku: '50221', descricao: 'Shampoo Reconstrução Capilar 250ml' },
  { sku: '60338', descricao: 'Body Splash Floral Fresco 200ml' }
];

export const DEMO_LOJAS = [
  '101 - Loja Shopping Central',
  '104 - Loja Avenida Paulista',
  '108 - Loja Jardim Europa',
  '201 - VD Polo Metropolitano',
  '204 - VD Polo Interior'
];

export const DEMO_PEDIDOS_INICIAIS = [
  {
    id: 'demo-1',
    loja: '101 - Loja Shopping Central',
    sku: '20815 - Eau de Parfum Intenso 100ml',
    acao: 'retirar',
    quantidade: 2,
    justificativa: 'Avaria de embalagem identificada no recebimento do lote.',
    fotoUrl: '',
    status: 'Pendente',
    solicitanteEmail: 'gestora.loja101@empresa-exemplo.com',
    dataStr: '18/06/2026',
    timestamp: new Date('2026-06-18T14:30:00').getTime()
  },
  {
    id: 'demo-2',
    loja: '104 - Loja Avenida Paulista',
    sku: '10420 - Hidratante Corporal Karité 400ml',
    acao: 'adicionar',
    quantidade: 6,
    justificativa: 'Sobra física apurada na contagem cíclica quinzenal.',
    fotoUrl: '',
    status: 'Concluído',
    solicitanteEmail: 'gestora.loja104@empresa-exemplo.com',
    dataStr: '15/06/2026',
    timestamp: new Date('2026-06-15T10:15:00').getTime()
  },
  {
    id: 'demo-3',
    loja: '201 - VD Polo Metropolitano',
    sku: '40512 - Kit Presente Clássico Especial',
    acao: 'retirar',
    quantidade: 3,
    justificativa: 'Divergência na separação de pedido do canal Venda Direta.',
    fotoUrl: '',
    status: 'Pendente',
    solicitanteEmail: 'coord.vd201@empresa-exemplo.com',
    dataStr: '14/06/2026',
    timestamp: new Date('2026-06-14T16:40:00').getTime()
  },
  {
    id: 'demo-4',
    loja: '101 - Loja Shopping Central',
    sku: '30190 - Sérum Facial Vitamina C 30ml',
    acao: 'retirar',
    quantidade: 1,
    justificativa: 'Frasco danificado no mostruário de experimentação.',
    fotoUrl: '',
    status: 'Concluído',
    solicitanteEmail: 'gestora.loja101@empresa-exemplo.com',
    dataStr: '09/06/2026',
    timestamp: new Date('2026-06-09T11:20:00').getTime()
  },
  {
    id: 'demo-5',
    loja: '204 - VD Polo Interior',
    sku: '50221 - Shampoo Reconstrução Capilar 250ml',
    acao: 'retirar',
    quantidade: 4,
    justificativa: 'Solicitação sem anexo de evidência física da avaria.',
    motivoRecusa: 'Necessário anexar foto do lote avariado para baixa no ERP.',
    fotoUrl: '',
    status: 'Recusado',
    solicitanteEmail: 'coord.vd204@empresa-exemplo.com',
    dataStr: '27/05/2026',
    timestamp: new Date('2026-05-27T09:50:00').getTime()
  },
  {
    id: 'demo-6',
    loja: '108 - Loja Jardim Europa',
    sku: '60338 - Body Splash Floral Fresco 200ml',
    acao: 'adicionar',
    quantidade: 5,
    justificativa: 'Ajuste pós-inventário mensal da unidade.',
    fotoUrl: '',
    status: 'Concluído',
    solicitanteEmail: 'gestora.loja108@empresa-exemplo.com',
    dataStr: '19/05/2026',
    timestamp: new Date('2026-05-19T15:10:00').getTime()
  }
];
