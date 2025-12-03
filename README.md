# 安卓应用分发平台 - 落地页模板

这是一个现代化、响应式的安卓应用下载落地页模板,具有以下特点:

## ✨ 核心特性

- 🎨 **现代化UI设计** - 渐变色背景、卡片式布局、流畅动画
- 📱 **完全响应式** - 完美适配手机、平板、桌面设备
- 📲 **二维码下载** - 自动生成下载二维码,支持扫码下载
- 📊 **下载统计** - 实时显示下载次数
- 📦 **版本管理** - 展示历史版本列表
- 🌓 **暗黑模式** - 自动适配系统主题
- ⚡ **高性能** - 纯原生实现,无重度框架依赖

## 📁 文件结构

```
分发/
├── landing-page.html    # 主HTML文件
├── styles.css           # 样式文件
├── script.js            # JavaScript逻辑
└── README.md            # 说明文档
```

## 🚀 快速开始

### 1. 本地预览

直接在浏览器中打开 `landing-page.html` 即可预览效果(使用模拟数据)。

### 2. 集成到项目

#### 方式一: 直接使用静态文件

```bash
# 将文件复制到你的Web服务器
cp landing-page.html /var/www/html/app.html
cp styles.css /var/www/html/
cp script.js /var/www/html/
```

访问: `http://yourdomain.com/app.html?package=com.example.app`

#### 方式二: 集成到后端项目

**Node.js/Express 示例:**

```javascript
app.get('/app/:packageName', (req, res) => {
    res.sendFile(__dirname + '/public/landing-page.html');
});
```

**Python/Django 示例:**

```python
def app_detail(request, package_name):
    return render(request, 'landing-page.html')
```

## 🔌 API接口对接

修改 `script.js` 中的 `APP_CONFIG.apiBaseUrl` 为你的API地址:

```javascript
const APP_CONFIG = {
    apiBaseUrl: 'https://your-api-domain.com/api',
    qrcodeSize: 200
};
```

### 需要实现的API接口:

#### 1. 获取应用信息
```http
GET /api/apps/:packageName
```

**响应示例:**
```json
{
    "app": {
        "id": 1,
        "package_name": "com.example.app",
        "app_name": "示例应用",
        "icon_url": "https://cdn.example.com/icons/app.png",
        "description": "应用描述",
        "category": "工具",
        "created_at": "2025-01-01T00:00:00Z"
    },
    "latestVersion": {
        "id": 1,
        "version_name": "2.5.0",
        "version_code": 250,
        "apk_url": "https://cdn.example.com/apks/app-v2.5.0.apk",
        "apk_size": 26843545,
        "min_sdk_version": 21,
        "target_sdk_version": 34,
        "changelog": "更新说明",
        "download_count": 1250,
        "created_at": "2025-12-03T10:00:00Z"
    }
}
```

#### 2. 获取历史版本
```http
GET /api/apps/:appId/versions
```

**响应示例:**
```json
[
    {
        "id": 2,
        "version_name": "2.4.0",
        "version_code": 240,
        "apk_url": "https://cdn.example.com/apks/app-v2.4.0.apk",
        "apk_size": 25165824,
        "created_at": "2025-11-15T10:00:00Z"
    }
]
```

#### 3. 记录下载
```http
POST /api/download/:versionId
```

**请求体:**
```json
{
    "userAgent": "Mozilla/5.0...",
    "timestamp": "2025-12-03T10:00:00Z"
}
```

## 🎨 自定义样式

### 修改主题色

编辑 `styles.css` 中的CSS变量:

```css
:root {
    --primary-color: #4CAF50;      /* 主色调 */
    --secondary-color: #2196F3;     /* 辅助色 */
    --background: #f5f7fa;          /* 背景色 */
    /* ... 更多变量 */
}
```

### 修改渐变背景

```css
body {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}
```

## 📱 功能说明

### 1. 自动识别信息
- ✅ 自动显示应用图标
- ✅ 自动显示包名
- ✅ 自动显示版本信息
- ✅ 自动格式化文件大小
- ✅ 自动转换SDK版本号

### 2. 二维码生成
使用 [qrcode.js](https://github.com/davidshimjs/qrcodejs) 库自动生成二维码:
- 支持自定义大小
- 高容错率
- 可配置样式

### 3. 响应式设计
- 桌面端: 最大宽度800px,居中显示
- 平板端: 自适应布局
- 移动端: 全宽显示,优化触控体验

### 4. 下载统计
- 实时更新下载次数
- 记录下载行为(需后端支持)
- 防止重复统计(可扩展)

### 5. 版本管理
- 显示最新版本信息
- 列出历史版本
- 支持下载任意版本

## 🔒 安全建议

1. **HTTPS**: 强制使用HTTPS协议
2. **CSP策略**: 配置内容安全策略
3. **防盗链**: 验证Referer或使用Token
4. **限流**: 对下载接口进行限流
5. **文件校验**: 提供MD5/SHA256校验值

## 🌐 浏览器兼容性

- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+
- ✅ 移动浏览器(iOS Safari, Chrome Mobile)

## 📦 依赖项

- [qrcode.js](https://cdn.jsdelivr.net/npm/qrcode@1.5.3/build/qrcode.min.js) - 二维码生成库(通过CDN加载)

## 🎯 使用场景

- ✅ 企业内部应用分发
- ✅ 测试版本分发
- ✅ 第三方应用商店
- ✅ 应用推广落地页
- ✅ APK直链下载页面

## 🛠️ 进阶定制

### 添加分享功能
```javascript
function shareApp() {
    if (navigator.share) {
        navigator.share({
            title: appData.app.app_name,
            text: appData.app.description,
            url: window.location.href
        });
    }
}
```

### 添加应用截图轮播
在HTML中添加:
```html
<div class="screenshots">
    <img src="screenshot1.jpg" alt="截图1">
    <img src="screenshot2.jpg" alt="截图2">
</div>
```

### 添加评论系统
集成第三方评论系统(如Disqus, Gitalk等)

## 📝 许可证

MIT License - 可自由使用、修改和分发

## 🤝 贡献

欢迎提交Issues和Pull Requests!

## 📮 联系方式

如有问题或建议,请提交Issue。

---

**提示**: 此模板包含模拟数据用于演示。实际使用时请对接真实的后端API接口。
