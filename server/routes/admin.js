const express = require('express');
const router = express.Router();
const { App, AppVersion, User, DownloadLog } = require('../models');
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const upload = require('../middleware/upload');
const ApkParser = require('../utils/apkParser');
const FileStorage = require('../utils/fileStorage');
const { Op } = require('sequelize');

const fileStorage = new FileStorage();

router.use(authenticateToken, requireAdmin);

/**
 * 上传APK文件
 */
router.post('/upload', upload.single('apk'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: '请上传APK文件'
            });
        }

        const apkInfo = await ApkParser.parseApk(req.file.path);

        let app = await App.findOne({
            where: { package_name: apkInfo.packageName }
        });

        if (!app) {
            let iconUrl = null;
            if (apkInfo.icon) {
                const iconResult = await fileStorage.saveIcon(
                    apkInfo.icon,
                    apkInfo.packageName
                );
                iconUrl = iconResult.url;
            }

            app = await App.create({
                package_name: apkInfo.packageName,
                app_name: apkInfo.appName,
                icon_url: iconUrl,
                description: req.body.description || '',
                category: req.body.category || '其他',
                created_by: req.user.id
            });
        }

        const existingVersion = await AppVersion.findOne({
            where: {
                app_id: app.id,
                version_code: apkInfo.versionCode
            }
        });

        if (existingVersion) {
            return res.status(400).json({
                success: false,
                message: '该版本已存在'
            });
        }

        const apkResult = await fileStorage.saveApk(
            req.file,
            apkInfo.packageName,
            apkInfo.versionCode
        );

        await AppVersion.update(
            { is_latest: false },
            { where: { app_id: app.id } }
        );

        const version = await AppVersion.create({
            app_id: app.id,
            version_name: apkInfo.versionName,
            version_code: apkInfo.versionCode,
            apk_url: apkResult.url,
            apk_size: apkInfo.fileSize,
            apk_md5: apkInfo.md5,
            min_sdk_version: apkInfo.minSdkVersion,
            target_sdk_version: apkInfo.targetSdkVersion,
            permissions: apkInfo.permissions,
            changelog: req.body.changelog || '',
            is_latest: true,
            status: 'active'
        });

        res.json({
            success: true,
            message: 'APK上传成功',
            data: {
                app,
                version
            }
        });

    } catch (error) {
        console.error('上传失败:', error);
        res.status(500).json({
            success: false,
            message: '上传失败',
            error: error.message
        });
    }
});

/**
 * 获取所有应用列表
 */
router.get('/apps', async (req, res) => {
    try {
        const { page = 1, limit = 20, search, category } = req.query;
        const offset = (page - 1) * limit;

        const where = {};
        if (search) {
            where[Op.or] = [
                { app_name: { [Op.iLike]: `%${search}%` } },
                { package_name: { [Op.iLike]: `%${search}%` } }
            ];
        }
        if (category) {
            where.category = category;
        }

        const { count, rows } = await App.findAndCountAll({
            where,
            include: [
                {
                    model: AppVersion,
                    as: 'versions',
                    where: { is_latest: true },
                    required: false
                },
                {
                    model: User,
                    as: 'creator',
                    attributes: ['id', 'username']
                }
            ],
            limit: parseInt(limit),
            offset: parseInt(offset),
            order: [['created_at', 'DESC']]
        });

        res.json({
            success: true,
            data: {
                apps: rows,
                pagination: {
                    total: count,
                    page: parseInt(page),
                    limit: parseInt(limit),
                    pages: Math.ceil(count / limit)
                }
            }
        });

    } catch (error) {
        console.error('获取应用列表失败:', error);
        res.status(500).json({
            success: false,
            message: '获取应用列表失败',
            error: error.message
        });
    }
});

/**
 * 获取应用详情
 */
router.get('/apps/:id', async (req, res) => {
    try {
        const app = await App.findByPk(req.params.id, {
            include: [
                {
                    model: AppVersion,
                    as: 'versions',
                    order: [['version_code', 'DESC']]
                },
                {
                    model: User,
                    as: 'creator',
                    attributes: ['id', 'username']
                }
            ]
        });

        if (!app) {
            return res.status(404).json({
                success: false,
                message: '应用不存在'
            });
        }

        res.json({
            success: true,
            data: app
        });

    } catch (error) {
        console.error('获取应用详情失败:', error);
        res.status(500).json({
            success: false,
            message: '获取应用详情失败',
            error: error.message
        });
    }
});

/**
 * 更新应用信息
 */
router.put('/apps/:id', async (req, res) => {
    try {
        const app = await App.findByPk(req.params.id);

        if (!app) {
            return res.status(404).json({
                success: false,
                message: '应用不存在'
            });
        }

        const { app_name, description, category } = req.body;

        await app.update({
            app_name: app_name || app.app_name,
            description: description !== undefined ? description : app.description,
            category: category || app.category
        });

        res.json({
            success: true,
            message: '更新成功',
            data: app
        });

    } catch (error) {
        console.error('更新应用失败:', error);
        res.status(500).json({
            success: false,
            message: '更新应用失败',
            error: error.message
        });
    }
});

/**
 * 删除应用
 */
router.delete('/apps/:id', async (req, res) => {
    try {
        const app = await App.findByPk(req.params.id, {
            include: [{ model: AppVersion, as: 'versions' }]
        });

        if (!app) {
            return res.status(404).json({
                success: false,
                message: '应用不存在'
            });
        }

        await app.destroy();

        res.json({
            success: true,
            message: '删除成功'
        });

    } catch (error) {
        console.error('删除应用失败:', error);
        res.status(500).json({
            success: false,
            message: '删除应用失败',
            error: error.message
        });
    }
});

/**
 * 获取统计数据
 */
router.get('/stats', async (req, res) => {
    try {
        const totalApps = await App.count();
        const totalVersions = await AppVersion.count();
        const totalDownloads = await DownloadLog.count();
        const totalUsers = await User.count();

        const recentDownloads = await DownloadLog.findAll({
            limit: 10,
            order: [['download_time', 'DESC']],
            include: [
                {
                    model: AppVersion,
                    as: 'version',
                    include: [
                        {
                            model: App,
                            as: 'app',
                            attributes: ['app_name', 'package_name']
                        }
                    ]
                }
            ]
        });

        res.json({
            success: true,
            data: {
                totalApps,
                totalVersions,
                totalDownloads,
                totalUsers,
                recentDownloads
            }
        });

    } catch (error) {
        console.error('获取统计数据失败:', error);
        res.status(500).json({
            success: false,
            message: '获取统计数据失败',
            error: error.message
        });
    }
});

module.exports = router;
