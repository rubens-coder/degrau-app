// Teste de tela do "Lugar do treino" (app do aluno), com o Supabase simulado em memória e a localização do navegador falsa.
// Uso: npm pack @supabase/supabase-js@2.45.4 && tar -xzf supabase-supabase-js-2.45.4.tgz
//      node scripts/testes/lugar_do_treino.js site PASTA_DOS_PRINTS package/dist/umd/supabase.js
// Precisa do Playwright com o Chromium. Não toca no banco de verdade.
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const SITE = process.argv[2], OUT = process.argv[3];
const tipos = { '.html':'text/html; charset=utf-8', '.js':'text/javascript', '.svg':'image/svg+xml', '.png':'image/png', '.json':'application/json', '.webmanifest':'application/json' };
const srv = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); let f = path.join(SITE, u); if (!path.extname(f)) f += '.html';
  fs.readFile(f, (e, d) => { if (e){ r.writeHead(404); return r.end(); } r.writeHead(200, {'content-type': tipos[path.extname(f)] || 'application/octet-stream'}); r.end(d); }); });
const UID = '00000000-0000-0000-0000-000000000001';
const hoje = new Date(Date.now() - 3*3600e3).toISOString().slice(0,10);
function banco(local){ return { aluno: { user_id: UID, nome: 'Aluna Teste', email: 'teste@example.com', local_padrao: local, dias_semana: 3, minutos: 30, degrau: 1, ciclo: 1, inicio_ciclo: hoje, situacao: 'ativo', plano: 'online', equipamentos_casa: [], compartilha_local: false },
  sessoes: [], seq: 0, chamadas: [] }; }
const modelo = l => ({ id: 7, degrau: 1, ciclo: 1, local: l, treino: 'A', semana: 1, versao: 1, aprovado_em: '2026-12-01', finalizador: null, itens: [{ ex: 'agachamento', series: 2, reps: '10', descanso: '60s' }, { ex: 'flexao', series: 2, reps: '8', descanso: '60s' }] });
function gatilho(db, s){ if (s.local === 'casa' || !db.aluno.compartilha_local){ s.lat = null; s.lon = null; s.lugar = null; }
  if (s.lat != null){ s.lat = Math.round(s.lat*100)/100; s.lon = Math.round(s.lon*100)/100; } }
async function simular(page, db){
  await page.route('**/cdn.jsdelivr.net/**', r => r.fulfill({ status: 200, contentType: 'text/javascript', body: fs.readFileSync(process.argv[4]) }));
  await page.route('**/fonts.g*/**', r => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
  await page.route('**/qfqfohsjrjvowryovldz.supabase.co/**', async route => {
    const rq = route.request(), u = new URL(rq.url()), m = rq.method(), p = u.pathname;
    const corpo = rq.postData() ? JSON.parse(rq.postData()) : null;
    const ok = (d, st=200) => route.fulfill({ status: st, contentType: 'application/json', headers: {'access-control-allow-origin':'*'}, body: JSON.stringify(d) });
    if (m === 'OPTIONS') return route.fulfill({ status: 204, headers: {'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'} });
    if (m !== 'GET') db.chamadas.push({ m, p: p + u.search, corpo });
    if (p.startsWith('/auth/v1/')) return ok({ id: UID, email: 'teste@example.com' });
    if (p === '/rest/v1/alunos'){ if (m === 'GET') return ok([db.aluno]);
      if (m === 'PATCH'){ const antes = db.aluno.compartilha_local; Object.assign(db.aluno, corpo);
        if (antes && !db.aluno.compartilha_local) db.sessoes.forEach(s => { s.lat = s.lon = s.lugar = null; }); return ok(null, 204); } }
    if (p.startsWith('/rest/v1/rpc/fn_aluno_acesso')) return ok({ liberado: true, cortesia: true });
    if (p === '/rest/v1/exercicios') return ok([{ codigo: 'agachamento', nome: 'Agachamento' }, { codigo: 'flexao', nome: 'Flexão' }]);
    if (p === '/rest/v1/trocas_equipamento') return ok([]);
    if (p === '/rest/v1/modelos_treino') return ok([modelo((u.searchParams.get('local')||'').replace('eq.',''))]);
    if (p === '/rest/v1/sessoes'){
      if (m === 'GET'){ let r = db.sessoes.slice(); const d = u.searchParams.get('data'); if (d && d.startsWith('eq.')) r = r.filter(s => s.data === d.slice(3));
        if (u.searchParams.get('lat') === 'not.is.null') r = r.filter(s => s.lat != null); if (u.searchParams.get('concluido')) r = r.filter(s => s.concluido); return ok(r); }
      if (m === 'POST'){ let s = db.sessoes.find(x => x.data === corpo.data); if (!s){ s = { id: ++db.seq, lat: null, lon: null, lugar: null }; db.sessoes.push(s); } Object.assign(s, corpo); gatilho(db, s); return ok(null, 201); }
      if (m === 'PATCH'){ const id = +u.searchParams.get('id').slice(3); const s = db.sessoes.find(x => x.id === id); Object.assign(s, corpo); gatilho(db, s); return ok(null, 204); } }
    return ok([]);
  });
}
const res = []; const confere = (nome, cond, det) => { res.push((cond ? 'OK   ' : 'FALHA ') + nome + (det ? ' · ' + det : '')); if (!cond) process.exitCode = 1; };
async function sessao(browser, base, db, geo){
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, permissions: geo === 'negada' ? [] : ['geolocation'], geolocation: geo === 'negada' ? undefined : { latitude: -26.304412, longitude: -48.845678 } });
  const page = await ctx.newPage(); const erros = []; page.on('pageerror', e => erros.push(e.message)); page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|ERR_/.test(m.text())) erros.push(m.text()); });
  page.on('dialog', d => d.accept());
  await simular(page, db);
  await page.addInitScript(([uid]) => { localStorage.setItem('sb-qfqfohsjrjvowryovldz-auth-token', JSON.stringify({ access_token: 'x.y.z', refresh_token: 'r', token_type: 'bearer', expires_in: 3600, expires_at: Math.floor(Date.now()/1000) + 36000, user: { id: uid, email: 'teste@example.com', aud: 'authenticated', role: 'authenticated' } })); }, [UID]);
  await page.goto(base + '/app'); await page.waitForSelector('#concluir, #b-corrigir', { timeout: 15000 });
  return { ctx, page, erros };
}
async function concluir(page){ await page.click('.esf button[data-e="7"]'); await page.click('#concluir'); await page.waitForSelector('#b-corrigir', { timeout: 15000 }); }
(async () => {
  await new Promise(r => srv.listen(0, '127.0.0.1', r)); const base = 'http://127.0.0.1:' + srv.address().port;
  const browser = await chromium.launch();

  // 1) Desligado por padrão: nada de localização
  let db = banco('academia'); let t = await sessao(browser, base, db, 'ok');
  await concluir(t.page);
  confere('1 desligado: treino concluído sem lugar', db.sessoes[0].concluido && db.sessoes[0].lat == null);
  confere('1 desligado: o envio não leva lat/lon', !db.chamadas.some(c => c.corpo && 'lat' in c.corpo));
  confere('1 desligado: sem cartão de lugar na tela', (await t.page.locator('text=Lugar do treino').count()) === 0);
  await t.page.click('#tabs button[data-t="conta"]'); await t.page.waitForSelector('#cb-local');
  confere('1 Conta: caixa desmarcada', !(await t.page.isChecked('#cb-local')));
  await t.page.screenshot({ path: OUT + '/1-conta-desligado.png', fullPage: true });
  // liga
  await t.page.check('#cb-local'); await t.page.waitForFunction(() => /Ligado/.test(document.querySelector('#m-local').textContent));
  confere('2 ligar: gravou compartilha_local = true', db.aluno.compartilha_local === true);
  confere('sem erros de script (sessão 1)', t.erros.length === 0, t.erros.join(' | ')); await t.ctx.close();

  // 2) Ligado, academia: guarda arredondado
  db.sessoes = []; db.chamadas = []; t = await sessao(browser, base, db, 'ok');
  await concluir(t.page);
  const env = db.chamadas.find(c => c.corpo && 'lat' in c.corpo);
  confere('3 ligado: envia o lugar já arredondado', env && env.corpo.lat === -26.3 && env.corpo.lon === -48.85, env && JSON.stringify([env.corpo.lat, env.corpo.lon]));
  confere('3 ligado: cartão mostra o lugar', (await t.page.locator('text=Guardado de forma aproximada').count()) === 1);
  await t.page.fill('#i-lugar', 'Academia do hotel'); await t.page.click('#b-lugar-salvar'); await t.page.waitForFunction(() => /Nome salvo/.test(document.querySelector('#m-lugar').textContent));
  confere('4 nome do lugar salvo', db.sessoes[0].lugar === 'Academia do hotel');
  await t.page.screenshot({ path: OUT + '/2-treino-feito-com-lugar.png', fullPage: true });
  await t.page.click('#b-corrigir'); await t.page.waitForSelector('#concluir'); await t.page.click('#concluir'); await t.page.waitForSelector('#b-corrigir');
  confere('5 corrigir o treino não apaga o lugar', db.sessoes[0].lat === -26.3 && db.sessoes[0].lugar === 'Academia do hotel');
  await t.page.click('#tabs button[data-t="conta"]'); await t.page.waitForSelector('#lugares .row');
  confere('6 Conta lista o lugar guardado', /Academia do hotel/.test(await t.page.textContent('#lugares')));
  await t.page.screenshot({ path: OUT + '/3-conta-ligado.png', fullPage: true });
  await t.page.click('#tabs button[data-t="hoje"]'); await t.page.waitForSelector('#b-lugar-apagar'); await t.page.click('#b-lugar-apagar'); await t.page.waitForSelector('#b-lugar-agora');
  confere('7 apagar o lugar de um treino', db.sessoes[0].lat == null && db.sessoes[0].lugar == null);
  await t.page.click('#b-lugar-agora'); await t.page.waitForSelector('#b-lugar-apagar');
  confere('8 guardar o lugar depois', db.sessoes[0].lat === -26.3);
  await t.page.click('#tabs button[data-t="conta"]'); await t.page.waitForSelector('#cb-local'); await t.page.uncheck('#cb-local'); await t.page.waitForFunction(() => /Desligado/.test(document.querySelector('#m-local').textContent));
  confere('9 desligar apaga os lugares', db.aluno.compartilha_local === false && db.sessoes.every(s => s.lat == null));
  confere('sem erros de script (sessão 2)', t.erros.length === 0, t.erros.join(' | ')); await t.ctx.close();

  // 3) Ligado, treino de casa: nem pede
  db = banco('casa'); db.aluno.compartilha_local = true; t = await sessao(browser, base, db, 'ok');
  await concluir(t.page);
  confere('10 casa: não envia lugar', !db.chamadas.some(c => c.corpo && 'lat' in c.corpo) && db.sessoes[0].lat == null);
  confere('10 casa: sem cartão de lugar', (await t.page.locator('text=Lugar do treino').count()) === 0);
  confere('sem erros de script (sessão 3)', t.erros.length === 0, t.erros.join(' | ')); await t.ctx.close();

  // 4) Ligado, permissão negada: o treino conclui do mesmo jeito
  db = banco('academia'); db.aluno.compartilha_local = true; t = await sessao(browser, base, db, 'negada');
  await concluir(t.page);
  confere('11 permissão negada: treino concluído sem lugar', db.sessoes[0].concluido && db.sessoes[0].lat == null);
  confere('11 permissão negada: oferece guardar depois', (await t.page.locator('#b-lugar-agora').count()) === 1);
  await t.page.screenshot({ path: OUT + '/4-permissao-negada.png', fullPage: true });
  confere('sem erros de script (sessão 4)', t.erros.length === 0, t.erros.join(' | ')); await t.ctx.close();

  await browser.close(); srv.close(); console.log(res.join('\n'));
})().catch(e => { console.log(res.join('\n')); console.error('ERRO', e.message.split('\n')[0]); process.exit(1); });
