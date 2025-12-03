const ApkReader = require('adbkit-apkreader');
const fs = require('fs').promises;
const path = require('path');
const crypto = require('crypto');

class ApkParser {
    /**
     * 解析APK文件
     * @param {string} filePath - APK文件路径
     * @returns {Promise<Object>} 解析结果
     */
    static async parseApk(filePath) {
        try {
            const reader = await ApkReader.open(filePath);
            const manifest = await reader.readManifest();

            // 读取图标
            let iconBuffer = null;
            try {
                const icon = await reader.readIcon();
                iconBuffer = icon;
            } catch (error) {
                console.warn('读取图标失败:', error.message);
            }

            // 获取文件大小和MD5
            const stats = await fs.stat(filePath);
            const md5 = await this.calculateMD5(filePath);

            // 提取权限列表
            const permissions = manifest.usesPermissions
                ? manifest.usesPermissions.map(p => p.name || p)
                : [];

            // 构建解析结果
            const result = {
                packageName: manifest.package,
                appName: this.extractAppName(manifest),
                versionName: manifest.versionName,
                versionCode: manifest.versionCode,
                minSdkVersion: this.extractSdkVersion(manifest, 'min'),
                targetSdkVersion: this.extractSdkVersion(manifest, 'target'),
                permissions: permissions,
                fileSize: stats.size,
                md5: md5,
                icon: iconBuffer
            };

            // 关闭读取器
            await reader.close();

            return result;

        } catch (error) {
            console.error('APK解析失败:', error);
            throw new Error(`APK解析失败: ${error.message}`);
        }
    }

    /**
     * 提取应用名称
     */
    static extractAppName(manifest) {
        if (manifest.application && manifest.application.label) {
            const label = manifest.application.label;
            // 如果是字符串直接返回,如果是引用则返回包名
            return typeof label === 'string' ? label : manifest.package;
        }
        return manifest.package;
    }

    /**
     * 提取SDK版本
     */
    static extractSdkVersion(manifest, type) {
        if (!manifest.usesSdk) return null;

        if (type === 'min') {
            return manifest.usesSdk.minSdkVersion || null;
        } else if (type === 'target') {
            return manifest.usesSdk.targetSdkVersion || null;
        }

        return null;
    }

    /**
     * 计算文件MD5
     */
    static async calculateMD5(filePath) {
        return new Promise((resolve, reject) => {
            const hash = crypto.createHash('md5');
            const stream = require('fs').createReadStream(filePath);

            stream.on('data', data => hash.update(data));
            stream.on('end', () => resolve(hash.digest('hex')));
            stream.on('error', reject);
        });
    }

    /**
     * 保存图标到文件
     */
    static async saveIcon(iconBuffer, outputDir, packageName) {
        if (!iconBuffer) return null;

        try {
            await fs.mkdir(outputDir, { recursive: true });

            const iconPath = path.join(outputDir, `${packageName}.png`);
            await fs.writeFile(iconPath, iconBuffer);

            return iconPath;
        } catch (error) {
            console.error('保存图标失败:', error);
            return null;
        }
    }

    /**
     * 验证APK文件
     */
    static async validateApk(filePath) {
        try {
            const stats = await fs.stat(filePath);

            // 检查文件大小(最大500MB)
            const maxSize = 500 * 1024 * 1024;
            if (stats.size > maxSize) {
                throw new Error('文件大小超过限制(最大500MB)');
            }

            // 检查文件扩展名
            if (!filePath.toLowerCase().endsWith('.apk')) {
                throw new Error('文件必须是APK格式');
            }

            // 尝试打开文件验证格式
            const reader = await ApkReader.open(filePath);
            await reader.close();

            return true;
        } catch (error) {
            throw new Error(`APK验证失败: ${error.message}`);
        }
    }
}

module.exports = ApkParser;
