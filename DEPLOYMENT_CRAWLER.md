# UClass爬虫部署指南

## 1. 环境准备

### 1.1 安装Python
- 下载并安装Python 3.8或更高版本
- 确保Python和pip已添加到系统环境变量

### 1.2 安装依赖
在项目目录中运行以下命令：

```bash
pip install selenium
pip install supabase
```

### 1.3 安装Chrome浏览器和驱动
- 安装最新版本的Chrome浏览器
- 下载对应版本的ChromeDriver（https://chromedriver.chromium.org/downloads）
- 将ChromeDriver放在系统PATH目录中，或在脚本中指定路径

## 2. 配置

### 2.1 配置文件
编辑 `config.json` 文件，填入UClass平台的登录信息：

```json
{
    "username": "your_username",
    "password": "your_password"
}
```

### 2.2 Supabase配置
编辑 `uclass_crawler.py` 文件，填入Supabase的URL和API密钥：

```python
def __init__(self):
    self.supabase_url = "YOUR_SUPABASE_URL"
    self.supabase_key = "YOUR_SUPABASE_ANON_KEY"
```

### 2.3 页面元素选择器
根据UClass平台的实际页面结构，修改爬虫脚本中的页面元素选择器：

- 登录页面的用户名、密码输入框和登录按钮
- 课程页面的导航和课程列表
- 作业页面的导航和作业列表

## 3. 运行

### 3.1 手动运行
在项目目录中运行：

```bash
python uclass_crawler.py
```

### 3.2 设置定时任务

#### Windows系统
1. 打开「任务计划程序」
2. 创建新任务
3. 设置触发器（如每天固定时间）
4. 设置操作为运行爬虫脚本
5. 保存任务

#### Linux系统
编辑crontab：

```bash
crontab -e
```

添加定时任务（每天早上8点运行）：

```
0 8 * * * /usr/bin/python3 /path/to/uclass_crawler.py
```

## 4. 故障排除

### 4.1 登录失败
- 检查用户名和密码是否正确
- 检查ChromeDriver是否与Chrome浏览器版本匹配
- 检查网络连接是否正常

### 4.2 页面元素未找到
- 检查页面元素选择器是否正确
- 检查UClass平台是否更新了页面结构
- 增加等待时间，确保页面完全加载

### 4.3 数据同步失败
- 检查Supabase URL和API密钥是否正确
- 检查网络连接是否正常
- 检查Supabase数据库表结构是否正确

## 5. 日志

爬虫脚本会生成 `uclass_crawler.log` 文件，记录运行过程和错误信息。如果遇到问题，请查看日志文件以获取详细信息。

## 6. 安全注意事项

- 不要将包含密码的配置文件提交到版本控制系统
- 定期更新密码
- 遵守学校的数据使用规定
- 不要过度频繁地访问UClass平台，以免被封禁

## 7. 维护

- 定期检查爬虫脚本的运行状态
- 当UClass平台更新时，及时更新页面元素选择器
- 定期备份数据

## 8. 替代方案

如果爬虫脚本无法正常工作，可以考虑：

- 手动导出UClass平台的数据，然后导入到智能课表
- 联系学校IT部门，询问是否提供API接口
- 使用浏览器扩展程序自动提取数据
