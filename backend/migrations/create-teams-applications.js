'use strict';

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable('team_applications', {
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

            message: {
                type: Sequelize.TEXT,
                allowNull: true
            },

            status: {
                type: Sequelize.ENUM(
                    'pending',
                    'accepted',
                    'rejected'
                ),
                allowNull: false,
                defaultValue: 'pending'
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

        await queryInterface.addConstraint('team_applications', {
            fields: ['team_id', 'user_id'],
            type: 'unique',
            name: 'unique_team_application'
        });
    },

    async down(queryInterface) {
        await queryInterface.dropTable('team_applications');

        await queryInterface.sequelize.query(
            'DROP TYPE IF EXISTS "enum_team_applications_status";'
        );
    }
};
