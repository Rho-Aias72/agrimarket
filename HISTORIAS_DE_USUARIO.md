# Historias de usuario – AgriMarket v1.1

Historias definidas por el equipo para la versión 1.1 de AgriMarket (módulo *Mantenimiento de Software*). Cada una se implementa en su propia rama y llega a `main` mediante un *pull request*.

**Formato:** Como *[rol]*, quiero *[acción]*, para *[beneficio]*. Cada historia incluye criterios de aceptación, prioridad, estimación en puntos de historia, responsable, rama y archivo de trabajo.

## Resumen

| ID | Historia | Prioridad | Puntos | Responsable | Rama |
| --- | --- | --- | --- | --- | --- |
| HU-01 | Buscar productos por nombre | Alta | 2 | Santiago Camargo Teheran | `feature/hu-01-buscar` |
| HU-02 | Filtrar productos por categoría | Alta | 2 | Santiago Camargo Teheran | `feature/hu-02-filtrar` |
| HU-03 | Carrito de compras | Alta | 5 | Santiago Camargo Teheran | `feature/hu-03-carrito` |
| HU-04 | Publicar un producto | Media | 5 | Santiago Camargo Teheran | `feature/hu-04-publicar` |
| HU-05 | Ordenar productos por precio o nombre | Media | 3 | Santiago Camargo Teheran | `feature/hu-05-ordenar` |

---

## HU-01 · Buscar productos por nombre

**Como** comprador, **quiero** buscar productos escribiendo su nombre, **para** encontrar rápidamente lo que necesito sin recorrer todo el catálogo.

**Criterios de aceptación**

1. Al escribir en el campo "Buscar producto" solo se muestran los productos cuyo nombre contiene el texto escrito.
2. La búsqueda no distingue mayúsculas, minúsculas ni tildes: "cafe" encuentra "Café de origen".
3. Si ningún producto coincide, aparece el mensaje "No encontramos productos con esos criterios."
4. Al borrar el texto se vuelve a mostrar el catálogo completo.

**Prioridad:** Alta · **Puntos:** 2 · **Responsable:** Santiago Camargo Teheran · **Rama:** `feature/hu-01-buscar` · **Archivo:** `js/modulos/hu01-buscar.js`

---

## HU-02 · Filtrar productos por categoría

**Como** comprador, **quiero** filtrar el catálogo por categoría (frutas, verduras, tubérculos, etc.), **para** ver solo el tipo de producto que me interesa.

**Criterios de aceptación**

1. Existe la lista "Categoría" con la opción "Todas las categorías" y una opción por cada categoría del catálogo, con su número de productos.
2. Al elegir una categoría solo se muestran sus productos.
3. El filtro se puede combinar con la búsqueda por nombre (HU-01).
4. Al elegir "Todas las categorías" se muestra el catálogo completo.

**Prioridad:** Alta · **Puntos:** 2 · **Responsable:** Santiago Camargo Teheran · **Rama:** `feature/hu-02-filtrar` · **Archivo:** `js/modulos/hu02-filtrar.js`

---

## HU-03 · Carrito de compras

**Como** comprador, **quiero** agregar productos a un carrito y ver el total a pagar, **para** organizar mi pedido antes de confirmarlo.

**Criterios de aceptación**

1. Cada producto tiene el botón "Agregar al carrito".
2. El encabezado muestra cuántas unidades hay en el carrito.
3. En el carrito puedo aumentar, disminuir o quitar productos, y veo el subtotal de cada uno y el total en pesos colombianos.
4. No se pueden agregar más unidades que las disponibles.
5. El carrito se conserva al recargar la página.

**Prioridad:** Alta · **Puntos:** 5 · **Responsable:** Santiago Camargo Teheran · **Rama:** `feature/hu-03-carrito` · **Archivo:** `js/modulos/hu03-carrito.js`

---

## HU-04 · Publicar un producto

**Como** productor campesino, **quiero** publicar un producto con su precio y la cantidad disponible, **para** ofrecerlo directamente a los compradores.

**Criterios de aceptación**

1. El botón "Publicar producto" muestra un formulario con nombre, categoría, precio, unidad de venta, cantidad disponible, productor y municipio.
2. Todos los campos son obligatorios; el precio debe ser mayor que 0 y la cantidad un número entero mayor o igual a 0. Si hay errores, se muestran mensajes claros y el producto no se publica.
3. Al publicar, el producto aparece de inmediato en el catálogo y se muestra un mensaje de confirmación.
4. Los productos publicados se conservan al recargar la página.

**Prioridad:** Media · **Puntos:** 5 · **Responsable:** Santiago Camargo Teheran · **Rama:** `feature/hu-04-publicar` · **Archivo:** `js/modulos/hu04-publicar.js`

---

## HU-05 · Ordenar productos por precio o nombre

**Como** comprador, **quiero** ordenar los productos por precio o por nombre, **para** comparar opciones y encontrar las más económicas.

**Criterios de aceptación**

1. Existe la lista "Ordenar por" con las opciones: Destacados, Precio: menor a mayor, Precio: mayor a menor y Nombre (A–Z).
2. Al elegir una opción, los productos se reorganizan de inmediato.
3. El orden elegido se mantiene al buscar, filtrar o publicar un producto nuevo.

**Prioridad:** Media · **Puntos:** 3 · **Responsable:** Santiago Camargo Teheran · **Rama:** `feature/hu-05-ordenar` · **Archivo:** `js/modulos/hu05-ordenar.js`

---

## Definición de terminado

Una historia está terminada cuando:

- Su código está en su propia rama y el mensaje del commit incluye el ID de la historia, por ejemplo `feat(HU-01): ...`.
- Se probó en el navegador y cumple todos sus criterios de aceptación.
- Se integró a `main` mediante un *pull request*.
