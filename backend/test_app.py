import tempfile
import unittest
from pathlib import Path

from app import crear_app
from migrar_datos import migrar


class PruebasApiProductos(unittest.TestCase):
    def setUp(self):
        self.carpeta = tempfile.TemporaryDirectory()
        base_datos = Path(self.carpeta.name) / "agrimarket_pruebas.db"
        migrar(base_datos)
        self.cliente = crear_app(base_datos).test_client()

    def tearDown(self):
        self.carpeta.cleanup()

    def producto_nuevo(self, **cambios):
        producto = {
            "nombre": "Guanábana",
            "categoria": "Frutas",
            "precio": 6000,
            "unidad": "kg",
            "stock": 50,
            "productor": "Finca El Paraíso",
            "municipio": "Lebrija, Santander",
            "icono": "🍊",
        }
        producto.update(cambios)
        return producto

    def test_lista_los_13_productos_migrados(self):
        respuesta = self.cliente.get("/api/productos")
        productos = respuesta.get_json()
        self.assertEqual(respuesta.status_code, 200)
        self.assertEqual(len(productos), 13)
        self.assertEqual(productos[0]["nombre"], "Mango de azúcar")
        self.assertEqual(productos[-1]["nombre"], "Miel de abejas")

    def test_publica_un_producto_valido(self):
        respuesta = self.cliente.post("/api/productos", json=self.producto_nuevo())
        self.assertEqual(respuesta.status_code, 201)
        self.assertEqual(respuesta.get_json()["id"], 14)
        self.assertTrue(respuesta.get_json()["publicado"])
        self.assertEqual(len(self.cliente.get("/api/productos").get_json()), 14)

    def test_rechaza_un_producto_con_datos_invalidos(self):
        respuesta = self.cliente.post("/api/productos", json=self.producto_nuevo(nombre="Pa", precio=0, stock=-1))
        self.assertEqual(respuesta.status_code, 400)
        self.assertEqual(set(respuesta.get_json()["errores"]), {"nombre", "precio", "stock"})
        self.assertEqual(len(self.cliente.get("/api/productos").get_json()), 13)

    def test_entrega_la_pagina_principal(self):
        respuesta = self.cliente.get("/")
        self.assertEqual(respuesta.status_code, 200)
        self.assertIn("AgriMarket", respuesta.get_data(as_text=True))
        respuesta.close()


if __name__ == "__main__":
    unittest.main()
