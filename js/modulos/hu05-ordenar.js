/*
 * AgriMarket – Módulo HU-05: Ordenar productos por precio o por nombre
 *
 * Historia de usuario:
 *   Como comprador, quiero ordenar los productos por precio o por nombre,
 *   para comparar opciones y encontrar las más económicas.
 *
 * Qué hace este módulo:
 *   1. Agrega la lista "Ordenar por" a la barra de herramientas.
 *   2. Reorganiza las tarjetas de inmediato según la opción elegida.
 *   3. Mantiene el orden cuando el catálogo se dibuja de nuevo
 *      (por ejemplo, al publicar un producto con la HU-04).
 */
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

  // 1. Crear la lista "Ordenar por"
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

  // 2. Mover las tarjetas en el orden elegido (appendChild mueve, no duplica)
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

  // 3. Conservar el orden cuando el catálogo se vuelve a dibujar
  document.addEventListener('catalogo:renderizado', ordenar);
})();
