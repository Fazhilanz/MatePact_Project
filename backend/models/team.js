const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Team = sequelize.define(
    'Team',
    {
        id: {
            type: DataTypes.STRING(100),
            primaryKey: true,
            allowNull: false
        },

        type: {
            type: DataTypes.STRING(50),
            allowNull: false
        },

        title: {
            type: DataTypes.STRING(150),
            allowNull: false
        },

        category: {
            type: DataTypes.STRING(100),
            allowNull: false
        },

        description: {
            type: DataTypes.TEXT,
            allowNull: false
        },

        opportunityName: {
            type: DataTypes.STRING(150),
            allowNull: true
        },

        organizer: {
            type: DataTypes.STRING(150),
            allowNull: true
        },

        referenceUrl: {
            type: DataTypes.TEXT,
            allowNull: true
        },

        summary: {
            type: DataTypes.TEXT,
            allowNull: true
        },

        ownerId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: 'users',
                key: 'id'
            }
        },

        roles: {
            type: DataTypes.JSONB,
            allowNull: false,
            defaultValue: []
        },

        skills: {
            type: DataTypes.JSONB,
            allowNull: false,
            defaultValue: []
        },

        requirements: {
            type: DataTypes.JSONB,
            allowNull: false,
            defaultValue: []
        },

        duration: {
            type: DataTypes.STRING(100),
            allowNull: true
        },

        maxMembers: {
            type: DataTypes.INTEGER,
            allowNull: false
        },

        openSlots: {
            type: DataTypes.INTEGER,
            allowNull: false
        },

        mode: {
            type: DataTypes.STRING(50),
            allowNull: false
        },

        status: {
            type: DataTypes.STRING(30),
            allowNull: false,
            defaultValue: 'open'
        }
    },
    {
    tableName: 'teams',
    timestamps: true,
    underscored: true,
    paranoid: true,
    deletedAt: 'deleted_at'
    }
);

module.exports = Team;
