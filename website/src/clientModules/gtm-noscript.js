/**
 * Google Tag Manager noscript fallback.
 * Inserts the GTM iframe immediately after <body> opens so it works for
 * visitors with JavaScript disabled (the gtm.js script in head requires JS).
 */
if (typeof window !== 'undefined' && document.body) {
  const noscript = document.createElement('noscript');
  noscript.innerHTML =
    '<iframe src="https://www.googletagmanager.com/ns.html?id=GTM-TXLQZWLK" ' +
    'height="0" width="0" style="display:none;visibility:hidden"></iframe>';
  document.body.insertAdjacentElement('afterbegin', noscript);
}
