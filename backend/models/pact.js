
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Pact = sequelize.define(
    'Pact',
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

        createdBy: {
            type: DataTypes.INTEGER,
            allowNull: false,
            field: 'created_by',
            references: {
                model: 'users',
                key: 'id'
            }
        },

        title: {
            type: DataTypes.STRING(150),
            allowNull: false
        },

        description: {
            type: DataTypes.TEXT,
            allowNull: true
        },

        status: {
            type: DataTypes.STRING(30),
            allowNull: false,
            defaultValue: 'pending'
        }
    },
    {
        tableName: 'pacts',
        timestamps: true,
        underscored: true
    }
);

module.exports = Pact;
