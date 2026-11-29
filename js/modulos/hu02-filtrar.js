/*
 * AgriMarket – Módulo HU-02: Filtrar productos por categoría
 *
 * Historia de usuario:
 *   Como comprador, quiero filtrar el catálogo por categoría,
 *   para ver solo el tipo de producto que me interesa.
 *
 * Qué hace este módulo:
 *   1. Agrega la lista "Categoría" a la barra de herramientas, con una opción
 *      por cada categoría del catálogo y su número de productos.
 *   2. Al elegir una categoría, oculta las tarjetas de las demás.
 *   3. Funciona junto con la búsqueda por nombre (HU-01): cada módulo oculta
 *      tarjetas por su propio motivo, sin interferir con el otro.
 *   4. Actualiza las opciones cuando se publica un producto nuevo (HU-04).
 */
(function () {
  'use strict';

  const TODAS = 'todas';
  const barra = document.getElementById('barra-herramientas');

  // 1. Crear la lista desplegable
  const campo = AgriMarket.crearElemento('div', 'campo');
  const etiqueta = AgriMarket.crearElemento('label', '', 'Categoría');
  etiqueta.htmlFor = 'filtro-categoria';
  const lista = document.createElement('select');
  lista.id = 'filtro-categoria';
  campo.append(etiqueta, lista);
  barra.appendChild(campo);

  // 1 y 4. Construir las opciones a partir de los productos actuales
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

  // 2. Ocultar las tarjetas que no pertenecen a la categoría elegida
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
