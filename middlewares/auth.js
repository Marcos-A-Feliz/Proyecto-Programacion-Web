const jwt = require('jsonwebtoken')

// Se coloca antes de los controladores para cortar con 401 sin llegar a la base de datos
const verificarToken = (req, res, next) => {
    const encabezado = req.headers.authorization

    // "Bearer <token>" es el formato estándar que envían Postman y los clientes HTTP
    if (!encabezado || !encabezado.startsWith('Bearer ')) {
        return res.status(401).json({ mensaje: 'Falta el token de autenticación' })
    }

    const token = encabezado.split(' ')[1]

    try {
        // verify comprueba firma y expiración; el id queda en req.usuario para los controladores
        const datosToken = jwt.verify(token, process.env.JWT_SECRET)
        req.usuario = datosToken
        next()
    } catch (error) {
        // Token alterado, mal formado o expirado
        return res.status(401).json({ mensaje: 'Token inválido o expirado' })
    }
}

module.exports = verificarToken
