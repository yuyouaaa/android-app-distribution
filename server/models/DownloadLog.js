const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const DownloadLog = sequelize.define('DownloadLog', {
    id: {
        type: DataTypes.BIGINT,
        primaryKey: true,
        autoIncrement: true
    },
    version_id: {
        type: DataTypes.BIGINT,
        allowNull: false,
        references: {
            model: 'app_versions',
            key: 'id'
        }
    },
    ip_address: {
        type: DataTypes.STRING(45),
        allowNull: true
    },
    user_agent: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    download_time: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
        allowNull: false
    }
}, {
    tableName: 'download_logs',
    timestamps: false,
    indexes: [
        { fields: ['version_id'] },
        { fields: ['download_time'] },
        { fields: ['ip_address'] }
    ]
});

module.exports = DownloadLog;
