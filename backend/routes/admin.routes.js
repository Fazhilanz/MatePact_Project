const express = require('express');
const router = express.Router();

const {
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
} = require('../controllers/admin.controller');

const {
    authenticate,
    authorizeRoles
} = require('../middleware/auth.middleware');

// GET daftar akun menunggu verifikasi
router.get(
    '/pending-users',
    authenticate,
    authorizeRoles('admin'),
    getPendingUsers
);

// PATCH verifikasi akun pengguna
router.patch(
    '/verify/:id',
    authenticate,
    authorizeRoles('admin'),
    verifyUser
);

// PATCH menonaktifkan akun pengguna
router.patch(
    '/deactivate/:id',
    authenticate,
    authorizeRoles('admin'),
    deactivateUser
);

//PATCH mengaktifkan kembali akun pengguna
router.patch(
    '/activate/:id',
    authenticate,
    authorizeRoles('admin'),
    activateUser
);
 //get all users
router.get(
    '/users',
    authenticate,
    authorizeRoles('admin'),
    getAllUsers
);

// GET user by ID
router.get(
    '/users/:id',
    authenticate,
    authorizeRoles('admin'),
    getUserById
);

// PATCH update user profile
router.patch(
    '/users/:id',
    authenticate,
    authorizeRoles('admin'),
    updateUserProfile
);

//DELETE user by ID
router.delete(
    '/users/:id',
    authenticate,
    authorizeRoles('admin'),
    deleteUser
);

router.get(
    '/deleted-users',
    authenticate,
    authorizeRoles('admin'),
    getDeletedUsers
);

router.patch(
    '/restore/:id',
    authenticate,
    authorizeRoles('admin'),
    restoreUser
);
module.exports = router;
