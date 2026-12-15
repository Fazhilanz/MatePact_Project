const User = require('../models/user');
const { Op } = require('sequelize');


// GET PENDING USERS
const getPendingUsers = async (req, res) => {
    try {
        const users = await User.findAll({
            where: {
                isVerified: false,
                role: ['student', 'lecturer']
            },
            attributes: [
                'id',
                'fullName',
                'email',
                'role',
                'nim',
                'nidnNip',
                'studyProgram',
                'faculty',
                'isVerified',
                'createdAt'
            ],
            order: [['createdAt', 'ASC']]
        });

        return res.status(200).json({
            success: true,
            message: 'Daftar akun yang menunggu verifikasi.',
            total: users.length,
            data: users
        });

    } catch (error) {
        console.error('Get Pending Users Error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Terjadi kesalahan pada server.'
        });
    }
};


// VERIFY USER
const verifyUser = async (req, res) => {
    try {
        const userId = Number(req.params.id);

        // 1. Validasi ID pengguna
        if (!Number.isSafeInteger(userId) || userId <= 0) {
            return res.status(400).json({
                success: false,
                message: 'ID pengguna tidak valid.'
            });
        }

        // 2. Cari pengguna
        const user = await User.findByPk(userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Pengguna tidak ditemukan.'
            });
        }

        // 3. Pastikan target adalah mahasiswa atau dosen
        if (!['student', 'lecturer'].includes(user.role)) {
            return res.status(403).json({
                success: false,
                message: 'Akun ini tidak dapat diverifikasi.'
            });
        }

        // 4. Periksa status verifikasi
        if (user.isVerified) {
            return res.status(409).json({
                success: false,
                message: 'Akun sudah diverifikasi sebelumnya.'
            });
        }

        // 5. Setujui akun
        await user.update({
            isVerified: true,
            verificationStatus: 'approved'
        });

        // 6. Kirim respons
        return res.status(200).json({
            success: true,
            message: 'Akun pengguna berhasil diverifikasi.',
            data: {
                id: user.id,
                fullName: user.fullName,
                email: user.email,
                role: user.role,
                isVerified: user.isVerified
            }
        });

    } catch (error) {
        console.error('Verify User Error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Terjadi kesalahan pada server.'
        });
    }
};


// DEACTIVATE USER
const deactivateUser = async (req, res) => {
    try {
        // 1. Validasi ID pengguna
        const userId = Number(req.params.id);

        if (!Number.isSafeInteger(userId) || userId <= 0) {
            return res.status(400).json({
                success: false,
                message: 'ID pengguna tidak valid.'
            });
        }

        // 2. Cari pengguna
        const user = await User.findByPk(userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Pengguna tidak ditemukan.'
            });
        }

        // 3. Batasi target hanya mahasiswa dan dosen
        if (!['student', 'lecturer'].includes(user.role)) {
            return res.status(403).json({
                success: false,
                message: 'Akun ini tidak dapat dinonaktifkan melalui fitur ini.'
            });
        }

        // 4. Periksa status akun
        if (!user.isActive) {
            return res.status(409).json({
                success: false,
                message: 'Akun sudah dinonaktifkan sebelumnya.'
            });
        }

        // 5. Nonaktifkan akun
        await user.update({
            isActive: false
        });

        // 6. Kirim respons
        return res.status(200).json({
            success: true,
            message: 'Akun pengguna berhasil dinonaktifkan.',
            data: {
                id: user.id,
                fullName: user.fullName,
                email: user.email,
                role: user.role,
                isVerified: user.isVerified,
                isActive: user.isActive
            }
        });

    } catch (error) {
        console.error('Deactivate User Error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Terjadi kesalahan pada server.'
        });
    }
};


// ACTIVATE USER
const activateUser = async (req, res) => {
    try {
        const userId = Number(req.params.id);

        if (!Number.isSafeInteger(userId) || userId <= 0) {
            return res.status(400).json({
                success: false,
                message: 'ID pengguna tidak valid.'
            });
        }

        const user = await User.findByPk(userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Pengguna tidak ditemukan.'
            });
        }

        if (!['student', 'lecturer'].includes(user.role)) {
            return res.status(403).json({
                success: false,
                message: 'Akun ini tidak dapat diaktifkan melalui fitur ini.'
            });
        }

        if (user.isActive) {
            return res.status(409).json({
                success: false,
                message: 'Akun sudah aktif sebelumnya.'
            });
        }

        await user.update({
            isActive: true
        });

        return res.status(200).json({
            success: true,
            message: 'Akun pengguna berhasil diaktifkan.',
            data: {
                id: user.id,
                fullName: user.fullName,
                email: user.email,
                role: user.role,
                isVerified: user.isVerified,
                isActive: user.isActive
            }
        });

    } catch (error) {
        console.error('Activate User Error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Terjadi kesalahan pada server.'
        });
    }
};


// GET ALL USERS
const getAllUsers = async (req, res) => {
    try {
        const { role, isActive, isVerified } = req.query;

        const where = {};

        // FILTER ROLE
        if (role !== undefined) {
            if (!['student', 'lecturer', 'admin'].includes(role)) {
                return res.status(400).json({
                    success: false,
                    message: 'Role tidak valid.'
                });
            }

            where.role = role;
        }

        // FILTER STATUS AKUN
        if (isActive !== undefined) {
            if (!['true', 'false'].includes(isActive)) {
                return res.status(400).json({
                    success: false,
                    message: 'Status akun tidak valid. Gunakan true atau false.'
                });
            }

            where.isActive = isActive === 'true';
        }

        // FILTER STATUS VERIFIKASI
        if (isVerified !== undefined) {
            if (!['true', 'false'].includes(isVerified)) {
                return res.status(400).json({
                    success: false,
                    message: 'Status verifikasi tidak valid. Gunakan true atau false.'
                });
            }

            where.isVerified = isVerified === 'true';
        }

        const users = await User.findAll({
            where,
            attributes: {
                exclude: ['password']
            },
            order: [['createdAt', 'DESC']]
        });

        return res.status(200).json({
            success: true,
            totalUsers: users.length,
            data: users
        });

    } catch (error) {
        console.error('Get All Users Error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Terjadi kesalahan pada server.'
        });
    }
};


// GET USER BY ID
const getUserById = async (req, res) => {
    try {
        const userId = Number(req.params.id);

        // VALIDASI ID
        if (!Number.isSafeInteger(userId) || userId <= 0) {
            return res.status(400).json({
                success: false,
                message: 'ID pengguna tidak valid.'
            });
        }

        // CARI PENGGUNA
        const user = await User.findByPk(userId, {
            attributes: {
                exclude: ['password']
            }
        });

        // JIKA PENGGUNA TIDAK DITEMUKAN
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Pengguna tidak ditemukan.'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Detail pengguna berhasil ditemukan.',
            data: user
        });

    } catch (error) {
        console.error('Get User By ID Error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Terjadi kesalahan pada server.'
        });
    }
};


// UPDATE USER PROFILE
const updateUserProfile = async (req, res) => {
    try {
        const userId = Number(req.params.id);

        // VALIDASI ID
        if (!Number.isSafeInteger(userId) || userId <= 0) {
            return res.status(400).json({
                success: false,
                message: 'ID pengguna tidak valid.'
            });
        }

        // CARI PENGGUNA
        const user = await User.findByPk(userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Pengguna tidak ditemukan.'
            });
        }

        // VALIDASI BODY
        if (
            !req.body ||
            typeof req.body !== 'object' ||
            Array.isArray(req.body)
        ) {
            return res.status(400).json({
                success: false,
                message: 'Data pembaruan tidak valid.'
            });
        }

        const allowedFields = [
            'fullName',
            'nim',
            'nidnNip',
            'studyProgram',
            'faculty'
        ];

        const requestedFields = Object.keys(req.body);

        if (requestedFields.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Tidak ada data yang dikirim.'
            });
        }

        // CEGAH FIELD YANG TIDAK DIIZINKAN
        const invalidFields = requestedFields.filter(
            field => !allowedFields.includes(field)
        );

        if (invalidFields.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'Terdapat field yang tidak diizinkan.',
                invalidFields
            });
        }

        // VALIDASI BERDASARKAN ROLE
        if (user.role !== 'student' && requestedFields.some(
            field => ['nim', 'studyProgram'].includes(field)
        )) {
            return res.status(400).json({
                success: false,
                message: 'Field NIM dan program studi hanya untuk mahasiswa.'
            });
        }

        if (user.role !== 'lecturer' && requestedFields.includes('nidnNip')) {
            return res.status(400).json({
                success: false,
                message: 'Field NIDN/NIP hanya untuk dosen.'
            });
        }

        if (
            user.role === 'admin' &&
            requestedFields.some(field => field !== 'fullName')
        ) {
            return res.status(400).json({
                success: false,
                message: 'Admin hanya dapat memperbarui nama lengkap.'
            });
        }

        // VALIDASI TIPE DAN PANJANG DATA
        const limits = {
            fullName: 150,
            nim: 30,
            nidnNip: 30,
            studyProgram: 100,
            faculty: 100
        };

        const updates = {};

        for (const field of requestedFields) {
            const value = req.body[field];

            if (
                typeof value !== 'string' ||
                !value.trim() ||
                value.trim().length > limits[field]
            ) {
                return res.status(400).json({
                    success: false,
                    message: `Field ${field} tidak valid.`
                });
            }

            updates[field] = value.trim();
        }

        // SIMPAN PERUBAHAN
        await user.update(updates);

        return res.status(200).json({
            success: true,
            message: 'Profil pengguna berhasil diperbarui.',
            data: {
                id: user.id,
                fullName: user.fullName,
                email: user.email,
                role: user.role,
                nim: user.nim,
                nidnNip: user.nidnNip,
                studyProgram: user.studyProgram,
                faculty: user.faculty,
                isVerified: user.isVerified,
                isActive: user.isActive
            }
        });

    } catch (error) {
        console.error('Update User Profile Error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Terjadi kesalahan pada server.'
        });
    }
};


// SOFT DELETE USER
const deleteUser = async (req, res) => {
    try {
        const userId = Number(req.params.id);

        // VALIDASI ID
        if (!Number.isSafeInteger(userId) || userId <= 0) {
            return res.status(400).json({
                success: false,
                message: 'ID pengguna tidak valid.'
            });
        }

        // CARI PENGGUNA
        const user = await User.findByPk(userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Pengguna tidak ditemukan.'
            });
        }

        // ADMIN TIDAK BOLEH DIHAPUS MELALUI FITUR INI
        if (!['student', 'lecturer'].includes(user.role)) {
            return res.status(403).json({
                success: false,
                message: 'Akun admin tidak dapat dihapus melalui fitur ini.'
            });
        }

        // SOFT DELETE
        await user.destroy();

        return res.status(200).json({
            success: true,
            message: 'Akun pengguna berhasil dihapus.',
            data: {
                id: user.id,
                fullName: user.fullName,
                email: user.email,
                role: user.role,
                deletedAt: user.deletedAt
            }
        });

    } catch (error) {
        console.error('Delete User Error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Terjadi kesalahan pada server.'
        });
    }
};


// GET DELETED USERS
const getDeletedUsers = async (req, res) => {
    try {
        const users = await User.findAll({
            paranoid: false,
            where: {
                deletedAt: {
                    [Op.not]: null
                }
            },
            attributes: {
                exclude: ['password']
            },
            order: [['deletedAt', 'DESC']]
        });

        return res.status(200).json({
            success: true,
            totalUsers: users.length,
            data: users
        });

    } catch (error) {
        console.error('Get Deleted Users Error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Terjadi kesalahan pada server.'
        });
    }
};


// RESTORE USER
const restoreUser = async (req, res) => {
    try {
        const userId = Number(req.params.id);

        // VALIDASI ID
        if (!Number.isSafeInteger(userId) || userId <= 0) {
            return res.status(400).json({
                success: false,
                message: 'ID pengguna tidak valid.'
            });
        }

        // CARI PENGGUNA TERMASUK YANG SUDAH DIHAPUS
        const user = await User.findByPk(userId, {
            paranoid: false
        });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Pengguna tidak ditemukan.'
            });
        }

        // BATASI RESTORE UNTUK MAHASISWA DAN DOSEN
        if (!['student', 'lecturer'].includes(user.role)) {
            return res.status(403).json({
                success: false,
                message: 'Akun ini tidak dapat dipulihkan melalui fitur ini.'
            });
        }

        // PASTIKAN AKUN SUDAH DIHAPUS
        if (!user.deletedAt) {
            return res.status(409).json({
                success: false,
                message: 'Akun belum dihapus sebelumnya.'
            });
        }

        // RESTORE USER
        await user.restore();

        return res.status(200).json({
            success: true,
            message: 'Akun pengguna berhasil dipulihkan.',
            data: {
                id: user.id,
                fullName: user.fullName,
                email: user.email,
                role: user.role,
                isVerified: user.isVerified,
                isActive: user.isActive,
                deletedAt: user.deletedAt
            }
        });

    } catch (error) {
        console.error('Restore User Error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Terjadi kesalahan pada server.'
        });
    }
};



module.exports = {
    getPendingUsers,
    verifyUser,
    deactivateUser,
    activateUser,
    getAllUsers,
    getUserById,
    updateUserProfile,
    deleteUser,
    getDeletedUsers,
    restoreUser
};