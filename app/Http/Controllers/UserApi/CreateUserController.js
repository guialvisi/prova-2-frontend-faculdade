import { registerUser } from '../../../Services/ProfileService.js';

export default async function CreateUserController(request, response) {
    try {
        const { name, email, password } = request.body ?? {};

        const error = [];

        if (!name) {
            error.push("name obrigatório!");
        }

        if (!email) {
            error.push("email obrigatório!");
        }

        if (!password) {
            error.push("password obrigatório!");
        }

        if (error.length > 0) {
            return response.status(400).json({ error: error });
        }

        if (![name, email, password].every((value) => typeof value === 'string' && value.trim())
            || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
            || Buffer.byteLength(password) > 72) {
            return response.status(400).json({ error: 'Informe nome, e-mail válido e senha de até 72 bytes' });
        }

        const user = await registerUser({ name: name.trim(), email: email.trim(), password });
        return response.status(201).json(user);
    } catch (error) {
        console.error(error);

        if (error.name === "SequelizeUniqueConstraintError") {
            return response.status(409).json({
                error: error.errors[0].message
            });
        }

        return response.status(500).json({
            error: "Internal server error"
        });
    }
}