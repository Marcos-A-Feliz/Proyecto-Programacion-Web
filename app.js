require('dotenv').config()

const express = require('express')
const mongoose = require('mongoose')
const Producto = require('./models/Producto')

const app = express()
const PORT = process.env.PORT || 3000

app.use(express.json())

function manejarError(error, res) {
    if (error.name === 'CastError') {
        return res.status(400).json({ mensaje: 'Id no valido' })
    }

    if (error.name === 'ValidationError') {
        return res.status(400).json({ mensaje: 'Datos no validos: ' + error.message })
    }

    console.error(error)
    res.status(500).json({ mensaje: 'Error interno del servidor' })
}

function validarProducto(body) {
    const { nombre, descripcion, precio } = body

    if (precio === undefined || precio === null || precio === '') {
        return 'El precio es obligatorio'
    }

    if (!nombre || !descripcion) {
        return 'Los campos nombre y descripcion son obligatorios'
    }

    const precioNumerico = parseFloat(precio)
    if (isNaN(precioNumerico) || precioNumerico <= 0) {
        return 'El precio debe ser un número mayor a cero'
    }

    return null
}
app.get('/productos', async (req, res) => {
    try {
        const productos = await Producto.find()
        res.json(productos)
    } catch (error) {
        manejarError(error, res)
    }
})

app.get('/productos/:id', async (req, res) => {
    try {
        const producto = await Producto.findById(req.params.id)

        if (!producto) {
            return res.status(404).json({ mensaje: 'Producto no encontrado' })
        }

        res.json(producto)
    } catch (error) {
        manejarError(error, res)
    }
})

app.post('/productos', async (req, res) => {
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
})

app.put('/productos/:id', async (req, res) => {
    const errorValidacion = validarProducto(req.body)
    if (errorValidacion) {
        return res.status(400).json({ mensaje: errorValidacion })
    }

    try {
        const { nombre, descripcion, precio } = req.body

        // new: true devuelve el producto ya actualizado; runValidators aplica las reglas del schema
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
})

app.delete('/productos/:id', async (req, res) => {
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
})

app.use((req, res) => {
    res.status(404).json({ mensaje: 'Ruta no encontrada' })
})

app.use((error, req, res, next) => {
    if (res.headersSent) {
        return next(error)
    }

    const status = Number.isInteger(error.status) && error.status >= 400 && error.status < 600
        ? error.status
        : 500
    const mensaje = status === 400
        ? 'La solicitud contiene JSON inválido'
        : status < 500
            ? 'Solicitud no válida'
            : 'Error interno del servidor'

    if (status >= 500) {
        console.error(error)
    }

    res.status(status).json({ mensaje })
})

// Conexión a MongoDB
mongoose.connect(process.env.MONGODB_URI)
    .then(() => {
        console.log('Conectado a MongoDB')
        app.listen(PORT, () => {
            console.log('Servidor corriendo en http://localhost:' + PORT)
        })
    })
    .catch((error) => {
        console.error('Error al conectar con MongoDB:', error.message)
    })