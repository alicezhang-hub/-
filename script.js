// 初始化数据
let currentCourses = [];
let currentWeek = 1;
let timetableSettings = {};

// 页面加载完成后执行
window.addEventListener('DOMContentLoaded', async function() {
    try {
        // 加载设置
        loadTimetableSettings();
        
        // 加载数据
        currentCourses = await loadData();
        if (currentCourses.length === 0) {
            console.log('使用默认数据');
            // 如果没有数据，使用默认数据
            currentCourses = getDefaultCourses();
        }
        renderTimetable();
        updateHomeworkReminders();
        setupEventListeners();
    } catch (error) {
        console.error('初始化失败:', error);
        // 使用默认数据
        loadTimetableSettings();
        currentCourses = getDefaultCourses();
        renderTimetable();
        updateHomeworkReminders();
        setupEventListeners();
    }
});

// 加载课表设置
function loadTimetableSettings() {
    const savedSettings = localStorage.getItem('timetableSettings');
    if (savedSettings) {
        timetableSettings = JSON.parse(savedSettings);
    } else {
        timetableSettings = {
            slotCount: 12,
            timeSlots: [
                '08:00', '09:00', '10:00', '11:00', '12:00',
                '14:00', '15:00', '16:00', '17:00', '18:00',
                '19:00', '20:00'
            ]
        };
    }
}

// 默认课程数据
function getDefaultCourses() {
    return [
        {
            id: 1,
            name: "高等数学",
            day: 0, // 周一
            start: 1, // 09:00
            end: 3, // 11:00
            location: "教1-101",
            color: 1,
            homework: [
                {
                    id: 101,
                    title: "第一章习题",
                    description: "完成课本第1-5节的习题，包括选择题和计算题",
                    status: "pending",
                    ddl: "2026-03-20 23:59"
                },
                {
                    id: 102,
                    title: "第二章测验",
                    description: "在线测验，包含10道选择题和2道计算题",
                    status: "completed",
                    ddl: "2026-03-15 23:59"
                }
            ],
            videoLink: "https://example.com/math-video"
        },
        {
            id: 2,
            name: "大学英语",
            day: 1, // 周二
            start: 2, // 10:00
            end: 4, // 12:00
            location: "教2-202",
            color: 2,
            homework: [
                {
                    id: 201,
                    title: "英语作文",
                    description: "写一篇关于大学生活的英语作文，要求300-500词",
                    status: "pending",
                    ddl: "2026-03-18 23:59"
                }
            ],
            videoLink: "https://example.com/english-video"
        },
        {
            id: 3,
            name: "数据结构",
            day: 2, // 周三
            start: 5, // 14:00
            end: 7, // 16:00
            location: "教3-303",
            color: 3,
            homework: [
                {
                    id: 301,
                    title: "链表作业",
                    description: "实现单向链表和双向链表的基本操作，包括插入、删除、查找等",
                    status: "pending",
                    ddl: "2026-03-21 23:59"
                }
            ],
            videoLink: "https://example.com/ds-video"
        },
        {
            id: 4,
            name: "计算机网络",
            day: 3, // 周四
            start: 1, // 09:00
            end: 3, // 11:00
            location: "教4-404",
            color: 4,
            homework: [
                {
                    id: 401,
                    title: "网络协议实验",
                    description: "使用Wireshark抓包分析TCP/IP协议的工作原理",
                    status: "pending",
                    ddl: "2026-03-19 23:59"
                }
            ],
            videoLink: "https://example.com/network-video"
        },
        {
            id: 5,
            name: "操作系统",
            day: 4, // 周五
            start: 5, // 14:00
            end: 7, // 16:00
            location: "教5-505",
            color: 5,
            homework: [
                {
                    id: 501,
                    title: "进程管理作业",
                    description: "分析进程同步和互斥的实现原理，完成相关习题",
                    status: "completed",
                    ddl: "2026-03-14 23:59"
                },
                {
                    id: 502,
                    title: "内存管理测验",
                    description: "在线测验，内容包括内存分配、页面置换算法等",
                    status: "pending",
                    ddl: "2026-03-22 23:59"
                }
            ],
            videoLink: "https://example.com/os-video"
        },
        {
            id: 6,
            name: "数据库原理",
            day: 0, // 周一
            start: 5, // 14:00
            end: 7, // 16:00
            location: "教1-105",
            color: 6,
            homework: [
                {
                    id: 601,
                    title: "SQL练习",
                    description: "完成课本中的SQL查询练习，包括SELECT、JOIN等操作",
                    status: "pending",
                    ddl: "2026-03-23 23:59"
                }
            ],
            videoLink: "https://example.com/db-video"
        },
        {
            id: 7,
            name: "软件工程",
            day: 1, // 周二
            start: 5, // 14:00
            end: 7, // 16:00
            location: "教2-205",
            color: 7,
            homework: [
                {
                    id: 701,
                    title: "需求分析报告",
                    description: "完成软件项目的需求分析报告，包括功能需求、非功能需求等",
                    status: "pending",
                    ddl: "2026-03-24 23:59"
                }
            ],
            videoLink: "https://example.com/se-video"
        }
    ];
}

// 渲染课表
function renderTimetable() {
    // 渲染时间轴
    renderTimeAxis();
    
    const gridContainer = document.getElementById('timetable-grid');
    gridContainer.innerHTML = '';
    
    // 更新网格样式
    gridContainer.style.gridTemplateRows = `repeat(${timetableSettings.slotCount}, 60px)`;
    
    // 创建网格单元格
    for (let day = 0; day < 7; day++) {
        for (let slot = 0; slot < timetableSettings.slotCount; slot++) {
            const cell = document.createElement('div');
            cell.className = 'grid-cell';
            gridContainer.appendChild(cell);
        }
    }
    
    // 渲染课程
    currentCourses.forEach(course => {
        const courseElement = document.createElement('div');
        courseElement.className = `course color-${course.color}`;
        courseElement.innerHTML = `
            <div class="course-name">${course.name}</div>
            <div class="course-location">${course.location}</div>
        `;
        
        // 计算课程位置和高度
        const startSlot = course.start;
        const endSlot = course.end;
        
        // 设置课程的位置和大小
        courseElement.style.gridRowStart = startSlot + 1; // 直接对应时间槽位置
        courseElement.style.gridRowEnd = endSlot + 1; // 直接对应时间槽位置
        courseElement.style.gridColumnStart = course.day + 1;
        courseElement.style.gridColumnEnd = course.day + 2;
        courseElement.style.height = '100%';
        courseElement.style.width = '100%';
        courseElement.style.position = 'relative';
        courseElement.style.zIndex = '1';
        
        // 添加点击事件
        courseElement.addEventListener('click', () => {
            showCourseDetails(course);
        });
        
        gridContainer.appendChild(courseElement);
    });
}

// 渲染时间轴
function renderTimeAxis() {
    const timeAxis = document.querySelector('.time-axis');
    timeAxis.innerHTML = '';
    
    timetableSettings.timeSlots.forEach(time => {
        const timeSlot = document.createElement('div');
        timeSlot.className = 'time-slot';
        timeSlot.textContent = time;
        timeAxis.appendChild(timeSlot);
    });
}

// 显示课程详情（注释形式）
function showCourseDetails(course) {
    // 移除已有的注释
    const existingTooltip = document.querySelector('.course-tooltip');
    if (existingTooltip) {
        existingTooltip.remove();
    }
    
    // 创建新的注释元素
    const tooltip = document.createElement('div');
    tooltip.className = 'course-tooltip';
    
    // 计算课程时间
    const startTime = getTimeString(course.start);
    const endTime = getTimeString(course.end);
    const dayNames = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
    const courseTime = `${dayNames[course.day]} ${startTime} - ${endTime}`;
    
    // 构建注释内容
    let tooltipContent = `
        <h3>${course.name}</h3>
        <div class="tooltip-info">
            <p><strong>地点：</strong>${course.location}</p>
            <p><strong>时间：</strong>${courseTime}</p>
        </div>
        <div class="tooltip-homework">
            <h4>作业与测试</h4>
            <ul>
    `;
    
    course.homework.forEach(homework => {
        const statusClass = homework.status === 'completed' ? 'completed' : 'pending';
        const statusText = homework.status === 'completed' ? '已完成' : '未完成';
        tooltipContent += `
                <li class="homework-item" data-homework-id="${homework.id}" data-course-id="${course.id}">
                    <span class="homework-title">${homework.title}</span>
                    <span class="homework-status ${statusClass}">${statusText}</span>
                    <span class="homework-ddl">${homework.ddl}</span>
                </li>
        `;
    });
    
    tooltipContent += `
            </ul>
        </div>
        <div class="tooltip-video">
            <h4>学习资源</h4>
            <a href="${course.videoLink}" target="_blank">${course.videoLink !== '#' ? '查看推荐视频' : '暂无推荐'}</a>
        </div>
    `;
    
    tooltip.innerHTML = tooltipContent;
    document.body.appendChild(tooltip);
    
    // 定位注释到鼠标点击位置
    const event = window.event;
    tooltip.style.left = (event.clientX + 10) + 'px';
    tooltip.style.top = (event.clientY + 10) + 'px';
    
    // 为作业项添加点击事件
    const homeworkItems = tooltip.querySelectorAll('.homework-item');
    homeworkItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.stopPropagation(); // 阻止事件冒泡
            const courseId = parseInt(item.dataset.courseId);
            const homeworkId = parseInt(item.dataset.homeworkId);
            showHomeworkDetails(courseId, homeworkId);
        });
    });
    
    // 点击其他地方关闭注释
    setTimeout(() => {
        document.addEventListener('click', closeTooltip);
    }, 100);
}

// 关闭注释
function closeTooltip() {
    const tooltip = document.querySelector('.course-tooltip');
    if (tooltip) {
        tooltip.remove();
    }
    document.removeEventListener('click', closeTooltip);
}

// 关闭作业详情
function closeHomeworkTooltip() {
    const tooltip = document.querySelector('.homework-tooltip');
    if (tooltip) {
        tooltip.remove();
    }
    document.removeEventListener('click', closeHomeworkTooltip);
}

// 显示作业详情
function showHomeworkDetails(courseId, homeworkId) {
    // 移除已有的作业详情
    const existingTooltip = document.querySelector('.homework-tooltip');
    if (existingTooltip) {
        existingTooltip.remove();
    }
    
    // 找到对应的课程和作业
    const course = currentCourses.find(c => c.id === courseId);
    if (!course) return;
    
    const homework = course.homework.find(h => h.id === homeworkId);
    if (!homework) return;
    
    // 创建作业详情tooltip
    const tooltip = document.createElement('div');
    tooltip.className = 'homework-tooltip';
    
    // 构建作业详情内容
    const statusText = homework.status === 'completed' ? '已完成' : '未完成';
    const statusColor = homework.status === 'completed' ? '#27ae60' : '#f39c12';
    
    let tooltipContent = `
        <h3>${homework.title}</h3>
        <div class="homework-info">
            <p><strong>课程：</strong>${course.name}</p>
            <p><strong>状态：</strong><span style="color: ${statusColor};">${statusText}</span></p>
            <p><strong>截止时间：</strong>${homework.ddl}</p>
        </div>
        <div class="homework-description">
            <strong>作业描述：</strong>
            <p>${homework.description}</p>
        </div>
        <button class="close-btn">关闭</button>
    `;
    
    tooltip.innerHTML = tooltipContent;
    document.body.appendChild(tooltip);
    
    // 定位tooltip到鼠标点击位置
    const event = window.event;
    tooltip.style.left = (event.clientX + 20) + 'px';
    tooltip.style.top = (event.clientY + 20) + 'px';
    
    // 添加关闭按钮事件
    const closeBtn = tooltip.querySelector('.close-btn');
    closeBtn.addEventListener('click', closeHomeworkTooltip);
    
    // 点击其他地方关闭
    setTimeout(() => {
        document.addEventListener('click', closeHomeworkTooltip);
    }, 100);
}

// 更新作业提醒
function updateHomeworkReminders() {
    const reminderList = document.getElementById('reminder-list');
    reminderList.innerHTML = '';
    
    const today = new Date();
    const urgentThreshold = new Date(today);
    urgentThreshold.setDate(today.getDate() + 2); // 2天内的作业为紧急
    
    // 收集所有未完成的作业
    const pendingHomework = [];
    currentCourses.forEach(course => {
        course.homework.forEach(homework => {
            if (homework.status === 'pending') {
                pendingHomework.push({ ...homework, courseName: course.name, courseId: course.id });
            }
        });
    });
    
    // 按截止时间排序
    pendingHomework.sort((a, b) => {
        return new Date(a.ddl) - new Date(b.ddl);
    });
    
    // 渲染提醒
    pendingHomework.forEach(homework => {
        const ddlDate = new Date(homework.ddl);
        const isUrgent = ddlDate <= urgentThreshold;
        
        const reminderItem = document.createElement('li');
        if (isUrgent) {
            reminderItem.className = 'urgent';
        }
        reminderItem.className += ' homework-reminder-item';
        reminderItem.dataset.courseId = homework.courseId;
        reminderItem.dataset.homeworkId = homework.id;
        
        reminderItem.innerHTML = `
            <div>
                <strong>${homework.courseName}</strong>：${homework.title}
            </div>
            <div class="homework-ddl">${homework.ddl}</div>
        `;
        
        // 添加点击事件
        reminderItem.addEventListener('click', (e) => {
            e.stopPropagation();
            const courseId = parseInt(reminderItem.dataset.courseId);
            const homeworkId = parseInt(reminderItem.dataset.homeworkId);
            showHomeworkDetails(courseId, homeworkId);
        });
        
        reminderList.appendChild(reminderItem);
    });
}

// 设置事件监听器
function setupEventListeners() {
    // 周选择器
    document.getElementById('prev-week').addEventListener('click', function() {
        if (currentWeek > 1) {
            currentWeek--;
            document.getElementById('current-week').textContent = `第${currentWeek}周`;
            // 这里可以根据周数加载不同的课程数据
        }
    });
    
    document.getElementById('next-week').addEventListener('click', function() {
        currentWeek++;
        document.getElementById('current-week').textContent = `第${currentWeek}周`;
        // 这里可以根据周数加载不同的课程数据
    });
}

// 获取时间字符串
function getTimeString(slot) {
    if (timetableSettings.timeSlots && timetableSettings.timeSlots[slot]) {
        return timetableSettings.timeSlots[slot];
    }
    //  fallback to default
    const hours = 8 + slot;
    return `${hours.toString().padStart(2, '0')}:00`;
}

// 检查作业截止时间并提醒
function checkHomeworkDeadlines() {
    const today = new Date();
    const urgentHomework = [];
    
    currentCourses.forEach(course => {
        course.homework.forEach(homework => {
            if (homework.status === 'pending') {
                const ddlDate = new Date(homework.ddl);
                const timeDiff = ddlDate - today;
                const daysDiff = Math.ceil(timeDiff / (1000 * 60 * 60 * 24));
                
                if (daysDiff <= 2 && daysDiff >= 0) {
                    urgentHomework.push({ ...homework, courseName: course.name, daysLeft: daysDiff });
                }
            }
        });
    });
    
    // 显示提醒
    if (urgentHomework.length > 0) {
        let reminderMessage = '您有以下作业即将到期：\n';
        urgentHomework.forEach(homework => {
            reminderMessage += `${homework.courseName}：${homework.title}（${homework.daysLeft}天后截止）\n`;
        });
        alert(reminderMessage);
    }
}

// 每30秒刷新一次数据，实现实时更新
setInterval(async function() {
    try {
        const updatedCourses = await loadData();
        if (updatedCourses.length > 0) {
            currentCourses = updatedCourses;
            renderTimetable();
            updateHomeworkReminders();
        }
    } catch (error) {
        console.error('刷新数据失败:', error);
    }
}, 30 * 1000);

// 每天检查一次作业截止时间
setInterval(checkHomeworkDeadlines, 24 * 60 * 60 * 1000);

// 初始检查
checkHomeworkDeadlines();

// 复习计划生成
function setupReviewPlan() {
    const generateBtn = document.getElementById('generate-plan');
    if (generateBtn) {
        generateBtn.addEventListener('click', async function() {
            try {
                // 显示加载状态
                document.getElementById('plan-result').innerHTML = '<p>正在生成复习计划...</p>';
                
                // 调用 AI 接口生成复习计划
                const plan = await generateReviewPlan();
                
                // 显示生成的计划
                displayReviewPlan(plan);
            } catch (error) {
                console.error('生成复习计划失败:', error);
                document.getElementById('plan-result').innerHTML = '<p>生成复习计划失败，请稍后重试</p>';
            }
        });
    }
}

// 调用 AI 接口生成复习计划
async function generateReviewPlan() {
    try {
        // 这里是预留的 AI 接口调用
        // 当 AI 服务部署在 Supabase 后，可以通过以下方式调用
        /*
        const { data, error } = await window.supabaseClient
            .rpc('generate_review_plan', {
                courses: currentCourses
            });
        
        if (error) {
            throw error;
        }
        
        return data;
        */
        
        // 暂时返回模拟数据
        return {
            title: '本周复习计划',
            summary: '根据您的课程安排，为您生成了以下复习计划',
            dailyPlans: [
                {
                    day: '周一',
                    courses: ['高等数学', '数据库原理'],
                    tasks: ['复习高等数学第一章', '完成数据库SQL练习']
                },
                {
                    day: '周二',
                    courses: ['大学英语', '软件工程'],
                    tasks: ['背英语单词', '准备软件工程需求分析报告']
                },
                {
                    day: '周三',
                    courses: ['数据结构'],
                    tasks: ['复习链表和树的基本操作', '完成链表作业']
                },
                {
                    day: '周四',
                    courses: ['计算机网络'],
                    tasks: ['复习网络协议', '完成网络协议实验']
                },
                {
                    day: '周五',
                    courses: ['操作系统'],
                    tasks: ['复习进程管理', '准备内存管理测验']
                }
            ]
        };
    } catch (error) {
        console.error('调用 AI 接口失败:', error);
        throw error;
    }
}

// 显示复习计划
function displayReviewPlan(plan) {
    const resultDiv = document.getElementById('plan-result');
    
    let html = `
        <h4>${plan.title}</h4>
        <p>${plan.summary}</p>
        <h4>每日计划</h4>
    `;
    
    plan.dailyPlans.forEach(dailyPlan => {
        html += `
            <div style="margin-bottom: 15px; padding-bottom: 10px; border-bottom: 1px solid #f0f0f0;">
                <h5 style="color: #4a6fa5; margin-bottom: 5px;">${dailyPlan.day}</h5>
                <p><strong>课程：</strong>${dailyPlan.courses.join(', ')}</p>
                <p><strong>任务：</strong></p>
                <ul>
        `;
        
        dailyPlan.tasks.forEach(task => {
            html += `<li>${task}</li>`;
        });
        
        html += `
                </ul>
            </div>
        `;
    });
    
    resultDiv.innerHTML = html;
}

// 初始化复习计划
window.addEventListener('DOMContentLoaded', function() {
    setupReviewPlan();
});