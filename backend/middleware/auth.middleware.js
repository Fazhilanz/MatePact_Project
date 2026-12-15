const jwt = require('jsonwebtoken');
const User = require('../models/user');

// AUTHENTICATION
const authenticate = async (req, res, next) => {
    try {
        // 1. Ambil token dari Authorization Header
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                success: false,
                message: 'Token autentikasi tidak ditemukan.'
            });
        }

       const parts = authHeader.trim().split(/\s+/);

if (parts.length !== 2 || !parts[1]) {
    return res.status(401).json({
        success: false,
        message: 'Format token autentikasi tidak valid.'
    });
}

const token = parts[1];

        // 2. Periksa JWT Secret
        if (!process.env.JWT_SECRET) {
            return res.status(500).json({
                success: false,
                message: 'Konfigurasi autentikasi server bermasalah.'
            });
        }

        // 3. Verifikasi token
        const decoded = jwt.verify(
    token,
    process.env.JWT_SECRET,
    {
        algorithms: ['HS256']
    }
);

if (!Number.isSafeInteger(decoded.id) || decoded.id <= 0) {
    return res.status(401).json({
        success: false,
        message: 'Token tidak valid.'
    });
}
        // 4. Cari pengguna di database
        const user = await User.findByPk(decoded.id, {
            attributes: { exclude: ['password'] }
        });

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Akun tidak ditemukan.'
            });
        }

        // Periksa status akun aktif
if (!user.isActive) {
    return res.status(403).json({
        success: false,
        message: 'Akun kamu telah dinonaktifkan oleh admin.'
    });
}

        // 6. Simpan informasi pengguna ke request
        req.user = user;

        next();

    } catch (error) {
        if (
            error.name === 'JsonWebTokenError' ||
            error.name === 'TokenExpiredError' ||
            error.name === 'NotBeforeError'
        ) {
            return res.status(401).json({
                success: false,
                message: 'Token tidak valid atau sudah kedaluwarsa.'
            });
        }

        console.error('Authentication Error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Terjadi kesalahan pada server.'
        });
    }
};

// AUTHORIZATION
const authorizeRoles = (...allowedRoles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: 'Autentikasi diperlukan.'
            });
        }

        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: 'Kamu tidak memiliki izin untuk mengakses fitur ini.'
            });
        }

        next();
    };
};

module.exports = {
    authenticate,
    authorizeRoles
};
