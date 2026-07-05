const jwt = require('jsonwebtoken');

const revokedTokens = new Set(); 

const verifyToken = (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1];
    
    if (!token) {
        return res.status(401).json({ error: 'TOKEN_REQUERIDO', message: 'No se proporcionó un token de acceso.' });
    }
    
    if (revokedTokens.has(token)) {
        return res.status(401).json({ error: 'TOKEN_REVOCADO', message: 'El token ha sido invalidado por cierre de sesión.' });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();
    } catch (error) {
        return res.status(401).json({ error: 'TOKEN_INVALIDO', message: 'El token proporcionado expiró o fue alterado.' });
    }
};

const verifyRole = (roleRequired) => {
    return (req, res, next) => {
        if (req.user?.role !== roleRequired) {
            return res.status(403).json({ error: 'ACCESO_DENEGADO', message: 'No cuenta con los permisos necesarios para esta acción.' });
        }
        next();
    };
};

const revokeToken = (token) => {
    revokedTokens.add(token);
};

module.exports = { verifyToken, verifyRole, revokeToken };