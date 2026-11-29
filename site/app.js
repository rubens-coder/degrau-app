// Leva os botões "Entrar na lista" para o formulário, repassando as etiquetas de origem (UTM).
(function () {
  var qs = location.search || '';
  document.querySelectorAll('a[href^="https://ig.me/m/degrau.fit"]').forEach(function (a) {
    a.setAttribute('href', '/lista.html' + qs);
    a.removeAttribute('target');
  });
})();
