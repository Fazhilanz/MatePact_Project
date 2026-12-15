const sequelize = require('../config/database');
const User = require('../models/user');

const createAdmin = async () => {
    try {
        const fullName = process.env.ADMIN_FULL_NAME?.trim();
        const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
        const password = process.env.ADMIN_PASSWORD;

        // 1. Validasi input
        if (!fullName || !email || !password) {
            throw new Error('Data admin belum lengkap.');
        }

        if (password.length < 12 || password.length > 72) {
            throw new Error('Password admin harus 12-72 karakter.');
        }

        // 2. Periksa apakah email sudah digunakan
        const existingUser = await User.findOne({
            where: { email }
        });

        if (existingUser) {
            throw new Error(
                'Email sudah terdaftar. Gunakan email lain.'
            );
        }

        // 3. Buat akun admin
        const admin = await User.create({
            fullName,
            email,
            password,
            role: 'admin',
            isVerified: true
        });

        console.log('Admin berhasil dibuat!');
        console.log({
            id: admin.id,
            fullName: admin.fullName,
            email: admin.email,
            role: admin.role,
            isVerified: admin.isVerified
        });

    } catch (error) {
        console.error('Gagal membuat admin:', error.message);
        process.exitCode = 1;

    } finally {
        await sequelize.close();
    }
};

createAdmin();
