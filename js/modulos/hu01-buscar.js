/*
 * AgriMarket – Módulo HU-01: Buscar productos por nombre
 *
 * Historia de usuario:
 *   Como comprador, quiero buscar productos escribiendo su nombre,
 *   para encontrar rápidamente lo que necesito sin recorrer todo el catálogo.
 *
 * Qué hace este módulo:
 *   1. Agrega el campo "Buscar producto" a la barra de herramientas.
 *   2. Mientras el usuario escribe, oculta las tarjetas cuyo nombre no contiene el texto.
 *   3. Ignora mayúsculas, minúsculas y tildes ("cafe" encuentra "Café de origen").
 *   4. Vuelve a aplicar la búsqueda cada vez que el catálogo se dibuja de nuevo.
 */
(function () {
  'use strict';

  const barra = document.getElementById('barra-herramientas');

  // 1. Crear el campo de búsqueda
  const campo = AgriMarket.crearElemento('div', 'campo');
  const etiqueta = AgriMarket.crearElemento('label', '', 'Buscar producto');
  etiqueta.htmlFor = 'buscador';
  const entrada = document.createElement('input');
  entrada.type = 'search';
  entrada.id = 'buscador';
  entrada.placeholder = 'Ej.: mango, papa, café...';
  entrada.autocomplete = 'off';
  campo.append(etiqueta, entrada);
  barra.appendChild(campo);

  // 3. Pasa el texto a minúsculas y le quita las tildes para comparar
  function normalizar(texto) {
    return texto.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim();
  }

  // 2. Mostrar u ocultar cada tarjeta según el texto escrito
  function aplicarBusqueda() {
    const termino = normalizar(entrada.value);
    AgriMarket.obtenerTarjetas().forEach(function (tarjeta) {
      const producto = AgriMarket.obtenerProducto(tarjeta.dataset.id);
      const coincide = termino === '' || normalizar(producto.nombre).includes(termino);
      AgriMarket.alternarVisibilidad(tarjeta, 'busqueda', !coincide);
    });
    AgriMarket.actualizarResumen();
  }

  entrada.addEventListener('input', aplicarBusqueda);

  // 4. Si el catálogo se dibuja de nuevo, la búsqueda se conserva
  document.addEventListener('catalogo:renderizado', aplicarBusqueda);
})();
