export default function ParseCookiesMiddleware(request, response, next) {
    const cookies = (request.headers.cookie ?? '').split(';')
    const authCookie = cookies.map((cookie) => cookie.trim())
        .find((cookie) => cookie.startsWith('auth_token='))

    request.cookies = { auth_token: authCookie?.slice('auth_token='.length) }
    return next()
}
