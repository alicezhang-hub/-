-- 创建课程表
CREATE TABLE courses (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  day INTEGER NOT NULL,
  start INTEGER NOT NULL,
  "end" INTEGER NOT NULL,
  location VARCHAR(255) NOT NULL,
  color INTEGER NOT NULL,
  video_link VARCHAR(255) NOT NULL
);

-- 创建作业表
CREATE TABLE homework (
  id SERIAL PRIMARY KEY,
  course_id INTEGER NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  status VARCHAR(50) NOT NULL,
  ddl TIMESTAMP NOT NULL,
  FOREIGN KEY (course_id) REFERENCES courses(id)
);

-- 插入示例数据
INSERT INTO courses (id, name, day, start, "end", location, color, video_link) VALUES
(1, '高等数学', 0, 1, 3, '教1-101', 1, 'https://example.com/math-video'),
(2, '大学英语', 1, 2, 4, '教2-202', 2, 'https://example.com/english-video'),
(3, '数据结构', 2, 5, 7, '教3-303', 3, 'https://example.com/ds-video'),
(4, '计算机网络', 3, 1, 3, '教4-404', 4, 'https://example.com/network-video'),
(5, '操作系统', 4, 5, 7, '教5-505', 5, 'https://example.com/os-video'),
(6, '数据库原理', 0, 5, 7, '教1-105', 6, 'https://example.com/db-video'),
(7, '软件工程', 1, 5, 7, '教2-205', 7, 'https://example.com/se-video');

-- 插入作业数据
INSERT INTO homework (id, course_id, title, description, status, ddl) VALUES
(101, 1, '第一章习题', '完成课本第1-5节的习题，包括选择题和计算题', 'pending', '2026-03-20 23:59:00'),
(102, 1, '第二章测验', '在线测验，包含10道选择题和2道计算题', 'completed', '2026-03-15 23:59:00'),
(201, 2, '英语作文', '写一篇关于大学生活的英语作文，要求300-500词', 'pending', '2026-03-18 23:59:00'),
(301, 3, '链表作业', '实现单向链表和双向链表的基本操作，包括插入、删除、查找等', 'pending', '2026-03-21 23:59:00'),
(401, 4, '网络协议实验', '使用Wireshark抓包分析TCP/IP协议的工作原理', 'pending', '2026-03-19 23:59:00'),
(501, 5, '进程管理作业', '分析进程同步和互斥的实现原理，完成相关习题', 'completed', '2026-03-14 23:59:00'),
(502, 5, '内存管理测验', '在线测验，内容包括内存分配、页面置换算法等', 'pending', '2026-03-22 23:59:00'),
(601, 6, 'SQL练习', '完成课本中的SQL查询练习，包括SELECT、JOIN等操作', 'pending', '2026-03-23 23:59:00'),
(701, 7, '需求分析报告', '完成软件项目的需求分析报告，包括功能需求、非功能需求等', 'pending', '2026-03-24 23:59:00');