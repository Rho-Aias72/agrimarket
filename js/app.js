(function () {
  'use strict';

  const API_PRODUCTOS = '/api/productos';

  const formatoPesos = new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0
  });

  const productos = [];

  const catalogo = document.getElementById('catalogo');
  const resumen = document.getElementById('resumen-catalogo');
  const mensajeVacio = document.getElementById('mensaje-vacio');

  function formatearPrecio(valor) {
    return formatoPesos.format(valor);
  }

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

    document.dispatchEvent(new CustomEvent('catalogo:renderizado', {
      detail: { total: productos.length }
    }));
  }

  function alternarVisibilidad(tarjeta, motivo, ocultar) {
    tarjeta.classList.toggle('oculta-' + motivo, Boolean(ocultar));
  }

  function obtenerProducto(id) {
    return productos.find(function (producto) { return producto.id === Number(id); });
  }

  function agregarProducto(datos, opciones) {
    const siguienteId = productos.reduce(function (maximo, p) { return Math.max(maximo, p.id); }, 0) + 1;
    const idLibre = datos.id && !obtenerProducto(datos.id) ? Number(datos.id) : siguienteId;
    const producto = Object.assign({}, datos, { id: idLibre });
    productos.push(producto);
    if (!opciones || opciones.renderizar !== false) renderizarCatalogo();
    return producto;
  }

  function cargarProductos() {
    return fetch(API_PRODUCTOS)
      .then(function (respuesta) {
        if (!respuesta.ok) throw new Error('Error ' + respuesta.status + ' al consultar el catálogo');
        return respuesta.json();
      })
      .then(function (lista) {
        productos.length = 0;
        lista.forEach(function (producto) { productos.push(producto); });
      });
  }

  function publicarProducto(datos) {
    return fetch(API_PRODUCTOS, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(datos)
    }).then(function (respuesta) {
      return respuesta.json().then(function (cuerpo) {
        if (!respuesta.ok) {
          const error = new Error('El servidor rechazó el producto');
          error.errores = cuerpo.errores || {};
          throw error;
        }
        productos.push(cuerpo);
        renderizarCatalogo();
        return cuerpo;
      });
    });
  }

  function iniciar() {
    resumen.textContent = 'Cargando productos...';
    cargarProductos().then(renderizarCatalogo, function () {
      resumen.textContent = 'No fue posible cargar el catálogo. Verifica que el servidor de AgriMarket esté en ejecución.';
    });
  }

  window.AgriMarket = {
    version: '2.0',
    obtenerProductos: function () { return productos.slice(); },
    obtenerProducto: obtenerProducto,
    agregarProducto: agregarProducto,
    publicarProducto: publicarProducto,
    obtenerTarjetas: obtenerTarjetas,
    alternarVisibilidad: alternarVisibilidad,
    actualizarResumen: actualizarResumen,
    renderizarCatalogo: renderizarCatalogo,
    formatearPrecio: formatearPrecio,
    crearElemento: crearElemento
  };

  document.addEventListener('DOMContentLoaded', iniciar);
})();
