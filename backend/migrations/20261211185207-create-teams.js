'use strict';

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable('teams', {
            id: {
                type: Sequelize.STRING(100),
                primaryKey: true,
                allowNull: false
            },

            type: {
                type: Sequelize.STRING(50),
                allowNull: false
            },

            title: {
                type: Sequelize.STRING(150),
                allowNull: false
            },

            category: {
                type: Sequelize.STRING(100),
                allowNull: false
            },

            description: {
                type: Sequelize.TEXT,
                allowNull: false
            },

            opportunity_name: {
                type: Sequelize.STRING(150),
                allowNull: true
            },

            organizer: {
                type: Sequelize.STRING(150),
                allowNull: true
            },

            reference_url: {
                type: Sequelize.TEXT,
                allowNull: true
            },

            summary: {
                type: Sequelize.TEXT,
                allowNull: true
            },

            owner_id: {
                type: Sequelize.INTEGER,
                allowNull: false,
                references: {
                    model: 'users',
                    key: 'id'
                },
                onUpdate: 'CASCADE',
                onDelete: 'RESTRICT'
            },

            roles: {
                type: Sequelize.JSONB,
                allowNull: false,
                defaultValue: []
            },

            skills: {
                type: Sequelize.JSONB,
                allowNull: false,
                defaultValue: []
            },

            requirements: {
                type: Sequelize.JSONB,
                allowNull: false,
                defaultValue: []
            },

            duration: {
                type: Sequelize.STRING(100),
                allowNull: true
            },

            max_members: {
                type: Sequelize.INTEGER,
                allowNull: false
            },

            open_slots: {
                type: Sequelize.INTEGER,
                allowNull: false
            },

            mode: {
                type: Sequelize.STRING(50),
                allowNull: false
            },

            status: {
                type: Sequelize.STRING(30),
                allowNull: false,
                defaultValue: 'open'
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
    },

    async down(queryInterface) {
        await queryInterface.dropTable('teams');
    }
};
