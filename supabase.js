// Supabase配置
const supabaseUrl = 'https://sfjqdworjhubnlvwcxxn.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNmanFkd29yamh1Ym5sdndjeHhuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzM2NjQ4MDgsImV4cCI6MjA4OTI0MDgwOH0.fmlQyz_MxfZdzr90LNZ0zPiP-RgOuraP3yL1syWlqLQ';

// 初始化Supabase
if (typeof window !== 'undefined') {
    // 浏览器环境，使用CDN引入的supabase
    if (window.createClient) {
        // 直接使用全局的createClient函数
        window.supabaseClient = window.createClient(supabaseUrl, supabaseKey);
    } else if (window.supabase && window.supabase.createClient) {
        // 使用window.supabase.createClient
        const { createClient } = window.supabase;
        window.supabaseClient = createClient(supabaseUrl, supabaseKey);
    } else {
        console.error('Supabase库未正确加载');
    }
} else if (typeof require !== 'undefined') {
    // Node.js环境
    const { createClient } = require('@supabase/supabase-js');
    module.exports = { supabase: createClient(supabaseUrl, supabaseKey) };
}
