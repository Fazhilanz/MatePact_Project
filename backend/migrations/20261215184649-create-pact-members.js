
'use strict';

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable('pact_members', {
            id: {
                type: Sequelize.INTEGER,
                primaryKey: true,
                autoIncrement: true,
                allowNull: false
            },

            pact_id: {
                type: Sequelize.INTEGER,
                allowNull: false,
                references: {
                    model: 'pacts',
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

            status: {
                type: Sequelize.STRING(30),
                allowNull: false,
                defaultValue: 'pending'
            },

            responded_at: {
                type: Sequelize.DATE,
                allowNull: true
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

        await queryInterface.addIndex(
            'pact_members',
            ['pact_id', 'user_id'],
            {
                unique: true,
                name: 'pact_members_pact_id_user_id_unique'
            }
        );
    },

    async down(queryInterface) {
        await queryInterface.dropTable('pact_members');
    }
};
