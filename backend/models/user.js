
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const bcrypt = require('bcryptjs');

const User = sequelize.define(
    'User',
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },

        fullName: {
            type: DataTypes.STRING(150),
            allowNull: false,
            field: 'full_name'
        },

        email: {
            type: DataTypes.STRING(150),
            allowNull: false,
            unique: true,
            validate: {
                isEmail: true
            },
            set(value) {
                this.setDataValue('email', value.trim().toLowerCase());
            }
        },

        password: {
            type: DataTypes.STRING,
            allowNull: false
        },

        role: {
            type: DataTypes.ENUM('student', 'lecturer', 'admin'),
            allowNull: false
        },

        nim: {
            type: DataTypes.STRING(30),
            allowNull: true
        },

        nidnNip: {
            type: DataTypes.STRING(30),
            allowNull: true,
            field: 'nidn_nip'
        },

        studyProgram: {
            type: DataTypes.STRING(100),
            allowNull: true,
            field: 'study_program'
        },

        faculty: {
            type: DataTypes.STRING(100),
            allowNull: true
        },

isVerified: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false,
    field: 'is_verified'
},

verificationStatus: {
    type: DataTypes.ENUM('pending', 'approved', 'rejected'),
    allowNull: false,
    defaultValue: 'pending',
    field: 'verification_status'
},

isActive: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: true,
    field: 'is_active'
}

    },
    {
        tableName: 'users',
        timestamps: true,
        underscored: true,
        paranoid: true, // Enable soft deletes

        validate: {
            academicIdentityRequired() {
                if (this.role === 'student' && !this.nim) {
                    throw new Error('NIM wajib diisi oleh mahasiswa.');
                }

                if (this.role === 'lecturer' && !this.nidnNip) {
                    throw new Error('NIDN/NIP wajib diisi oleh dosen.');
                }
            }
        },

        hooks: {
            beforeCreate: async (user) => {
                user.password = await bcrypt.hash(user.password, 12);
            },

            beforeUpdate: async (user) => {
                if (user.changed('password')) {
                    user.password = await bcrypt.hash(user.password, 12);
                }
            }
        }
    }
);

module.exports = User;
