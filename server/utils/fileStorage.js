const fs = require('fs').promises;
const path = require('path');
const { v4: uuidv4 } = require('uuid');

class FileStorage {
    constructor(baseDir = './uploads') {
        this.baseDir = baseDir;
        this.apkDir = path.join(baseDir, 'apks');
        this.iconDir = path.join(baseDir, 'icons');
    }

    /**
     * 初始化存储目录
     */
    async init() {
        await fs.mkdir(this.apkDir, { recursive: true });
        await fs.mkdir(this.iconDir, { recursive: true });
    }

    /**
     * 保存APK文件
     */
    async saveApk(file, packageName, versionCode) {
        await this.init();

        const ext = path.extname(file.originalname);
        const filename = `${packageName}_v${versionCode}_${uuidv4()}${ext}`;
        const destPath = path.join(this.apkDir, filename);

        await fs.copyFile(file.path, destPath);
        await fs.unlink(file.path);

        return {
            filename,
            path: destPath,
            url: `/uploads/apks/${filename}`,
            size: file.size
        };
    }

    /**
     * 保存图标文件
     */
    async saveIcon(iconBuffer, packageName) {
        await this.init();

        const filename = `${packageName}_${uuidv4()}.png`;
        const destPath = path.join(this.iconDir, filename);

        await fs.writeFile(destPath, iconBuffer);

        return {
            filename,
            path: destPath,
            url: `/uploads/icons/${filename}`
        };
    }

    /**
     * 删除文件
     */
    async deleteFile(filePath) {
        try {
            await fs.unlink(filePath);
            return true;
        } catch (error) {
            console.error('删除文件失败:', error);
            return false;
        }
    }

    /**
     * 获取文件信息
     */
    async getFileInfo(filePath) {
        try {
            const stats = await fs.stat(filePath);
            return {
                size: stats.size,
                created: stats.birthtime,
                modified: stats.mtime
            };
        } catch (error) {
            return null;
        }
    }

    /**
     * 清理临时文件
     */
    async cleanupTempFiles(directory, maxAge = 24 * 60 * 60 * 1000) {
        try {
            const files = await fs.readdir(directory);
            const now = Date.now();

            for (const file of files) {
                const filePath = path.join(directory, file);
                const stats = await fs.stat(filePath);

                if (now - stats.mtime.getTime() > maxAge) {
                    await this.deleteFile(filePath);
                    console.log(`清理临时文件: ${file}`);
                }
            }
        } catch (error) {
            console.error('清理临时文件失败:', error);
        }
    }
}

module.exports = FileStorage;
