const express = require('express');
const router = express.Router();

const {
    getAllTeams,
    createTeam,
    getTeamById,
    applyToTeam,
    getTeamApplications,
    updateTeamApplication,
    getMyTeams,
    getMyApplications,
    leaveTeam,
    removeTeamMember,
    closeTeam,
    reopenTeam,
    updateTeam,
    deleteTeam,
    completeTeam
} = require('../controllers/team.controller');

const {
    authenticate
} = require('../middleware/auth.middleware');

// GET ALL TEAMS
router.get('/', authenticate, getAllTeams);

// GET MY TEAMS
router.get('/my-teams', authenticate, getMyTeams);

// CREATE TEAM
router.post('/', authenticate, createTeam);

// APPLY TO TEAM
router.post('/:id/apply', authenticate, applyToTeam);

// GET TEAM APPLICATIONS
router.get('/:id/applications', authenticate, getTeamApplications);

// UPDATE TEAM APPLICATION (ACCEPT / REJECT)
router.patch('/:id/applications/:applicationId', authenticate, updateTeamApplication);

// LEAVE TEAM
router.delete('/:id/leave', authenticate, leaveTeam);

// REMOVE TEAM MEMBER
router.delete('/:id/members/:userId', authenticate, removeTeamMember);

// CLOSE TEAM
router.patch('/:id/close', authenticate, closeTeam);

// REOPEN TEAM
router.patch('/:id/reopen', authenticate, reopenTeam);

// UPDATE TEAM
router.put('/:id', authenticate, updateTeam);

// DELETE TEAM
router.delete('/:id', authenticate, deleteTeam);

// GET MY APPLICATIONS
router.get('/my-applications', authenticate, getMyApplications);

//COMPLETE TEAM
router.patch('/:id/complete', authenticate, completeTeam);

// GET TEAM DETAIL
router.get('/:id', authenticate, getTeamById);

module.exports = router;
