// DEGRAU · checagem dos idiomas do site.
// Garante que todas as versões traduzidas (en, fr, de, es, it...) acompanham a versão em português.
//
// O português é a origem. A lista de idiomas vem do seletor (PT · EN · ...) de site/index.html:
// para criar um idioma novo, crie a pasta site/<código>/ e acrescente o link no seletor do português.
//
// O que é conferido, em cada página (index e lista) de cada idioma:
//   1. o arquivo existe e o <html lang> está certo;
//   2. as tags hreflang listam todos os idiomas, com o endereço certo;
//   3. o seletor de idioma tem todos os idiomas, na mesma ordem, com o idioma da página destacado;
//   4. a estrutura da página (seções, cartões, botões, links, campos do formulário, imagens) é igual à do português;
//   5. os preços (R$) e os números do texto (vagas, dias, minutos, semanas...) são os mesmos do português;
//   6. o script da página tem os mesmos dados fixos (data de abertura, endereço do formulário).
//
// Uso:  node scripts/checar_idiomas.mjs
// Sai com código 1 e lista os problemas quando algo não bate.

import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const SITE = join(dirname(fileURLToPath(import.meta.url)), '..', 'site');
const DOMINIO = 'https://degrau.fit';
const PAGINAS = ['index', 'lista'];
const DESTAQUE = '#C8F135';

const problemas = [];
const erro = (arq, msg) => problemas.push(`${arq}: ${msg}`);

const ler = (lang, pag) => {
  const rel = (lang === 'pt' ? '' : lang + '/') + pag + '.html';
  const caminho = join(SITE, rel);
  return { rel: 'site/' + rel, html: existsSync(caminho) ? readFileSync(caminho, 'utf8') : null };
};
const caminhoUrl = (lang, pag) => (lang === 'pt' ? '/' : `/${lang}/`) + (pag === 'index' ? '' : pag);

// ---------- idiomas, a partir do seletor do português ----------
function seletor(html) {
  const m = html.match(/<span class="langs"[^>]*>([\s\S]*?)<\/span>/);
  if (!m) return null;
  return [...m[1].matchAll(/<a\s+href="([^"]*)"\s+hreflang="([^"]*)"\s+style="([^"]*)"[^>]*>([^<]*)<\/a>/g)]
    .map(([, href, hreflang, style, texto]) => ({ href, hreflang, destaque: style.includes(DESTAQUE), texto: texto.trim() }));
}

const ptIndex = ler('pt', 'index');
if (!ptIndex.html) { console.error('site/index.html não encontrado.'); process.exit(1); }
const IDIOMAS = (seletor(ptIndex.html) || []).map((l) => l.hreflang);
if (!IDIOMAS.length || IDIOMAS[0] !== 'pt') {
  console.error('Não achei o seletor de idioma (span class="langs") com PT primeiro em site/index.html.');
  process.exit(1);
}

// ---------- extratores ----------
const corpo = (html) => {
  const i = html.indexOf('<body');
  return i < 0 ? '' : html.slice(i);
};
const semScripts = (h) => h.replace(/<script[\s\S]*?<\/script>/g, '');
const semSeletor = (h) => h.replace(/<span class="langs"[^>]*>[\s\S]*?<\/span>/g, '<span class="langs"></span>');

// Normaliza endereços que mudam de propósito entre idiomas: /en/ -> /, ?lang=en& -> ?
function normHref(v) {
  let s = v;
  for (const l of IDIOMAS) if (l !== 'pt') {
    s = s.replace(new RegExp(`^/${l}/`), '/').replace(new RegExp(`^/${l}$`), '/');
  }
  return s.replace(/([?&])lang=[a-z]{2}(&|$)/, (_, a, b) => (b ? a : '')).replace(/\?$/, '');
}

const ATRIBUTOS = ['id', 'class', 'href', 'src', 'name', 'value', 'type', 'required', 'checked', 'target', 'role', 'width', 'height', 'loading', 'hidden'];
function estrutura(html) {
  const h = semSeletor(semScripts(corpo(html)));
  const saida = [];
  for (const [, tag, attrs] of h.matchAll(/<([a-zA-Z][a-zA-Z0-9]*)\b([^>]*)>/g)) {
    const partes = [tag.toLowerCase()];
    for (const nome of ATRIBUTOS) {
      const m = attrs.match(new RegExp(`(?:^|\\s)${nome}(?:="([^"]*)")?(?=\\s|/?$)`));
      if (!m) continue;
      let v = m[1] ?? '';
      if (nome === 'href' || nome === 'src') v = normHref(v);
      partes.push(`${nome}=${v}`);
    }
    saida.push(partes.join(' '));
  }
  return saida;
}

const textoVisivel = (html) => semSeletor(semScripts(corpo(html)))
  .replace(/<[^>]+>/g, ' ')
  .replace(/&nbsp;/g, ' ');

// Preços: R$ 49,90 / R$ 49.90 / R$ 149 -> "49.90", "149"
// Aceita o R$ antes ou depois do valor (o francês e o alemão escrevem "39,90 R$").
const PRECO = /R\$\s*(\d+)(?:[.,](\d{2}))?|(\d+)(?:[.,](\d{2}))?\s*R\$/g;
const precos = (html) => [...textoVisivel(html).matchAll(PRECO)]
  .map(([, i1, c1, i2, c2]) => { const i = i1 ?? i2, c = c1 ?? c2; return c ? `${i}.${c}` : i; }).sort();

// Números do texto, sem datas (que cada idioma escreve do seu jeito) e sem o número do CREF.
function numeros(html) {
  const t = textoVisivel(html)
    .replace(PRECO, ' ')
    .replace(/CREF\S*\s*\d+/g, ' ')
    .replace(/\b\d{1,2}[/.]\d{1,2}(?:[/.](\d{2,4})?)?/g, ' ')     // 12/12, 04/01/2027, 12.12.
    .replace(/\b([0-9]|1[0-2])\s*(h|:\d{2}|a\.m\.|p\.m\.|Uhr)(?=\W|$)/g, ' ') // hora do dia: 9h, 9:00, 9 a.m., 9 Uhr (24h fica)
    .replace(/\b(20\d{2})\b/g, ' ')                                 // anos
    .replace(/\b\d{1,2}(?=\.?\s*(de\s+)?(dez|dic|déc|dec|Dez|jan|gen|janv|ene|Jan|December|décembre|Dezember|diciembre|dicembre|January|janvier|Januar|enero|gennaio)\w*)/gi, ' ')
    .replace(/\b(\d{1,2})\s+(?=(December|January)\b)/g, ' ');
  return [...t.matchAll(/\d+/g)].map((m) => m[0]).sort((a, b) => a - b);
}

// Dados fixos dentro dos scripts: datas ISO, endereços https e planos.
const fixosScript = (html) => {
  const s = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]).join('\n');
  return [
    ...s.matchAll(/'(\d{4}-\d{2}-\d{2}T[^']+)'/g),
    ...s.matchAll(/"(https:\/\/[^"]+)"/g),
    ...s.matchAll(/plano=(\w+)/g),
  ].map((m) => m[1]).sort();
};

function diferenca(a, b) {
  const conta = (arr) => arr.reduce((m, x) => m.set(x, (m.get(x) || 0) + 1), new Map());
  const ca = conta(a), cb = conta(b);
  const falta = [], sobra = [];
  for (const [k, n] of ca) for (let i = (cb.get(k) || 0); i < n; i++) falta.push(k);
  for (const [k, n] of cb) for (let i = (ca.get(k) || 0); i < n; i++) sobra.push(k);
  return { falta, sobra };
}

// ---------- checagem ----------
for (const pag of PAGINAS) {
  const pt = ler('pt', pag);
  if (!pt.html) { erro(pt.rel, 'página em português não encontrada'); continue; }
  const ptEstrutura = estrutura(pt.html);
  const ptPrecos = precos(pt.html);
  const ptNumeros = numeros(pt.html);
  const ptFixos = fixosScript(pt.html);

  for (const lang of IDIOMAS) {
    const { rel, html } = ler(lang, pag);
    if (!html) { erro(rel, `não existe. Todo idioma do seletor precisa da página "${pag}".`); continue; }

    // 1. <html lang>
    const htmlLang = (html.match(/<html\s+lang="([^"]+)"/) || [])[1];
    const esperado = lang === 'pt' ? 'pt-BR' : lang;
    if (htmlLang !== esperado) erro(rel, `<html lang="${htmlLang}"> deveria ser "${esperado}"`);

    // 2. hreflang
    const alt = [...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)">/g)]
      .map(([, l, h]) => `${l === 'pt-BR' ? 'pt' : l} ${h}`);
    const altEsperado = IDIOMAS.map((l) => `${l} ${DOMINIO}${caminhoUrl(l, pag)}`);
    const dAlt = diferenca(altEsperado, alt);
    if (dAlt.falta.length) erro(rel, `faltam tags hreflang: ${dAlt.falta.join(' | ')}`);
    if (dAlt.sobra.length) erro(rel, `tags hreflang sobrando ou com endereço errado: ${dAlt.sobra.join(' | ')}`);

    // 3. seletor
    const sel = seletor(html);
    if (!sel) erro(rel, 'sem seletor de idioma (span class="langs")');
    else {
      const ordem = sel.map((l) => l.hreflang).join(',');
      if (ordem !== IDIOMAS.join(',')) erro(rel, `seletor com idiomas ${ordem}; o português tem ${IDIOMAS.join(',')}`);
      for (const l of sel) {
        if (!IDIOMAS.includes(l.hreflang)) continue;
        if (l.href !== caminhoUrl(l.hreflang, pag)) erro(rel, `seletor: ${l.texto} aponta para ${l.href}, deveria ser ${caminhoUrl(l.hreflang, pag)}`);
        if (l.texto !== l.hreflang.toUpperCase()) erro(rel, `seletor: link de ${l.hreflang} escrito "${l.texto}"`);
      }
      const destacados = sel.filter((l) => l.destaque).map((l) => l.hreflang);
      if (destacados.join() !== lang) erro(rel, `seletor destaca ${destacados.join(',') || 'nenhum idioma'}; deveria destacar só ${lang}`);
    }

    if (lang === 'pt') continue;

    // 4. estrutura
    const est = estrutura(html);
    const n = Math.max(est.length, ptEstrutura.length);
    for (let i = 0; i < n; i++) {
      if (est[i] !== ptEstrutura[i]) {
        erro(rel, `estrutura diferente do português a partir do elemento ${i + 1}: aqui "${est[i] ?? '(acabou)'}", no português "${ptEstrutura[i] ?? '(acabou)'}"`);
        break;
      }
    }

    // 5. preços e números
    const dP = diferenca(ptPrecos, precos(html));
    if (dP.falta.length || dP.sobra.length) erro(rel, `preços diferentes do português. Faltam: ${dP.falta.join(', ') || '-'} · sobram: ${dP.sobra.join(', ') || '-'}`);
    const dN = diferenca(ptNumeros, numeros(html));
    if (dN.falta.length || dN.sobra.length) erro(rel, `números do texto diferentes do português. Faltam: ${dN.falta.join(', ') || '-'} · sobram: ${dN.sobra.join(', ') || '-'}`);

    // 6. dados fixos dos scripts
    const dF = diferenca(ptFixos, fixosScript(html));
    if (dF.falta.length || dF.sobra.length) erro(rel, `dados do script diferentes do português. Faltam: ${dF.falta.join(', ') || '-'} · sobram: ${dF.sobra.join(', ') || '-'}`);
  }
}

if (problemas.length) {
  console.error(`Idiomas fora de sintonia (${problemas.length} problema${problemas.length > 1 ? 's' : ''}):\n`);
  for (const p of problemas) console.error('  · ' + p);
  console.error('\nO português é a origem: leve a mudança para todas as versões (' + IDIOMAS.join(', ') + ').');
  process.exit(1);
}
console.log(`Idiomas em sintonia: ${IDIOMAS.join(', ')} · páginas ${PAGINAS.join(', ')}.`);
