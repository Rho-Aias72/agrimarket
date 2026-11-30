(function () {
  'use strict';

  const CRITERIOS = {
    destacados: {
      texto: 'Destacados',
      comparar: function (a, b) { return a.id - b.id; }
    },
    precioAsc: {
      texto: 'Precio: menor a mayor',
      comparar: function (a, b) { return a.precio - b.precio || a.id - b.id; }
    },
    precioDesc: {
      texto: 'Precio: mayor a menor',
      comparar: function (a, b) { return b.precio - a.precio || a.id - b.id; }
    },
    nombre: {
      texto: 'Nombre (A–Z)',
      comparar: function (a, b) { return a.nombre.localeCompare(b.nombre, 'es'); }
    }
  };

  const barra = document.getElementById('barra-herramientas');
  const campo = AgriMarket.crearElemento('div', 'campo');
  const etiqueta = AgriMarket.crearElemento('label', '', 'Ordenar por');
  etiqueta.htmlFor = 'orden-catalogo';
  const lista = document.createElement('select');
  lista.id = 'orden-catalogo';
  Object.keys(CRITERIOS).forEach(function (clave) {
    lista.appendChild(new Option(CRITERIOS[clave].texto, clave));
  });
  campo.append(etiqueta, lista);
  barra.appendChild(campo);

  function ordenar() {
    const criterio = CRITERIOS[lista.value] || CRITERIOS.destacados;
    const catalogo = document.getElementById('catalogo');
    AgriMarket.obtenerTarjetas()
      .map(function (tarjeta) {
        return { tarjeta: tarjeta, producto: AgriMarket.obtenerProducto(tarjeta.dataset.id) };
      })
      .sort(function (x, y) { return criterio.comparar(x.producto, y.producto); })
      .forEach(function (par) { catalogo.appendChild(par.tarjeta); });
  }

  lista.addEventListener('change', ordenar);

  document.addEventListener('catalogo:renderizado', ordenar);
})();
