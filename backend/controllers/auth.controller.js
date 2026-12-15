
const User = require('../models/user');
const { UniqueConstraintError, ValidationError } = require('sequelize');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// REGISTER
const register = async (req, res) => {
    try {
        const {
            fullName,
            email,
            password,
            role,
            nim,
            nidnNip,
            studyProgram,
            faculty
        } = req.body;

        // 1. Validasi field wajib
        if (!fullName || !email || !password || !role) {
            return res.status(400).json({
                success: false,
                message: 'Nama lengkap, email, password, dan role wajib diisi.'
            });
        }

        // 2. Validasi tipe data
        const stringFields = [
            fullName, email, password, role,
            nim, nidnNip, studyProgram, faculty
        ];

        if (stringFields.some(
            value => value !== undefined &&
                value !== null &&
                typeof value !== 'string'
        )) {
            return res.status(400).json({
                success: false,
                message: 'Format data yang dikirim tidak valid.'
            });
        }

        // 3. Validasi role publik
        if (!['student', 'lecturer'].includes(role)) {
            return res.status(403).json({
                success: false,
                message: 'Role tidak diizinkan untuk registrasi.'
            });
        }

        // 4. Validasi panjang dan format input
        if (
            fullName.trim().length < 2 ||
            fullName.trim().length > 150
        ) {
            return res.status(400).json({
                success: false,
                message: 'Nama lengkap harus terdiri dari 2-150 karakter.'
            });
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
            return res.status(400).json({
                success: false,
                message: 'Format email tidak valid.'
            });
        }

        if (password.length < 8 || password.length > 72) {
            return res.status(400).json({
                success: false,
                message: 'Password harus terdiri dari 8-72 karakter.'
            });
        }

// Validasi nama lengkap
if (!/^[\p{L}\p{M} .'-]+$/u.test(fullName.trim())) {
    return res.status(400).json({
        success: false,
        message: 'Nama lengkap hanya boleh berisi huruf dan karakter nama yang valid.'
    });
}

// Validasi identitas akademik wajib
if (role === 'student' && !nim?.trim()) {
    return res.status(400).json({
        success: false,
        message: 'NIM wajib diisi oleh mahasiswa.'
    });
}

if (role === 'lecturer' && !nidnNip?.trim()) {
    return res.status(400).json({
        success: false,
        message: 'NIDN/NIP wajib diisi oleh dosen.'
    });
}

// Validasi program studi
if (studyProgram && (
    studyProgram.trim().length > 100 ||
    studyProgram.trim().length < 2
)) {
    return res.status(400).json({
        success: false,
        message: 'Program studi harus terdiri dari 2-100 karakter.'
    });
}

// Validasi fakultas
if (faculty && (
    faculty.trim().length > 100 ||
    faculty.trim().length < 2
)) {
    return res.status(400).json({
        success: false,
        message: 'Fakultas harus terdiri dari 2-100 karakter.'
    });
}


        // 5. Validasi identitas akademik
        if (role === 'student' && !nim?.trim()) {
            return res.status(400).json({
                success: false,
                message: 'NIM wajib diisi oleh mahasiswa.'
            });
        }

        if (role === 'lecturer' && !nidnNip?.trim()) {
            return res.status(400).json({
                success: false,
                message: 'NIDN/NIP wajib diisi oleh dosen.'
            });
        }

        // 6. Buat akun
       const user = await User.create({
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        password,
        role,
        nim: role === 'student' ? nim.trim() : null,
        nidnNip: role === 'lecturer' ? nidnNip.trim() : null,
        studyProgram: studyProgram?.trim() || null,
        faculty: faculty?.trim() || null,
        isVerified: true
    });

        // 7. Respons tanpa password
        return res.status(201).json({
            success: true,
            message: 'Registrasi berhasil.',
            data: {
                id: user.id,
                fullName: user.fullName,
                email: user.email,
                role: user.role,
                nim: user.nim,
                nidnNip: user.nidnNip,
                studyProgram: user.studyProgram,
                faculty: user.faculty,
                isVerified: user.isVerified
            }
        });

    } catch (error) {
        if (error instanceof UniqueConstraintError) {
            return res.status(409).json({
                success: false,
                message: 'Email sudah terdaftar.'
            });
        }

        if (error instanceof ValidationError) {
            return res.status(400).json({
                success: false,
                message: 'Data registrasi tidak valid.'
            });
        }

        console.error('Register Error:', error);

        return res.status(500).json({
            success: false,
            message: 'Terjadi kesalahan pada server.'
        });
    }
};

// LOGIN
const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // 1. Validasi input
        if (
            typeof email !== 'string' ||
            typeof password !== 'string' ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                success: false,
                message: 'Email dan password wajib diisi.'
            });
        }

        // 2. Cari pengguna berdasarkan email
        const user = await User.findOne({
            where: {
                email: email.trim().toLowerCase()
            }
        });

        // 3. Periksa email dan password
        if (!user || !(await bcrypt.compare(password, user.password))) {
            return res.status(401).json({
                success: false,
                message: 'Email atau password salah.'
            });
        }

        if (!user.isActive) {
        return res.status(403).json({
            success: false,
            message: 'Akun kamu telah dinonaktifkan oleh admin.'
        });
    }
      
// Periksa konfigurasi JWT
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    console.error('JWT_SECRET belum dikonfigurasi dengan benar.');

    return res.status(500).json({
        success: false,
        message: 'Konfigurasi autentikasi server bermasalah.'
    });
}


        // 4. Buat JWT Token
        const token = jwt.sign(
            {
                id: user.id,
                role: user.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: process.env.JWT_EXPIRES_IN || '1d'
            }
        );

        // 5. Kirim respons
        return res.status(200).json({
            success: true,
            message: 'Login berhasil.',
            data: {
                token,
                
                user: {
                    id: user.id,
                    fullName: user.fullName,
                    email: user.email,
                    role: user.role,
                    nim: user.nim,
                    nidnNip: user.nidnNip,
                    studyProgram: user.studyProgram,
                    faculty: user.faculty,
                    isVerified: user.isVerified
                }

            }
        });

    } catch (error) {
        console.error('Login Error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Terjadi kesalahan pada server.'
        });
    }
};

module.exports = {
    register,
    login
};
