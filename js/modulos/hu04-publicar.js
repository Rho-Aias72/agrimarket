/*
 * AgriMarket – Módulo HU-04: Publicar un producto (productor)
 *
 * Historia de usuario:
 *   Como productor campesino, quiero publicar un producto con su precio y la
 *   cantidad disponible, para ofrecerlo directamente a los compradores.
 *
 * Qué hace este módulo:
 *   1. Agrega el botón "Publicar producto" en el encabezado, que muestra un formulario.
 *   2. Valida los datos: todos los campos son obligatorios, el precio debe ser
 *      mayor que 0 y la cantidad un número entero mayor o igual a 0.
 *   3. Agrega el producto al catálogo de inmediato y muestra una confirmación.
 *   4. Guarda los productos publicados en el navegador (localStorage) para que
 *      no se pierdan al recargar la página.
 */
(function () {
  'use strict';

  const CLAVE = 'agrimarket.productosPublicados';
  const CATEGORIAS = ['Frutas', 'Verduras', 'Tubérculos', 'Granos y café', 'Lácteos', 'Miel y panela', 'Otros'];
  const UNIDADES = ['kg', 'libra', 'unidad', 'docena', 'atado', 'litro', 'frasco 500 g'];
  const ICONOS = {
    'Frutas': '🍊',
    'Verduras': '🥕',
    'Tubérculos': '🥔',
    'Granos y café': '🌾',
    'Lácteos': '🥛',
    'Miel y panela': '🍯',
    'Otros': '🧺'
  };
  const crear = AgriMarket.crearElemento;

  // ---------- 4. Productos publicados antes (se cargan antes del primer dibujo) ----------
  function leerPublicados() {
    try {
      const datos = JSON.parse(localStorage.getItem(CLAVE));
      return Array.isArray(datos) ? datos : [];
    } catch (error) {
      return [];
    }
  }

  function guardarPublicados(lista) {
    try {
      localStorage.setItem(CLAVE, JSON.stringify(lista));
    } catch (error) {
      // Si el navegador no permite guardar, el producto queda solo hasta recargar
    }
  }

  const publicados = leerPublicados().map(function (producto) {
    return AgriMarket.agregarProducto(producto, { renderizar: false });
  });

  // ---------- Estilos propios del módulo ----------
  const estilos = document.createElement('style');
  estilos.textContent = [
    '.publicar { margin-bottom: 20px; padding: 20px; border: 1px solid var(--borde); border-radius: var(--radio); background: #fff; box-shadow: var(--sombra); }',
    '.publicar[hidden] { display: none; }',
    '.publicar h2 { font-size: 1.2rem; color: var(--verde-oscuro); }',
    '.publicar__descripcion { margin: 6px 0 16px; color: var(--texto-suave); }',
    '.publicar__formulario { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 12px 16px; }',
    '.publicar__acciones { display: flex; grid-column: 1 / -1; gap: 10px; }',
    '.campo__error { min-height: 1.2em; color: var(--alerta); font-size: .8rem; }',
    '.campo .campo--invalido { border-color: var(--alerta); }',
    '.publicar__confirmacion { margin: 14px 0 0; padding: 10px 14px; border-radius: 10px; background: var(--verde-claro); color: var(--verde-oscuro); font-weight: 600; }',
    '.distintivo-publicado { align-self: flex-start; padding: 2px 10px; border-radius: 999px; background: #fff3e0; color: #b23c00; font-size: .72rem; font-weight: 700; }',
    '.tarjeta--nueva { animation: resaltar-nueva 1.4s ease-out 2; }',
    '@keyframes resaltar-nueva { from { box-shadow: 0 0 0 0 rgba(67, 160, 71, .6); } to { box-shadow: 0 0 0 16px rgba(67, 160, 71, 0); } }'
  ].join('\n');
  document.head.appendChild(estilos);

  // ---------- 1. Botón del encabezado y formulario ----------
  const botonAbrir = crear('button', 'boton boton--claro', '+ Publicar producto');
  botonAbrir.type = 'button';
  botonAbrir.setAttribute('aria-controls', 'publicar-producto');
  botonAbrir.setAttribute('aria-expanded', 'false');
  document.getElementById('zona-acciones').appendChild(botonAbrir);

  const seccion = crear('section', 'publicar');
  seccion.id = 'publicar-producto';
  seccion.hidden = true;
  seccion.setAttribute('aria-labelledby', 'titulo-publicar');
  const titulo = crear('h2', '', 'Publicar un producto');
  titulo.id = 'titulo-publicar';
  const descripcion = crear('p', 'publicar__descripcion',
    'Completa los datos de tu cosecha. El producto aparecerá de inmediato en el catálogo.');

  const formulario = document.createElement('form');
  formulario.className = 'publicar__formulario';
  formulario.noValidate = true;

  function crearCampo(id, texto, control) {
    const campo = crear('div', 'campo');
    const etiqueta = crear('label', '', texto);
    etiqueta.htmlFor = id;
    control.id = id;
    control.name = id;
    const error = crear('small', 'campo__error');
    error.id = id + '-error';
    control.setAttribute('aria-describedby', error.id);
    campo.append(etiqueta, control, error);
    formulario.appendChild(campo);
    return control;
  }

  function crearEntrada(tipo, atributos) {
    const entrada = document.createElement('input');
    entrada.type = tipo;
    Object.keys(atributos).forEach(function (nombre) { entrada.setAttribute(nombre, atributos[nombre]); });
    return entrada;
  }

  function crearLista(opciones, textoInicial) {
    const lista = document.createElement('select');
    lista.appendChild(new Option(textoInicial, ''));
    opciones.forEach(function (opcion) { lista.appendChild(new Option(opcion, opcion)); });
    return lista;
  }

  const campos = {
    nombre: crearCampo('pub-nombre', 'Nombre del producto',
      crearEntrada('text', { placeholder: 'Ej.: Guanábana', maxlength: '60' })),
    categoria: crearCampo('pub-categoria', 'Categoría',
      crearLista(CATEGORIAS, 'Selecciona una categoría')),
    precio: crearCampo('pub-precio', 'Precio en pesos (COP)',
      crearEntrada('number', { min: '1', step: '1', placeholder: 'Ej.: 6000', inputmode: 'numeric' })),
    unidad: crearCampo('pub-unidad', 'Unidad de venta',
      crearLista(UNIDADES, 'Selecciona la unidad')),
    stock: crearCampo('pub-stock', 'Cantidad disponible',
      crearEntrada('number', { min: '0', step: '1', placeholder: 'Ej.: 50', inputmode: 'numeric' })),
    productor: crearCampo('pub-productor', 'Productor o finca',
      crearEntrada('text', { placeholder: 'Ej.: Finca El Paraíso', maxlength: '60' })),
    municipio: crearCampo('pub-municipio', 'Municipio y departamento',
      crearEntrada('text', { placeholder: 'Ej.: Lebrija, Santander', maxlength: '60' }))
  };

  const acciones = crear('div', 'publicar__acciones');
  const botonPublicar = crear('button', 'boton boton--primario', 'Publicar');
  botonPublicar.type = 'submit';
  const botonCancelar = crear('button', 'boton boton--secundario', 'Cancelar');
  botonCancelar.type = 'button';
  acciones.append(botonPublicar, botonCancelar);
  formulario.appendChild(acciones);

  const confirmacion = crear('p', 'publicar__confirmacion');
  confirmacion.setAttribute('role', 'status');
  confirmacion.hidden = true;

  seccion.append(titulo, descripcion, formulario, confirmacion);
  document.querySelector('.presentacion').insertAdjacentElement('afterend', seccion);

  // ---------- 2. Validación ----------
  function mostrarError(control, texto) {
    document.getElementById(control.id + '-error').textContent = texto;
    control.classList.toggle('campo--invalido', Boolean(texto));
    control.setAttribute('aria-invalid', texto ? 'true' : 'false');
  }

  function validar() {
    const datos = {
      nombre: campos.nombre.value.trim(),
      categoria: campos.categoria.value,
      precio: Number(campos.precio.value),
      unidad: campos.unidad.value,
      stock: Number(campos.stock.value),
      productor: campos.productor.value.trim(),
      municipio: campos.municipio.value.trim()
    };
    const errores = {};
    if (datos.nombre.length < 3) errores.nombre = 'Escribe un nombre de al menos 3 letras.';
    if (!datos.categoria) errores.categoria = 'Selecciona una categoría.';
    if (campos.precio.value === '' || !(datos.precio > 0)) errores.precio = 'El precio debe ser mayor que 0.';
    if (!datos.unidad) errores.unidad = 'Selecciona la unidad de venta.';
    if (campos.stock.value === '' || !Number.isInteger(datos.stock) || datos.stock < 0) {
      errores.stock = 'La cantidad debe ser un número entero mayor o igual a 0.';
    }
    if (datos.productor.length < 3) errores.productor = 'Escribe el nombre del productor o de la finca.';
    if (datos.municipio.length < 3) errores.municipio = 'Escribe el municipio y el departamento.';

    Object.keys(campos).forEach(function (clave) { mostrarError(campos[clave], errores[clave] || ''); });
    const claves = Object.keys(errores);
    return { datos: datos, valido: claves.length === 0, primerError: claves[0] };
  }

  // ---------- 3. Publicar ----------
  formulario.addEventListener('submit', function (evento) {
    evento.preventDefault();
    confirmacion.hidden = true;
    const resultado = validar();
    if (!resultado.valido) {
      campos[resultado.primerError].focus();
      return;
    }

    const producto = AgriMarket.agregarProducto(Object.assign({}, resultado.datos, {
      precio: Math.round(resultado.datos.precio),
      icono: ICONOS[resultado.datos.categoria] || '🧺',
      publicado: true
    }));
    publicados.push(producto);
    guardarPublicados(publicados);

    formulario.reset();
    confirmacion.textContent = '“' + producto.nombre + '” se publicó en el catálogo.';
    confirmacion.hidden = false;

    const tarjeta = document.querySelector('.tarjeta[data-id="' + producto.id + '"]');
    if (tarjeta) tarjeta.classList.add('tarjeta--nueva');
  });

  // ---------- Abrir y cerrar el formulario ----------
  function abrir() {
    seccion.hidden = false;
    confirmacion.hidden = true;
    botonAbrir.setAttribute('aria-expanded', 'true');
    campos.nombre.focus();
  }

  function cerrar() {
    seccion.hidden = true;
    formulario.reset();
    Object.keys(campos).forEach(function (clave) { mostrarError(campos[clave], ''); });
    botonAbrir.setAttribute('aria-expanded', 'false');
  }

  botonAbrir.addEventListener('click', function () {
    if (seccion.hidden) {
      abrir();
    } else {
      cerrar();
    }
  });
  botonCancelar.addEventListener('click', cerrar);

  // Distintivo "Publicado por ti" en las tarjetas de los productos publicados
  document.addEventListener('catalogo:renderizado', function () {
    AgriMarket.obtenerTarjetas().forEach(function (tarjeta) {
      const producto = AgriMarket.obtenerProducto(tarjeta.dataset.id);
      if (producto && producto.publicado && !tarjeta.querySelector('.distintivo-publicado')) {
        tarjeta.querySelector('.tarjeta__cuerpo').prepend(crear('span', 'distintivo-publicado', 'Publicado por ti'));
      }
    });
  });
})();
