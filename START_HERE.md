# 🚀 快速启动指南

欢迎使用安卓应用分发平台!请按照以下步骤快速启动项目。

## 📋 前置条件

在开始之前,请确保你的系统已安装:

- ✅ **Node.js 18+** - [下载地址](https://nodejs.org/)
- ✅ **PostgreSQL 14+** - [下载地址](https://www.postgresql.org/download/)
- ✅ npm 或 yarn

## 🎯 三步启动

### 第一步:安装依赖

打开终端,进入项目目录,运行:

```bash
npm install
```

这将安装所有必需的依赖包(大约需要1-2分钟)。

### 第二步:配置数据库

#### 方法A:使用本地PostgreSQL

1. 确保PostgreSQL服务已启动
2. 创建数据库(可选,脚本会自动创建):
   ```bash
   psql -U postgres -c "CREATE DATABASE app_distribution;"
   ```
3. 编辑 `.env` 文件,确保数据库配置正确:
   ```env
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=app_distribution
   DB_USER=postgres
   DB_PASSWORD=你的数据库密码
   ```

#### 方法B:使用Docker(推荐)

```bash
# 仅启动数据库
docker run -d \
  --name app_distribution_db \
  -e POSTGRES_DB=app_distribution \
  -e POSTGRES_PASSWORD=postgres \
  -p 5432:5432 \
  postgres:15-alpine
```

### 第三步:初始化并启动

```bash
# 初始化数据库(创建表和管理员账户)
npm run init-db

# 启动服务
npm run dev
```

看到以下输出说明启动成功:

```
╔══════════════════════════════════════════════╗
║   安卓应用分发平台已启动                      ║
╠══════════════════════════════════════════════╣
║   服务地址: http://localhost:3000          ║
║   管理后台: http://localhost:3000/admin    ║
║   健康检查: http://localhost:3000/health   ║
╚══════════════════════════════════════════════╝
```

## 🎉 开始使用

### 1. 登录管理后台

访问: http://localhost:3000/admin

默认账号:
- 用户名: `admin`
- 密码: `admin123`

⚠️ **重要**: 首次登录后请立即修改密码!

### 2. 上传第一个APK

1. 点击左侧菜单"上传APK"
2. 拖拽或选择APK文件
3. 填写应用描述和更新日志(可选)
4. 点击"上传APK"

系统将自动:
- 解析APK信息(包名、版本、图标等)
- 创建应用记录
- 生成下载落地页
- 生成下载二维码

### 3. 查看落地页

上传成功后:
1. 进入"应用管理"页面
2. 点击应用卡片的"查看"按钮
3. 将打开该应用的下载落地页

落地页地址格式:
```
http://localhost:3000/app/应用包名
```

## 🐛 遇到问题?

### 问题1:数据库连接失败

**解决方案:**
- 检查PostgreSQL是否运行: `psql -U postgres -c "SELECT version();"`
- 检查 `.env` 文件中的数据库配置
- 确认数据库密码正确

### 问题2:端口3000已被占用

**解决方案:**
- 修改 `.env` 文件中的 `PORT=3000` 为其他端口(如3001)
- 或者关闭占用3000端口的程序

### 问题3:npm install 失败

**解决方案:**
- 清理缓存: `npm cache clean --force`
- 删除 `node_modules` 文件夹重新安装
- 尝试使用国内镜像: `npm install --registry=https://registry.npmmirror.com`

### 问题4:APK上传失败

**解决方案:**
- 检查 `uploads` 目录权限
- 确认APK文件大小不超过500MB
- 查看服务器日志获取详细错误

## 📚 更多信息

- 完整文档: 查看 `PROJECT_README.md`
- API文档: 访问 http://localhost:3000/health 查看服务状态
- 项目结构: 见 `PROJECT_README.md` 的"项目结构"章节

## 🎯 下一步

- [ ] 修改管理员密码
- [ ] 上传你的第一个APK
- [ ] 自定义落地页样式
- [ ] 配置生产环境部署
- [ ] 启用HTTPS(生产环境)

## 💡 提示

- 开发模式下,代码修改后服务会自动重启
- 日志文件保存在 `logs/` 目录
- 上传的文件保存在 `uploads/` 目录
- 可以使用 Postman 测试API接口

## 🔗 有用的链接

- Node.js文档: https://nodejs.org/docs
- PostgreSQL文档: https://www.postgresql.org/docs
- Express.js文档: https://expressjs.com

---

**祝你使用愉快!** 🎉

如有问题,请查看 `PROJECT_README.md` 或提交Issue。
