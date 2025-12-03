# 安卓应用分发平台

一个功能完整的安卓应用分发平台,支持APK上传、自动解析、版本管理、下载统计等功能。

## 🌟 核心功能

### 后台管理
- ✅ **APK上传** - 支持拖拽上传、进度显示
- ✅ **自动解析** - 自动识别包名、版本号、图标、权限等
- ✅ **应用管理** - 查看、编辑、删除应用
- ✅ **版本管理** - 支持多版本管理,自动标记最新版本
- ✅ **用户认证** - JWT Token认证,角色权限管理
- ✅ **统计分析** - 仪表盘展示各项数据统计

### 前台展示
- ✅ **自动落地页** - 根据包名自动生成下载页面
- ✅ **二维码生成** - 自动生成下载二维码
- ✅ **响应式设计** - 完美适配移动端和桌面端
- ✅ **下载统计** - 实时记录下载次数和日志
- ✅ **历史版本** - 展示和下载历史版本

## 📁 项目结构

```
分发/
├── server/                    # 后端代码
│   ├── config/               # 配置文件
│   │   └── database.js       # 数据库配置
│   ├── models/               # 数据模型
│   │   ├── User.js          # 用户模型
│   │   ├── App.js           # 应用模型
│   │   ├── AppVersion.js    # 版本模型
│   │   ├── DownloadLog.js   # 下载日志模型
│   │   └── index.js         # 模型入口
│   ├── middleware/           # 中间件
│   │   ├── auth.js          # 认证中间件
│   │   └── upload.js        # 上传中间件
│   ├── routes/               # 路由
│   │   ├── auth.js          # 认证路由
│   │   ├── admin.js         # 管理员路由
│   │   └── public.js        # 公开路由
│   ├── utils/                # 工具函数
│   │   ├── apkParser.js     # APK解析
│   │   └── fileStorage.js   # 文件存储
│   ├── scripts/              # 脚本
│   │   └── initDatabase.js  # 数据库初始化
│   └── index.js              # 服务器入口
├── admin/                     # 管理后台前端
│   ├── index.html            # HTML主文件
│   ├── admin-styles.css      # 样式文件
│   └── admin-script.js       # 脚本文件
├── landing-page.html          # 应用落地页
├── styles.css                 # 落地页样式
├── script.js                  # 落地页脚本
├── package.json               # 项目配置
├── Dockerfile                 # Docker镜像配置
├── docker-compose.yml         # Docker Compose配置
├── nginx.conf                 # Nginx配置
├── .env.example               # 环境变量示例
├── .gitignore                 # Git忽略文件
└── PROJECT_README.md          # 项目文档(本文件)
```

## 🚀 快速开始

### 方式一:本地开发

#### 1. 环境准备

确保已安装:
- Node.js 18+
- PostgreSQL 14+
- npm 或 yarn

#### 2. 安装依赖

```bash
npm install
```

#### 3. 配置环境变量

复制环境变量示例文件:

```bash
cp .env.example .env
```

编辑 `.env` 文件,配置数据库和其他参数:

```env
PORT=3000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=5432
DB_NAME=app_distribution
DB_USER=postgres
DB_PASSWORD=your_password

JWT_SECRET=your_jwt_secret_key
JWT_EXPIRES_IN=7d

UPLOAD_DIR=./uploads
MAX_FILE_SIZE=524288000

BASE_URL=http://localhost:3000
ADMIN_EMAIL=admin
ADMIN_PASSWORD=admin123
```

#### 4. 初始化数据库

```bash
npm run init-db
```

这将创建数据库表并创建默认管理员账户:
- 用户名: `admin`
- 密码: `admin123`

⚠️ **重要**: 首次登录后请立即修改密码!

#### 5. 启动服务

开发模式(自动重启):
```bash
npm run dev
```

生产模式:
```bash
npm start
```

#### 6. 访问系统

- 管理后台: http://localhost:3000/admin
- 落地页示例: http://localhost:3000/app/com.example.app
- 健康检查: http://localhost:3000/health

### 方式二:Docker部署

#### 1. 使用Docker Compose

```bash
# 复制环境变量文件
cp .env.example .env

# 编辑 .env 设置密码和密钥
nano .env

# 启动所有服务
docker-compose up -d
```

服务包括:
- **app**: Node.js应用服务器(端口3000)
- **postgres**: PostgreSQL数据库(端口5432)
- **nginx**: Nginx反向代理(端口80)

#### 2. 初始化数据库

```bash
# 进入容器
docker-compose exec app sh

# 运行初始化脚本
node server/scripts/initDatabase.js

# 退出容器
exit
```

#### 3. 查看日志

```bash
# 查看所有服务日志
docker-compose logs -f

# 查看特定服务日志
docker-compose logs -f app
```

#### 4. 停止服务

```bash
docker-compose down

# 同时删除数据卷(谨慎使用)
docker-compose down -v
```

## 📖 API文档

### 认证接口

#### 用户注册
```http
POST /api/auth/register
Content-Type: application/json

{
  "username": "testuser",
  "password": "password123",
  "email": "user@example.com"
}
```

#### 用户登录
```http
POST /api/auth/login
Content-Type: application/json

{
  "username": "admin",
  "password": "admin123"
}

Response:
{
  "success": true,
  "data": {
    "user": { "id": 1, "username": "admin", "role": "admin" },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### 管理员接口 (需要认证)

#### 上传APK
```http
POST /api/admin/upload
Authorization: Bearer <token>
Content-Type: multipart/form-data

apk: <file>
description: "应用描述"
category: "工具"
changelog: "更新说明"
```

#### 获取应用列表
```http
GET /api/admin/apps?page=1&limit=20&search=关键词
Authorization: Bearer <token>
```

#### 获取统计数据
```http
GET /api/admin/stats
Authorization: Bearer <token>
```

#### 删除应用
```http
DELETE /api/admin/apps/:id
Authorization: Bearer <token>
```

### 公开接口

#### 获取应用信息
```http
GET /api/apps/:packageName

Response:
{
  "success": true,
  "data": {
    "app": { ... },
    "latestVersion": { ... }
  }
}
```

#### 下载APK
```http
GET /api/download/:versionId
```

#### 生成二维码
```http
GET /api/qrcode/:packageName
```

## 🔒 安全建议

### 生产环境必须配置

1. **修改默认密码**
   - 首次登录后立即修改管理员密码

2. **设置强JWT密钥**
   ```env
   JWT_SECRET=使用随机生成的32位以上密钥
   ```

3. **启用HTTPS**
   - 使用Let's Encrypt或其他SSL证书
   - 在Nginx配置中强制HTTPS

4. **数据库安全**
   - 使用强密码
   - 限制数据库访问IP
   - 定期备份数据

5. **文件上传限制**
   - 验证文件类型和大小
   - 防病毒扫描(建议集成)

6. **限流保护**
   - 已集成express-rate-limit
   - 可根据需要调整限流参数

## 🛠️ 维护与监控

### 日志查看

```bash
# 应用日志
tail -f logs/app.log

# Nginx日志(Docker)
docker-compose logs -f nginx
```

### 数据备份

```bash
# 备份PostgreSQL数据库
docker-compose exec postgres pg_dump -U postgres app_distribution > backup.sql

# 恢复数据库
docker-compose exec -T postgres psql -U postgres app_distribution < backup.sql
```

### 清理旧文件

定期清理临时文件和旧版本APK:

```bash
# 清理7天前的临时文件
find uploads/temp -type f -mtime +7 -delete
```

## 🎨 自定义配置

### 修改主题色

编辑 `landing-page.html` 中的 CSS 变量:

```css
:root {
    --primary-color: #4CAF50;      /* 主色调 */
    --secondary-color: #2196F3;     /* 辅助色 */
}
```

### 添加应用分类

编辑 `admin/index.html` 中的分类选项:

```html
<select id="app-category">
    <option value="工具">工具</option>
    <option value="自定义分类">自定义分类</option>
</select>
```

## 🐛 故障排查

### 数据库连接失败

检查:
1. PostgreSQL服务是否运行
2. 数据库配置是否正确
3. 防火墙是否允许连接

### APK上传失败

检查:
1. 文件大小是否超过限制(默认500MB)
2. uploads目录权限是否正确
3. 磁盘空间是否充足

### 图标不显示

检查:
1. uploads/icons目录是否存在
2. Nginx静态文件配置是否正确
3. 文件路径是否正确

## 📝 待办事项

- [ ] 支持阿里云OSS/AWS S3对象存储
- [ ] 添加邮件通知功能
- [ ] 实现用户管理界面
- [ ] 添加应用审核流程
- [ ] 支持短链接生成
- [ ] 集成病毒扫描
- [ ] 添加API文档(Swagger)
- [ ] 实现Redis缓存
- [ ] 支持应用分组管理
- [ ] 添加数据导出功能

## 📄 许可证

MIT License

## 🤝 贡献

欢迎提交Issue和Pull Request!

## 📮 联系方式

如有问题或建议,请提交Issue。

---

**祝使用愉快!** 🎉
