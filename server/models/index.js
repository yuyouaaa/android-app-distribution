const sequelize = require('../config/database');
const User = require('./User');
const App = require('./App');
const AppVersion = require('./AppVersion');
const DownloadLog = require('./DownloadLog');

// 定义关联关系
User.hasMany(App, { foreignKey: 'created_by', as: 'apps' });
App.belongsTo(User, { foreignKey: 'created_by', as: 'creator' });

App.hasMany(AppVersion, { foreignKey: 'app_id', as: 'versions' });
AppVersion.belongsTo(App, { foreignKey: 'app_id', as: 'app' });

AppVersion.hasMany(DownloadLog, { foreignKey: 'version_id', as: 'downloads' });
DownloadLog.belongsTo(AppVersion, { foreignKey: 'version_id', as: 'version' });

// 同步数据库
async function syncDatabase(options = {}) {
    try {
        await sequelize.authenticate();
        console.log('数据库连接成功');

        if (options.force) {
            console.warn('警告: 使用 force=true 会删除所有数据!');
        }

        await sequelize.sync(options);
        console.log('数据库同步完成');

        return true;
    } catch (error) {
        console.error('数据库连接失败:', error);
        throw error;
    }
}

module.exports = {
    sequelize,
    User,
    App,
    AppVersion,
    DownloadLog,
    syncDatabase
};
