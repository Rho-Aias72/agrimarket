import argparse
import re
import sqlite3
import sys
from pathlib import Path

CARPETA = Path(__file__).resolve().parent
RAIZ = CARPETA.parent
ORIGEN = RAIZ / "js" / "datos.js"
DESTINO = CARPETA / "agrimarket.db"
ESQUEMA = CARPETA / "esquema.sql"

CAMPOS = ("id", "nombre", "categoria", "precio", "unidad", "stock", "productor", "municipio", "icono")
INSERTAR = (
    "INSERT INTO productos (id, nombre, categoria, precio, unidad, stock, productor, municipio, icono) "
    "VALUES (:id, :nombre, :categoria, :precio, :unidad, :stock, :productor, :municipio, :icono)"
)

PATRON_OBJETO = re.compile(r"\{([^{}]*)\}")
PATRON_PAR = re.compile(r"(\w+)\s*:\s*('(?:[^'\\]|\\.)*'|-?\d+(?:\.\d+)?)")


def convertir(valor):
    if valor.startswith("'"):
        return valor[1:-1].replace("\\'", "'")
    return float(valor) if "." in valor else int(valor)


def leer_productos(ruta):
    texto = ruta.read_text(encoding="utf-8")
    productos = []
    for objeto in PATRON_OBJETO.findall(texto):
        pares = {clave: convertir(valor) for clave, valor in PATRON_PAR.findall(objeto)}
        productos.append({campo: pares.get(campo) for campo in CAMPOS})
    return productos


def migrar(ruta_db, ruta_origen=ORIGEN):
    productos = leer_productos(ruta_origen)
    if not productos:
        raise ValueError(f"No se encontraron productos en {ruta_origen}")
    conexion = sqlite3.connect(ruta_db)
    try:
        conexion.executescript(ESQUEMA.read_text(encoding="utf-8"))
        conexion.executemany(INSERTAR, productos)
        conexion.commit()
        total = conexion.execute("SELECT COUNT(*) FROM productos").fetchone()[0]
    finally:
        conexion.close()
    return productos, total


def pesos(valor):
    return "$ " + f"{valor:,}".replace(",", ".")


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    parser = argparse.ArgumentParser(description="Migra el catálogo de AgriMarket 1.1 (js/datos.js) a SQLite.")
    parser.add_argument("--forzar", action="store_true", help="borra la base de datos existente y la crea de nuevo")
    argumentos = parser.parse_args()

    if DESTINO.exists():
        if not argumentos.forzar:
            print(f"La base de datos ya existe: {DESTINO.relative_to(RAIZ)}")
            print("Use la opción --forzar para crearla de nuevo.")
            return 1
        DESTINO.unlink()

    productos, total = migrar(DESTINO)

    print("Migración de datos de AgriMarket 1.1 a SQLite")
    print(f"Origen:  {ORIGEN.relative_to(RAIZ)}")
    print(f"Destino: {DESTINO.relative_to(RAIZ)}")
    print()
    print(f"{'ID':>3}  {'Producto':<18}  {'Categoría':<14}  {'Precio':>10}  {'Stock':>5}")
    for producto in productos:
        print(
            f"{producto['id']:>3}  {producto['nombre']:<18}  {producto['categoria']:<14}  "
            f"{pesos(producto['precio']):>10}  {producto['stock']:>5}"
        )
    print()
    print(f"Productos leídos de js/datos.js: {len(productos)}")
    print(f"Productos guardados en SQLite:   {total}")
    if total != len(productos):
        print("Resultado: ERROR, los totales no coinciden.")
        return 1
    print("Resultado: migración completada sin pérdida de datos.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
