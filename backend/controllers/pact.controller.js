
const { Op } = require('sequelize');

const {
    Team,
    TeamMember,
    Pact,
    PactMember,
    User
} = require('../models/associations');


// ========================================
// 1. CREATE PACT
// ========================================

const createPact = async (req, res) => {
    try {
        const { teamId, title, description } = req.body || {};

        // Validasi data wajib
        if (
            typeof teamId !== 'string' ||
            !teamId.trim() ||
            typeof title !== 'string' ||
            !title.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: 'Team ID dan judul Pact wajib diisi.'
            });
        }

        const result = await Team.sequelize.transaction(async (transaction) => {

            // Cari dan kunci tim
            const team = await Team.findByPk(teamId, {
                transaction,
                lock: transaction.LOCK.UPDATE
            });

            if (!team) {
                return {
                    status: 404,
                    message: 'Tim tidak ditemukan.'
                };
            }

            // Hanya pemilik tim yang boleh membuat Pact
            if (Number(team.ownerId) !== Number(req.user.id)) {
                return {
                    status: 403,
                    message: 'Hanya Team Leader atau pemilik tim yang dapat membuat Pact.'
                };
            }

            // Validasi role dan jenis tim
            const allowedTypesByRole = {
                student: ['project', 'competition'],
                lecturer: ['research']
            };

            const allowedTypes = allowedTypesByRole[req.user.role];

            if (!allowedTypes || !allowedTypes.includes(team.type)) {
                return {
                    status: 403,
                    message: 'Role kamu tidak memiliki izin membuat Pact untuk jenis tim ini.'
                };
            }

            // Tim yang selesai tidak dapat dibuatkan Pact baru
            if (team.status === 'completed') {
                return {
                    status: 400,
                    message: 'Pact tidak dapat dibuat untuk tim yang sudah completed.'
                };
            }

            // Ambil seluruh anggota tim, termasuk Team Leader
            const teamMembers = await TeamMember.findAll({
                where: { teamId },
                attributes: ['userId'],
                transaction
            });

            const participantIds = [
                ...new Set(
                    teamMembers.map(member => Number(member.userId))
                )
            ];

            if (participantIds.length === 0) {
                return {
                    status: 400,
                    message: 'Tim belum memiliki anggota untuk mengikuti Pact.'
                };
            }

            // Buat Pact
            const pact = await Pact.create({
                teamId,
                createdBy: req.user.id,
                title: title.trim(),
                description:
                    typeof description === 'string'
                        ? description.trim()
                        : null,
                status: 'pending'
            }, { transaction });

            // Semua anggota otomatis menjadi peserta persetujuan
            await PactMember.bulkCreate(
                participantIds.map(userId => ({
                    pactId: pact.id,
                    userId,
                    status: 'pending'
                })),
                { transaction }
            );

            return {
                status: 201,
                message: 'Pact berhasil dibuat. Menunggu persetujuan seluruh anggota tim.',
                data: {
                    pactId: pact.id,
                    teamId: pact.teamId,
                    title: pact.title,
                    status: pact.status,
                    totalParticipants: participantIds.length
                }
            };
        });

        return res.status(result.status).json({
            success: result.status < 400,
            message: result.message,
            ...(result.data && { data: result.data })
        });

    } catch (error) {
        console.error('Create Pact Error:', error);

        return res.status(500).json({
            success: false,
            message: 'Gagal membuat Pact.'
        });
    }
};


// ========================================
// 2. GET MY PACTS
// ========================================

const getMyPacts = async (req, res) => {
    try {
        // Cari Pact yang diikuti pengguna
        const memberships = await PactMember.findAll({
            where: {
                userId: req.user.id
            },
            attributes: ['pactId']
        });

        const pactIds = [
            ...new Set(memberships.map(item => item.pactId))
        ];

        if (pactIds.length === 0) {
            return res.status(200).json({
                success: true,
                message: 'Belum ada kesepakatan Pact.',
                data: []
            });
        }

        const pacts = await Pact.findAll({
            where: {
                id: {
                    [Op.in]: pactIds
                }
            },
            include: [
                {
                    model: Team,
                    as: 'team',
                    attributes: ['id', 'title', 'type', 'status']
                },
                {
                    model: User,
                    as: 'creator',
                    attributes: ['id', 'fullName', 'role']
                },
                {
                    model: PactMember,
                    as: 'members',
                    include: [
                        {
                            model: User,
                            as: 'user',
                            attributes: ['id', 'fullName', 'role']
                        }
                    ]
                }
            ],
            order: [['createdAt', 'DESC']]
        });

        return res.status(200).json({
            success: true,
            message: 'Daftar Pact berhasil diambil.',
            data: pacts
        });

    } catch (error) {
        console.error('Get My Pacts Error:', error);

        return res.status(500).json({
            success: false,
            message: 'Gagal mengambil daftar Pact.'
        });
    }
};


// ========================================
// 3. GET PACT DETAIL
// ========================================

const getPactById = async (req, res) => {
    try {
        const pactId = Number(req.params.id);

        if (!Number.isSafeInteger(pactId) || pactId <= 0) {
            return res.status(400).json({
                success: false,
                message: 'ID Pact tidak valid.'
            });
        }

        const pact = await Pact.findByPk(pactId, {
            include: [
                {
                    model: Team,
                    as: 'team',
                    attributes: ['id', 'title', 'type', 'status']
                },
                {
                    model: User,
                    as: 'creator',
                    attributes: ['id', 'fullName', 'role']
                },
                {
                    model: PactMember,
                    as: 'members',
                    include: [
                        {
                            model: User,
                            as: 'user',
                            attributes: ['id', 'fullName', 'role']
                        }
                    ]
                }
            ]
        });

        if (!pact) {
            return res.status(404).json({
                success: false,
                message: 'Pact tidak ditemukan.'
            });
        }

        // Hanya peserta Pact yang dapat melihat detail
        const isParticipant = pact.members.some(
            member => Number(member.userId) === Number(req.user.id)
        );

        if (!isParticipant) {
            return res.status(403).json({
                success: false,
                message: 'Kamu tidak memiliki akses ke Pact ini.'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Detail Pact berhasil diambil.',
            data: pact
        });

    } catch (error) {
        console.error('Get Pact Detail Error:', error);

        return res.status(500).json({
            success: false,
            message: 'Gagal mengambil detail Pact.'
        });
    }
};


// ========================================
// 4. RESPOND TO PACT
// ========================================

const respondToPact = async (req, res) => {
    try {
        const pactId = Number(req.params.id);
        const { status } = req.body || {};

        if (!Number.isSafeInteger(pactId) || pactId <= 0) {
            return res.status(400).json({
                success: false,
                message: 'ID Pact tidak valid.'
            });
        }

        if (!['accepted', 'rejected'].includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Respons hanya boleh accepted atau rejected.'
            });
        }

        const result = await Team.sequelize.transaction(async (transaction) => {

            // Kunci Pact agar respons diproses secara berurutan
            const pact = await Pact.findByPk(pactId, {
                transaction,
                lock: transaction.LOCK.UPDATE
            });

            if (!pact) {
                return {
                    status: 404,
                    message: 'Pact tidak ditemukan.'
                };
            }

            if (pact.status !== 'pending') {
                return {
                    status: 400,
                    message: 'Pact ini sudah tidak menunggu persetujuan.'
                };
            }

            // Cari peserta yang sedang memberikan respons
            const membership = await PactMember.findOne({
                where: {
                    pactId,
                    userId: req.user.id
                },
                transaction,
                lock: transaction.LOCK.UPDATE
            });

            if (!membership) {
                return {
                    status: 403,
                    message: 'Kamu bukan peserta Pact ini.'
                };
            }

            if (membership.status !== 'pending') {
                return {
                    status: 400,
                    message: 'Kamu sudah memberikan respons terhadap Pact ini.'
                };
            }

            // Simpan respons peserta
            await membership.update({
                status,
                respondedAt: new Date()
            }, { transaction });

            // Ambil seluruh respons peserta
            const members = await PactMember.findAll({
                where: { pactId },
                attributes: ['status'],
                transaction
            });

            const hasRejection = members.some(
                member => member.status === 'rejected'
            );

            const allAccepted = members.every(
                member => member.status === 'accepted'
            );

            let pactStatus = 'pending';

            if (hasRejection) {
                pactStatus = 'rejected';
            } else if (allAccepted) {
                pactStatus = 'sealed';
            }

            await pact.update({
                status: pactStatus
            }, { transaction });

            return {
                status: 200,
                message:
                    pactStatus === 'sealed'
                        ? 'Semua peserta menyetujui Pact. Kesepakatan berhasil disegel.'
                        : pactStatus === 'rejected'
                            ? 'Pact ditolak karena terdapat peserta yang tidak menyetujui.'
                            : 'Respons berhasil disimpan. Menunggu persetujuan peserta lainnya.',
                data: {
                    pactId: pact.id,
                    yourResponse: status,
                    pactStatus,
                    totalParticipants: members.length,
                    accepted: members.filter(member => member.status === 'accepted').length,
                    rejected: members.filter(member => member.status === 'rejected').length,
                    pending: members.filter(member => member.status === 'pending').length
                }
            };
        });

        return res.status(result.status).json({
            success: result.status < 400,
            message: result.message,
            ...(result.data && { data: result.data })
        });

    } catch (error) {
        console.error('Respond To Pact Error:', error);

        return res.status(500).json({
            success: false,
            message: 'Gagal menyimpan respons Pact.'
        });
    }
};




module.exports = {
    createPact,
    getMyPacts,
    getPactById,
    respondToPact
};
