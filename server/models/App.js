const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const App = sequelize.define('App', {
    id: {
        type: DataTypes.BIGINT,
        primaryKey: true,
        autoIncrement: true
    },
    package_name: {
        type: DataTypes.STRING(255),
        unique: true,
        allowNull: false,
        validate: {
            notEmpty: true
        }
    },
    app_name: {
        type: DataTypes.STRING(255),
        allowNull: false,
        validate: {
            notEmpty: true
        }
    },
    icon_url: {
        type: DataTypes.STRING(500),
        allowNull: true
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    category: {
        type: DataTypes.STRING(50),
        allowNull: true,
        defaultValue: '其他'
    },
    created_by: {
        type: DataTypes.BIGINT,
        allowNull: false,
        references: {
            model: 'users',
            key: 'id'
        }
    }
}, {
    tableName: 'apps',
    indexes: [
        { unique: true, fields: ['package_name'] },
        { fields: ['created_by'] },
        { fields: ['category'] }
    ]
});

module.exports = App;
