import math
import sqlite3
import sys
from pathlib import Path

from flask import Flask, g, jsonify, request, send_from_directory

CARPETA = Path(__file__).resolve().parent
RAIZ = CARPETA.parent
BASE_DATOS = CARPETA / "agrimarket.db"

CATEGORIAS = ("Frutas", "Verduras", "Tubérculos", "Granos y café", "Lácteos", "Miel y panela", "Otros")
UNIDADES = ("kg", "libra", "unidad", "docena", "atado", "litro", "frasco 500 g")
COLUMNAS = "id, nombre, categoria, precio, unidad, stock, productor, municipio, icono, publicado"


def texto(valor):
    return valor.strip() if isinstance(valor, str) else ""


def numero(valor):
    if isinstance(valor, bool) or not isinstance(valor, (int, float)):
        return None
    if not math.isfinite(valor) or abs(valor) >= 10**12:
        return None
    return valor


def validar(datos):
    producto = {
        "nombre": texto(datos.get("nombre")),
        "categoria": texto(datos.get("categoria")),
        "precio": numero(datos.get("precio")),
        "unidad": texto(datos.get("unidad")),
        "stock": numero(datos.get("stock")),
        "productor": texto(datos.get("productor")),
        "municipio": texto(datos.get("municipio")),
        "icono": texto(datos.get("icono"))[:8] or None,
    }
    errores = {}
    if not 3 <= len(producto["nombre"]) <= 60:
        errores["nombre"] = "Escribe un nombre de al menos 3 letras."
    if producto["categoria"] not in CATEGORIAS:
        errores["categoria"] = "Selecciona una categoría."
    if producto["precio"] is None or round(producto["precio"]) < 1:
        errores["precio"] = "El precio debe ser mayor que 0."
    else:
        producto["precio"] = round(producto["precio"])
    if producto["unidad"] not in UNIDADES:
        errores["unidad"] = "Selecciona la unidad de venta."
    if producto["stock"] is None or producto["stock"] != int(producto["stock"]) or producto["stock"] < 0:
        errores["stock"] = "La cantidad debe ser un número entero mayor o igual a 0."
    else:
        producto["stock"] = int(producto["stock"])
    if not 3 <= len(producto["productor"]) <= 60:
        errores["productor"] = "Escribe el nombre del productor o de la finca."
    if not 3 <= len(producto["municipio"]) <= 60:
        errores["municipio"] = "Escribe el municipio y el departamento."
    return producto, errores


def a_diccionario(fila):
    producto = dict(fila)
    producto["publicado"] = bool(producto["publicado"])
    return producto


def crear_app(base_datos=BASE_DATOS):
    app = Flask(__name__, static_folder=None)
    app.json.ensure_ascii = False
    app.json.sort_keys = False

    def conexion():
        if "conexion" not in g:
            g.conexion = sqlite3.connect(base_datos)
            g.conexion.row_factory = sqlite3.Row
        return g.conexion

    @app.teardown_appcontext
    def cerrar_conexion(_error):
        abierta = g.pop("conexion", None)
        if abierta is not None:
            abierta.close()

    @app.get("/")
    @app.get("/index.html")
    def inicio():
        return send_from_directory(RAIZ, "index.html")

    @app.get("/favicon.ico")
    def icono():
        return "", 204

    @app.get("/css/<path:archivo>")
    def estilos(archivo):
        return send_from_directory(RAIZ / "css", archivo)

    @app.get("/js/<path:archivo>")
    def scripts(archivo):
        return send_from_directory(RAIZ / "js", archivo)

    @app.get("/api/productos")
    def listar_productos():
        filas = conexion().execute(f"SELECT {COLUMNAS} FROM productos ORDER BY id").fetchall()
        return jsonify([a_diccionario(fila) for fila in filas])

    @app.post("/api/productos")
    def publicar_producto():
        datos = request.get_json(silent=True)
        if not isinstance(datos, dict):
            return jsonify({"errores": {"general": "Los datos del producto deben enviarse en formato JSON."}}), 400
        producto, errores = validar(datos)
        if errores:
            return jsonify({"errores": errores}), 400
        base = conexion()
        cursor = base.execute(
            "INSERT INTO productos (nombre, categoria, precio, unidad, stock, productor, municipio, icono, publicado) "
            "VALUES (:nombre, :categoria, :precio, :unidad, :stock, :productor, :municipio, :icono, 1)",
            producto,
        )
        base.commit()
        fila = base.execute(f"SELECT {COLUMNAS} FROM productos WHERE id = ?", (cursor.lastrowid,)).fetchone()
        return jsonify(a_diccionario(fila)), 201

    return app


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    if not BASE_DATOS.exists():
        print("No se encontró la base de datos backend/agrimarket.db.")
        print("Ejecute primero: python backend/migrar_datos.py")
        sys.exit(1)
    crear_app().run(host="127.0.0.1", port=5000)
