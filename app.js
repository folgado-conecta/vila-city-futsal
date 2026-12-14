(function () {
  'use strict';
  var CFG = window.VILA || {};

  /* ---------- Abertura: ~4,5 s, dá pra pular (botão, toque, Esc ou Enter) ---------- */
  var intro = document.getElementById('intro');
  var feita = false;
  var camp = document.getElementById('campeao');
  var redes = document.getElementById('redes');
  function libera() {
    document.body.classList.remove('travado'); iniciaBola(); iniciaNoticias();
    if (redes) {
      redes.hidden = false;
      var cad = document.getElementById('cadastro');
      if (cad && 'IntersectionObserver' in window) {
        new IntersectionObserver(function (es) { redes.classList.toggle('some', es[0].isIntersecting); }, { threshold: 0.02 }).observe(cad);
      }
    }
  }
  var M = CFG.MANCHETE;
  /* ---------- Barra de notícias: troca a cada 5 s ---------- */
  var noticiasOn = false;
  function iniciaNoticias() {
    var box = document.getElementById('noticias'), tx = document.getElementById('not-texto'), N = CFG.NOTICIAS || [];
    if (noticiasOn || !box || !tx || !N.length) return;
    noticiasOn = true; box.hidden = false;
    var i = 0;
    function mostra() { tx.classList.remove('entra'); void tx.offsetWidth; tx.textContent = N[i].txt; tx.classList.add('entra'); }
    mostra();
    if (N.length > 1) setInterval(function () { i = (i + 1) % N.length; mostra(); }, 5000);
  }
  function jaViu() { try { return sessionStorage.getItem('vc-campeao') === (M && M.id); } catch (e) { return false; } }
  function marcaViu() { try { sessionStorage.setItem('vc-campeao', M.id); } catch (e) {} }
  function escM(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function montaManchete() {
    var box = document.getElementById('camp-conteudo');
    if (!box || !M) return false;
    var f = M.fotos || [];
    function foto(x, cls) { return x ? '<figure class="mf ' + cls + '"><img src="' + escM(x.src) + '" alt="' + escM(x.alt) + '">' + (x.cat ? '<figcaption>' + escM(x.cat) + '</figcaption>' : '') + '</figure>' : ''; }
    box.innerHTML =
      '<p class="camp-rotulo">' + escM(M.rotulo) + '</p>' +
      '<h2>' + escM(M.titulo) + '</h2>' +
      '<div class="mont' + (f.length === 2 ? ' dois' : '') + '">' + (f.length === 2 ? foto(f[0], 'mf-d') + foto(f[1], 'mf-d') : foto(f[0], 'mf-g') + foto(f[1], 'mf-p') + foto(f[2], 'mf-p')) + '</div>' +
      '<ul class="camp-res">' + (M.resumo || []).map(function (r) { return '<li><b>' + escM(r.cat) + '</b><span>' + escM(r.txt) + '</span><small>' + escM(r.det) + '</small></li>'; }).join('') + '</ul>' +
      '<button id="camp-entrar" type="button" class="btn principal">' + escM(M.botao || 'Entrar no site') + '</button>';
    return true;
  }
  if (!montaManchete()) camp = null;
  /* A tela de campeão já fica por baixo da abertura enquanto ela some, assim não aparece o site no meio. */
  function preparaCampeao() {
    if (!camp || jaViu()) return false;
    camp.style.transition = 'none';
    camp.hidden = false; camp.classList.add('ver');
    void camp.offsetWidth; camp.style.transition = '';
    return true;
  }
  function mostraCampeao(aberta) {
    if (!aberta) { libera(); return; }
    var b = document.getElementById('camp-entrar'); if (b) b.focus({ preventScroll: true });
  }
  function fechaCampeao() {
    if (!camp || camp.hidden) return;
    marcaViu(); camp.classList.remove('ver');
    setTimeout(function () { camp.hidden = true; libera(); }, 500);
  }
  if (camp) {
    document.getElementById('camp-entrar').addEventListener('click', fechaCampeao);
    window.addEventListener('keydown', function (e) { if (e.key === 'Escape') fechaCampeao(); });
  }
  function fim() {
    if (feita) return; feita = true;
    var aberta = preparaCampeao();
    intro.classList.add('fim');
    setTimeout(function () { intro.style.display = 'none'; mostraCampeao(aberta); }, 650);
  }
  document.getElementById('pular').addEventListener('click', fim);
  intro.addEventListener('click', fim);
  window.addEventListener('keydown', function (e) { if (e.key === 'Escape' || e.key === 'Enter') fim(); });
  setTimeout(fim, 4400);

  /* ---------- História: passos aparecem ao rolar ---------- */
  var passos = document.querySelectorAll('.passo');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('vivo'); io.unobserve(e.target); } });
    }, { threshold: .35 });
    passos.forEach(function (p) { io.observe(p); });
  } else { passos.forEach(function (p) { p.classList.add('vivo'); }); }

  /* ---------- Jogos e resultados: lê o CSV publicado da planilha ----------
     Colunas (linha 1 = títulos): data | hora | adversario | local | campeonato | placar | penaltis | categoria
     data dd/mm/aaaa. placar = gols do Vila City x gols do adversário (exemplo: 4 x 2), só depois do jogo.
     penaltis só quando houve disputa (exemplo: 4 x 3). categoria: Sub 15, Sub 13... */
  var MESES = ['JAN','FEV','MAR','ABR','MAI','JUN','JUL','AGO','SET','OUT','NOV','DEZ'];
  var CATS = CFG.CATEGORIAS || [];
  var ESCUDOS = CFG.ESCUDOS || {};
  function esc(s) { return String(s || '').replace(/[&<>"']/g, function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function chave(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').trim(); }
  function csv(t) {
    var linhas = [], l = [], c = '', q = false;
    for (var i = 0; i < t.length; i++) {
      var ch = t[i];
      if (q) { if (ch === '"') { if (t[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += ch; }
      else if (ch === '"') q = true;
      else if (ch === ',') { l.push(c); c = ''; }
      else if (ch === '\n') { l.push(c); linhas.push(l); l = []; c = ''; }
      else if (ch !== '\r') c += ch;
    }
    if (c || l.length) { l.push(c); linhas.push(l); }
    return linhas;
  }
  function baixa(url, ok, falha) {
    if (!url) { falha(); return; }
    fetch(url).then(function (r) { return r.text(); }).then(ok).catch(falha);
  }
  /* filtro de categoria: botões "Todas" + uma por categoria; chama aoMudar(categoria) ('' = todas) */
  function montaFiltro(el, aoMudar) {
    if (!el || !CATS.length) return;
    var ops = [''].concat(CATS);
    el.innerHTML = ops.map(function (c, i) { return '<button type="button" data-c="' + esc(c) + '" aria-pressed="' + (i === 0) + '">' + (c ? esc(c) : 'Todas') + '</button>'; }).join('');
    el.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      el.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      aoMudar(b.getAttribute('data-c'));
    });
  }
  var elProx = document.getElementById('proximo'), elRes = document.getElementById('lista-resultados'), elDep = document.getElementById('lista-jogos'),
      elResumo = document.getElementById('resumo'), tRes = document.getElementById('t-resultados'), tDep = document.getElementById('t-depois');
  function jogosVazio() {
    elProx.innerHTML = '<div class="vazio"><b>Em breve</b>Os próximos jogos e resultados aparecem aqui. Segue a gente no Instagram pra ver primeiro.</div>';
  }
  function par(p) { var m = /(\d+)\s*[xX×-]\s*(\d+)/.exec(p || ''); return m ? [+m[1], +m[2]] : null; }
  function resultado(p, pen) {
    var s = par(p);
    if (!s) return null;
    var tipo = s[0] > s[1] ? 'vitoria' : s[0] < s[1] ? 'derrota' : 'empate', pp = par(pen);
    if (tipo === 'empate' && pp && pp[0] !== pp[1]) tipo = pp[0] > pp[1] ? 'vitoria' : 'derrota';
    return { a: s[0], b: s[1], tipo: tipo, pen: pp };
  }
  function rival(j) { return esc(j.adv); }
  /* confronto: escudo do Vila City x escudo do rival (só quando temos o escudo do rival) */
  function confronto(j) {
    var src = ESCUDOS[chave(j.adv)], vc = CFG.LOGO_VC;
    if (!src || !vc) return '';
    return '<div class="confronto"><img class="e-vc" src="' + esc(vc) + '" alt="Vila City Futsal" loading="lazy"><span class="e-x">x</span><img class="e-rv" src="' + esc(src) + '" alt="' + esc(j.adv) + '" loading="lazy"></div>';
  }
  function tag(j) { return j.cat ? '<span class="tag-cat">' + esc(j.cat) + '</span> ' : ''; }
  function cartaoJogo(j, comResultado) {
    var det = [j.hora, j.local, j.camp].filter(Boolean).map(esc).join(' · ');
    var res = resultado(j.placar, j.penaltis), selo = '';
    if (comResultado) {
      selo = res ? '<span class="placar ' + res.tipo + '"><b>' + res.a + ' x ' + res.b + '</b> ' + ({vitoria:'Vitória',empate:'Empate',derrota:'Derrota'})[res.tipo] + '</span>' +
                   (res.pen ? '<span class="pen">' + res.pen[0] + ' x ' + res.pen[1] + ' nos pênaltis</span>' : '')
                 : '<span class="placar">Resultado em breve</span>';
    }
    var dia = ('0' + j.d.getDate()).slice(-2);
    if (j.foto) {
      return '<article class="jogo-final ' + (res ? res.tipo : '') + '"><img src="' + esc(j.foto) + '" alt="Elenco do Vila City" loading="lazy">' +
        '<div class="final-corpo">' + (j.titulo ? '<p class="final-selo">' + esc(j.titulo) + '</p> ' : '') + tag(j) + '<h3>Vila City x ' + rival(j) + '</h3><p>' +
        dia + ' ' + MESES[j.d.getMonth()] + ' · ' + det + '</p>' + selo + '</div></article>';
    }
    return '<article class="jogo ' + (res ? res.tipo : '') + '"><div class="jogo-dia"><b>' + dia + '</b><span>' + MESES[j.d.getMonth()] + '</span></div>' +
      '<div>' + tag(j) + confronto(j) + '<h3>Vila City x ' + rival(j) + '</h3><p>' + det + '</p>' + selo + '</div></article>';
  }
  function cartaoProximo(p, hoje) {
    var dias = Math.round((p.d - hoje) / 86400000);
    var quando = dias === 0 ? 'É hoje!' : dias === 1 ? 'É amanhã' : 'Faltam ' + dias + ' dias';
    var det = [p.hora, p.local, p.camp].filter(Boolean).map(esc).join(' · ');
    return '<div class="prox-card">' + (p.cat ? '<span class="tag-cat">' + esc(p.cat) + '</span>' : '') + '<p class="prox-rotulo">Próximo jogo</p><p class="prox-quando">' + quando + '</p>' + confronto(p) +
      '<h3>Vila City <span>x</span> ' + rival(p) + '</h3><p class="prox-data">' + ('0' + p.d.getDate()).slice(-2) + ' ' + MESES[p.d.getMonth()] + (det ? ' · ' + det : '') + '</p></div>';
  }
  function linhaJogo(o) {
    var p = String(o.data || '').trim().split('/');
    var d = new Date(+p[2], +p[1] - 1, +p[0]);
    var m = /(\d{1,2})\s*[:hH]\s*(\d{2})?/.exec(o.hora || ''), t = d.getTime() + (m ? (+m[1] * 60 + (+m[2] || 0)) * 60000 : 0);
    return { d: d, t: t, hora: (o.hora || '').trim(), adv: (o.adversario || '').trim(), local: (o.local || '').trim(), cat: (o.categoria || '').trim(),
             camp: (o.campeonato || '').trim(), placar: (o.placar || '').trim(), penaltis: (o.penaltis || '').trim(), titulo: o.titulo || '', foto: o.foto || '' };
  }
  var JOGOS = [], catJogos = '';
  function desenhaJogos() {
    var hoje = new Date(); hoje.setHours(0, 0, 0, 0);
    var lista = JOGOS.filter(function (j) { return !catJogos || chave(j.cat) === chave(catJogos); });
    var futuros = lista.filter(function (j) { return j.d >= hoje && !resultado(j.placar, j.penaltis); }).sort(function (a, b) { return a.t - b.t; });
    var passados = lista.filter(function (j) { return j.d < hoje || resultado(j.placar, j.penaltis); }).sort(function (a, b) { return b.t - a.t; });
    elProx.innerHTML = ''; elDep.innerHTML = ''; elRes.innerHTML = ''; elResumo.innerHTML = ''; tRes.hidden = true; tDep.hidden = true;
    if (!futuros.length && !passados.length) {
      elProx.innerHTML = '<div class="vazio"><b>Sem jogos</b>' + (catJogos ? 'Ainda não tem jogo do ' + esc(catJogos) + ' marcado.' : 'Os jogos aparecem aqui.') + '</div>';
      return;
    }
    var destaques = [];
    if (futuros.length) {
      if (!catJogos && CATS.length > 1) {
        /* em "Todas": o próximo jogo de cada categoria */
        CATS.concat(['']).forEach(function (c) {
          var j = futuros.filter(function (x) { return chave(x.cat) === chave(c); })[0];
          if (j) destaques.push(j);
        });
        destaques.sort(function (a, b) { return a.t - b.t; });
      } else { destaques.push(futuros[0]); }
      elProx.innerHTML = destaques.map(function (p) { return cartaoProximo(p, hoje); }).join('');
      var depois = futuros.filter(function (j) { return destaques.indexOf(j) < 0; }).slice(0, 6);
      if (depois.length) { tDep.hidden = false; elDep.innerHTML = depois.map(function (j) { return cartaoJogo(j, false); }).join(''); }
    } else {
      elProx.innerHTML = '<div class="vazio"><b>Sem jogo marcado</b>O próximo jogo aparece aqui assim que for marcado.</div>';
    }
    if (passados.length) {
      var v = 0, e = 0, d2 = 0;
      passados.forEach(function (j) { var r = resultado(j.placar, j.penaltis); if (r) { if (r.tipo === 'vitoria') v++; else if (r.tipo === 'empate') e++; else d2++; } });
      if (v + e + d2) elResumo.innerHTML = '<span class="chip vitoria"><b>' + v + '</b> ' + (v === 1 ? 'vitória' : 'vitórias') + '</span><span class="chip empate"><b>' + e + '</b> ' + (e === 1 ? 'empate' : 'empates') + '</span><span class="chip derrota"><b>' + d2 + '</b> ' + (d2 === 1 ? 'derrota' : 'derrotas') + '</span>';
      tRes.hidden = false;
      elRes.innerHTML = passados.slice(0, 8).map(function (j) { return cartaoJogo(j, true); }).join('');
    }
  }
  function carregaJogos(texto) {
    JOGOS = csv(texto).slice(1).filter(function (r) { return r[0] && r[2]; }).map(function (r) {
      return linhaJogo({ data: r[0], hora: r[1], adversario: r[2], local: r[3], campeonato: r[4], placar: r[5], penaltis: r[6], categoria: r[7] });
    }).filter(function (j) { return !isNaN(j.d); });
    (CFG.JOGOS_FIXOS || []).forEach(function (f) {
      var x = linhaJogo(f);
      var igual = JOGOS.some(function (j) { return j.d.getTime() === x.d.getTime() && j.adv.toLowerCase() === x.adv.toLowerCase() && chave(j.cat) === chave(x.cat); });
      if (!igual && !isNaN(x.d)) JOGOS.push(x);
    });
    if (!JOGOS.length) { jogosVazio(); return; }
    desenhaJogos();
  }
  montaFiltro(document.getElementById('filtro-jogos'), function (c) { catJogos = c; desenhaJogos(); });
  baixa(CFG.JOGOS_CSV, carregaJogos, function () { if ((CFG.JOGOS_FIXOS || []).length) carregaJogos('data,hora,adversario\n'); else jogosVazio(); });

  /* ---------- Cadastro: abre o WhatsApp da equipe com a mensagem pronta ---------- */
  var form = document.getElementById('form');
  var status = document.getElementById('status');
  var botao = document.getElementById('enviar');
  function msg(t, tipo) { status.textContent = t; status.className = 'status ' + (tipo || ''); }
  function textoZap(f) {
    function v(k) { return (f[k].value || '').trim(); }
    return 'Oi! Quero entrar no Vila City Futsal.\n\n' +
      'Nome do atleta: ' + v('nome') + '\n' +
      'Idade: ' + v('idade') + '\n' +
      'Posição: ' + v('posicao') + '\n' +
      'Equipes por onde passou: ' + (v('equipes') || 'nenhuma por enquanto') + '\n' +
      'Contato (WhatsApp): ' + v('contato') + '\n' +
      'Pai, mãe ou responsável: ' + v('responsavel') + '\n\n' +
      'Sou o responsável (ou o atleta é maior de idade) e concordo que a equipe use esses dados só pra entrar em contato sobre a vaga.';
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (form.site && form.site.value) return; /* campo escondido anti-robô */
    var ok = true;
    form.querySelectorAll('.campo').forEach(function (c) {
      var i = c.querySelector('input,select,textarea');
      var vazioReq = i.required && !i.value.trim();
      c.classList.toggle('erro', vazioReq); if (vazioReq) ok = false;
    });
    if (!form.confirmo.checked) { ok = false; }
    if (!ok) { msg('Falta preencher alguma coisa. Confere os campos e a caixinha de confirmação.', 'erro'); return; }
    var url = 'https://wa.me/' + (CFG.WHATSAPP || '5585999777039') + '?text=' + encodeURIComponent(textoZap(form));
    msg('Abrindo o WhatsApp da equipe. É só apertar enviar lá.', 'ok');
    status.insertAdjacentHTML('beforeend', ' <a class="link-zap" href="' + url + '" target="_blank" rel="noopener">Se não abriu, toca aqui.</a>');
    var w = window.open(url, '_blank', 'noopener');
    if (!w) { window.location.href = url; }
  });

  /* ---------- 3D leve: inclina o brasão e a carta com o dedo, o mouse ou o giro do celular ---------- */
  var reduz = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function inclina(alvo, area, gy, gx) {
    if (!alvo || reduz) return;
    var visivel = true, ultimo = 0;
    function aplica(x, y) {
      x = Math.max(-1, Math.min(1, x)); y = Math.max(-1, Math.min(1, y));
      alvo.style.transform = 'rotateY(' + (x * gy) + 'deg) rotateX(' + (-y * gx) + 'deg)';
      alvo.style.setProperty('--bx', (120 - (x + 1) * 80) + '%');
    }
    function pt(e) {
      var r = area.getBoundingClientRect();
      ultimo = Date.now();
      aplica(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1);
    }
    area.addEventListener('pointermove', pt);
    area.addEventListener('pointerdown', pt);
    area.addEventListener('pointerleave', function () { aplica(0, 0); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { visivel = es[0].isIntersecting; }).observe(area);
    }
    if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission !== 'function') {
      window.addEventListener('deviceorientation', function (e) {
        if (!visivel || e.gamma == null || Date.now() - ultimo < 1500) return;
        aplica(e.gamma / 28, (e.beta - 40) / 28);
      });
    }
  }
  inclina(document.getElementById('e3d'), document.getElementById('arena'), 30, 22);
  inclina(document.getElementById('carta3d'), document.getElementById('carta-area'), 24, 18);

  /* ---------- Carta de atleta ao vivo (fica só na tela, nada é enviado) ---------- */
  var cNome = document.getElementById('c-nome'), cIdade = document.getElementById('c-idade'), cPos = document.getElementById('c-pos');
  function carta() {
    var n = form.nome.value.trim(), i = form.idade.value.trim(), p = form.posicao.value;
    cNome.textContent = n || 'Seu nome'; cNome.classList.toggle('vazio-c', !n);
    cIdade.textContent = i ? i + (i === '1' ? ' ano' : ' anos') : 'Sua idade'; cIdade.classList.toggle('vazio-c', !i);
    cPos.textContent = p || 'Posição'; cPos.classList.toggle('vazio-c', !p);
  }
  ['nome', 'idade', 'posicao'].forEach(function (k) {
    form[k].addEventListener('input', carta); form[k].addEventListener('change', carta);
  });
  form.addEventListener('reset', function () { setTimeout(carta, 0); });
  carta();

  /* ---------- Bola de futsal 3D que acompanha a rolagem ----------
     Desenhada por cálculo (gomos de bola de verdade), sem imagem. O three.js só carrega
     depois da abertura e só em aparelho que aguenta. Toque na bola = chute. */
  var bolaIniciada = false;
  function iniciaBola() {
    if (bolaIniciada) return; bolaIniciada = true;
    var caixa = document.getElementById('bola-fixa'), cv = document.getElementById('bola');
    try {
      var t = document.createElement('canvas');
      if (!(t.getContext('webgl2') || t.getContext('webgl'))) return;
    } catch (e) { return; }
    if (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) return;
    var s = document.createElement('script');
    s.src = 'lib/three.min.js';
    s.onload = function () { try { montaBola(cv, caixa); } catch (e) { caixa.hidden = true; } };
    document.head.appendChild(s);
  }
  function montaBola(cv, caixa) {
    var THREE = window.THREE, PHI = (1 + Math.sqrt(5)) / 2;
    var r = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: true });
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2.5));
    r.setSize(88, 88, false);
    var cena = new THREE.Scene();
    var cam = new THREE.PerspectiveCamera(26, 1, .1, 50); cam.position.set(0, 0, 5);
    /* centros dos gomos: 12 pentágonos (vértices do icosaedro) e 20 hexágonos (faces dele) */
    var C = [], i, a, b;
    [[0, 1, PHI], [0, 1, -PHI], [0, -1, PHI], [0, -1, -PHI]].forEach(function (v) { C.push(new THREE.Vector3(v[0], v[1], v[2]).normalize()); });
    [[1, PHI, 0], [1, -PHI, 0], [-1, PHI, 0], [-1, -PHI, 0]].forEach(function (v) { C.push(new THREE.Vector3(v[0], v[1], v[2]).normalize()); });
    [[PHI, 0, 1], [-PHI, 0, 1], [PHI, 0, -1], [-PHI, 0, -1]].forEach(function (v) { C.push(new THREE.Vector3(v[0], v[1], v[2]).normalize()); });
    for (a = -1; a <= 1; a += 2) for (b = -1; b <= 1; b += 2) for (i = -1; i <= 1; i += 2) C.push(new THREE.Vector3(a, b, i).normalize());
    [[0, 1 / PHI, PHI], [1 / PHI, PHI, 0], [PHI, 0, 1 / PHI]].forEach(function (v) {
      for (var sa = -1; sa <= 1; sa += 2) for (var sb = -1; sb <= 1; sb += 2) {
        var p = v.slice(), k = 0; for (var q = 0; q < 3; q++) if (p[q] !== 0) { p[q] *= (k++ ? sb : sa); }
        C.push(new THREE.Vector3(p[0], p[1], p[2]).normalize());
      }
    });
    var mat = new THREE.ShaderMaterial({
      uniforms: { uC: { value: C } },
      vertexShader: 'varying vec3 vO; varying vec3 vN; varying vec3 vV;' +
        'void main(){ vO = normalize(position); vN = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position,1.0); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'uniform vec3 uC[32]; varying vec3 vO; varying vec3 vN; varying vec3 vV;' +
        'void main(){' +
        ' vec3 n = normalize(vO); float d1 = -2.0, d2 = -2.0; int id = 0;' +
        ' for (int k = 0; k < 32; k++){ float d = dot(n, uC[k]) - ((k < 12) ? 0.03 : 0.0); if (d > d1){ d2 = d1; d1 = d; id = k; } else if (d > d2){ d2 = d; } }' +
        ' float e = d1 - d2; float w = fwidth(e) * 0.9;' +
        ' float costura = 1.0 - smoothstep(0.004, 0.004 + w + 0.006, e);' +
        ' vec3 branco = vec3(0.96, 0.96, 0.97); vec3 vermelho = vec3(0.86, 0.07, 0.11);' +
        ' vec3 base = (id < 12) ? vermelho : branco;' +
        ' base = mix(base, vec3(0.08, 0.07, 0.08), costura * 0.92);' +
        ' vec3 N = normalize(vN); vec3 L = normalize(vec3(-0.5, 0.7, 0.8));' +
        ' float dif = max(dot(N, L), 0.0); float amb = 0.42;' +
        ' vec3 H = normalize(L + normalize(vV)); float esp = pow(max(dot(N, H), 0.0), 42.0) * 0.55;' +
        ' float borda = pow(1.0 - max(dot(N, normalize(vV)), 0.0), 3.0) * 0.18;' +
        ' vec3 cor = base * (amb + dif * 0.78) + vec3(esp) + vec3(borda);' +
        ' gl_FragColor = vec4(cor, 1.0); }'
    });
    var bola = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 48), mat);
    bola.rotation.set(.3, -.4, 0);
    cena.add(bola);

    var dica = document.getElementById('bola-dica');
    var alt = 0, vy = 0, giroX = 0, giroY = .01, scrollAnt = window.scrollY, rodando = false, escondida = false;
    function quadro() {
      var dy = window.scrollY - scrollAnt; scrollAnt = window.scrollY;
      giroX += (dy * .012 - giroX) * .25;               /* rola junto com a página */
      giroY += (.006 - giroY) * .04;
      vy -= .9; alt += vy;                               /* chute: pulo com gravidade, em pixels */
      if (alt < 0) { alt = 0; vy = Math.abs(vy) > 3 ? -vy * .5 : 0; }
      bola.rotation.x += giroX; bola.rotation.y += giroY;
      caixa.style.transform = 'translateY(' + (-alt) + 'px)';
      r.render(cena, cam);
      var parada = alt === 0 && vy === 0 && Math.abs(giroX) < .0008 && Math.abs(giroY - .006) < .0006;
      if (document.hidden || escondida || parada) { rodando = false; return; }
      requestAnimationFrame(quadro);
    }
    function liga() { if (!rodando) { rodando = true; requestAnimationFrame(quadro); } }
    window.addEventListener('scroll', liga, { passive: true });
    document.addEventListener('visibilitychange', function () { if (!document.hidden) liga(); });
    cv.addEventListener('click', function () {
      vy = 17; giroY = .22; giroX = .1; liga();
      if (dica) dica.classList.remove('ver');
    });
    /* some na seção do cadastro pra não cobrir campo nem botão; volta no rodapé */
    var cad = document.getElementById('cadastro');
    if ('IntersectionObserver' in window && cad) {
      new IntersectionObserver(function (es) {
        escondida = es[0].isIntersecting;
        caixa.classList.toggle('some', escondida);
        if (!escondida) liga();
      }, { threshold: 0.02 }).observe(cad);
    }
    caixa.hidden = false;
    liga();
    if (dica) {
      setTimeout(function () { dica.classList.add('ver'); }, 900);
      setTimeout(function () { dica.classList.remove('ver'); }, 6000);
    }
  }

  /* chips de títulos na capa (mesma lista do carrossel, o mais novo primeiro) */
  (function () {
    var box = document.getElementById('capa-titulos'), T = CFG.TITULOS || [];
    if (!box || !T.length) return;
    box.innerHTML = '<span class="ct-rot">' + T.length + (T.length === 1 ? ' título' : ' títulos') + '</span>' +
      T.map(function (t) { return '<span class="ct"><b>' + esc(t.ano) + '</b>' + esc(t.curto || t.competicao) + (t.categoria ? ' ' + esc(t.categoria) : '') + '</span>'; }).join('');
    box.hidden = false;
  })();

  /* ---------- Títulos: carrossel ---------- */
  (function () {
    var el = document.getElementById('titulos-corpo'), T = CFG.TITULOS || [];
    var sec = document.getElementById('titulos');
    if (!el || !T.length) { if (sec) sec.hidden = true; var lk = document.querySelector('.topo nav a[href="#titulos"]'); if (lk) lk.hidden = true; return; }
    el.innerHTML = T.map(function (t, i) {
      return '<article class="tit-slide" aria-label="' + (i + 1) + ' de ' + T.length + '">' +
        (t.foto ? '<div class="tit-img"><img src="' + esc(t.foto) + '" alt="' + esc(t.alt || t.competicao) + '"></div>' : '') +
        '<p class="tit-selo">Campeão ' + esc(t.ano) + '</p><h3>' + esc(t.competicao) + '</h3>' +
        (t.categoria ? '<span class="tit-cat">' + esc(t.categoria) + '</span>' : '') + (t.detalhe ? '<p class="tit-det">' + esc(t.detalhe) + '</p>' : '') + '</article>';
    }).join('');
    var s = document.getElementById('titulos-sub');
    if (s) s.textContent = T.length + (T.length === 1 ? ' título' : ' títulos') + ' conquistados pelo Vila City.';
    var slides = el.children, pontos = document.getElementById('tit-pontos'), atual = 0;
    pontos.innerHTML = T.map(function (_, i) { return '<i' + (i === 0 ? ' class="on"' : '') + '></i>'; }).join('');
    function vai(i) {
      i = Math.max(0, Math.min(T.length - 1, i));
      var sl = slides[i]; el.scrollTo({ left: sl.offsetLeft - (el.clientWidth - sl.clientWidth) / 2, behavior: 'smooth' });
    }
    function acha() {
      var c = el.scrollLeft + el.clientWidth / 2, melhor = 0, d = 1e9;
      for (var i = 0; i < slides.length; i++) { var m = Math.abs(slides[i].offsetLeft + slides[i].clientWidth / 2 - c); if (m < d) { d = m; melhor = i; } }
      if (melhor !== atual) { atual = melhor; Array.prototype.forEach.call(pontos.children, function (p, k) { p.className = k === atual ? 'on' : ''; }); }
    }
    el.addEventListener('scroll', function () { window.requestAnimationFrame(acha); }, { passive: true });
    document.getElementById('tit-ant').addEventListener('click', function () { vai(atual - 1); });
    document.getElementById('tit-prox').addEventListener('click', function () { vai(atual + 1); });
    el.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') { vai(atual + 1); e.preventDefault(); } if (e.key === 'ArrowLeft') { vai(atual - 1); e.preventDefault(); } });
    /* rola sozinho: avanca a cada 3,5 s, volta ao comeco no fim, para quando a pessoa mexe e quando sai da tela */
    var visivel = false, pausaAte = 0, reduz = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    function pausa(ms) { pausaAte = Date.now() + ms; }
    ['touchstart', 'pointerdown', 'wheel', 'keydown', 'focusin'].forEach(function (ev) { el.addEventListener(ev, function () { pausa(9000); }, { passive: true }); });
    document.getElementById('tit-ant').addEventListener('click', function () { pausa(9000); });
    document.getElementById('tit-prox').addEventListener('click', function () { pausa(9000); });
    el.addEventListener('mouseenter', function () { pausaAte = Infinity; });
    el.addEventListener('mouseleave', function () { pausa(1500); });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visivel = es[0].isIntersecting; }, { threshold: 0.35 }).observe(sec); else visivel = true;
    if (!reduz && T.length > 1) setInterval(function () {
      if (!visivel || document.hidden || Date.now() < pausaAte) return;
      vai(atual + 1 >= T.length ? 0 : atual + 1);
    }, 3500);
    window.addEventListener('load', function () { var sl = slides[0]; el.scrollLeft = sl.offsetLeft - (el.clientWidth - sl.clientWidth) / 2; });
  })();
})();
