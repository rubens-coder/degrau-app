// DEGRAU · proteção por senha das áreas internas (conteúdo do Instagram e prévias de desenhos/animações).
// A senha fica SÓ na variável de ambiente DEGRAU_CONTEUDO_SENHA do projeto Vercel (nunca no código).
// Sem a variável, tudo continua fechado (falha fechada). Usuário: qualquer um; vale a senha.
export const config = {
  matcher: [
    '/conteudo', '/conteudo/:path*',
    '/media/aparelhos', '/media/aparelhos/', '/media/aparelhos/index.html',
    '/media/exercicios', '/media/exercicios/', '/media/exercicios/index.html',
  ],
};

function negar(msg) {
  return new Response(msg, {
    status: 401,
    headers: { 'WWW-Authenticate': 'Basic realm="DEGRAU interno", charset="UTF-8"', 'Content-Type': 'text/plain; charset=utf-8', 'X-Robots-Tag': 'noindex' },
  });
}

export default function middleware(request) {
  const senha = process.env.DEGRAU_CONTEUDO_SENHA;
  if (!senha) return negar('Área interna da DEGRAU. Acesso ainda não configurado.');
  const h = request.headers.get('authorization') || '';
  if (h.startsWith('Basic ')) {
    try {
      const dec = atob(h.slice(6));
      const pw = dec.slice(dec.indexOf(':') + 1);
      if (pw === senha) return new Response(null, { headers: { 'x-middleware-next': '1' } });
    } catch (e) { /* cai no 401 */ }
  }
  return negar('Área interna da DEGRAU. Informe a senha.');
}
