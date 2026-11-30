(function () {
  'use strict';

  const TODAS = 'todas';
  const barra = document.getElementById('barra-herramientas');

  const campo = AgriMarket.crearElemento('div', 'campo');
  const etiqueta = AgriMarket.crearElemento('label', '', 'Categoría');
  etiqueta.htmlFor = 'filtro-categoria';
  const lista = document.createElement('select');
  lista.id = 'filtro-categoria';
  campo.append(etiqueta, lista);
  barra.appendChild(campo);

  function actualizarOpciones() {
    const seleccionActual = lista.value || TODAS;
    const conteo = {};
    AgriMarket.obtenerProductos().forEach(function (producto) {
      conteo[producto.categoria] = (conteo[producto.categoria] || 0) + 1;
    });
    const categorias = Object.keys(conteo).sort(function (a, b) {
      return a.localeCompare(b, 'es');
    });

    lista.replaceChildren(new Option('Todas las categorías', TODAS));
    categorias.forEach(function (categoria) {
      lista.appendChild(new Option(categoria + ' (' + conteo[categoria] + ')', categoria));
    });
    lista.value = categorias.includes(seleccionActual) ? seleccionActual : TODAS;
  }

  function aplicarFiltro() {
    const categoria = lista.value;
    AgriMarket.obtenerTarjetas().forEach(function (tarjeta) {
      const producto = AgriMarket.obtenerProducto(tarjeta.dataset.id);
      const ocultar = categoria !== TODAS && producto.categoria !== categoria;
      AgriMarket.alternarVisibilidad(tarjeta, 'categoria', ocultar);
    });
    AgriMarket.actualizarResumen();
  }

  lista.addEventListener('change', aplicarFiltro);

  document.addEventListener('catalogo:renderizado', function () {
    actualizarOpciones();
    aplicarFiltro();
  });
})();
