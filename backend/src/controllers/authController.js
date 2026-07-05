const { OAuth2Client } = require('google-auth-library');
const jwt = require('jsonwebtoken');
const pool = require('../database/connection');
const { revokeToken } = require('../security/authMiddleware');

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const loginGoogle = async (req, res) => {
    try {
        const { credential } = req.body;
        
        const ticket = await client.verifyIdToken({
            idToken: credential,
            audience: process.env.GOOGLE_CLIENT_ID,
        });
        
        const payload = ticket.getPayload();
        const { email, name, sub: google_id } = payload;

        const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
        let user = rows[0];

        if (!user) {
            const [result] = await pool.query(
                'INSERT INTO users (email, name, google_id, role) VALUES (?, ?, ?, ?)',
                [email, name, google_id, 'Client']
            );
            user = { id: result.insertId, email, name, role: 'Client' };
        }

        const token = jwt.sign(
            { id: user.id, email: user.email, name: user.name, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRATION }
        );

        res.json({ token, user: { name: user.name, email: user.email, role: user.role } });
    } catch (error) {
        res.status(401).json({ error: 'AUTENTICACION_FALLIDA', message: 'Error al verificar las credenciales.' });
    }
};

const logout = (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (token) {
        revokeToken(token); 
    }
    res.json({ message: 'Sesión cerrada exitosamente.' });
};

module.exports = { loginGoogle, logout };