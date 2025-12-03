const express = require('express');
const router = express.Router();
const { App, AppVersion, DownloadLog } = require('../models');
const QRCode = require('qrcode');
const path = require('path');

/**
 * 根据包名获取应用信息
 */
router.get('/apps/:packageName', async (req, res) => {
    try {
        const app = await App.findOne({
            where: { package_name: req.params.packageName },
            include: [
                {
                    model: AppVersion,
                    as: 'versions',
                    where: { is_latest: true, status: 'active' },
                    required: false
                }
            ]
        });

        if (!app) {
            return res.status(404).json({
                success: false,
                message: '应用不存在'
            });
        }

        const latestVersion = app.versions && app.versions.length > 0
            ? app.versions[0]
            : null;

        res.json({
            success: true,
            data: {
                app: {
                    id: app.id,
                    package_name: app.package_name,
                    app_name: app.app_name,
                    icon_url: app.icon_url,
                    description: app.description,
                    category: app.category,
                    created_at: app.created_at
                },
                latestVersion
            }
        });

    } catch (error) {
        console.error('获取应用信息失败:', error);
        res.status(500).json({
            success: false,
            message: '获取应用信息失败',
            error: error.message
        });
    }
});

/**
 * 获取应用的所有版本
 */
router.get('/apps/:appId/versions', async (req, res) => {
    try {
        const versions = await AppVersion.findAll({
            where: {
                app_id: req.params.appId,
                status: 'active'
            },
            order: [['version_code', 'DESC']],
            limit: 10
        });

        res.json({
            success: true,
            data: versions
        });

    } catch (error) {
        console.error('获取版本列表失败:', error);
        res.status(500).json({
            success: false,
            message: '获取版本列表失败',
            error: error.message
        });
    }
});

/**
 * 下载APK
 */
router.get('/download/:versionId', async (req, res) => {
    try {
        const version = await AppVersion.findByPk(req.params.versionId, {
            include: [
                {
                    model: App,
                    as: 'app'
                }
            ]
        });

        if (!version || version.status !== 'active') {
            return res.status(404).json({
                success: false,
                message: '版本不存在或已下架'
            });
        }

        const ip = req.ip || req.connection.remoteAddress;
        const userAgent = req.get('user-agent');

        await DownloadLog.create({
            version_id: version.id,
            ip_address: ip,
            user_agent: userAgent
        });

        await version.increment('download_count');

        const filePath = path.join(__dirname, '../../', version.apk_url);
        const fileName = `${version.app.app_name}_v${version.version_name}.apk`;

        res.download(filePath, fileName, (err) => {
            if (err) {
                console.error('文件下载失败:', err);
                if (!res.headersSent) {
                    res.status(500).json({
                        success: false,
                        message: '文件下载失败'
                    });
                }
            }
        });

    } catch (error) {
        console.error('下载失败:', error);
        res.status(500).json({
            success: false,
            message: '下载失败',
            error: error.message
        });
    }
});

/**
 * 记录下载(用于异步统计)
 */
router.post('/download/:versionId', async (req, res) => {
    try {
        const version = await AppVersion.findByPk(req.params.versionId);

        if (!version) {
            return res.status(404).json({
                success: false,
                message: '版本不存在'
            });
        }

        const ip = req.ip || req.connection.remoteAddress;
        const userAgent = req.body.userAgent || req.get('user-agent');

        await DownloadLog.create({
            version_id: version.id,
            ip_address: ip,
            user_agent: userAgent
        });

        await version.increment('download_count');

        res.json({
            success: true,
            message: '下载记录成功'
        });

    } catch (error) {
        console.error('记录下载失败:', error);
        res.status(500).json({
            success: false,
            message: '记录下载失败',
            error: error.message
        });
    }
});

/**
 * 生成二维码
 */
router.get('/qrcode/:packageName', async (req, res) => {
    try {
        const baseUrl = process.env.BASE_URL || `http://localhost:${process.env.PORT || 3000}`;
        const downloadUrl = `${baseUrl}/app/${req.params.packageName}`;

        const qrCodeDataUrl = await QRCode.toDataURL(downloadUrl, {
            width: 300,
            margin: 2,
            color: {
                dark: '#000000',
                light: '#FFFFFF'
            },
            errorCorrectionLevel: 'M'
        });

        res.json({
            success: true,
            data: {
                qrcode: qrCodeDataUrl,
                url: downloadUrl
            }
        });

    } catch (error) {
        console.error('生成二维码失败:', error);
        res.status(500).json({
            success: false,
            message: '生成二维码失败',
            error: error.message
        });
    }
});

module.exports = router;
