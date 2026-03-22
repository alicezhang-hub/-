// 获取supabase实例（使用全局变量）

// 从Supabase加载数据
async function loadData() {
    try {
        if (!window.supabaseClient) {
            console.error('Supabase实例未初始化');
            // 从本地存储加载数据作为 fallback
            const localCourses = localStorage.getItem('courses');
            return localCourses ? JSON.parse(localCourses) : [];
        }
        
        // 加载课程数据
        const { data: courses, error: coursesError } = await window.supabaseClient
            .from('courses')
            .select('*');
        
        if (coursesError) {
            console.error('加载课程数据失败:', coursesError);
            // 从本地存储加载数据作为 fallback
            const localCourses = localStorage.getItem('courses');
            return localCourses ? JSON.parse(localCourses) : [];
        }
        
        // 加载作业数据
        const { data: homework, error: homeworkError } = await window.supabaseClient
            .from('homework')
            .select('*');
        
        if (homeworkError) {
            console.error('加载作业数据失败:', homeworkError);
            // 从本地存储加载数据作为 fallback
            const localCourses = localStorage.getItem('courses');
            return localCourses ? JSON.parse(localCourses) : courses;
        }
        
        // 将作业数据关联到课程
        courses.forEach(course => {
            course.homework = homework.filter(h => h.course_id === course.id).map(h => ({
                id: h.id,
                title: h.title,
                description: h.description,
                status: h.status,
                ddl: h.ddl
            }));
            course.videoLink = course.video_link;
        });
        
        // 保存到本地存储作为 fallback
        localStorage.setItem('courses', JSON.stringify(courses));
        
        return courses;
    } catch (error) {
        console.error('加载数据失败:', error);
        // 从本地存储加载数据作为 fallback
        const localCourses = localStorage.getItem('courses');
        return localCourses ? JSON.parse(localCourses) : [];
    }
}

// 保存数据到Supabase
async function saveData(courses) {
    try {
        // 保存到本地存储作为 fallback
        localStorage.setItem('courses', JSON.stringify(courses));
        
        if (!window.supabaseClient) {
            console.error('Supabase实例未初始化，数据已保存到本地存储');
            return true;
        }
        
        let allSuccess = true;
        
        for (const course of courses) {
            // 准备课程数据，对于没有ID的课程，让数据库自动生成
            const courseData = {
                name: course.name,
                day: course.day,
                start: course.start,
                end: course.end,
                location: course.location,
                color: course.color,
                video_link: course.videoLink
            };
            
            // 如果有ID，则添加到数据中（更新操作）
            if (course.id) {
                courseData.id = course.id;
            }
            
            // 更新课程数据
            const { error: courseError } = await window.supabaseClient
                .from('courses')
                .upsert(courseData);
            
            if (courseError) {
                console.error('保存课程数据失败:', courseError);
                allSuccess = false;
                continue;
            }
            
            // 更新作业数据
            if (course.homework) {
                for (const homework of course.homework) {
                    const { error: homeworkError } = await window.supabaseClient
                        .from('homework')
                        .upsert({
                            id: homework.id,
                            course_id: course.id,
                            title: homework.title,
                            description: homework.description,
                            status: homework.status,
                            ddl: homework.ddl
                        });
                    
                    if (homeworkError) {
                        console.error('保存作业数据失败:', homeworkError);
                        allSuccess = false;
                    }
                }
            }
        }
        return allSuccess;
    } catch (error) {
        console.error('保存数据失败:', error);
        // 保存到本地存储作为 fallback
        localStorage.setItem('courses', JSON.stringify(courses));
        console.log('数据已保存到本地存储');
        return true;
    }
}

// 导出数据
try {
    module.exports = { loadData, saveData };
} catch (e) {
    // 浏览器环境下不需要导出
}