const { DataTypes } = require('sequelize');
const bcrypt = require('bcryptjs');
const sequelize = require('../config/database');

const User = sequelize.define('User', {
    id: {
        type: DataTypes.BIGINT,
        primaryKey: true,
        autoIncrement: true
    },
    username: {
        type: DataTypes.STRING(50),
        unique: true,
        allowNull: false,
        validate: {
            len: [3, 50],
            isAlphanumeric: true
        }
    },
    password_hash: {
        type: DataTypes.STRING(255),
        allowNull: false
    },
    email: {
        type: DataTypes.STRING(100),
        unique: true,
        allowNull: true,
        validate: {
            isEmail: true
        }
    },
    role: {
        type: DataTypes.ENUM('admin', 'user'),
        defaultValue: 'user',
        allowNull: false
    }
}, {
    tableName: 'users',
    indexes: [
        { unique: true, fields: ['username'] },
        { unique: true, fields: ['email'] }
    ]
});

// 实例方法 - 验证密码
User.prototype.validatePassword = async function(password) {
    return await bcrypt.compare(password, this.password_hash);
};

// 静态方法 - 创建用户(自动加密密码)
User.createUser = async function(userData) {
    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(userData.password, salt);

    return await User.create({
        username: userData.username,
        password_hash: hash,
        email: userData.email,
        role: userData.role || 'user'
    });
};

// 钩子 - 排除敏感字段
User.prototype.toJSON = function() {
    const values = { ...this.get() };
    delete values.password_hash;
    return values;
};

module.exports = User;
