(function () {
  'use strict';

  const barra = document.getElementById('barra-herramientas');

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

  function normalizar(texto) {
    return texto.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
  }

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

  document.addEventListener('catalogo:renderizado', aplicarBusqueda);
})();
