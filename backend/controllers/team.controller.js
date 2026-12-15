const { Op } = require('sequelize');
const {
    Team,
    TeamMember,
    TeamApplication,
    User
} = require('../models/associations');


// ========================================
// 1. GET ALL TEAMS
// ========================================

const getAllTeams = async (req, res) => {
    try {
        console.log('USER ROLE:', req.user.role);
        console.log('USER ID:', req.user.id);

        let whereCondition = {};

        // MAHASISWA
        if (req.user.role === 'student') {
            whereCondition = {
                [Op.or]: [
                    {
                        type: {
                            [Op.in]: ['project', 'competition']
                        }
                    },
                    {
                        [Op.and]: [
                            { type: 'research' },
                            { '$owner.role$': 'lecturer' }
                        ]
                    }
                ]
            };
        }

        // DOSEN
        else if (req.user.role === 'lecturer') {
            whereCondition = {
                type: 'research',
                '$owner.role$': 'lecturer'
            };
        }

        // ROLE LAIN
        else {
            return res.status(403).json({
                success: false,
                message: 'Kamu tidak memiliki izin untuk melihat daftar tim.'
            });
        }

        console.log('WHERE CONDITION:', whereCondition);

        const teams = await Team.findAll({
            where: whereCondition,
            include: [
                {
                    model: User,
                    as: 'owner',
                    attributes: ['id', 'fullName', 'role'],
                    required: true
                },
                {
                    model: TeamMember,
                    as: 'members',
                    include: [
                        {
                            model: User,
                            as: 'user',
                            attributes: ['id', 'fullName']
                        }
                    ]
                }
            ],
            order: [['createdAt', 'DESC']]
        });

        return res.status(200).json({
            success: true,
            data: teams
        });

    } catch (error) {
        console.error('Get All Teams Error:', error);

        return res.status(500).json({
            success: false,
            message: 'Gagal mengambil data tim.'
        });
    }
};



// ========================================
// 2. CREATE TEAM
// ========================================

const createTeam = async (req, res) => {
    try {
        const {
            type,
            title,
            category,
            description,
            opportunityName,
            organizer,
            referenceUrl,
            summary,
            roles,
            skills,
            requirements,
            duration,
            maxMembers,
            mode
        } = req.body || {};

        // 1. Validasi data wajib
        if (
            !type ||
            !title ||
            !category ||
            !description ||
            !mode ||
            !Number.isInteger(maxMembers) ||
            maxMembers < 1
        ) {
            return res.status(400).json({
                success: false,
                message: 'Data tim belum lengkap atau tidak valid.'
            });
        }

        // 2. Validasi jenis tim
        const allowedTypes = ['project', 'competition', 'research'];

        if (!allowedTypes.includes(type)) {
            return res.status(400).json({
                success: false,
                message: 'Jenis tim tidak valid.'
            });
        }

        console.log('CREATE TEAM - USER ROLE:', req.user.role);
        console.log('CREATE TEAM - TYPE:', type);

        // 3. Validasi hak akses berdasarkan role
        const allowedTypesByRole = {
            student: ['project', 'competition'],
            lecturer: ['research']
        };

        const userRole = req.user.role;
        const userAllowedTypes = allowedTypesByRole[userRole];

        if (!userAllowedTypes || !userAllowedTypes.includes(type)) {
            return res.status(403).json({
                success: false,
                message: 'Kamu tidak memiliki izin untuk membuat jenis tim ini.'
            });
        }

        // 4. Buat tim dan masukkan pemilik sebagai Team Leader
        const team = await Team.sequelize.transaction(async (transaction) => {
            const newTeam = await Team.create({
                id: `team-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
                type,
                title,
                category,
                description,
                opportunityName,
                organizer,
                referenceUrl,
                summary,
                ownerId: req.user.id,
                roles: Array.isArray(roles) ? roles : [],
                skills: Array.isArray(skills) ? skills : [],
                requirements: Array.isArray(requirements) ? requirements : [],
                duration,
                maxMembers,
                openSlots: maxMembers - 1,
                mode,
                status: maxMembers === 1 ? 'full' : 'open'
            }, { transaction });

            await TeamMember.create({
                teamId: newTeam.id,
                userId: req.user.id,
                role: 'Team Leader'
            }, { transaction });

            return newTeam;
        });

        return res.status(201).json({
            success: true,
            message: 'Tim berhasil dibuat.',
            data: team
        });

    } catch (error) {
        console.error('Create Team Error:', error);

        return res.status(500).json({
            success: false,
            message: 'Gagal membuat tim.'
        });
    }
};


// ========================================
// 3. GET TEAM DETAIL
// ========================================

const getTeamById = async (req, res) => {
    try {
        const team = await Team.findByPk(req.params.id, {
            include: [
                {
                    model: User,
                    as: 'owner',
                    attributes: ['id', 'fullName', 'role']
                },
                {
                    model: TeamMember,
                    as: 'members',
                    include: [
                        {
                            model: User,
                            as: 'user',
                            attributes: ['id', 'fullName']
                        }
                    ]
                }
            ]
        });

        if (!team) {
            return res.status(404).json({
                success: false,
                message: 'Tim tidak ditemukan.'
            });
        }

        return res.status(200).json({
            success: true,
            data: team
        });

    } catch (error) {
        console.error('Get Team Detail Error:', error);

        return res.status(500).json({
            success: false,
            message: 'Gagal mengambil detail tim.'
        });
    }
};


// ========================================
// 4. APPLY TO TEAM
// ========================================

const applyToTeam = async (req, res) => {
    try {
        const { message } = req.body || {};
        const teamId = req.params.id;
        const userId = req.user.id;

        // 1. Hanya mahasiswa yang boleh mengajukan
        if (req.user.role !== 'student') {
            return res.status(403).json({
                success: false,
                message: 'Hanya mahasiswa yang dapat mengajukan bergabung ke tim.'
            });
        }

        // 2. Validasi pesan
        if (
            typeof message !== 'string' ||
            !message.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: 'Pesan pengajuan wajib diisi.'
            });
        }

        // 3. Proses pengajuan menggunakan transaksi
        const result = await Team.sequelize.transaction(async (transaction) => {

            // Cari dan kunci data tim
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

            // Pemilik tim tidak boleh mengajukan ke tim sendiri
            if (Number(team.ownerId) === Number(userId)) {
                return {
                    status: 400,
                    message: 'Kamu tidak dapat mengajukan diri ke tim sendiri.'
                };
            }

            // Pastikan tim masih terbuka
            if (team.status !== 'open' || team.openSlots <= 0) {
                return {
                    status: 400,
                    message: 'Tim sudah penuh atau tidak menerima anggota baru.'
                };
            }

            // Periksa apakah pengguna sudah menjadi anggota
            const existingMember = await TeamMember.findOne({
                where: {
                    teamId,
                    userId
                },
                transaction
            });

            if (existingMember) {
                return {
                    status: 400,
                    message: 'Kamu sudah menjadi anggota tim ini.'
                };
            }

            // Periksa pengajuan sebelumnya
            const existingApplication = await TeamApplication.findOne({
                where: {
                    teamId,
                    userId
                },
                transaction,
                lock: transaction.LOCK.UPDATE
            });

            if (existingApplication) {

                // Cegah pengajuan ganda
                if (existingApplication.status === 'pending') {
                    return {
                        status: 400,
                        message: 'Kamu sudah mengajukan bergabung ke tim ini.'
                    };
                }

                // Tidak bisa mengajukan lagi jika sudah diterima
                if (existingApplication.status === 'accepted') {
                    return {
                        status: 400,
                        message: 'Pengajuan kamu sudah diterima.'
                    };
                }

                // Jika sebelumnya ditolak, izinkan mengajukan ulang
                await existingApplication.update({
                    message: message.trim(),
                    status: 'pending'
                }, { transaction });

                return {
                    status: 200,
                    message: 'Pengajuan ulang berhasil dikirim.',
                    data: existingApplication
                };
            }

            // Buat pengajuan baru
            const application = await TeamApplication.create({
                teamId,
                userId,
                message: message.trim(),
                status: 'pending'
            }, { transaction });

            return {
                status: 201,
                message: 'Pengajuan bergabung berhasil dikirim.',
                data: application
            };
        });

        return res.status(result.status).json({
            success: result.status < 400,
            message: result.message,
            ...(result.data && { data: result.data })
        });

    } catch (error) {
        console.error('Apply To Team Error:', error);

        return res.status(500).json({
            success: false,
            message: 'Gagal mengajukan bergabung ke tim.'
        });
    }
};


 // ========================================
 // 5. GET TEAM APPLICATIONS
 // ========================================

const getTeamApplications = async (req, res) => {
    try {
        const teamId = req.params.id;

        // 1. Cari tim
        const team = await Team.findByPk(teamId);

        if (!team) {
            return res.status(404).json({
                success: false,
                message: 'Tim tidak ditemukan.'
            });
        }

        // 2. Pastikan hanya Team Leader yang dapat melihat
        if (team.ownerId !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Kamu tidak memiliki izin melihat pengajuan tim ini.'
            });
        }

        // 3. Ambil seluruh pengajuan
        const applications = await TeamApplication.findAll({
            where: {
                teamId
            },
            include: [
                {
                    model: User,
                    as: 'applicant',
                    attributes: [
                        'id',
                        'fullName',
                        'email',
                        'nim',
                        'studyProgram',
                        'faculty'
                    ]
                }
            ],
            order: [['createdAt', 'DESC']]
        });

        return res.status(200).json({
            success: true,
            message: 'Daftar pengajuan berhasil diambil.',
            data: applications
        });

    } catch (error) {
        console.error('Get Team Applications Error:', error);

        return res.status(500).json({
            success: false,
            message: 'Gagal mengambil daftar pengajuan tim.'
        });
    }
};


 // ========================================
 // 6. ACCEPT / REJECT TEAM APPLICATION
 // ========================================

const updateTeamApplication = async (req, res) => {
    try {
        const { status } = req.body;
        const teamId = req.params.id;
        const applicationId = Number(req.params.applicationId);
        const userId = req.user.id;

        // 1. Validasi status
        if (!['accepted', 'rejected'].includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Status hanya boleh accepted atau rejected.'
            });
        }

        // 2. Validasi ID pengajuan
        if (!Number.isSafeInteger(applicationId) || applicationId <= 0) {
            return res.status(400).json({
                success: false,
                message: 'ID pengajuan tidak valid.'
            });
        }

        const result = await Team.sequelize.transaction(async (transaction) => {

            // 3. Cari dan kunci data tim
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

            // 4. Pastikan hanya pemilik tim yang dapat memproses
            if (team.ownerId !== userId) {
                return {
                    status: 403,
                    message: 'Kamu tidak memiliki izin memproses pengajuan tim ini.'
                };
            }

            // 5. Cari dan kunci pengajuan
            const application = await TeamApplication.findOne({
                where: {
                    id: applicationId,
                    teamId
                },
                transaction,
                lock: transaction.LOCK.UPDATE
            });

            if (!application) {
                return {
                    status: 404,
                    message: 'Pengajuan tidak ditemukan.'
                };
            }

            // 6. Pastikan pengajuan masih pending
            if (application.status !== 'pending') {
                return {
                    status: 400,
                    message: 'Pengajuan ini sudah pernah diproses.'
                };
            }

            // 7. Jika ditolak
            if (status === 'rejected') {
                await application.update({
                    status: 'rejected'
                }, { transaction });

                return {
                    status: 200,
                    message: 'Pengajuan anggota berhasil ditolak.'
                };
            }

            // 8. Pastikan tim masih memiliki slot
            if (team.status !== 'open' || team.openSlots <= 0) {
                return {
                    status: 400,
                    message: 'Tim sudah penuh dan tidak dapat menerima anggota baru.'
                };
            }

            // 9. Cek keanggotaan
            const existingMember = await TeamMember.findOne({
                where: {
                    teamId,
                    userId: application.userId
                },
                transaction
            });

            if (existingMember) {
                return {
                    status: 400,
                    message: 'Mahasiswa sudah menjadi anggota tim ini.'
                };
            }

            // 10. Tambahkan mahasiswa sebagai anggota
            await TeamMember.create({
                teamId,
                userId: application.userId,
                role: 'Member'
            }, { transaction });

            // 11. Kurangi slot dan perbarui status tim
            const remainingSlots = team.openSlots - 1;

            await team.update({
                openSlots: remainingSlots,
                status: remainingSlots === 0 ? 'full' : 'open'
            }, { transaction });

            // 12. Perbarui status pengajuan
            await application.update({
                status: 'accepted'
            }, { transaction });

            return {
                status: 200,
                message: 'Pengajuan berhasil diterima. Mahasiswa telah menjadi anggota tim.'
            };
        });

        return res.status(result.status).json({
            success: result.status < 400,
            message: result.message
        });

    } catch (error) {
        console.error('Update Team Application Error:', error);

        return res.status(500).json({
            success: false,
            message: 'Gagal memproses pengajuan anggota.'
        });
    }
};


 // ========================================
 // 7. GET MY TEAMS
 // ========================================

const getMyTeams = async (req, res) => {
    try {
        const userId = req.user.id;

        // 1. Ambil tim yang dimiliki pengguna
        const ownedTeams = await Team.findAll({
            where: {
                ownerId: userId
            },
            attributes: ['id']
        });

        // 2. Ambil ID tim yang diikuti pengguna
        const memberships = await TeamMember.findAll({
            where: {
                userId
            },
            attributes: ['teamId']
        });

        // 3. Gabungkan ID tim dan hilangkan duplikasi
        const teamIds = [
            ...new Set([
                ...ownedTeams.map(team => team.id),
                ...memberships.map(member => member.teamId)
            ])
        ];

        // 4. Jika belum memiliki atau mengikuti tim
        if (teamIds.length === 0) {
            return res.status(200).json({
                success: true,
                message: 'Kamu belum memiliki atau bergabung dengan tim.',
                data: []
            });
        }

        // 5. Ambil seluruh detail tim
        const teams = await Team.findAll({
            where: {
                id: teamIds
            },
            include: [
                {
                    model: User,
                    as: 'owner',
                    attributes: ['id', 'fullName', 'role']
                },
                {
                    model: TeamMember,
                    as: 'members',
                    include: [
                        {
                            model: User,
                            as: 'user',
                            attributes: ['id', 'fullName']
                        }
                    ]
                }
            ],
            order: [['createdAt', 'DESC']]
        });

        return res.status(200).json({
            success: true,
            message: 'Daftar tim berhasil diambil.',
            data: teams
        });

    } catch (error) {
        console.error('Get My Teams Error:', error);

        return res.status(500).json({
            success: false,
            message: 'Gagal mengambil daftar tim kamu.'
        });
    }
};

// =====================================================
// GET MY APPLICATIONS
// =====================================================

const getMyApplications = async (req, res) => {
    try {
        const userId = req.user.id;

        const applications = await TeamApplication.findAll({
            where: {
                userId
            },
            include: [
                {
                    model: Team,
                    as: 'team',
                    attributes: [
                        'id',
                        'title',
                        'type',
                        'description',
                        'status',
                        'ownerId'
                    ],
                    include: [
                        {
                            model: User,
                            as: 'owner',
                            attributes: [
                                'id',
                                'fullName',
                                'role'
                            ]
                        }
                    ]
                }
            ],
            order: [['createdAt', 'DESC']]
        });

        return res.status(200).json({
            success: true,
            message: 'Daftar pengajuan berhasil diambil.',
            data: applications
        });

    } catch (error) {
        console.error('Get My Applications Error:', error);

        return res.status(500).json({
            success: false,
            message: 'Gagal mengambil daftar pengajuan.'
        });
    }
};


    //LEVE TEAM
const leaveTeam = async (req, res) => {
    const transaction = await Team.sequelize.transaction();

    try {
        const teamId = req.params.id;
        const userId = req.user.id;

        // Cari tim dan kunci datanya selama transaksi
        const team = await Team.findByPk(teamId, {
            transaction,
            lock: transaction.LOCK.UPDATE
        });

        if (!team) {
            await transaction.rollback();

            return res.status(404).json({
                success: false,
                message: 'Tim tidak ditemukan.'
            });
        }

        // Pemilik tim tidak boleh keluar melalui endpoint ini
        if (Number(team.ownerId) === Number(userId)) {
            await transaction.rollback();

            return res.status(403).json({
                success: false,
                message: 'Ketua tim tidak dapat keluar dari tim.'
            });
        }

        // Periksa keanggotaan mahasiswa
        const membership = await TeamMember.findOne({
            where: {
                teamId,
                userId
            },
            transaction,
            lock: transaction.LOCK.UPDATE
        });

        if (!membership) {
            await transaction.rollback();

            return res.status(404).json({
                success: false,
                message: 'Kamu bukan anggota tim ini.'
            });
        }

        // Hapus keanggotaan
        await membership.destroy({ transaction });

        // Kembalikan slot yang tersedia
        team.openSlots = Math.min(
            team.openSlots + 1,
            team.maxMembers - 1
        );

        // Tim kembali tersedia
        team.status = 'open';

        await team.save({ transaction });

        await transaction.commit();

        return res.status(200).json({
            success: true,
            message: 'Berhasil keluar dari tim.',
            data: {
                teamId: team.id,
                openSlots: team.openSlots,
                status: team.status
            }
        });

    } catch (error) {
        await transaction.rollback();

        console.error('Leave Team Error:', error);

        return res.status(500).json({
            success: false,
            message: 'Gagal keluar dari tim.'
        });
    }
};

//REMOVE TEAM MEMBER

const removeTeamMember = async (req, res) => {
    const transaction = await Team.sequelize.transaction();

    try {
        const teamId = req.params.id;
        const targetUserId = Number(req.params.userId);
        const ownerId = req.user.id;

        if (!Number.isInteger(targetUserId) || targetUserId <= 0) {
            await transaction.rollback();

            return res.status(400).json({
                success: false,
                message: 'User ID tidak valid.'
            });
        }

        // Cari dan kunci data tim
        const team = await Team.findByPk(teamId, {
            transaction,
            lock: transaction.LOCK.UPDATE
        });

        if (!team) {
            await transaction.rollback();

            return res.status(404).json({
                success: false,
                message: 'Tim tidak ditemukan.'
            });
        }

        // Hanya ketua tim yang boleh mengeluarkan anggota
        if (Number(team.ownerId) !== Number(ownerId)) {
            await transaction.rollback();

            return res.status(403).json({
                success: false,
                message: 'Hanya ketua tim yang dapat mengeluarkan anggota.'
            });
        }

        // Ketua tim tidak boleh mengeluarkan dirinya sendiri
        if (targetUserId === Number(team.ownerId)) {
            await transaction.rollback();

            return res.status(400).json({
                success: false,
                message: 'Ketua tim tidak dapat dikeluarkan.'
            });
        }

        // Cari anggota yang akan dikeluarkan
        const membership = await TeamMember.findOne({
            where: {
                teamId,
                userId: targetUserId
            },
            transaction,
            lock: transaction.LOCK.UPDATE
        });

        if (!membership) {
            await transaction.rollback();

            return res.status(404).json({
                success: false,
                message: 'Anggota tidak ditemukan dalam tim ini.'
            });
        }

        // Hapus keanggotaan
        await membership.destroy({ transaction });

        // Kembalikan slot yang tersedia
        team.openSlots = Math.min(
            team.openSlots + 1,
            team.maxMembers - 1
        );

        team.status = 'open';

        await team.save({ transaction });

        await transaction.commit();

        return res.status(200).json({
            success: true,
            message: 'Anggota berhasil dikeluarkan dari tim.',
            data: {
                teamId: team.id,
                removedUserId: targetUserId,
                openSlots: team.openSlots,
                status: team.status
            }
        });

    } catch (error) {
        if (!transaction.finished) {
            await transaction.rollback();
        }

        console.error('Remove Team Member Error:', error);

        return res.status(500).json({
            success: false,
            message: 'Gagal mengeluarkan anggota dari tim.'
        });
    }
};


const closeTeam = async (req, res) => {
    const transaction = await Team.sequelize.transaction();

    try {
        const teamId = req.params.id;
        const userId = req.user.id;

        // Cari tim dan kunci data selama transaksi
        const team = await Team.findByPk(teamId, {
            transaction,
            lock: transaction.LOCK.UPDATE
        });

        if (!team) {
            await transaction.rollback();

            return res.status(404).json({
                success: false,
                message: 'Tim tidak ditemukan.'
            });
        }

        // Hanya ketua tim yang boleh menutup tim
        if (Number(team.ownerId) !== Number(userId)) {
            await transaction.rollback();

            return res.status(403).json({
                success: false,
                message: 'Hanya ketua tim yang dapat menutup tim.'
            });
        }

        // Periksa apakah tim sudah ditutup
        if (team.status === 'closed') {
            await transaction.rollback();

            return res.status(400).json({
                success: false,
                message: 'Tim ini sudah ditutup.'
            });
        }

        // Ubah status tim
        team.status = 'closed';

        await team.save({ transaction });

        await transaction.commit();

        return res.status(200).json({
            success: true,
            message: 'Tim berhasil ditutup.',
            data: {
                teamId: team.id,
                status: team.status
            }
        });

    } catch (error) {
        if (!transaction.finished) {
            await transaction.rollback();
        }

        console.error('Close Team Error:', error);

        return res.status(500).json({
            success: false,
            message: 'Gagal menutup tim.'
        });
    }
};

//COMPLETE TEAM


const completeTeam = async (req, res) => {
    const transaction = await Team.sequelize.transaction();

    try {
        const teamId = req.params.id;
        const userId = req.user.id;

        // Cari tim dan kunci data selama transaksi
        const team = await Team.findByPk(teamId, {
            transaction,
            lock: transaction.LOCK.UPDATE
        });

        if (!team) {
            await transaction.rollback();

            return res.status(404).json({
                success: false,
                message: 'Tim tidak ditemukan.'
            });
        }

        // Hanya ketua tim yang boleh menyelesaikan tim
        if (Number(team.ownerId) !== Number(userId)) {
            await transaction.rollback();

            return res.status(403).json({
                success: false,
                message: 'Hanya ketua tim yang dapat menyelesaikan tim.'
            });
        }

        // Periksa apakah tim sudah selesai
        if (team.status === 'completed') {
            await transaction.rollback();

            return res.status(400).json({
                success: false,
                message: 'Tim ini sudah berstatus completed.'
            });
        }

        // Pastikan status tim valid untuk diselesaikan
        if (!['open', 'full', 'closed'].includes(team.status)) {
            await transaction.rollback();

            return res.status(400).json({
                success: false,
                message: 'Status tim tidak dapat diselesaikan.'
            });
        }

        // Ubah status menjadi completed
        team.status = 'completed';

        await team.save({ transaction });

        await transaction.commit();

        return res.status(200).json({
            success: true,
            message: 'Tim berhasil diselesaikan.',
            data: {
                teamId: team.id,
                status: team.status
            }
        });

    } catch (error) {
        if (!transaction.finished) {
            await transaction.rollback();
        }

        console.error('Complete Team Error:', error);

        return res.status(500).json({
            success: false,
            message: 'Gagal menyelesaikan tim.'
        });
    }
};


const reopenTeam = async (req, res) => {
    const transaction = await Team.sequelize.transaction();

    try {
        const teamId = req.params.id;
        const userId = req.user.id;

        // Cari tim dan kunci data selama transaksi
        const team = await Team.findByPk(teamId, {
            transaction,
            lock: transaction.LOCK.UPDATE
        });

        if (!team) {
            await transaction.rollback();

            return res.status(404).json({
                success: false,
                message: 'Tim tidak ditemukan.'
            });
        }

        // Hanya ketua tim yang boleh membuka kembali tim
        if (Number(team.ownerId) !== Number(userId)) {
            await transaction.rollback();

            return res.status(403).json({
                success: false,
                message: 'Hanya ketua tim yang dapat membuka kembali tim.'
            });
        }

        // Pastikan tim memang sudah ditutup
        if (team.status !== 'closed') {
            await transaction.rollback();

            return res.status(400).json({
                success: false,
                message: 'Tim ini tidak dalam status closed.'
            });
        }

        // Pastikan masih ada slot kosong
        if (team.openSlots <= 0) {
            await transaction.rollback();

            return res.status(400).json({
                success: false,
                message: 'Tim tidak dapat dibuka karena seluruh slot sudah terisi.'
            });
        }

        // Buka kembali tim
        team.status = 'open';

        await team.save({ transaction });

        await transaction.commit();

        return res.status(200).json({
            success: true,
            message: 'Tim berhasil dibuka kembali.',
            data: {
                teamId: team.id,
                openSlots: team.openSlots,
                status: team.status
            }
        });

    } catch (error) {
        if (!transaction.finished) {
            await transaction.rollback();
        }

        console.error('Reopen Team Error:', error);

        return res.status(500).json({
            success: false,
            message: 'Gagal membuka kembali tim.'
        });
    }
};

//UPDATE TEAM
const updateTeam = async (req, res) => {
    const transaction = await Team.sequelize.transaction();

    try {
        const teamId = req.params.id;
        const userId = req.user.id;

        const {
            type,
            title,
            category,
            description,
            opportunityName,
            organizer,
            referenceUrl,
            summary,
            roles,
            skills,
            requirements,
            duration,
            maxMembers,
            mode
        } = req.body || {};

        const team = await Team.findByPk(teamId, {
            transaction,
            lock: transaction.LOCK.UPDATE
        });

        if (!team) {
            await transaction.rollback();

            return res.status(404).json({
                success: false,
                message: 'Tim tidak ditemukan.'
            });
        }

        // Hanya ketua tim yang boleh mengedit
        if (Number(team.ownerId) !== Number(userId)) {
            await transaction.rollback();

            return res.status(403).json({
                success: false,
                message: 'Hanya ketua tim yang dapat mengedit tim.'
            });
        }

        // Jenis tim tidak boleh diubah setelah dibuat
        if (type !== undefined && type !== team.type) {
            await transaction.rollback();

            return res.status(400).json({
                success: false,
                message: 'Jenis tim tidak dapat diubah setelah dibuat.'
            });
        }

        // Validasi format roles, skills, dan requirements
const arrayFields = {
    roles,
    skills,
    requirements
};

for (const [field, value] of Object.entries(arrayFields)) {
    if (value !== undefined) {
        if (
            !Array.isArray(value) ||
            !value.every(item =>
                typeof item === 'string' && item.trim().length > 0
            )
        ) {
            await transaction.rollback();

            return res.status(400).json({
                success: false,
                message: `${field} harus berupa array berisi teks yang valid.`
            });
        }
    }
}

        // Hitung jumlah anggota saat ini
        const currentMembers = await TeamMember.count({
            where: { teamId },
            transaction
        });

        // Validasi kapasitas anggota
        let newMaxMembers = team.maxMembers;

        if (maxMembers !== undefined) {
            newMaxMembers = Number(maxMembers);

            if (
                !Number.isInteger(newMaxMembers) ||
                newMaxMembers < 1
            ) {
                await transaction.rollback();

                return res.status(400).json({
                    success: false,
                    message: 'Maksimal anggota harus berupa bilangan bulat minimal 1.'
                });
            }

            if (newMaxMembers < currentMembers) {
                await transaction.rollback();

                return res.status(400).json({
                    success: false,
                    message: `Maksimal anggota tidak boleh kurang dari jumlah anggota saat ini (${currentMembers}).`
                });
            }
        }

        // Update informasi tim jika dikirim
    const allowedFields = {
        title,
        category,
        description,
        opportunityName,
        organizer,
        referenceUrl,
        summary,
        roles,
        skills,
        requirements,
        duration,
        mode
    };

    for (const [field, value] of Object.entries(allowedFields)) {
        if (value !== undefined) {
            team[field] = value;
        }
    }

        team.maxMembers = newMaxMembers;

        // Hitung ulang slot yang tersedia
        team.openSlots = newMaxMembers - currentMembers;

        // Pertahankan status closed
        if (team.status !== 'closed') {
            team.status = team.openSlots === 0 ? 'full' : 'open';
        }

        await team.save({ transaction });

        await transaction.commit();

        return res.status(200).json({
            success: true,
            message: 'Tim berhasil diperbarui.',
            data: team
        });

    } catch (error) {
        if (!transaction.finished) {
            await transaction.rollback();
        }

        console.error('Update Team Error:', error);

        return res.status(500).json({
            success: false,
            message: 'Gagal memperbarui tim.'
        });
    }

};

//DELETE TEAM
const deleteTeam = async (req, res) => {
    const transaction = await Team.sequelize.transaction();

    try {
        const teamId = req.params.id;
        const userId = req.user.id;

        // Cari tim
        const team = await Team.findByPk(teamId, {
            transaction,
            lock: transaction.LOCK.UPDATE
        });

        if (!team) {
            await transaction.rollback();

            return res.status(404).json({
                success: false,
                message: 'Tim tidak ditemukan.'
            });
        }

        // Hanya ketua tim yang boleh menghapus
        if (Number(team.ownerId) !== Number(userId)) {
            await transaction.rollback();

            return res.status(403).json({
                success: false,
                message: 'Hanya ketua tim yang dapat menghapus tim.'
            });
        }

        // Soft delete tim
        await team.destroy({ transaction });

        await transaction.commit();

        return res.status(200).json({
            success: true,
            message: 'Tim berhasil dihapus.',
            data: {
                teamId: team.id,
                deletedAt: team.deletedAt
            }
        });

    } catch (error) {
        if (!transaction.finished) {
            await transaction.rollback();
        }

        console.error('Delete Team Error:', error);

        return res.status(500).json({
            success: false,
            message: 'Gagal menghapus tim.'
        });
    }
};


module.exports = {
    getAllTeams,
    createTeam,
    getTeamById,
    applyToTeam,
    getTeamApplications,
    updateTeamApplication,
    getMyTeams,
    leaveTeam,
    removeTeamMember,
    closeTeam,
    reopenTeam,
    updateTeam,
    deleteTeam,
    getMyApplications,
    completeTeam

};