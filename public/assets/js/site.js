/* Hundred Eyes: navigation and forms. */
(function () {
  'use strict';
  // Connect your form service here before going live, for example a Formspree endpoint.
  var FORM_ENDPOINT = '[FORM_ENDPOINT]';
  var CONTACT_EMAIL = 'patilaaryan333@gmail.com';

  var burger = document.querySelector('.burger'), nav = document.getElementById('nav');
  if (burger && nav) burger.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.querySelector('.sr-only').textContent = open ? 'Close menu' : 'Open menu';
    burger.querySelector('path').setAttribute('d', open ? 'M6 6l12 12M18 6 6 18' : 'M4 8h16M4 16h16');
    document.body.style.overflow = open ? 'hidden' : '';
  });

  var ddBtn = document.querySelector('.dd > button'), dd = document.getElementById('dd-solutions');
  if (ddBtn && dd) {
    var set = function (o) { ddBtn.setAttribute('aria-expanded', o ? 'true' : 'false'); dd.classList.toggle('open', o); };
    ddBtn.addEventListener('click', function (e) { e.stopPropagation(); set(ddBtn.getAttribute('aria-expanded') !== 'true'); });
    document.addEventListener('click', function (e) { if (!e.target.closest('.dd')) set(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && dd.classList.contains('open')) { set(false); ddBtn.focus(); } });
  }

  document.querySelectorAll('form[data-form]').forEach(function (f) {
    var msg = f.parentNode.querySelector('.msg');
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!f.checkValidity()) { f.reportValidity(); return; }
      var say = function (c, t) { msg.hidden = false; msg.className = 'msg ' + c; msg.textContent = t; msg.focus(); };
      if (!/^https?:\/\//.test(FORM_ENDPOINT)) { say('err', 'This form is not connected yet. Please write to ' + CONTACT_EMAIL + '.'); return; }
      say('', 'Sending…');
      fetch(FORM_ENDPOINT, { method: 'POST', body: new FormData(f), headers: { Accept: 'application/json' } })
        .then(function (r) { if (!r.ok) throw 0; f.reset(); say('ok', f.dataset.thanks); })
        .catch(function () { say('err', 'Your message did not send. Please write to ' + CONTACT_EMAIL + '.'); });
    });
  });
})();
