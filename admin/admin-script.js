const API_BASE = '/api';
let authToken = localStorage.getItem('authToken');
let currentUser = null;

// 页面加载时检查登录状态
document.addEventListener('DOMContentLoaded', () => {
    if (authToken) {
        verifyToken();
    } else {
        showLoginPage();
    }
});

// 显示登录页面
function showLoginPage() {
    document.getElementById('login-page').classList.add('active');
    document.querySelector('.sidebar').style.display = 'none';
}

// 隐藏登录页面
function hideLoginPage() {
    document.getElementById('login-page').classList.remove('active');
    document.querySelector('.sidebar').style.display = 'block';
    showPage('dashboard');
}

// 验证Token
async function verifyToken() {
    try {
        const response = await fetch(`${API_BASE}/auth/me`, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });

        if (response.ok) {
            const data = await response.json();
            currentUser = data.data;
            document.getElementById('username').textContent = currentUser.username;
            hideLoginPage();
            loadDashboard();
        } else {
            showLoginPage();
        }
    } catch (error) {
        console.error('验证失败:', error);
        showLoginPage();
    }
}

// 处理登录
async function handleLogin(event) {
    event.preventDefault();

    const username = document.getElementById('login-username').value;
    const password = document.getElementById('login-password').value;

    try {
        const response = await fetch(`${API_BASE}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, password })
        });

        const data = await response.json();

        if (data.success) {
            authToken = data.data.token;
            currentUser = data.data.user;
            localStorage.setItem('authToken', authToken);

            showToast('登录成功');
            hideLoginPage();
            loadDashboard();
        } else {
            showToast(data.message || '登录失败', 'error');
        }
    } catch (error) {
        console.error('登录失败:', error);
        showToast('登录失败,请稍后重试', 'error');
    }
}

// 退出登录
function logout() {
    localStorage.removeItem('authToken');
    authToken = null;
    currentUser = null;
    showToast('已退出登录');
    showLoginPage();
}

// 页面切换
function showPage(pageName) {
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });

    document.getElementById(`${pageName}-page`).classList.add('active');
    document.querySelector(`[onclick="showPage('${pageName}')"]`)?.classList.add('active');

    if (pageName === 'dashboard') {
        loadDashboard();
    } else if (pageName === 'apps') {
        loadApps();
    }
}

// 加载仪表盘数据
async function loadDashboard() {
    try {
        const response = await fetch(`${API_BASE}/admin/stats`, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });

        const data = await response.json();

        if (data.success) {
            document.getElementById('stat-apps').textContent = data.data.totalApps;
            document.getElementById('stat-versions').textContent = data.data.totalVersions;
            document.getElementById('stat-downloads').textContent = data.data.totalDownloads;
            document.getElementById('stat-users').textContent = data.data.totalUsers;

            renderRecentDownloads(data.data.recentDownloads);
        }
    } catch (error) {
        console.error('加载统计数据失败:', error);
        showToast('加载统计数据失败', 'error');
    }
}

// 渲染最近下载
function renderRecentDownloads(downloads) {
    const container = document.getElementById('recent-downloads-list');

    if (!downloads || downloads.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: var(--text-muted);">暂无下载记录</p>';
        return;
    }

    container.innerHTML = downloads.map(log => {
        const appName = log.version?.app?.app_name || '未知应用';
        const versionName = log.version?.version_name || '';
        const time = new Date(log.download_time).toLocaleString('zh-CN');

        return `
            <div class="download-item">
                <div class="download-info">
                    <div class="download-details">
                        <h4>${appName} v${versionName}</h4>
                        <p>${log.ip_address || '未知IP'}</p>
                    </div>
                </div>
                <div class="download-time">${time}</div>
            </div>
        `;
    }).join('');
}

// 加载应用列表
async function loadApps(page = 1) {
    try {
        const searchQuery = document.getElementById('search-input')?.value || '';
        const url = `${API_BASE}/admin/apps?page=${page}&limit=20&search=${searchQuery}`;

        const response = await fetch(url, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });

        const data = await response.json();

        if (data.success) {
            renderApps(data.data.apps);
        }
    } catch (error) {
        console.error('加载应用列表失败:', error);
        showToast('加载应用列表失败', 'error');
    }
}

// 渲染应用列表
function renderApps(apps) {
    const container = document.getElementById('apps-list');

    if (!apps || apps.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: var(--text-muted); grid-column: 1/-1;">暂无应用</p>';
        return;
    }

    container.innerHTML = apps.map(app => {
        const latestVersion = app.versions && app.versions.length > 0 ? app.versions[0] : null;
        const versionName = latestVersion ? latestVersion.version_name : '无版本';
        const downloads = latestVersion ? latestVersion.download_count : 0;

        return `
            <div class="app-card">
                <div class="app-card-header">
                    <img src="${app.icon_url || 'https://via.placeholder.com/60'}" alt="${app.app_name}" class="app-icon">
                    <div class="app-info">
                        <h3>${app.app_name}</h3>
                        <p>${app.package_name}</p>
                    </div>
                </div>
                <div class="app-card-body">
                    <p>${app.description || '暂无描述'}</p>
                </div>
                <div class="app-card-footer">
                    <div class="app-stats">
                        <div>版本: ${versionName}</div>
                        <div>下载: ${downloads}</div>
                    </div>
                    <div class="app-actions">
                        <button class="btn-secondary" onclick="viewApp(${app.id})">查看</button>
                        <button class="btn-danger" onclick="deleteApp(${app.id})">删除</button>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

// 查看应用详情
function viewApp(appId) {
    const baseUrl = window.location.origin;
    window.open(`${baseUrl}/app/${appId}`, '_blank');
}

// 删除应用
async function deleteApp(appId) {
    if (!confirm('确定要删除此应用吗?此操作不可恢复!')) {
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/admin/apps/${appId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });

        const data = await response.json();

        if (data.success) {
            showToast('删除成功');
            loadApps();
        } else {
            showToast(data.message || '删除失败', 'error');
        }
    } catch (error) {
        console.error('删除失败:', error);
        showToast('删除失败', 'error');
    }
}

// 处理APK上传
async function handleUpload(event) {
    event.preventDefault();

    const fileInput = document.getElementById('apk-file');
    const file = fileInput.files[0];

    if (!file) {
        showToast('请选择APK文件', 'error');
        return;
    }

    const formData = new FormData();
    formData.append('apk', file);
    formData.append('description', document.getElementById('app-description').value);
    formData.append('category', document.getElementById('app-category').value);
    formData.append('changelog', document.getElementById('changelog').value);

    const progressDiv = document.getElementById('upload-progress');
    const progressFill = document.getElementById('progress-fill');
    const progressText = document.getElementById('progress-text');

    progressDiv.style.display = 'block';

    try {
        const xhr = new XMLHttpRequest();

        xhr.upload.addEventListener('progress', (e) => {
            if (e.lengthComputable) {
                const percent = Math.round((e.loaded / e.total) * 100);
                progressFill.style.width = percent + '%';
                progressText.textContent = `上传中... ${percent}%`;
            }
        });

        xhr.addEventListener('load', () => {
            if (xhr.status === 200) {
                const data = JSON.parse(xhr.responseText);
                if (data.success) {
                    showToast('上传成功');
                    document.getElementById('upload-form').reset();
                    progressDiv.style.display = 'none';
                    progressFill.style.width = '0%';
                    showPage('apps');
                } else {
                    showToast(data.message || '上传失败', 'error');
                }
            } else {
                showToast('上传失败', 'error');
            }
            progressDiv.style.display = 'none';
        });

        xhr.addEventListener('error', () => {
            showToast('上传失败', 'error');
            progressDiv.style.display = 'none';
        });

        xhr.open('POST', `${API_BASE}/admin/upload`);
        xhr.setRequestHeader('Authorization', `Bearer ${authToken}`);
        xhr.send(formData);

    } catch (error) {
        console.error('上传失败:', error);
        showToast('上传失败', 'error');
        progressDiv.style.display = 'none';
    }
}

// 显示Toast
function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.style.background = type === 'error' ? '#f44336' : 'rgba(0,0,0,0.85)';
    toast.classList.add('show');

    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// 搜索功能
document.getElementById('search-input')?.addEventListener('input', debounce(() => {
    loadApps();
}, 500));

// 防抖函数
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// 拖拽上传
const uploadArea = document.getElementById('upload-area');
if (uploadArea) {
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.style.borderColor = 'var(--primary)';
        uploadArea.style.background = 'rgba(102, 126, 234, 0.1)';
    });

    uploadArea.addEventListener('dragleave', () => {
        uploadArea.style.borderColor = 'var(--border)';
        uploadArea.style.background = 'var(--card-bg)';
    });

    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.style.borderColor = 'var(--border)';
        uploadArea.style.background = 'var(--card-bg)';

        const files = e.dataTransfer.files;
        if (files.length > 0 && files[0].name.endsWith('.apk')) {
            document.getElementById('apk-file').files = files;
            showToast('已选择: ' + files[0].name);
        } else {
            showToast('请拖拽APK文件', 'error');
        }
    });
}
