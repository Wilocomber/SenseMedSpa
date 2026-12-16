// Menú lateral: agrega el fondo oscuro, permite cerrar con clic fuera o con Esc,
// y despliega Tratamientos y Tienda al apretarlos.
document.addEventListener('DOMContentLoaded', function () {
  var menu = document.getElementById('mobileMenu');
  if (!menu) return;

  var fondo = document.createElement('div');
  fondo.className = 'menu-fondo';
  menu.insertAdjacentElement('afterend', fondo);

  function cerrar() { menu.classList.remove('open'); }

  // Con el menú abierto, la página de fondo no se desplaza: solo el menú
  function bloquearFondo() {
    document.documentElement.classList.toggle('menu-abierto', menu.classList.contains('open'));
  }
  new MutationObserver(bloquearFondo).observe(menu, { attributes: true, attributeFilter: ['class'] });
  bloquearFondo();
  fondo.addEventListener('click', cerrar);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') cerrar();
  });
  // Al elegir un link, cerrar el menú
  menu.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', cerrar); });

  // Botón Ingresar del menú: si hay sesión iniciada, mostrar el nombre (igual que en la barra)
  try {
    var usuario = localStorage.getItem('sense_user_name');
    var btnIngresar = menu.querySelector('.menu-btn-ingresar');
    if (usuario && btnIngresar) btnIngresar.textContent = usuario.split(' ')[0];
  } catch (err) {}

  // Grupos desplegables: solo uno abierto a la vez (al abrir uno, se cierran los demás)
  var botonesGrupo = menu.querySelectorAll('.menu-grupo-btn');
  botonesGrupo.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var abierto = btn.getAttribute('aria-expanded') === 'true';
      botonesGrupo.forEach(function (otro) { otro.setAttribute('aria-expanded', 'false'); });
      btn.setAttribute('aria-expanded', abierto ? 'false' : 'true');
    });
  });
});

// Transición entre páginas del sitio (difuminado lento)
(function () {
  var reducir = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if ((a.target && a.target !== '_self') || a.hasAttribute('download')) return;
    var href = a.getAttribute('href');
    if (!href || href.charAt(0) === '#' || /^(mailto|tel|javascript):/i.test(href)) return;
    var url = new URL(a.href, location.href);
    if (url.origin !== location.origin) return;
    // Mismo archivo (solo cambia el #): no es un cambio de página
    if (url.pathname === location.pathname && url.search === location.search) return;
    if (!/(\/|\.html)$/.test(url.pathname)) return;
    e.preventDefault();
    // Productos de la Tienda: transición 1 (rápida). Resto del sitio: difuminado lento.
    var rapida = a.classList.contains('tienda-prod');
    try { sessionStorage.setItem('thera-transicion', rapida ? 'rapida' : '1'); } catch (err) {}
    if (reducir) { location.href = url.href; return; }
    if (rapida) document.documentElement.classList.add('transicion-rapida');
    document.documentElement.classList.add('salida-pagina');
    setTimeout(function () { location.href = url.href; }, rapida ? 450 : 900);
  });
  // Al volver atrás con el navegador, mostrar la página normal
  window.addEventListener('pageshow', function () {
    document.documentElement.classList.remove('salida-pagina', 'transicion-rapida');
  });
})();
