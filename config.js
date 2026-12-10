// Ligações do site. Passo a passo no LEIA-ME.md.
window.VILA = {
  // WhatsApp da equipe, só números, com 55 e DDD. Recebe os cadastros.
  WHATSAPP: '5585999777039',
  // CSV publicado da planilha de jogos (Arquivo > Compartilhar > Publicar na Web > CSV).
  JOGOS_CSV: '',
  // CSV publicado da planilha de destaques (artilheiro e assistências).
  DESTAQUES_CSV: '',
  // Categorias que aparecem nos filtros.
  CATEGORIAS: ['Sub 15', 'Sub 13'],
  // Logo do Vila City nos confrontos.
  LOGO_VC: 'img/logo.webp',
  // Escudos dos adversários (chave: nome em minúsculas e sem acento).
  ESCUDOS: {
    'uniao futsal': 'img/escudo-uniao.webp',
    'gp academy': 'img/escudo-gp.webp',
    'ags futsal': 'img/escudo-ags.webp',
    'alto alegre': 'img/escudo-alto-alegre.webp'
  },
  // Jogos que já ficam no site, sem depender da planilha (dados passados pelo cliente).
  JOGOS_FIXOS: [
    { data: '28/11/2026', hora: '08:30', adversario: 'Instituto Cumbuco Bom de Bola', local: 'Ginásio Piamarta',
      campeonato: 'Final da Liga Ceará Sub-15', placar: '1 x 1', penaltis: '4 x 3', categoria: 'Sub 15',
      titulo: 'Campeão', foto: 'img/campeao.webp' },
    { data: '10/12/2026', hora: '09:00', adversario: 'União Futsal', local: 'Ginásio Dom Bosco', campeonato: 'Copa Férias de Futsal Base', placar: '3 x 0', categoria: 'Sub 15' },
    { data: '10/12/2026', hora: '12:20', adversario: 'União Futsal', local: 'Ginásio Dom Bosco', campeonato: 'Copa Férias de Futsal Base', placar: '2 x 2', categoria: 'Sub 13' },
    { data: '10/12/2026', hora: '16:30', adversario: 'GP Academy', local: 'Ginásio Dom Bosco', campeonato: 'Copa Férias de Futsal Base', placar: '6 x 2', categoria: 'Sub 15' },
    { data: '11/12/2026', hora: '09:00', adversario: 'AGS Futsal', local: 'Ginásio Dom Bosco', campeonato: 'Copa Férias de Futsal Base', categoria: 'Sub 13' },
    { data: '11/12/2026', hora: '13:10', adversario: 'AGS Futsal', local: 'Ginásio Dom Bosco', campeonato: 'Copa Férias de Futsal Base', categoria: 'Sub 15' },
    { data: '11/12/2026', hora: '15:40', adversario: 'Alto Alegre', local: 'Ginásio Dom Bosco', campeonato: 'Copa Férias de Futsal Base', categoria: 'Sub 13' }
  ]
};
