const User = require('./user');
const Team = require('./team');
const TeamMember = require('./teamMember');
const TeamApplication = require('./teamApplication');
const Pact = require('./pact');
const PactMember = require('./pactMember');

// USER <-> TEAM
User.hasMany(Team, {
    foreignKey: 'ownerId',
    as: 'ownedTeams'
});

Team.belongsTo(User, {
    foreignKey: 'ownerId',
    as: 'owner'
});

// TEAM <-> TEAM MEMBER
Team.hasMany(TeamMember, {
    foreignKey: 'teamId',
    as: 'members',
    onDelete: 'CASCADE'
});

TeamMember.belongsTo(Team, {
    foreignKey: 'teamId',
    as: 'team'
});

// USER <-> TEAM MEMBER
User.hasMany(TeamMember, {
    foreignKey: 'userId',
    as: 'teamMemberships'
});

TeamMember.belongsTo(User, {
    foreignKey: 'userId',
    as: 'user'
});

// TEAM <-> TEAM APPLICATION
Team.hasMany(TeamApplication, {
    foreignKey: 'teamId',
    as: 'applications',
    onDelete: 'CASCADE'
});

TeamApplication.belongsTo(Team, {
    foreignKey: 'teamId',
    as: 'team'
});

// USER <-> TEAM APPLICATION
User.hasMany(TeamApplication, {
    foreignKey: 'userId',
    as: 'teamApplications'
});

TeamApplication.belongsTo(User, {
    foreignKey: 'userId',
    as: 'applicant'
});


// TEAM <-> PACT
Team.hasMany(Pact, {
    foreignKey: 'teamId',
    as: 'pacts',
    onDelete: 'CASCADE'
});

Pact.belongsTo(Team, {
    foreignKey: 'teamId',
    as: 'team'
});

// USER <-> PACT (CREATOR)
User.hasMany(Pact, {
    foreignKey: 'createdBy',
    as: 'createdPacts'
});

Pact.belongsTo(User, {
    foreignKey: 'createdBy',
    as: 'creator'
});

// PACT <-> PACT MEMBER
Pact.hasMany(PactMember, {
    foreignKey: 'pactId',
    as: 'members',
    onDelete: 'CASCADE'
});

PactMember.belongsTo(Pact, {
    foreignKey: 'pactId',
    as: 'pact'
});

// USER <-> PACT MEMBER
User.hasMany(PactMember, {
    foreignKey: 'userId',
    as: 'pactMemberships'
});

PactMember.belongsTo(User, {
    foreignKey: 'userId',
    as: 'user'
});

module.exports = {
    User,
    Team,
    Pact,
    PactMember,
    TeamMember,
    TeamApplication
};
