'use strict';

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable('team_members', {
            id: {
                type: Sequelize.INTEGER,
                primaryKey: true,
                autoIncrement: true,
                allowNull: false
            },

            team_id: {
                type: Sequelize.STRING(100),
                allowNull: false,
                references: {
                    model: 'teams',
                    key: 'id'
                },
                onUpdate: 'CASCADE',
                onDelete: 'CASCADE'
            },

            user_id: {
                type: Sequelize.INTEGER,
                allowNull: false,
                references: {
                    model: 'users',
                    key: 'id'
                },
                onUpdate: 'CASCADE',
                onDelete: 'CASCADE'
            },

            role: {
                type: Sequelize.STRING(100),
                allowNull: false,
                defaultValue: 'Member'
            },

            created_at: {
                type: Sequelize.DATE,
                allowNull: false
            },

            updated_at: {
                type: Sequelize.DATE,
                allowNull: false
            }
        });

        await queryInterface.addConstraint('team_members', {
            fields: ['team_id', 'user_id'],
            type: 'unique',
            name: 'unique_team_member'
        });
    },

    async down(queryInterface) {
        await queryInterface.dropTable('team_members');
    }
};
