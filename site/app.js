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
