// DEGRAU · ícones próprios (traço 2px, cantos redondos, cor do texto). Uso: ic('halter') devolve o <svg>.
(function () {
  var P = {
    hoje: '<path d="M8 5.5v13l10-6.5z"/>',
    escada: '<path d="M4 20h4v-5H4zM10 20h4V10h-4zM16 20h4V4h-4z"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    personal: '<circle cx="12" cy="8" r="3.8"/><path d="M4.5 20.5c1.4-3.7 4.2-5.6 7.5-5.6s6.1 1.9 7.5 5.6"/>',
    conta: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    halter: '<path d="M6.5 6.5v11M17.5 6.5v11M3.5 9.5v5M20.5 9.5v5M6.5 12h11"/>',
    mala: '<rect x="3" y="7.5" width="18" height="12.5" rx="2.5"/><path d="M9 7.5V5.5a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 5.5v2M3 13h18"/>',
    casa: '<path d="M3.5 11L12 4.5l8.5 6.5"/><path d="M5.5 9.5V20h13V9.5"/><path d="M10 20v-5.5h4V20"/>',
    cama: '<path d="M3 5.5V19M3 15h18v4M21 15v-2.5a3 3 0 0 0-3-3h-7.5V15"/><circle cx="6.8" cy="11.8" r="1.7"/>',
    tempo: '<circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.6 2M9.5 2.5h5M18.6 5.9l1.4 1.4"/>',
    chama: '<path d="M12 21c-3.8 0-6.5-2.7-6.5-6.2 0-3.3 2.3-5.3 3.6-8.3.5 2 1.7 3.1 2.9 3.7.3-2.9 1.5-5.1 3.3-6.7.2 3.9 3.2 6.2 3.2 10.6 0 4-2.7 6.9-6.5 6.9z"/>',
    editar: '<path d="M4 20h4.2L19.4 8.8a2 2 0 0 0 0-2.8l-1.4-1.4a2 2 0 0 0-2.8 0L4 15.8z"/><path d="M13.5 6.5l4 4"/>',
    ideia: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3z"/>',
    fechar: '<path d="M6 6l12 12M18 6L6 18"/>',
    subir: '<path d="M6 15l6-6 6 6"/>',
    descer: '<path d="M6 9l6 6 6-6"/>',
    pin: '<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
    coracao: '<path d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.6-7.5 10.2-7.5 10.2z"/>'
  };
  window.ic = function (nome, cls) {
    return '<svg class="ic' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (P[nome] || '') + '</svg>';
  };
  var s = document.createElement('style');
  s.textContent = '.ic{width:1.15em;height:1.15em;vertical-align:-.22em;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;flex:none}'
    + '.ic.cheio{fill:currentColor}.ic-g{display:inline-flex;align-items:center;justify-content:center;gap:.45em}';
  document.head.appendChild(s);
})();
