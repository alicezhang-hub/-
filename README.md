# 大学生课表管理系统

## 项目简介

这是一个专为大学生设计的课表管理系统，具有以下功能：

- 直观展示每周课程安排
- 不同课程使用不同颜色区分
- 点击课程查看详细信息
- 点击作业查看作业详情
- 自动提醒即将到期的作业
- 支持数据实时更新
- 提供数据管理界面

## 技术栈

- 前端：HTML5, CSS3, JavaScript
- 后端：Supabase (PostgreSQL数据库)
- 部署：EdgeOne

## 快速开始

### 1. 环境准备

1. 注册Supabase账号并创建项目
2. 注册EdgeOne账号
3. 配置Supabase数据库

### 2. 数据库配置

1. 登录Supabase Dashboard
2. 进入SQL Editor
3. 复制并执行 `supabase_schema.sql` 文件中的SQL语句
4. 获取Supabase API密钥（Project URL和Anon public）
5. 编辑 `supabase.js` 文件，填入API密钥

### 3. 部署到EdgeOne

1. 登录EdgeOne控制台
2. 创建新站点
3. 上传所有项目文件
4. 配置路由规则
5. 部署并获取公网URL

## 功能使用

### 查看课表

1. 打开部署后的公网URL
2. 查看每周课程安排
3. 点击课程查看详细信息
4. 点击作业查看作业详情

### 管理数据

1. 打开 `admin.html` 页面（例如：https://your-domain.com/admin.html）
2. **课程管理**：
   - 添加新课程
   - 编辑现有课程
   - 删除课程
3. **作业管理**：
   - 为课程添加作业
   - 编辑作业信息
   - 更新作业状态
   - 删除作业

### 实时更新

- 系统每30秒自动刷新一次数据
- 当在管理界面修改数据后，课表页面会自动更新
- 确保所有设备上显示的都是最新数据

## 数据结构

### 课程表 (courses)

| 字段名 | 类型 | 描述 |
|-------|------|------|
| id | SERIAL | 课程ID |
| name | VARCHAR(255) | 课程名称 |
| day | INTEGER | 星期（0-6，0表示周一） |
| start | INTEGER | 开始时间（0-11，0表示08:00） |
| end | INTEGER | 结束时间（1-12，12表示21:00） |
| location | VARCHAR(255) | 上课地点 |
| color | INTEGER | 课程颜色（1-7） |
| video_link | VARCHAR(255) | 视频链接 |

### 作业表 (homework)

| 字段名 | 类型 | 描述 |
|-------|------|------|
| id | SERIAL | 作业ID |
| course_id | INTEGER | 所属课程ID |
| title | VARCHAR(255) | 作业标题 |
| description | TEXT | 作业描述 |
| status | VARCHAR(50) | 状态（pending/completed） |
| ddl | TIMESTAMP | 截止时间 |

## 故障排除

### 数据加载失败
- 检查Supabase API密钥是否正确
- 确认网络连接正常
- 查看浏览器控制台错误信息

### 实时更新不生效
- 检查Supabase数据库权限设置
- 确认网络连接稳定
- 查看浏览器控制台错误信息

### 部署失败
- 检查EdgeOne部署日志
- 确认文件上传完整
- 验证路由配置正确

## 后续维护

- 定期备份Supabase数据库
- 监控EdgeOne部署状态
- 根据需要更新课程和作业数据
- 优化系统性能和用户体验

## 联系方式

如有问题或建议，请联系项目维护者。
