// Leva os botões "Entrar na lista" para o formulário no idioma da página, repassando as etiquetas de origem (UTM).
(function () {
  var qs = location.search || '';
  var lang = (document.documentElement.lang || 'pt').slice(0, 2);
  var destino = (lang === 'pt' ? '' : '/' + lang) + '/lista';
  document.querySelectorAll('a[href^="https://ig.me/m/degrau.fit"]').forEach(function (a) {
    a.setAttribute('href', destino + qs);
    a.removeAttribute('target');
  });
})();

// Cupom de parceiro: o link ?cupom=CODIGO fica guardado 30 dias no aparelho e o app preenche sozinho na hora de assinar.
(function () {
  try {
    var c = (new URLSearchParams(location.search).get('cupom') || '').trim().toUpperCase();
    if (/^[A-Z0-9]{3,20}$/.test(c)) localStorage.setItem('cupom', JSON.stringify({ c: c, ate: Date.now() + 30 * 864e5 }));
  } catch (e) {}
})();
