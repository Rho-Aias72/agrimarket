/*
 * AgriMarket – Módulo HU-03: Carrito de compras
 *
 * Historia de usuario:
 *   Como comprador, quiero agregar productos a un carrito y ver el total a pagar,
 *   para organizar mi pedido antes de confirmarlo.
 *
 * Qué hace este módulo:
 *   1. Agrega el botón "Agregar al carrito" a cada producto.
 *   2. Muestra en el encabezado cuántas unidades hay en el carrito.
 *   3. Abre un panel con cada producto, su cantidad (+ / −), su subtotal y el total.
 *   4. No permite agregar más unidades que las disponibles.
 *   5. Guarda el carrito en el navegador (localStorage) para no perderlo al recargar.
 */
(function () {
  'use strict';

  const CLAVE = 'agrimarket.carrito';
  const crear = AgriMarket.crearElemento;
  let carrito = leerCarrito(); // { idProducto: cantidad }

  // ---------- 5. Guardar y leer el carrito ----------
  function leerCarrito() {
    try {
      const guardado = JSON.parse(localStorage.getItem(CLAVE));
      return guardado && typeof guardado === 'object' ? guardado : {};
    } catch (error) {
      return {};
    }
  }

  function guardarCarrito() {
    try {
      localStorage.setItem(CLAVE, JSON.stringify(carrito));
    } catch (error) {
      // Si el navegador no permite guardar, el carrito sigue funcionando en memoria
    }
  }

  // ---------- Estilos propios del módulo ----------
  const estilos = document.createElement('style');
  estilos.textContent = [
    '.tarjeta__pie { padding: 0 16px 16px; }',
    '.contador-carrito { display: inline-grid; place-items: center; min-width: 22px; height: 22px; padding: 0 6px; border-radius: 999px; background: #ffca28; color: #1d2a1f; font-size: .8rem; }',
    '.fondo-carrito { position: fixed; inset: 0; z-index: 25; background: rgba(0, 0, 0, .35); }',
    '.panel-carrito { position: fixed; top: 0; right: 0; z-index: 30; display: flex; flex-direction: column; width: min(380px, 100%); height: 100%; background: #fff; box-shadow: -8px 0 24px rgba(0, 0, 0, .18); }',
    '.fondo-carrito[hidden], .panel-carrito[hidden], .aviso-flotante[hidden] { display: none; }',
    '.panel-carrito__cabecera { display: flex; align-items: center; justify-content: space-between; padding: 18px 20px; border-bottom: 1px solid var(--borde); }',
    '.panel-carrito__cabecera h2 { font-size: 1.2rem; color: var(--verde-oscuro); }',
    '.panel-carrito__lista { flex: 1; margin: 0; padding: 8px 20px; overflow-y: auto; list-style: none; }',
    '.item-carrito { display: grid; grid-template-columns: 1fr auto; gap: 6px 12px; padding: 12px 0; border-bottom: 1px solid var(--borde); }',
    '.item-carrito__nombre { font-weight: 600; }',
    '.item-carrito__detalle { color: var(--texto-suave); font-size: .85rem; }',
    '.item-carrito__subtotal { font-weight: 700; text-align: right; }',
    '.item-carrito__controles { display: flex; align-items: center; gap: 8px; }',
    '.item-carrito__controles button { width: 30px; height: 30px; border: 1px solid var(--borde); border-radius: 8px; background: #fff; font-weight: 700; cursor: pointer; }',
    '.item-carrito__quitar { justify-self: end; border: none; background: none; color: var(--alerta); font-size: .85rem; text-decoration: underline; cursor: pointer; }',
    '.panel-carrito__vacio { padding: 24px 0; color: var(--texto-suave); text-align: center; }',
    '.panel-carrito__pie { display: grid; gap: 10px; padding: 16px 20px 20px; border-top: 1px solid var(--borde); }',
    '.panel-carrito__total { display: flex; justify-content: space-between; margin: 0; font-size: 1.1rem; }',
    '.panel-carrito__mensaje { margin: 0; padding: 10px 12px; border-radius: 10px; background: var(--verde-claro); color: var(--verde-oscuro); font-size: .9rem; }',
    '.aviso-flotante { position: fixed; bottom: 20px; left: 50%; z-index: 40; transform: translateX(-50%); padding: 10px 18px; border-radius: 999px; background: var(--verde-oscuro); color: #fff; font-size: .9rem; box-shadow: var(--sombra); }'
  ].join('\n');
  document.head.appendChild(estilos);

  // ---------- 2. Botón del carrito en el encabezado ----------
  const botonCarrito = crear('button', 'boton boton--claro');
  botonCarrito.type = 'button';
  botonCarrito.setAttribute('aria-controls', 'panel-carrito');
  botonCarrito.setAttribute('aria-expanded', 'false');
  botonCarrito.appendChild(document.createTextNode('🛒 Carrito '));
  const contador = crear('span', 'contador-carrito', '0');
  botonCarrito.appendChild(contador);
  document.getElementById('zona-acciones').appendChild(botonCarrito);

  // ---------- 3. Panel lateral del carrito ----------
  const fondo = crear('div', 'fondo-carrito');
  fondo.hidden = true;

  const panel = crear('aside', 'panel-carrito');
  panel.id = 'panel-carrito';
  panel.hidden = true;
  panel.setAttribute('aria-label', 'Carrito de compras');

  const cabecera = crear('div', 'panel-carrito__cabecera');
  const botonCerrar = crear('button', 'boton boton--secundario', 'Cerrar');
  botonCerrar.type = 'button';
  cabecera.append(crear('h2', '', 'Tu carrito'), botonCerrar);

  const listaItems = crear('ul', 'panel-carrito__lista');

  const pie = crear('div', 'panel-carrito__pie');
  const filaTotal = crear('p', 'panel-carrito__total');
  const valorTotal = crear('strong', '', AgriMarket.formatearPrecio(0));
  filaTotal.append(crear('span', '', 'Total'), valorTotal);
  const mensaje = crear('p', 'panel-carrito__mensaje');
  mensaje.setAttribute('role', 'status');
  mensaje.hidden = true;
  const botonConfirmar = crear('button', 'boton boton--primario boton--bloque', 'Confirmar pedido');
  botonConfirmar.type = 'button';
  const botonVaciar = crear('button', 'boton boton--secundario boton--bloque', 'Vaciar carrito');
  botonVaciar.type = 'button';
  pie.append(filaTotal, mensaje, botonConfirmar, botonVaciar);

  panel.append(cabecera, listaItems, pie);

  const aviso = crear('div', 'aviso-flotante');
  aviso.setAttribute('role', 'status');
  aviso.hidden = true;

  document.body.append(fondo, panel, aviso);

  let temporizadorAviso;
  function mostrarAviso(texto) {
    aviso.textContent = texto;
    aviso.hidden = false;
    clearTimeout(temporizadorAviso);
    temporizadorAviso = setTimeout(function () { aviso.hidden = true; }, 2200);
  }

  // ---------- Lógica del carrito ----------
  function unidadesEnCarrito() {
    return Object.keys(carrito).reduce(function (suma, id) { return suma + carrito[id]; }, 0);
  }

  // 1 y 4. Agregar una unidad sin superar las disponibles
  function agregar(id) {
    const producto = AgriMarket.obtenerProducto(id);
    if (!producto) return;
    const actual = carrito[id] || 0;
    if (actual >= producto.stock) {
      mostrarAviso('No hay más unidades disponibles de ' + producto.nombre);
      return;
    }
    carrito[id] = actual + 1;
    actualizar();
    mostrarAviso(producto.nombre + ' agregado al carrito (' + carrito[id] + ')');
  }

  function cambiarCantidad(id, cambio) {
    const producto = AgriMarket.obtenerProducto(id);
    const nueva = (carrito[id] || 0) + cambio;
    if (!producto || nueva <= 0) {
      delete carrito[id];
    } else if (nueva <= producto.stock) {
      carrito[id] = nueva;
    } else {
      mostrarAviso('Solo hay ' + producto.stock + ' unidades de ' + producto.nombre);
    }
    actualizar();
  }

  function crearItem(id, producto, cantidad, subtotal) {
    const item = crear('li', 'item-carrito');

    const info = crear('div');
    info.append(
      crear('div', 'item-carrito__nombre', producto.nombre),
      crear('div', 'item-carrito__detalle', AgriMarket.formatearPrecio(producto.precio) + ' / ' + producto.unidad)
    );

    const controles = crear('div', 'item-carrito__controles');
    const menos = crear('button', '', '−');
    menos.type = 'button';
    menos.setAttribute('aria-label', 'Quitar una unidad de ' + producto.nombre);
    menos.addEventListener('click', function () { cambiarCantidad(id, -1); });
    const mas = crear('button', '', '+');
    mas.type = 'button';
    mas.setAttribute('aria-label', 'Agregar una unidad de ' + producto.nombre);
    mas.addEventListener('click', function () { cambiarCantidad(id, 1); });
    controles.append(menos, crear('span', 'item-carrito__cantidad', String(cantidad)), mas);

    const quitar = crear('button', 'item-carrito__quitar', 'Quitar');
    quitar.type = 'button';
    quitar.addEventListener('click', function () { cambiarCantidad(id, -cantidad); });

    item.append(info, crear('div', 'item-carrito__subtotal', AgriMarket.formatearPrecio(subtotal)), controles, quitar);
    return item;
  }

  // 3. Dibujar el contenido del panel y calcular el total
  function dibujarPanel() {
    listaItems.replaceChildren();
    let total = 0;
    Object.keys(carrito).forEach(function (id) {
      const producto = AgriMarket.obtenerProducto(id);
      if (!producto) {
        delete carrito[id];
        return;
      }
      const subtotal = producto.precio * carrito[id];
      total += subtotal;
      listaItems.appendChild(crearItem(id, producto, carrito[id], subtotal));
    });

    if (listaItems.children.length === 0) {
      listaItems.appendChild(crear('li', 'panel-carrito__vacio', 'Tu carrito está vacío.'));
    }
    valorTotal.textContent = AgriMarket.formatearPrecio(total);
    botonConfirmar.disabled = total === 0;
    botonVaciar.disabled = total === 0;
  }

  function actualizar() {
    dibujarPanel();
    contador.textContent = String(unidadesEnCarrito());
    guardarCarrito();
  }

  function abrirPanel() {
    mensaje.hidden = true;
    panel.hidden = false;
    fondo.hidden = false;
    botonCarrito.setAttribute('aria-expanded', 'true');
    botonCerrar.focus();
  }

  function cerrarPanel() {
    panel.hidden = true;
    fondo.hidden = true;
    botonCarrito.setAttribute('aria-expanded', 'false');
  }

  botonCarrito.addEventListener('click', abrirPanel);
  botonCerrar.addEventListener('click', cerrarPanel);
  fondo.addEventListener('click', cerrarPanel);
  document.addEventListener('keydown', function (evento) {
    if (evento.key === 'Escape' && !panel.hidden) cerrarPanel();
  });

  botonVaciar.addEventListener('click', function () {
    carrito = {};
    actualizar();
  });

  botonConfirmar.addEventListener('click', function () {
    const unidades = unidadesEnCarrito();
    const total = valorTotal.textContent;
    carrito = {};
    actualizar();
    mensaje.textContent = 'Pedido confirmado: ' + unidades + ' unidades por ' + total +
      '. Los productores te contactarán para coordinar la entrega.';
    mensaje.hidden = false;
  });

  // ---------- 1. Botón "Agregar al carrito" en cada tarjeta ----------
  function agregarBotones() {
    AgriMarket.obtenerTarjetas().forEach(function (tarjeta) {
      if (tarjeta.querySelector('.boton-agregar')) return;
      const producto = AgriMarket.obtenerProducto(tarjeta.dataset.id);
      const pieTarjeta = crear('div', 'tarjeta__pie');
      const boton = crear('button', 'boton boton--primario boton--bloque boton-agregar', 'Agregar al carrito');
      boton.type = 'button';
      boton.disabled = !producto || producto.stock <= 0;
      boton.addEventListener('click', function () { agregar(tarjeta.dataset.id); });
      pieTarjeta.appendChild(boton);
      tarjeta.appendChild(pieTarjeta);
    });
  }

  document.addEventListener('catalogo:renderizado', function () {
    agregarBotones();
    actualizar();
  });
})();
