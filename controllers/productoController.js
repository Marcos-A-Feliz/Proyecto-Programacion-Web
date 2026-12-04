const Producto = require('../models/Producto')

// Centraliza la traducción de errores de Mongoose a códigos HTTP para no repetirla en cada ruta
function manejarError(error, res) {
    // CastError: el id de la URL no tiene formato de ObjectId
    if (error.name === 'CastError') {
        return res.status(400).json({ mensaje: 'Id no valido' })
    }

    if (error.name === 'ValidationError') {
        return res.status(400).json({ mensaje: 'Datos no validos: ' + error.message })
    }

    console.error(error)
    res.status(500).json({ mensaje: 'Error interno del servidor' })
}

// Devuelve un mensaje de error o null; valida antes de la base para dar mensajes propios
function validarProducto(body) {
    const { nombre, descripcion, precio } = body

    // No se usa !precio porque 0 es falsy y daría "obligatorio" en vez de "mayor a cero"
    if (precio === undefined || precio === null || precio === '') {
        return 'El precio es obligatorio'
    }

    if (!nombre || !descripcion) {
        return 'Los campos nombre y descripcion son obligatorios'
    }

    // parseFloat acepta precios enviados como texto ("12.5"), por ejemplo desde formularios
    const precioNumerico = parseFloat(precio)
    if (isNaN(precioNumerico) || precioNumerico <= 0) {
        return 'El precio debe ser un número mayor a cero'
    }

    return null
}

// GET /productos (pública)
const listarProductos = async (req, res) => {
    try {
        const productos = await Producto.find()
        res.json(productos)
    } catch (error) {
        manejarError(error, res)
    }
}

// GET /productos/:id (pública)
const obtenerProducto = async (req, res) => {
    try {
        const producto = await Producto.findById(req.params.id)

        if (!producto) {
            return res.status(404).json({ mensaje: 'Producto no encontrado' })
        }

        res.json(producto)
    } catch (error) {
        manejarError(error, res)
    }
}

// POST /productos (requiere token)
const crearProducto = async (req, res) => {
    const errorValidacion = validarProducto(req.body)
    if (errorValidacion) {
        return res.status(400).json({ mensaje: errorValidacion })
    }

    try {
        const { nombre, descripcion, precio } = req.body

        const nuevoProducto = await Producto.create({
            nombre,
            descripcion,
            precio: parseFloat(precio)
        })

        res.status(201).json(nuevoProducto)
    } catch (error) {
        manejarError(error, res)
    }
}

// PUT /productos/:id (requiere token)
const actualizarProducto = async (req, res) => {
    const errorValidacion = validarProducto(req.body)
    if (errorValidacion) {
        return res.status(400).json({ mensaje: errorValidacion })
    }

    try {
        const { nombre, descripcion, precio } = req.body

        // new: true devuelve el producto ya actualizado; runValidators porque las actualizaciones no validan el schema por defecto
        const productoActualizado = await Producto.findByIdAndUpdate(
            req.params.id,
            { nombre, descripcion, precio: parseFloat(precio) },
            { new: true, runValidators: true }
        )

        if (!productoActualizado) {
            return res.status(404).json({ mensaje: 'Producto no encontrado' })
        }

        res.json(productoActualizado)
    } catch (error) {
        manejarError(error, res)
    }
}

// DELETE /productos/:id (requiere token)
const eliminarProducto = async (req, res) => {
    try {
        const productoEliminado = await Producto.findByIdAndDelete(req.params.id)

        if (!productoEliminado) {
            return res.status(404).json({ mensaje: 'Producto no encontrado' })
        }

        res.json({
            mensaje: 'Producto eliminado',
            producto: productoEliminado
        })
    } catch (error) {
        manejarError(error, res)
    }
}

module.exports = {
    listarProductos,
    obtenerProducto,
    crearProducto,
    actualizarProducto,
    eliminarProducto
}
