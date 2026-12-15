
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const PactMember = sequelize.define(
    'PactMember',
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },

        pactId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            field: 'pact_id',
            references: {
                model: 'pacts',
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

        status: {
            type: DataTypes.STRING(30),
            allowNull: false,
            defaultValue: 'pending'
        },

        respondedAt: {
            type: DataTypes.DATE,
            allowNull: true,
            field: 'responded_at'
        }
    },
    {
        tableName: 'pact_members',
        timestamps: true,
        underscored: true,
        indexes: [
            {
                unique: true,
                fields: ['pact_id', 'user_id']
            }
        ]
    }
);

module.exports = PactMember;
