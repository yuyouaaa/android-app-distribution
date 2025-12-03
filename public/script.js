// 应用配置
const APP_CONFIG = {
    apiBaseUrl: '/api', // API基础URL,根据实际情况修改
    qrcodeSize: 200,
    packageName: null // 从URL获取
};

// DOM元素
const elements = {
    loading: document.getElementById('loading'),
    toast: document.getElementById('toast'),
    appIcon: document.getElementById('app-icon'),
    appName: document.getElementById('app-name'),
    versionInfo: document.getElementById('version-info'),
    sizeInfo: document.getElementById('size-info'),
    appDescription: document.getElementById('app-description'),
    packageName: document.getElementById('package-name'),
    versionCode: document.getElementById('version-code'),
    minSdk: document.getElementById('min-sdk'),
    updateTime: document.getElementById('update-time'),
    downloadCount: document.getElementById('download-count'),
    downloadBtn: document.getElementById('download-btn'),
    qrcode: document.getElementById('qrcode'),
    changelog: document.getElementById('changelog'),
    versionList: document.getElementById('version-list'),
    pageTitle: document.getElementById('page-title')
};

// 工具函数
const utils = {
    // 显示加载动画
    showLoading() {
        elements.loading.classList.add('show');
    },

    // 隐藏加载动画
    hideLoading() {
        elements.loading.classList.remove('show');
    },

    // 显示Toast提示
    showToast(message, duration = 2000) {
        elements.toast.textContent = message;
        elements.toast.classList.add('show');
        setTimeout(() => {
            elements.toast.classList.remove('show');
        }, duration);
    },

    // 格式化文件大小
    formatSize(bytes) {
        if (!bytes || bytes === 0) return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return (bytes / Math.pow(k, i)).toFixed(2) + ' ' + sizes[i];
    },

    // 格式化日期
    formatDate(dateString) {
        const date = new Date(dateString);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    },

    // 格式化Android SDK版本
    formatSdkVersion(sdkVersion) {
        const sdkMap = {
            21: '5.0', 22: '5.1', 23: '6.0', 24: '7.0', 25: '7.1',
            26: '8.0', 27: '8.1', 28: '9.0', 29: '10.0', 30: '11.0',
            31: '12.0', 32: '12.1', 33: '13.0', 34: '14.0', 35: '15.0'
        };
        return `Android ${sdkMap[sdkVersion] || sdkVersion}+`;
    },

    // 从URL获取包名
    getPackageNameFromUrl() {
        const urlParams = new URLSearchParams(window.location.search);
        return urlParams.get('package') || window.location.pathname.split('/').pop();
    },

    // 生成二维码
    generateQRCode(text) {
        const canvas = elements.qrcode;
        QRCode.toCanvas(canvas, text, {
            width: APP_CONFIG.qrcodeSize,
            margin: 1,
            color: {
                dark: '#000000',
                light: '#FFFFFF'
            },
            errorCorrectionLevel: 'M'
        }, (error) => {
            if (error) {
                console.error('二维码生成失败:', error);
                utils.showToast('二维码生成失败');
            }
        });
    }
};

// API请求
const api = {
    // 获取应用信息
    async getAppInfo(packageName) {
        try {
            const response = await fetch(`${APP_CONFIG.apiBaseUrl}/apps/${packageName}`);
            if (!response.ok) {
                throw new Error('获取应用信息失败');
            }
            return await response.json();
        } catch (error) {
            console.error('API错误:', error);
            throw error;
        }
    },

    // 获取历史版本
    async getVersionHistory(appId) {
        try {
            const response = await fetch(`${APP_CONFIG.apiBaseUrl}/apps/${appId}/versions`);
            if (!response.ok) {
                throw new Error('获取版本历史失败');
            }
            return await response.json();
        } catch (error) {
            console.error('API错误:', error);
            return [];
        }
    },

    // 记录下载
    async recordDownload(versionId) {
        try {
            await fetch(`${APP_CONFIG.apiBaseUrl}/download/${versionId}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    userAgent: navigator.userAgent,
                    timestamp: new Date().toISOString()
                })
            });
        } catch (error) {
            console.error('记录下载失败:', error);
        }
    }
};

// 页面渲染
const renderer = {
    // 渲染应用信息
    renderAppInfo(appData) {
        const { app, latestVersion } = appData;

        // 设置页面标题
        document.title = `${app.app_name} - 下载`;
        elements.pageTitle.textContent = `${app.app_name} - 下载`;

        // 应用图标
        elements.appIcon.src = app.icon_url || 'https://via.placeholder.com/120';
        elements.appIcon.alt = app.app_name;

        // 应用名称
        elements.appName.textContent = app.app_name;

        // 版本信息
        elements.versionInfo.textContent = `v${latestVersion.version_name}`;
        elements.sizeInfo.textContent = utils.formatSize(latestVersion.apk_size);

        // 应用描述
        elements.appDescription.textContent = app.description || '暂无描述';

        // 包名
        elements.packageName.textContent = app.package_name;

        // 版本号
        elements.versionCode.textContent = latestVersion.version_code;

        // 最低Android版本
        elements.minSdk.textContent = utils.formatSdkVersion(latestVersion.min_sdk_version);

        // 更新时间
        elements.updateTime.textContent = utils.formatDate(latestVersion.created_at);

        // 下载次数
        elements.downloadCount.textContent = `下载次数: ${latestVersion.download_count || 0}`;

        // 更新日志
        if (latestVersion.changelog) {
            const changelogList = latestVersion.changelog.split('\n')
                .filter(line => line.trim())
                .map(line => `<li>${line.replace(/^[-*]\s*/, '')}</li>`)
                .join('');
            elements.changelog.innerHTML = `<ul>${changelogList}</ul>`;
        }

        // 生成下载二维码
        const downloadUrl = `${window.location.origin}${APP_CONFIG.apiBaseUrl}/download/${latestVersion.id}`;
        utils.generateQRCode(downloadUrl);

        // 设置下载按钮
        elements.downloadBtn.onclick = () => {
            handleDownload(latestVersion.id, latestVersion.apk_url);
        };
    },

    // 渲染历史版本
    renderVersionHistory(versions) {
        if (!versions || versions.length === 0) {
            elements.versionList.innerHTML = '<p style="color: var(--text-muted); text-align: center;">暂无历史版本</p>';
            return;
        }

        const versionHtml = versions.map(version => `
            <div class="version-item" onclick="downloadVersion(${version.id}, '${version.apk_url}')">
                <div class="version-header">
                    <span class="version-name">v${version.version_name}</span>
                    <span class="version-date">${utils.formatDate(version.created_at)}</span>
                </div>
                <div class="version-size">${utils.formatSize(version.apk_size)}</div>
            </div>
        `).join('');

        elements.versionList.innerHTML = versionHtml;
    }
};

// 下载处理
function handleDownload(versionId, apkUrl) {
    // 记录下载
    api.recordDownload(versionId);

    // 触发下载
    const link = document.createElement('a');
    link.href = apkUrl;
    link.download = '';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    utils.showToast('开始下载...');

    // 更新下载次数显示
    const currentCount = parseInt(elements.downloadCount.textContent.match(/\d+/)[0]);
    elements.downloadCount.textContent = `下载次数: ${currentCount + 1}`;
}

// 全局函数 - 下载历史版本
window.downloadVersion = function(versionId, apkUrl) {
    handleDownload(versionId, apkUrl);
};

// 模拟数据 - 用于演示
function getMockData() {
    return {
        app: {
            id: 1,
            package_name: 'com.example.myapp',
            app_name: '示例应用',
            icon_url: 'https://via.placeholder.com/120/4CAF50/FFFFFF?text=APP',
            description: '这是一个功能强大的示例应用,提供丰富的功能和优质的用户体验。支持多种主题、离线使用、数据同步等特性。',
            category: '工具',
            created_at: '2025-01-01T00:00:00Z'
        },
        latestVersion: {
            id: 1,
            app_id: 1,
            version_name: '2.5.0',
            version_code: 250,
            apk_url: '/downloads/app-v2.5.0.apk',
            apk_size: 26843545, // 25.6 MB
            apk_md5: 'abc123def456789',
            min_sdk_version: 21,
            target_sdk_version: 34,
            permissions: ['android.permission.INTERNET', 'android.permission.CAMERA'],
            changelog: '- 全新界面设计,提升用户体验\n- 新增暗黑模式支持\n- 优化应用性能和稳定性\n- 修复已知bug',
            download_count: 1250,
            is_latest: true,
            status: 'active',
            created_at: '2025-12-03T10:00:00Z'
        }
    };
}

// 模拟历史版本数据
function getMockVersionHistory() {
    return [
        {
            id: 2,
            version_name: '2.4.0',
            version_code: 240,
            apk_url: '/downloads/app-v2.4.0.apk',
            apk_size: 25165824,
            created_at: '2025-11-15T10:00:00Z'
        },
        {
            id: 3,
            version_name: '2.3.0',
            version_code: 230,
            apk_url: '/downloads/app-v2.3.0.apk',
            apk_size: 24117248,
            created_at: '2025-10-20T10:00:00Z'
        }
    ];
}

// 初始化应用
async function initApp() {
    utils.showLoading();

    try {
        // 获取包名
        const packageName = utils.getPackageNameFromUrl();
        APP_CONFIG.packageName = packageName;

        // 获取应用数据
        let appData;
        try {
            // 尝试从API获取真实数据
            appData = await api.getAppInfo(packageName);
        } catch (error) {
            // 如果API失败,使用模拟数据
            console.warn('使用模拟数据进行演示');
            appData = getMockData();
        }

        // 渲染应用信息
        renderer.renderAppInfo(appData);

        // 获取并渲染历史版本
        let versionHistory;
        try {
            versionHistory = await api.getVersionHistory(appData.app.id);
        } catch (error) {
            versionHistory = getMockVersionHistory();
        }
        renderer.renderVersionHistory(versionHistory);

        utils.hideLoading();
    } catch (error) {
        console.error('初始化失败:', error);
        utils.hideLoading();
        utils.showToast('加载失败,请刷新页面重试', 3000);
    }
}

// 页面加载完成后初始化
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
} else {
    initApp();
}

// 监听网络状态
window.addEventListener('online', () => {
    utils.showToast('网络已连接');
});

window.addEventListener('offline', () => {
    utils.showToast('网络已断开', 3000);
});
