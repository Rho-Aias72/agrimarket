# AgriMarket

Plataforma web que conecta a pequeños productores agrícolas con consumidores, sin intermediarios.

> Proyecto académico. AgriMarket nació en el módulo *Análisis y Diseño de Sistemas*. La versión 1.1 se construyó en el módulo *Mantenimiento de Software* con Git y GitHub, y la versión 2.0 migra la aplicación a una arquitectura cliente-servidor con Python, Flask y SQLite.

## Novedades de la versión 2.0

- El catálogo se guarda en una base de datos SQLite y se consulta mediante una API REST; ya no se carga desde `js/datos.js`.
- Los productos publicados por los productores quedan guardados en el servidor, de modo que todos los compradores los ven desde cualquier navegador.
- El servidor valida cada producto con las mismas reglas del formulario de publicación.
- La búsqueda, el filtro por categoría, el orden y el carrito funcionan igual que en la versión 1.1.

La versión 1.1, que funciona sin servidor, sigue disponible en la etiqueta `v1.1`.

## Requisitos

- Python 3.10 o superior.
- Un navegador actualizado (Chrome, Edge o Firefox).

## Cómo ejecutarlo

```bash
python3 -m venv .venv
source .venv/bin/activate          # En Windows: .venv\Scripts\activate
pip install -r requirements.txt
python backend/migrar_datos.py     # Solo la primera vez: crea backend/agrimarket.db
python backend/app.py
```

Después abre <http://127.0.0.1:5000> en el navegador.

Para ejecutar las pruebas automáticas:

```bash
python -m unittest discover -s backend -v
```

## Estructura

```text
agrimarket/
├── index.html                Página principal
├── css/estilos.css           Estilos
├── js/app.js                 Lógica del catálogo, consumo de la API y API para módulos
├── js/modulos/               Un archivo por historia de usuario (HU-01 a HU-05)
├── js/datos.js               Datos de la versión 1.1, fuente de la migración
├── backend/app.py            Servidor web y API REST (Flask)
├── backend/esquema.sql       Estructura de la base de datos
├── backend/migrar_datos.py   Migración de js/datos.js a SQLite
├── backend/test_app.py       Pruebas automáticas de la API
├── requirements.txt          Dependencias de Python
├── .gitignore                Archivos que Git no debe subir
└── README.md                 Este documento
```

## API REST

| Método | Ruta | Respuesta |
| --- | --- | --- |
| GET | `/api/productos` | Catálogo completo en formato JSON. |
| POST | `/api/productos` | 201 con el producto creado, o 400 con los errores de validación. |

## Tecnologías

- Frontend: HTML5, CSS3 y JavaScript, sin librerías externas.
- Backend: Python 3 con Flask.
- Base de datos: SQLite, mediante el módulo `sqlite3` de Python.

## API para módulos

`js/app.js` expone el objeto global `AgriMarket`, para que las nuevas funcionalidades se agreguen sin modificar el código existente:

| Función | Para qué sirve |
| --- | --- |
| `obtenerProductos()` | Devuelve la lista de productos. |
| `obtenerProducto(id)` | Devuelve un producto por su id. |
| `agregarProducto(datos)` | Agrega un producto solo en la página actual y vuelve a dibujar el catálogo. |
| `publicarProducto(datos)` | Envía un producto al servidor y, si se guarda, lo agrega al catálogo. Devuelve una promesa. |
| `obtenerTarjetas()` | Devuelve las tarjetas del catálogo. |
| `alternarVisibilidad(tarjeta, motivo, ocultar)` | Oculta o muestra una tarjeta por un motivo (búsqueda, filtro, etc.). |
| `actualizarResumen()` | Recalcula el texto "Mostrando X de Y productos". |
| `formatearPrecio(valor)` | Da formato de pesos colombianos (COP). |

Cada vez que el catálogo se dibuja se emite el evento `catalogo:renderizado`.

## Flujo de trabajo con Git

- La rama `main` siempre contiene una versión que funciona.
- Cada cambio se desarrolla en su propia rama (`feature/...` o `migracion/...`) y llega a `main` mediante un *pull request* en GitHub.
- Las versiones estables se marcan con etiquetas: `v1.1` y `v2.0`.
- Los archivos listados en `.gitignore` (por ejemplo `.env`, `*.log`, `.venv/` y la base de datos local) nunca se suben al repositorio.
