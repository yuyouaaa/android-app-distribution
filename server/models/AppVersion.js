const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const AppVersion = sequelize.define('AppVersion', {
    id: {
        type: DataTypes.BIGINT,
        primaryKey: true,
        autoIncrement: true
    },
    app_id: {
        type: DataTypes.BIGINT,
        allowNull: false,
        references: {
            model: 'apps',
            key: 'id'
        },
        onDelete: 'CASCADE'
    },
    version_name: {
        type: DataTypes.STRING(50),
        allowNull: false,
        validate: {
            notEmpty: true
        }
    },
    version_code: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    apk_url: {
        type: DataTypes.STRING(500),
        allowNull: false
    },
    apk_size: {
        type: DataTypes.BIGINT,
        allowNull: false
    },
    apk_md5: {
        type: DataTypes.STRING(32),
        allowNull: true
    },
    min_sdk_version: {
        type: DataTypes.INTEGER,
        allowNull: true
    },
    target_sdk_version: {
        type: DataTypes.INTEGER,
        allowNull: true
    },
    permissions: {
        type: DataTypes.JSON,
        allowNull: true,
        defaultValue: []
    },
    changelog: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    download_count: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
        allowNull: false
    },
    is_latest: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        allowNull: false
    },
    status: {
        type: DataTypes.ENUM('active', 'inactive'),
        defaultValue: 'active',
        allowNull: false
    }
}, {
    tableName: 'app_versions',
    indexes: [
        { unique: true, fields: ['app_id', 'version_code'] },
        { fields: ['app_id'] },
        { fields: ['is_latest'] },
        { fields: ['status'] }
    ]
});

module.exports = AppVersion;
