# AgriMarket

Plataforma web que conecta a pequeños productores agrícolas con consumidores, sin intermediarios.

> Proyecto académico. AgriMarket nació en el módulo *Análisis y Diseño de Sistemas*. Esta versión 1.0 implementa el catálogo de productos y es la base del trabajo colaborativo del módulo *Mantenimiento de Software*.

## Funcionalidades de la versión 1.0

- Catálogo de 13 productos campesinos con categoría, productor, municipio, precio y cantidad disponible.
- Resumen del número de productos visibles.
- Diseño adaptable a celular, tableta y computador.
- Arquitectura preparada para crecer por módulos (ver *API para módulos*).

## Cómo ejecutarlo

1. Descarga o clona el repositorio.
2. Abre `index.html` con doble clic en Chrome, Edge o Firefox. No requiere instalar nada.

## Estructura

```text
agrimarket/
├── index.html        Página principal
├── css/estilos.css   Estilos
├── js/datos.js       Datos de ejemplo del catálogo
├── js/app.js         Lógica del catálogo y API para módulos
├── .gitignore        Archivos que Git no debe subir
└── README.md         Este documento
```

## Tecnologías

HTML5, CSS3 y JavaScript, sin librerías externas.

## API para módulos

`js/app.js` expone el objeto global `AgriMarket`, para que las nuevas funcionalidades se agreguen sin modificar el código existente:

| Función | Para qué sirve |
| --- | --- |
| `obtenerProductos()` | Devuelve la lista de productos. |
| `obtenerProducto(id)` | Devuelve un producto por su id. |
| `agregarProducto(datos)` | Agrega un producto y vuelve a dibujar el catálogo. |
| `obtenerTarjetas()` | Devuelve las tarjetas del catálogo. |
| `alternarVisibilidad(tarjeta, motivo, ocultar)` | Oculta o muestra una tarjeta por un motivo (búsqueda, filtro, etc.). |
| `actualizarResumen()` | Recalcula el texto "Mostrando X de Y productos". |
| `formatearPrecio(valor)` | Da formato de pesos colombianos (COP). |

Cada vez que el catálogo se dibuja se emite el evento `catalogo:renderizado`.

## Flujo de trabajo con Git

- La rama `main` siempre contiene una versión que funciona.
- Cada historia de usuario se desarrolla en su propia rama: `feature/hu-XX-descripcion`.
- Los cambios llegan a `main` mediante *pull requests* en GitHub.
- Los archivos listados en `.gitignore` (por ejemplo `.env` y `*.log`) nunca se suben al repositorio.
