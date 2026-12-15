
'use strict';

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable('users', {
            id: {
                type: Sequelize.INTEGER,
                primaryKey: true,
                autoIncrement: true,
                allowNull: false
            },

            full_name: {
                type: Sequelize.STRING(150),
                allowNull: false
            },

            email: {
                type: Sequelize.STRING(150),
                allowNull: false,
                unique: true
            },

            password: {
                type: Sequelize.STRING,
                allowNull: false
            },

            role: {
                type: Sequelize.ENUM('student', 'lecturer', 'admin'),
                allowNull: false
            },

            nim: {
                type: Sequelize.STRING(30),
                allowNull: true
            },

            nidn_nip: {
                type: Sequelize.STRING(30),
                allowNull: true
            },

            study_program: {
                type: Sequelize.STRING(100),
                allowNull: true
            },

            faculty: {
                type: Sequelize.STRING(100),
                allowNull: true
            },

            is_verified: {
                type: Sequelize.BOOLEAN,
                allowNull: false,
                defaultValue: false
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
        await queryInterface.dropTable('users');
        await queryInterface.sequelize.query(
            'DROP TYPE IF EXISTS "enum_users_role";'
        );
    }
};
