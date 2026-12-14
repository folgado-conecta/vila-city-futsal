// Ligações do site. Passo a passo no LEIA-ME.md.
window.VILA = {
  // WhatsApp da equipe, só números, com 55 e DDD. Recebe os cadastros.
  WHATSAPP: '5585999777039',
  // CSV publicado da planilha de jogos (Arquivo > Compartilhar > Publicar na Web > CSV).
  JOGOS_CSV: '',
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
  // Manchete da abertura. Para trocar: novas fotos em img/ (manchete-1, 2, 3), novo texto aqui e um novo "id".
  MANCHETE: {
    id: 'copa-ferias-campeoes',
    rotulo: 'Copa Férias de Futsal Base · 12 de dezembro',
    titulo: 'Dois campeões na Copa Férias',
    resumo: [
      { cat: 'Sub 15', txt: 'Campeão', det: 'Final: 3 x 0 Alto Alegre' },
      { cat: 'Sub 13', txt: 'Campeão', det: 'Final: 3 x 0 União Futsal' }
    ],
    fotos: [
      { src: 'img/manchete-1.webp', cat: 'Sub 15', alt: 'Elenco do Vila City Sub 15, campeão da Copa Férias de Futsal Base' },
      { src: 'img/manchete-2.webp', cat: 'Sub 13', alt: 'Elenco do Vila City Sub 13, campeão da Copa Férias de Futsal Base' }
    ],
    botao: 'Entrar no site'
  },
  // Barra de notícias do topo, passam uma de cada vez. Troque o texto a cada novidade.
  NOTICIAS: [
    { txt: 'Sub 15 é campeão da Copa Férias de Futsal Base: 3 x 0 no Alto Alegre na final' },
    { txt: 'Sub 13 é campeão da Copa Férias de Futsal Base: 3 x 0 no União Futsal na final' }
  ],
  // Títulos do time (o mais novo primeiro). Para somar um: nova foto em img/ e uma linha aqui.
  TITULOS: [
    { ano: '2026', curto: 'Copa Férias', competicao: 'Copa Férias de Futsal Base', categoria: 'Sub 15', detalhe: 'Final: 3 x 0 Alto Alegre', foto: 'img/trofeu-copa-ferias-sub15.webp', alt: 'Troféu de campeão da Copa Férias de Futsal Base, Sub 15, 2026' },
    { ano: '2026', curto: 'Copa Férias', competicao: 'Copa Férias de Futsal Base', categoria: 'Sub 13', detalhe: 'Final: 3 x 0 União Futsal', foto: 'img/trofeu-copa-ferias-sub13.webp', alt: 'Troféu de campeão da Copa Férias de Futsal Base, Sub 13, 2026' },
    { ano: '2026', curto: 'Liga Ceará', competicao: 'Liga Ceará Social de Futsal', categoria: 'Sub 15', detalhe: 'Final: 1 x 1 com o Instituto Cumbuco Bom de Bola e 4 x 3 nos pênaltis', foto: 'img/trofeu-liga-ceara-sub15.webp', alt: 'Troféu de campeão da Liga Ceará Social de Futsal, Sub 15, 2026' },
    { ano: '2025', curto: 'Copa XV', competicao: 'Copa XV de Novembro', categoria: 'Sub 15', foto: 'img/trofeu-copa-xv-2025.webp', alt: 'Troféu de campeão da Copa XV de Novembro, Sub 15, 2025' },
    { ano: '2023', curto: 'Copa XV', competicao: 'Copa XV de Novembro', categoria: 'Sub 15', foto: 'img/trofeu-copa-xv-2023.webp', alt: 'Troféu de campeão da Copa XV de Novembro, Sub 15, 2023' }
  ],
  // Jogos que já ficam no site, sem depender da planilha (dados passados pelo cliente).
  JOGOS_FIXOS: [
    { data: '28/11/2026', hora: '08:30', adversario: 'Instituto Cumbuco Bom de Bola', local: 'Ginásio Piamarta',
      campeonato: 'Final da Liga Ceará Sub-15', placar: '1 x 1', penaltis: '4 x 3', categoria: 'Sub 15',
      titulo: 'Campeão', foto: 'img/campeao.webp' },
    { data: '10/12/2026', hora: '09:00', adversario: 'União Futsal', local: 'Ginásio Dom Bosco', campeonato: 'Copa Férias de Futsal Base', placar: '3 x 0', categoria: 'Sub 15' },
    { data: '10/12/2026', hora: '12:20', adversario: 'União Futsal', local: 'Ginásio Dom Bosco', campeonato: 'Copa Férias de Futsal Base', placar: '2 x 2', categoria: 'Sub 13' },
    { data: '10/12/2026', hora: '16:30', adversario: 'GP Academy', local: 'Ginásio Dom Bosco', campeonato: 'Copa Férias de Futsal Base', placar: '6 x 2', categoria: 'Sub 15' },
    { data: '11/12/2026', hora: '09:00', adversario: 'AGS Futsal', local: 'Ginásio Dom Bosco', campeonato: 'Copa Férias de Futsal Base', placar: '3 x 0', categoria: 'Sub 13' },
    { data: '11/12/2026', hora: '13:10', adversario: 'Alto Alegre', local: 'Ginásio Dom Bosco', campeonato: 'Copa Férias de Futsal Base', placar: '6 x 2', categoria: 'Sub 15' },
    { data: '11/12/2026', hora: '15:40', adversario: 'Alto Alegre', local: 'Ginásio Dom Bosco', campeonato: 'Copa Férias de Futsal Base', placar: '7 x 0', categoria: 'Sub 13' },
    { data: '12/12/2026', adversario: 'Alto Alegre', campeonato: 'Final da Copa Férias de Futsal Base', placar: '3 x 0', categoria: 'Sub 15', titulo: 'Campeão', foto: 'img/final-sub15.webp' },
    { data: '12/12/2026', adversario: 'União Futsal', campeonato: 'Final da Copa Férias de Futsal Base', placar: '3 x 0', categoria: 'Sub 13', titulo: 'Campeão', foto: 'img/final-sub13.webp' },
    { data: '12/12/2026', adversario: 'GP Academy', campeonato: 'Semifinal da Copa Férias de Futsal Base', placar: '8 x 2', categoria: 'Sub 13' }
  ]
};
