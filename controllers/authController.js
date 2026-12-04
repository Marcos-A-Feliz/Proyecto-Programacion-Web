const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const Usuario = require('../models/Usuario')

// Nunca se envía el hash de la contraseña al cliente
function datosPublicos(usuario) {
    return {
        _id: usuario._id,
        nombre: usuario.nombre,
        email: usuario.email
    }
}

// typeof evita que lleguen objetos como { "$ne": null } a las consultas
function esTextoValido(valor) {
    return typeof valor === 'string' && valor.trim() !== ''
}

// POST /auth/registro (pública)
const registrarUsuario = async (req, res) => {
    const { nombre, email, password } = req.body

    if (!esTextoValido(nombre) || !esTextoValido(email) || !esTextoValido(password)) {
        return res.status(400).json({ mensaje: 'Los campos nombre, email y password son obligatorios' })
    }

    try {
        // Así Ex@Mail.com y ex@mail.com cuentan como el mismo usuario
        const emailNormalizado = email.trim().toLowerCase()

        const usuarioExistente = await Usuario.findOne({ email: emailNormalizado })
        if (usuarioExistente) {
            return res.status(409).json({ mensaje: 'Ya existe un usuario con ese email' })
        }

        // Se guarda solo el hash para que una filtración de la base no exponga las contraseñas
        // 10 = rondas de sal: más alto es más seguro pero más lento
        const passwordEncriptada = await bcrypt.hash(password, 10)

        const nuevoUsuario = await Usuario.create({
            nombre,
            email: emailNormalizado,
            password: passwordEncriptada
        })

        res.status(201).json({
            mensaje: 'Usuario registrado',
            usuario: datosPublicos(nuevoUsuario)
        })
    } catch (error) {
        // 11000: el índice único atrapa el duplicado si dos registros llegan a la vez
        if (error.code === 11000) {
            return res.status(409).json({ mensaje: 'Ya existe un usuario con ese email' })
        }
        console.error(error)
        res.status(500).json({ mensaje: 'Error interno del servidor' })
    }
}

// POST /auth/login (pública)
const iniciarSesion = async (req, res) => {
    const { email, password } = req.body

    if (!esTextoValido(email) || !esTextoValido(password)) {
        return res.status(400).json({ mensaje: 'Los campos email y password son obligatorios' })
    }

    try {
        const usuario = await Usuario.findOne({ email: email.trim().toLowerCase() })

        // bcrypt no se desencripta: compare vuelve a calcular el hash con la sal guardada
        const passwordCorrecta = usuario
            ? await bcrypt.compare(password, usuario.password)
            : false

        // Mismo mensaje en ambos casos para no revelar si el email está registrado
        if (!passwordCorrecta) {
            return res.status(401).json({ mensaje: 'Credenciales invalidas' })
        }

        // JWT_SECRET viene de .env para no subir la clave de firma al repositorio
        // Solo el id en el payload (cualquiera puede leerlo) y 1h para limitar el daño si se filtra
        const token = jwt.sign(
            { id: usuario._id },
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
        )

        res.status(200).json({
            mensaje: 'Login exitoso',
            token,
            usuario: datosPublicos(usuario)
        })
    } catch (error) {
        console.error(error)
        res.status(500).json({ mensaje: 'Error interno del servidor' })
    }
}

module.exports = { registrarUsuario, iniciarSesion }
