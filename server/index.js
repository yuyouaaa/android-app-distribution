const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');
const path = require('path');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const { syncDatabase } = require('./models');
const authRoutes = require('./routes/auth');
const adminRoutes = require('./routes/admin');
const publicRoutes = require('./routes/public');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" }
}));
app.use(cors());
app.use(compression());
app.use(morgan('combined'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: '请求过于频繁,请稍后再试'
});
app.use('/api/', limiter);

app.use('/uploads', express.static(path.join(__dirname, '../uploads')));
app.use(express.static(path.join(__dirname, '../public')));

app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api', publicRoutes);

app.get('/app/:packageName', (req, res) => {
    res.sendFile(path.join(__dirname, '../landing-page.html'));
});

app.get('/admin', (req, res) => {
    res.sendFile(path.join(__dirname, '../admin/index.html'));
});

app.get('/health', (req, res) => {
    res.json({
        success: true,
        message: '服务运行正常',
        timestamp: new Date().toISOString()
    });
});

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: '接口不存在'
    });
});

app.use((err, req, res, next) => {
    console.error('服务器错误:', err);

    if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({
            success: false,
            message: '文件大小超过限制'
        });
    }

    res.status(500).json({
        success: false,
        message: '服务器内部错误',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
});

async function startServer() {
    try {
        await syncDatabase({ alter: true });
        console.log('✓ 数据库初始化成功');

        app.listen(PORT, () => {
            console.log(`
╔══════════════════════════════════════════════╗
║   安卓应用分发平台已启动                      ║
╠══════════════════════════════════════════════╣
║   服务地址: http://localhost:${PORT}          ║
║   管理后台: http://localhost:${PORT}/admin    ║
║   健康检查: http://localhost:${PORT}/health   ║
║   环境模式: ${process.env.NODE_ENV || 'development'}                    ║
╚══════════════════════════════════════════════╝
            `);
        });

    } catch (error) {
        console.error('启动失败:', error);
        process.exit(1);
    }
}

startServer();

module.exports = app;
