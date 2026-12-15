const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const TeamMember = sequelize.define(
    'TeamMember',
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },

        teamId: {
            type: DataTypes.STRING(100),
            allowNull: false,
            field: 'team_id',
            references: {
                model: 'teams',
                key: 'id'
            }
        },

        userId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            field: 'user_id',
            references: {
                model: 'users',
                key: 'id'
            }
        },

        role: {
            type: DataTypes.STRING(100),
            allowNull: false,
            defaultValue: 'Member'
        }
    },
    {
        tableName: 'team_members',
        timestamps: true,
        underscored: true,
        indexes: [
            {
                unique: true,
                fields: ['team_id', 'user_id']
            }
        ]
    }
);

module.exports = TeamMember;
