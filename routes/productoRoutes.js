const express = require('express')
const router = express.Router()
const verificarToken = require('../middlewares/auth')
const {
    listarProductos,
    obtenerProducto,
    crearProducto,
    actualizarProducto,
    eliminarProducto
} = require('../controllers/productoController')

// Lectura pública: cualquiera puede consultar el catálogo
router.get('/', listarProductos)
router.get('/:id', obtenerProducto)

// Escritura protegida: verificarToken corre antes y corta con 401 si no hay token válido
router.post('/', verificarToken, crearProducto)
router.put('/:id', verificarToken, actualizarProducto)
router.delete('/:id', verificarToken, eliminarProducto)

module.exports = router
