// Teste de tela da "Intensidade em degraus" (app do aluno e painel), com o Supabase simulado em memória
// e um frequencímetro Bluetooth falso. Não toca no banco de verdade.
// Uso: npm pack @supabase/supabase-js@2.45.4 && tar -xzf supabase-supabase-js-2.45.4.tgz
//      node scripts/testes/intensidade.js site PASTA_DOS_PRINTS package/dist/umd/supabase.js
// Precisa do Playwright com o Chromium.
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const SITE = process.argv[2], OUT = process.argv[3], LIB = process.argv[4];
const tipos = { '.html':'text/html; charset=utf-8', '.js':'text/javascript', '.svg':'image/svg+xml', '.png':'image/png', '.json':'application/json', '.webmanifest':'application/json' };
const srv = http.createServer((q, r) => { let f = path.join(SITE, decodeURIComponent(q.url.split('?')[0])); if (!path.extname(f)) f += '.html';
  fs.readFile(f, (e, d) => { if (e){ r.writeHead(404); return r.end(); } r.writeHead(200, {'content-type': tipos[path.extname(f)] || 'application/octet-stream'}); r.end(d); }); });
const UID = '00000000-0000-0000-0000-000000000001';
const hoje = new Date(Date.now() - 3*3600e3).toISOString().slice(0,10);
const nasc = (parseInt(hoje.slice(0,4)) - 40) + '-01-01';   // 40 anos: máxima 180 bpm com 220 − idade
function banco(){ return { aluno: { user_id: UID, nome: 'Aluna Teste', email: 'teste@example.com', nascimento: nasc, local_padrao: 'academia', dias_semana: 3, minutos: 30, degrau: 1, ciclo: 1, inicio_ciclo: hoje, situacao: 'ativo', plano: 'online', equipamentos_casa: [], compartilha_local: false, usa_frequencimetro: false },
  faixas: { chave: 'padrao', formula: '220-idade', limites: [60,70,80,90], nomes: ['Leve','Moderado','Forte','Muito forte','Máximo'], aprovado_em: null }, papel: null, sessoes: [], seq: 0, chamadas: [] }; }
const modelo = l => ({ id: 7, degrau: 1, ciclo: 1, local: l, treino: 'A', semana: 1, versao: 1, aprovado_em: '2026-12-01', finalizador: null, itens: [{ ex: 'agachamento', series: 2, reps: '10', descanso: '60s' }, { ex: 'flexao', series: 2, reps: '8', descanso: '60s' }] });
function gatilho(db, s){ if (!db.aluno.usa_frequencimetro){ s.fc_media = null; s.fc_max = null; s.fc_faixas = null; } }
async function simular(page, db){
  await page.route('**/cdn.jsdelivr.net/**', r => r.fulfill({ status: 200, contentType: 'text/javascript', body: fs.readFileSync(LIB) }));
  await page.route('**/fonts.g*/**', r => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
  await page.route('**/qfqfohsjrjvowryovldz.supabase.co/**', async route => {
    const rq = route.request(), u = new URL(rq.url()), m = rq.method(), p = u.pathname;
    const corpo = rq.postData() ? JSON.parse(rq.postData()) : null;
    const ok = (d, st=200) => route.fulfill({ status: st, contentType: 'application/json', headers: {'access-control-allow-origin':'*'}, body: JSON.stringify(d) });
    if (m === 'OPTIONS') return route.fulfill({ status: 204, headers: {'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'} });
    if (m !== 'GET') db.chamadas.push({ m, p: p + u.search, corpo });
    if (p.startsWith('/auth/v1/')) return ok({ id: UID, email: 'teste@example.com' });
    if (p === '/rest/v1/alunos'){ if (m === 'GET') return ok([db.aluno]);
      if (m === 'PATCH'){ const antes = db.aluno.usa_frequencimetro; Object.assign(db.aluno, corpo);
        if (antes && !db.aluno.usa_frequencimetro) db.sessoes.forEach(s => { s.fc_media = s.fc_max = s.fc_faixas = null; }); return ok(null, 204); } }
    if (p === '/rest/v1/rpc/fn_aluno_acesso') return ok({ liberado: true, cortesia: true });
    if (p === '/rest/v1/rpc/fn_meu_papel') return ok(db.papel);
    if (p === '/rest/v1/rpc/fn_faixas_aprovar'){ db.faixas.aprovado_em = corpo.p_aprovar ? '2026-12-02T12:00:00Z' : null; return ok(null, 204); }
    if (p === '/rest/v1/rpc/fn_faixas_salvar'){ db.faixas.formula = corpo.p_formula; db.faixas.limites = corpo.p_limites; db.faixas.aprovado_em = null; return ok(null, 204); }
    if (p === '/rest/v1/rpc/fn_painel_resumo') return ok({ total: 0, hoje: 0, desafio: 0, com_whatsapp: 0, por_dia: [{ dia: '2026-12-01', n: 0 }], por_origem: [], por_local: {}, por_objetivo: {}, por_status: {} });
    if (p.startsWith('/rest/v1/rpc/')) return ok(/receita/.test(p) ? {} : []);
    if (p === '/rest/v1/faixas_intensidade') return ok((db.faixas.aprovado_em || db.papel) ? [db.faixas] : []);
    if (p === '/rest/v1/exercicios') return ok([{ codigo: 'agachamento', nome: 'Agachamento' }, { codigo: 'flexao', nome: 'Flexão' }]);
    if (p === '/rest/v1/modelos_treino') return ok(db.papel ? [] : [modelo((u.searchParams.get('local')||'').replace('eq.',''))]);
    if (p === '/rest/v1/sessoes'){
      if (m === 'GET'){ let r = db.sessoes.slice(); const d = u.searchParams.get('data'); if (d && d.startsWith('eq.')) r = r.filter(s => s.data === d.slice(3)); if (u.searchParams.get('lat') === 'not.is.null') r = []; return ok(r); }
      if (m === 'POST'){ let s = db.sessoes.find(x => x.data === corpo.data); if (!s){ s = { id: ++db.seq, lat: null, lon: null, lugar: null, fc_media: null, fc_max: null, fc_faixas: null }; db.sessoes.push(s); } Object.assign(s, corpo); gatilho(db, s); return ok(null, 201); } }
    return ok([]);
  });
}
// Frequencímetro falso: manda o batimento de window.__bpm 5 vezes por segundo, no formato do perfil Heart Rate.
function bluetoothFalso(){
  window.__bpm = 150; window.__pedidos = 0;
  const ch = new EventTarget(); let iv = null;
  ch.startNotifications = async () => { iv = setInterval(() => { const b = window.__bpm; const dv = b > 255 ? new DataView(new Uint8Array([1, b & 255, b >> 8]).buffer) : new DataView(new Uint8Array([0, b]).buffer);
    Object.defineProperty(ch, 'value', { value: dv, configurable: true }); ch.dispatchEvent(new Event('characteristicvaluechanged')); }, 200); return ch; };
  const dev = new EventTarget(); dev.gatt = { connected: false, connect: async () => { dev.gatt.connected = true; return { getPrimaryService: async () => ({ getCharacteristic: async () => ch }) }; },
    disconnect: () => { dev.gatt.connected = false; clearInterval(iv); dev.dispatchEvent(new Event('gattserverdisconnected')); } };
  window.__dev = dev;
  Object.defineProperty(navigator, 'bluetooth', { value: { requestDevice: async (o) => { window.__pedidos++; window.__filtro = JSON.stringify(o); return dev; } }, configurable: true });
}
const res = []; const confere = (nome, cond, det) => { res.push((cond ? 'OK   ' : 'FALHA ') + nome + (det ? ' · ' + det : '')); if (!cond) process.exitCode = 1; };
async function sessao(browser, base, db, opc){
  opc = opc || {};
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const page = await ctx.newPage(); const erros = []; page.on('pageerror', e => erros.push(e.message)); page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|ERR_/.test(m.text())) erros.push(m.text()); });
  page.on('dialog', d => d.accept());
  await simular(page, db);
  if (opc.semBluetooth) await page.addInitScript(() => { Object.defineProperty(navigator, 'bluetooth', { value: undefined, configurable: true }); }); else await page.addInitScript(bluetoothFalso);
  await page.addInitScript(([uid]) => { localStorage.setItem('sb-qfqfohsjrjvowryovldz-auth-token', JSON.stringify({ access_token: 'x.y.z', refresh_token: 'r', token_type: 'bearer', expires_in: 3600, expires_at: Math.floor(Date.now()/1000) + 36000, user: { id: uid, email: 'teste@example.com', aud: 'authenticated', role: 'authenticated' } })); }, [UID]);
  await page.goto(base + (opc.pagina || '/app')); await page.waitForSelector(opc.espera || '#concluir, #b-corrigir', { timeout: 15000 });
  return { ctx, page, erros };
}
async function concluir(page){ await page.click('.esf button[data-e="7"]'); await page.click('#concluir'); await page.waitForSelector('#b-corrigir', { timeout: 15000 }); }
const acesos = (page, sel) => page.locator(sel + ' .degs i.on').count();
(async () => {
  await new Promise(r => srv.listen(0, '127.0.0.1', r)); const base = 'http://127.0.0.1:' + srv.address().port;
  const browser = await chromium.launch();

  // 1) Desligado: nada de frequencímetro; o treino feito mostra o esforço em degraus
  let db = banco(); let t = await sessao(browser, base, db);
  confere('1 desligado: sem cartão de intensidade no treino', (await t.page.locator('#fc-card').count()) === 0);
  await concluir(t.page);
  confere('1 desligado: o envio não leva batimento', !db.chamadas.some(c => c.corpo && 'fc_media' in c.corpo));
  confere('1 treino feito: esforço 7 acende 4 degraus', (await t.page.locator('text=Esforço do treino').count()) === 1 && (await acesos(t.page, '#tela')) === 4);
  await t.page.screenshot({ path: OUT + '/1-esforco-em-degraus.png', fullPage: true });
  await t.page.click('#tabs button[data-t="conta"]'); await t.page.waitForSelector('#cb-fc');
  confere('2 Conta: caixa desmarcada', !(await t.page.isChecked('#cb-fc')));
  await t.page.check('#cb-fc'); await t.page.waitForFunction(() => /Ligado/.test(document.querySelector('#m-fc').textContent));
  confere('2 ligar: gravou usa_frequencimetro = true', db.aluno.usa_frequencimetro === true);
  await t.page.screenshot({ path: OUT + '/2-conta.png', fullPage: true });
  confere('sem erros de script (sessão 1)', t.erros.length === 0, t.erros.join(' | ')); await t.ctx.close();

  // 2) Ligado, faixas AINDA NÃO aprovadas: só o batimento
  db.sessoes = []; db.chamadas = []; t = await sessao(browser, base, db);
  confere('3 sem aprovação: botão de conectar aparece', (await t.page.locator('#fc-card [data-fc]').count()) === 1);
  confere('3 nada é pedido ao Bluetooth antes do toque', (await t.page.evaluate(() => window.__pedidos)) === 0);
  await t.page.click('#fc-card [data-fc]'); await t.page.waitForFunction(() => /150 bpm/.test(document.querySelector('#fc-card').textContent));
  confere('3 pede só o serviço de batimento', /heart_rate/.test(await t.page.evaluate(() => window.__filtro)));
  confere('3 sem aprovação: mostra o batimento e o aviso, sem degraus', /aguardam a aprovação/.test(await t.page.textContent('#fc-card')) && (await acesos(t.page, '#fc-card')) === 0 && (await t.page.locator('#fc-mini .degs').count()) === 0);
  await t.page.screenshot({ path: OUT + '/3-sem-aprovacao.png' });
  await t.page.waitForTimeout(2600); await concluir(t.page);
  let s = db.sessoes[0];
  confere('3 sem aprovação: guarda média e máximo, sem faixas', s.fc_media === 150 && s.fc_max === 150 && s.fc_faixas == null, JSON.stringify([s.fc_media, s.fc_max, s.fc_faixas]));
  confere('sem erros de script (sessão 2)', t.erros.length === 0, t.erros.join(' | ')); await t.ctx.close();

  // 3) Ligado, faixas aprovadas: barra em degraus ao vivo
  db.faixas.aprovado_em = '2026-12-02T12:00:00Z'; db.sessoes = []; db.chamadas = []; t = await sessao(browser, base, db);
  await t.page.click('#fc-card [data-fc]'); await t.page.waitForSelector('#fc-card .degs');
  confere('4 150 bpm aos 40 anos (83%): degrau 4, Muito forte', (await acesos(t.page, '#fc-card')) === 4 && /Degrau 4 de 5 · Muito forte/.test(await t.page.textContent('#fc-card')));
  confere('4 selo flutuante com batimento e degraus', /150/.test(await t.page.textContent('#fc-mini')) && (await acesos(t.page, '#fc-mini')) === 4);
  await t.page.screenshot({ path: OUT + '/4-barra-ao-vivo.png' });
  await t.page.evaluate(() => { window.__bpm = 100; }); await t.page.waitForFunction(() => document.querySelectorAll('#fc-card .degs i.on').length === 1);
  confere('5 100 bpm (56%): degrau 1, Leve', /Degrau 1 de 5 · Leve/.test(await t.page.textContent('#fc-card')));
  await t.page.evaluate(() => { window.__bpm = 126; }); await t.page.waitForFunction(() => document.querySelectorAll('#fc-card .degs i.on').length === 3);
  confere('5 126 bpm (70%): degrau 3, no limite exato', /Degrau 3 de 5 · Forte/.test(await t.page.textContent('#fc-card')));
  await t.page.evaluate(() => { window.__bpm = 170; }); await t.page.waitForFunction(() => document.querySelectorAll('#fc-card .degs i.on').length === 5);
  confere('5 170 bpm (94%): degrau 5, Máximo', /Degrau 5 de 5 · Máximo/.test(await t.page.textContent('#fc-card')));
  await t.page.click('[data-desc]'); await t.page.waitForSelector('#timer:not([hidden])');
  confere('6 no cronômetro de descanso o selo continua por cima', await t.page.isVisible('#fc-mini'));
  await t.page.screenshot({ path: OUT + '/5-no-cronometro.png' });
  await t.page.click('#timer-x'); await t.page.waitForTimeout(1500); await concluir(t.page);
  s = db.sessoes[0]; const tot = (s.fc_faixas || []).reduce((a, b) => a + b, 0);
  confere('7 guarda o resumo com tempo por degrau', s.fc_max === 170 && s.fc_media > 100 && s.fc_media < 170 && Array.isArray(s.fc_faixas) && s.fc_faixas.length === 5 && tot >= 2 && s.fc_faixas[4] >= 1, JSON.stringify([s.fc_media, s.fc_max, s.fc_faixas]));
  confere('7 treino feito mostra a intensidade', (await t.page.locator('text=Intensidade do treino').count()) === 1 && /Tempo em cada degrau/.test(await t.page.textContent('#tela')));
  await t.page.screenshot({ path: OUT + '/6-treino-feito.png', fullPage: true });
  await t.page.evaluate(() => window.__dev.gatt.disconnect()); await t.page.waitForFunction(() => !document.querySelector('#fc-mini'));
  confere('8 desconectou: o selo some', true);
  await t.page.click('#tabs button[data-t="conta"]'); await t.page.waitForSelector('#cb-fc'); await t.page.uncheck('#cb-fc'); await t.page.waitForFunction(() => /Desligado/.test(document.querySelector('#m-fc').textContent));
  confere('9 desligar apaga os batimentos', db.aluno.usa_frequencimetro === false && db.sessoes.every(x => x.fc_media == null && x.fc_faixas == null));
  confere('sem erros de script (sessão 3)', t.erros.length === 0, t.erros.join(' | ')); await t.ctx.close();

  // 4) Navegador sem Bluetooth (iPhone): avisa e não quebra
  db = banco(); db.aluno.usa_frequencimetro = true; db.faixas.aprovado_em = '2026-12-02T12:00:00Z'; t = await sessao(browser, base, db, { semBluetooth: true });
  confere('10 sem Bluetooth: avisa no treino, sem botão', /não conecta frequencímetro/.test(await t.page.textContent('#fc-card')) && (await t.page.locator('#fc-card [data-fc]').count()) === 0);
  await concluir(t.page);
  confere('10 sem Bluetooth: conclui o treino normalmente', db.sessoes[0].concluido && db.sessoes[0].fc_media == null);
  confere('sem erros de script (sessão 4)', t.erros.length === 0, t.erros.join(' | ')); await t.ctx.close();

  // 5) Painel: o técnico vê, muda e aprova as faixas
  db = banco(); db.papel = 'tecnico'; t = await sessao(browser, base, db, { pagina: '/painel', espera: '#faixas-corpo table' });
  confere('11 painel: faixas em rascunho, aguardando aprovação', /aguardando aprovação/.test(await t.page.textContent('#faixas-corpo')) && /108 a 125 bpm/.test(await t.page.textContent('#faixas-corpo')));
  await t.page.locator('#sec-faixas').screenshot({ path: OUT + '/7-painel-faixas.png' });
  await t.page.click('[data-faixas="aprovar"]'); await t.page.waitForSelector('[data-faixas="tirar"]');
  confere('12 painel: aprovou', !!db.faixas.aprovado_em);
  await t.page.fill('#fx-l0', '55'); await t.page.click('[data-faixas="salvar"]'); await t.page.waitForSelector('[data-faixas="aprovar"]');
  confere('13 painel: mudar um limite volta a aguardar aprovação', db.faixas.limites[0] === 55 && db.faixas.aprovado_em === null);
  confere('sem erros de script (painel técnico)', t.erros.length === 0, t.erros.join(' | ')); await t.ctx.close();
  db = banco(); db.papel = 'gestor'; t = await sessao(browser, base, db, { pagina: '/painel', espera: '#faixas-corpo table' });
  confere('14 painel: quem não é técnico só lê', (await t.page.locator('[data-faixas]').count()) === 0 && /Só o responsável técnico/.test(await t.page.textContent('#faixas-corpo')));
  await t.ctx.close();

  await browser.close(); srv.close(); console.log(res.join('\n'));
})().catch(e => { console.log(res.join('\n')); console.error('ERRO', e.message.split('\n')[0]); process.exit(1); });
