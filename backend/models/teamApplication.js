const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const TeamApplication = sequelize.define(
    'TeamApplication',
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

        message: {
            type: DataTypes.TEXT,
            allowNull: true
        },

        status: {
            type: DataTypes.ENUM(
                'pending',
                'accepted',
                'rejected'
            ),
            allowNull: false,
            defaultValue: 'pending'
        }
    },
    {
        tableName: 'team_applications',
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

module.exports = TeamApplication;
