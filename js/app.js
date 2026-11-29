/*
 * AgriMarket – Lógica principal del catálogo (versión 1.0)
 *
 * Dibuja el catálogo de productos campesinos y expone el objeto global
 * "AgriMarket" para que las nuevas funcionalidades se agreguen como módulos,
 * sin modificar este archivo.
 */
(function () {
  'use strict';

  const formatoPesos = new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0
  });

  // Copia de trabajo de los productos (el arreglo original no se modifica)
  const productos = PRODUCTOS_INICIALES.map(function (producto) {
    return Object.assign({}, producto);
  });

  const catalogo = document.getElementById('catalogo');
  const resumen = document.getElementById('resumen-catalogo');
  const mensajeVacio = document.getElementById('mensaje-vacio');

  function formatearPrecio(valor) {
    return formatoPesos.format(valor);
  }

  // Crea un elemento HTML con su clase y su texto (el texto nunca se interpreta como HTML)
  function crearElemento(etiqueta, clase, texto) {
    const elemento = document.createElement(etiqueta);
    if (clase) elemento.className = clase;
    if (texto !== undefined) elemento.textContent = texto;
    return elemento;
  }

  function crearTarjeta(producto) {
    const tarjeta = crearElemento('article', 'tarjeta');
    tarjeta.dataset.id = String(producto.id);

    const imagen = crearElemento('div', 'tarjeta__imagen', producto.icono || '🧺');
    imagen.setAttribute('aria-hidden', 'true');

    const cuerpo = crearElemento('div', 'tarjeta__cuerpo');
    cuerpo.appendChild(crearElemento('span', 'etiqueta', producto.categoria));
    cuerpo.appendChild(crearElemento('h3', 'tarjeta__titulo', producto.nombre));
    cuerpo.appendChild(crearElemento('p', 'tarjeta__productor', producto.productor));
    cuerpo.appendChild(crearElemento('p', 'tarjeta__ubicacion', producto.municipio));

    const precio = crearElemento('p', 'tarjeta__precio');
    precio.appendChild(crearElemento('strong', '', formatearPrecio(producto.precio)));
    precio.appendChild(document.createTextNode(' / ' + producto.unidad));
    cuerpo.appendChild(precio);

    const agotado = producto.stock <= 0;
    const stock = crearElemento('p', 'tarjeta__stock', agotado ? 'Agotado' : 'Disponibles: ' + producto.stock);
    if (agotado) stock.classList.add('tarjeta__stock--agotado');
    cuerpo.appendChild(stock);

    tarjeta.append(imagen, cuerpo);
    return tarjeta;
  }

  function obtenerTarjetas() {
    return Array.from(catalogo.querySelectorAll('.tarjeta'));
  }

  function estaOculta(tarjeta) {
    return Array.from(tarjeta.classList).some(function (clase) {
      return clase.indexOf('oculta-') === 0;
    });
  }

  // Muestra "13 productos disponibles" o "Mostrando X de Y productos"
  function actualizarResumen() {
    const tarjetas = obtenerTarjetas();
    const visibles = tarjetas.filter(function (tarjeta) { return !estaOculta(tarjeta); }).length;
    resumen.textContent = visibles === tarjetas.length
      ? tarjetas.length + ' productos disponibles'
      : 'Mostrando ' + visibles + ' de ' + tarjetas.length + ' productos';
    mensajeVacio.hidden = visibles !== 0;
  }

  function renderizarCatalogo() {
    const fragmento = document.createDocumentFragment();
    productos.forEach(function (producto) {
      fragmento.appendChild(crearTarjeta(producto));
    });
    catalogo.replaceChildren(fragmento);
    actualizarResumen();
    // Aviso para que los módulos reaccionen cada vez que el catálogo se dibuja
    document.dispatchEvent(new CustomEvent('catalogo:renderizado', {
      detail: { total: productos.length }
    }));
  }

  // Oculta o muestra una tarjeta por un motivo (búsqueda, categoría, etc.)
  function alternarVisibilidad(tarjeta, motivo, ocultar) {
    tarjeta.classList.toggle('oculta-' + motivo, Boolean(ocultar));
  }

  function obtenerProducto(id) {
    return productos.find(function (producto) { return producto.id === Number(id); });
  }

  // Agrega un producto nuevo; por defecto vuelve a dibujar el catálogo
  function agregarProducto(datos, opciones) {
    const siguienteId = productos.reduce(function (maximo, p) { return Math.max(maximo, p.id); }, 0) + 1;
    const idLibre = datos.id && !obtenerProducto(datos.id) ? Number(datos.id) : siguienteId;
    const producto = Object.assign({}, datos, { id: idLibre });
    productos.push(producto);
    if (!opciones || opciones.renderizar !== false) renderizarCatalogo();
    return producto;
  }

  // API pública para los módulos de AgriMarket
  window.AgriMarket = {
    version: '1.0',
    obtenerProductos: function () { return productos.slice(); },
    obtenerProducto: obtenerProducto,
    agregarProducto: agregarProducto,
    obtenerTarjetas: obtenerTarjetas,
    alternarVisibilidad: alternarVisibilidad,
    actualizarResumen: actualizarResumen,
    renderizarCatalogo: renderizarCatalogo,
    formatearPrecio: formatearPrecio,
    crearElemento: crearElemento
  };

  document.addEventListener('DOMContentLoaded', renderizarCatalogo);
})();
