# 部署指南：将大学生课表管理系统部署到EdgeOne

## 1. Supabase配置

### 1.1 创建Supabase项目
1. 登录Supabase Dashboard (https://app.supabase.com/)
2. 点击 "New Project" 创建新项目
3. 填写项目名称、数据库密码等信息
4. 等待项目创建完成

### 1.2 配置数据库
1. 在Supabase项目中，点击 "SQL Editor"
2. 复制并执行 `supabase_schema.sql` 文件中的SQL语句
3. 确认表结构创建成功，数据插入正常

### 1.3 获取Supabase API密钥
1. 在Supabase项目中，点击 "Settings" → "API"
2. 复制 "Project URL" 和 "Anon public" 密钥
3. 编辑 `supabase.js` 文件，将这两个值填入对应的变量中

## 2. EdgeOne部署

### 2.1 登录EdgeOne控制台
1. 登录Cloudflare EdgeOne控制台
2. 进入 "站点" 或 "应用" 管理页面

### 2.2 创建新站点
1. 点击 "创建站点" 或 "Add Site"
2. 填写站点名称（例如：student-timetable）
3. 选择合适的区域和配置

### 2.3 上传项目文件
1. 进入站点管理页面
2. 找到 "文件管理" 或 "静态资源" 部分
3. 上传以下文件：
   - index.html
   - style.css
   - script.js
   - data.js
   - supabase.js

### 2.4 配置路由
1. 进入 "路由规则" 或 "Routing" 配置
2. 设置默认路由为 `index.html`
3. 确保所有文件都可以被正确访问

### 2.5 部署并获取公网URL
1. 点击 "部署" 或 "Publish" 按钮
2. 等待部署完成
3. 获取生成的公网URL（例如：https://student-timetable.example.com）

## 3. 测试功能

### 3.1 访问公网URL
1. 在浏览器中打开生成的公网URL
2. 检查页面是否正常加载
3. 验证课表是否正确显示

### 3.2 测试数据同步
1. 检查课程数据是否从Supabase加载
2. 测试作业详情点击功能
3. 验证作业提醒功能

### 3.3 测试响应式布局
1. 在不同设备上测试页面布局
2. 确保在移动设备上也能正常显示

## 4. 故障排除

### 4.1 数据加载失败
- 检查Supabase API密钥是否正确
- 确认Supabase项目的网络访问设置
- 查看浏览器控制台是否有错误信息

### 4.2 页面显示异常
- 检查文件上传是否完整
- 确认CSS和JavaScript文件路径是否正确
- 查看浏览器控制台的错误信息

### 4.3 部署失败
- 检查EdgeOne的部署日志
- 确认文件大小是否符合限制
- 验证项目结构是否正确

## 5. 后续维护

- 定期备份Supabase数据库
- 监控EdgeOne部署状态
- 根据需要更新课程和作业数据
- 优化性能和用户体验
