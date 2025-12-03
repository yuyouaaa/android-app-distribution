require('dotenv').config();
const { syncDatabase, User } = require('../models');

async function initDatabase() {
    try {
        console.log('开始初始化数据库...');

        await syncDatabase({ force: true });
        console.log('✓ 数据库表创建成功');

        const adminUsername = process.env.ADMIN_EMAIL || 'admin';
        const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';

        const admin = await User.createUser({
            username: adminUsername,
            password: adminPassword,
            email: 'admin@example.com',
            role: 'admin'
        });

        console.log('✓ 管理员账户创建成功');
        console.log(`  用户名: ${admin.username}`);
        console.log(`  密码: ${adminPassword}`);
        console.log('\n⚠️  请立即修改默认密码!');

        console.log('\n数据库初始化完成!');
        process.exit(0);

    } catch (error) {
        console.error('初始化失败:', error);
        process.exit(1);
    }
}

initDatabase();
