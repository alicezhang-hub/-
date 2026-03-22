#!/usr/bin/env python3
# UClass平台爬虫脚本
# 用于从北京邮电大学UClass平台抓取课程和作业数据

from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.chrome.options import Options
import time
import json
import logging
import os
from datetime import datetime

# 配置日志
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler('uclass_crawler.log'),
        logging.StreamHandler()
    ]
)
logger = logging.getLogger(__name__)

class UClassCrawler:
    def __init__(self, username, password):
        self.username = username
        self.password = password
        self.driver = None
    
    def setup_driver(self):
        """设置浏览器驱动"""
        chrome_options = Options()
        chrome_options.add_argument('--headless')  # 无头模式，适合服务器运行
        chrome_options.add_argument('--no-sandbox')
        chrome_options.add_argument('--disable-dev-shm-usage')
        chrome_options.add_argument('--disable-gpu')
        chrome_options.add_argument('--window-size=1920,1080')
        
        # 使用系统的Chrome驱动
        self.driver = webdriver.Chrome(options=chrome_options)
        logger.info("浏览器驱动初始化完成")
    
    def login(self):
        """登录UClass平台"""
        logger.info("开始登录UClass平台")
        # 使用用户提供的URL
        self.driver.get("https://ucloud.bupt.edu.cn/uclass/#/student/homePage?roleId=1318863781576577025")
        
        # 等待页面加载
        time.sleep(5)
        
        try:
            # 查找登录框（根据实际页面结构修改）
            # 注意：这里需要根据实际页面的HTML结构修改选择器
            username_input = WebDriverWait(self.driver, 10).until(
                EC.presence_of_element_located((By.ID, "username"))
            )
            password_input = WebDriverWait(self.driver, 10).until(
                EC.presence_of_element_located((By.ID, "password"))
            )
            
            # 输入用户名和密码
            username_input.send_keys(self.username)
            password_input.send_keys(self.password)
            logger.info("输入登录信息完成")
            
            # 点击登录按钮
            login_button = WebDriverWait(self.driver, 10).until(
                EC.element_to_be_clickable((By.CLASS_NAME, "login-btn"))
            )
            login_button.click()
            logger.info("点击登录按钮")
            
            # 等待登录完成
            time.sleep(10)
            
            # 验证登录是否成功
            if "student" in self.driver.current_url:
                logger.info("登录成功")
                return True
            else:
                logger.error("登录失败：页面跳转异常")
                return False
                
        except Exception as e:
            logger.error(f"登录失败：{str(e)}")
            return False
    
    def fetch_courses(self):
        """抓取课程数据"""
        logger.info("开始抓取课程数据")
        courses = []
        
        try:
            # 导航到"我的课程"页面
            # 查找"我的课程"标签（根据实际页面结构修改）
            my_courses_tab = WebDriverWait(self.driver, 10).until(
                EC.element_to_be_clickable((By.XPATH, "//span[contains(text(), '我的课程')]"))
            )
            my_courses_tab.click()
            time.sleep(5)
            
            # 查找课程列表（根据实际页面结构修改）
            # 注意：这里需要根据实际页面的HTML结构修改选择器
            course_elements = WebDriverWait(self.driver, 10).until(
                EC.presence_of_all_elements_located((By.CLASS_NAME, "course-card"))
            )
            
            for i, course_elem in enumerate(course_elements):
                try:
                    # 提取课程信息（根据实际页面结构修改）
                    # 注意：这里需要根据实际页面的HTML结构修改选择器
                    course_name = course_elem.find_element(By.CLASS_NAME, "course-name").text
                    
                    # 点击课程进入详情页
                    course_elem.click()
                    time.sleep(3)
                    
                    # 提取课程详情
                    try:
                        # 提取课程时间和地点（根据实际页面结构修改）
                        course_info = course_elem.find_element(By.CLASS_NAME, "course-info").text
                        # 解析课程信息
                        course_time = "" 
                        course_location = ""
                        course_teacher = ""
                        
                        # 示例解析逻辑，需要根据实际页面结构调整
                        info_lines = course_info.split('\n')
                        for line in info_lines:
                            if "时间" in line:
                                course_time = line.replace("时间：", "")
                            elif "地点" in line:
                                course_location = line.replace("地点：", "")
                            elif "教师" in line:
                                course_teacher = line.replace("教师：", "")
                        
                        # 解析课程时间（示例：周一 08:00-09:40）
                        day_map = {"周一": 0, "周二": 1, "周三": 2, "周四": 3, "周五": 4, "周六": 5, "周日": 6}
                        day = 0
                        start_slot = 0
                        end_slot = 1
                        
                        if course_time:
                            # 解析星期
                            day_str = course_time.split()[0]
                            day = day_map.get(day_str, 0)
                            
                            # 解析开始和结束时间
                            time_range = course_time.split()[1]
                            start_time = time_range.split('-')[0]
                            end_time = time_range.split('-')[1]
                            
                            # 转换为时间槽（0-11，对应08:00-20:00）
                            start_slot = self.time_to_slot(start_time)
                            end_slot = self.time_to_slot(end_time)
                        
                        # 创建课程对象
                        course = {
                            "id": f"course_{i+1}",
                            "name": course_name,
                            "day": day,
                            "start": start_slot,
                            "end": end_slot,
                            "location": course_location,
                            "color": (i % 7) + 1,  # 循环使用7种颜色
                            "homework": [],
                            "videoLink": "#"
                        }
                        courses.append(course)
                        logger.info(f"抓取课程：{course_name}")
                        
                        # 返回到课程列表
                        back_button = WebDriverWait(self.driver, 10).until(
                            EC.element_to_be_clickable((By.XPATH, "//button[contains(text(), '返回')]"))
                        )
                        back_button.click()
                        time.sleep(3)
                        
                    except Exception as e:
                        logger.error(f"抓取课程详情失败：{str(e)}")
                        # 返回到课程列表
                        try:
                            back_button = WebDriverWait(self.driver, 5).until(
                                EC.element_to_be_clickable((By.XPATH, "//button[contains(text(), '返回')]"))
                            )
                            back_button.click()
                            time.sleep(3)
                        except:
                            pass
                        continue
                    
                except Exception as e:
                    logger.error(f"抓取课程失败：{str(e)}")
                    continue
            
            logger.info(f"课程数据抓取完成，共{len(courses)}门课程")
            return courses
            
        except Exception as e:
            logger.error(f"抓取课程数据失败：{str(e)}")
            return []
    
    def fetch_homework(self):
        """抓取作业数据"""
        logger.info("开始抓取作业数据")
        homework_list = []
        
        try:
            # 导航到"我的课程"页面
            my_courses_tab = WebDriverWait(self.driver, 10).until(
                EC.element_to_be_clickable((By.XPATH, "//span[contains(text(), '我的课程')]"))
            )
            my_courses_tab.click()
            time.sleep(5)
            
            # 查找课程列表
            course_elements = WebDriverWait(self.driver, 10).until(
                EC.presence_of_all_elements_located((By.CLASS_NAME, "course-card"))
            )
            
            for i, course_elem in enumerate(course_elements):
                try:
                    # 提取课程名称
                    course_name = course_elem.find_element(By.CLASS_NAME, "course-name").text
                    
                    # 点击课程进入详情页
                    course_elem.click()
                    time.sleep(3)
                    
                    # 查找作业标签
                    try:
                        homework_tab = WebDriverWait(self.driver, 10).until(
                            EC.element_to_be_clickable((By.XPATH, "//span[contains(text(), '作业')]"))
                        )
                        homework_tab.click()
                        time.sleep(3)
                        
                        # 查找作业列表
                        homework_elements = WebDriverWait(self.driver, 10).until(
                            EC.presence_of_all_elements_located((By.CLASS_NAME, "homework-item"))
                        )
                        
                        for j, homework_elem in enumerate(homework_elements):
                            try:
                                # 提取作业信息
                                homework_title = homework_elem.find_element(By.CLASS_NAME, "homework-title").text
                                homework_description = ""
                                homework_ddl = ""
                                homework_status = ""
                                
                                # 尝试提取作业描述（根据实际页面结构修改）
                                try:
                                    homework_description = homework_elem.find_element(By.CLASS_NAME, "homework-description").text
                                except:
                                    pass
                                
                                # 尝试提取截止时间（根据实际页面结构修改）
                                try:
                                    homework_ddl = homework_elem.find_element(By.CLASS_NAME, "homework-ddl").text
                                except:
                                    pass
                                
                                # 尝试提取状态（根据实际页面结构修改）
                                try:
                                    homework_status = homework_elem.find_element(By.CLASS_NAME, "homework-status").text
                                except:
                                    pass
                                
                                # 转换状态
                                status = "completed" if "已完成" in homework_status else "pending"
                                
                                # 解析截止时间
                                ddl = self.parse_ddl(homework_ddl)
                                
                                # 创建作业对象
                                homework = {
                                    "id": f"homework_{i}_{j}",
                                    "course_name": course_name,
                                    "title": homework_title,
                                    "description": homework_description,
                                    "status": status,
                                    "ddl": ddl
                                }
                                homework_list.append(homework)
                                logger.info(f"抓取作业：{homework_title} (课程：{course_name})")
                                
                            except Exception as e:
                                logger.error(f"抓取作业失败：{str(e)}")
                                continue
                        
                    except Exception as e:
                        logger.error(f"查找作业标签失败：{str(e)}")
                    
                    # 返回到课程列表
                    back_button = WebDriverWait(self.driver, 10).until(
                        EC.element_to_be_clickable((By.XPATH, "//button[contains(text(), '返回')]"))
                    )
                    back_button.click()
                    time.sleep(3)
                    
                except Exception as e:
                    logger.error(f"抓取课程作业失败：{str(e)}")
                    # 返回到课程列表
                    try:
                        back_button = WebDriverWait(self.driver, 5).until(
                            EC.element_to_be_clickable((By.XPATH, "//button[contains(text(), '返回')]"))
                        )
                        back_button.click()
                        time.sleep(3)
                    except:
                        pass
                    continue
            
            logger.info(f"作业数据抓取完成，共{len(homework_list)}个作业")
            return homework_list
            
        except Exception as e:
            logger.error(f"抓取作业数据失败：{str(e)}")
            return []
    
    def time_to_slot(self, time_str):
        """将时间字符串转换为时间槽（0-11）"""
        try:
            hour = int(time_str.split(':')[0])
            if hour < 8:
                return 0
            elif hour > 20:
                return 11
            else:
                return hour - 8
        except:
            return 0
    
    def parse_ddl(self, ddl_str):
        """解析截止时间字符串"""
        try:
            # 示例：2026-03-20 23:59
            return ddl_str
        except:
            return datetime.now().strftime("%Y-%m-%d %H:%M")
    
    def close(self):
        """关闭浏览器"""
        if self.driver:
            self.driver.quit()
            logger.info("浏览器已关闭")

class DataSync:
    def __init__(self):
        self.supabase_url = "YOUR_SUPABASE_URL"
        self.supabase_key = "YOUR_SUPABASE_ANON_KEY"
    
    def sync_courses(self, courses):
        """同步课程数据到Supabase"""
        logger.info("开始同步课程数据")
        
        try:
            # 这里需要根据实际的Supabase SDK使用方式修改
            # 示例代码，需要替换为实际的Supabase操作
            for course in courses:
                logger.info(f"同步课程：{course['name']}")
                # 实际的Supabase操作代码
            
            logger.info("课程数据同步完成")
            return True
            
        except Exception as e:
            logger.error(f"同步课程数据失败：{str(e)}")
            return False
    
    def sync_homework(self, homework_list, courses):
        """同步作业数据到Supabase"""
        logger.info("开始同步作业数据")
        
        try:
            # 这里需要根据实际的Supabase SDK使用方式修改
            # 示例代码，需要替换为实际的Supabase操作
            for homework in homework_list:
                # 查找对应的课程
                course = next((c for c in courses if c['name'] == homework['course_name']), None)
                if course:
                    # 将作业添加到课程的homework数组中
                    if not course.get('homework'):
                        course['homework'] = []
                    
                    # 检查作业是否已存在
                    existing_homework = next((h for h in course['homework'] if h['title'] == homework['title']), None)
                    if not existing_homework:
                        course['homework'].append({
                            "id": homework['id'],
                            "title": homework['title'],
                            "description": homework['description'],
                            "status": homework['status'],
                            "ddl": homework['ddl']
                        })
                        logger.info(f"添加作业：{homework['title']} (课程：{course['name']})")
                    else:
                        # 更新现有作业
                        existing_homework['description'] = homework['description']
                        existing_homework['status'] = homework['status']
                        existing_homework['ddl'] = homework['ddl']
                        logger.info(f"更新作业：{homework['title']} (课程：{course['name']})")
            
            # 重新同步课程数据，包含更新后的作业
            self.sync_courses(courses)
            
            logger.info("作业数据同步完成")
            return True
            
        except Exception as e:
            logger.error(f"同步作业数据失败：{str(e)}")
            return False

def main():
    """主函数"""
    # 从配置文件读取登录信息
    config_file = "config.json"
    if not os.path.exists(config_file):
        logger.error(f"配置文件 {config_file} 不存在")
        return
    
    with open(config_file, 'r', encoding='utf-8') as f:
        config = json.load(f)
    
    username = config.get('username')
    password = config.get('password')
    
    if not username or not password:
        logger.error("配置文件中缺少用户名或密码")
        return
    
    # 初始化爬虫
    crawler = UClassCrawler(username, password)
    crawler.setup_driver()
    
    try:
        # 登录
        if not crawler.login():
            logger.error("登录失败，退出程序")
            return
        
        # 抓取数据
        courses = crawler.fetch_courses()
        homework = crawler.fetch_homework()
        
        # 保存数据到本地（备份）
        with open('courses_backup.json', 'w', encoding='utf-8') as f:
            json.dump(courses, f, ensure_ascii=False, indent=2)
        
        with open('homework_backup.json', 'w', encoding='utf-8') as f:
            json.dump(homework, f, ensure_ascii=False, indent=2)
        
        logger.info("数据已备份到本地文件")
        
        # 同步数据
        sync = DataSync()
        sync.sync_courses(courses)
        sync.sync_homework(homework, courses)
        
        logger.info("数据同步完成")
        
    except Exception as e:
        logger.error(f"程序执行失败：{str(e)}")
    finally:
        # 关闭浏览器
        crawler.close()

if __name__ == "__main__":
    main()
