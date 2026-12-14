import jwt from 'jsonwebtoken'

function rejectAuth(response, error, next) {
    if (typeof response.clearCookie !== 'function') return next(new Error(error))
    response.clearCookie('auth_token', { httpOnly: true, path: '/', sameSite: 'strict' })
    return response.status(401).json({ error })
}

export default function AuthMiddleware(request, response, next) {
    const token = request.cookies?.auth_token
    if (!token) {
        return rejectAuth(response, 'Token ausente', next)
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET)
        if (typeof decoded !== 'object' || !Number.isInteger(decoded.id)) {
            return rejectAuth(response, 'Token inválido', next)
        }

        request.user = decoded
        request.userId = decoded.id
    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            return rejectAuth(response, 'Token expirado', next)
        }
        return rejectAuth(response, 'Token inválido', next)
    }

    return next()
}
