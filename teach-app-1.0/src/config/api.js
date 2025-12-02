// API配置文件 - 简单粗暴版本
// 直接使用后端地址，不通过任何代理
// 如果遇到 CORS 问题，需要在后端配置 CORS

// 自动检测：如果是 HTTPS 前端，尝试使用 HTTPS 后端
const isHttps = typeof window !== 'undefined' && window.location.protocol === 'https:';
const defaultBackend = process.env.REACT_APP_API_BASE_URL || 'http://www.test.com';

// 如果前端是 HTTPS，后端是 HTTP，尝试使用 HTTPS
let backendUrl = defaultBackend;
if (isHttps && defaultBackend.startsWith('http://') && !defaultBackend.includes('localhost')) {
  backendUrl = defaultBackend.replace('http://', 'https://');
  console.log('前端是 HTTPS，自动切换到 HTTPS 后端:', backendUrl);
}

export const API_BASE_URL = backendUrl;

// 默认用户ID - 从环境变量读取（仅作为后备值）
export const DEFAULT_USER_ID = parseInt(process.env.REACT_APP_DEFAULT_USER_ID || '6', 10);

/**
 * 获取当前登录用户的ID
 * @returns {number} 当前登录用户的ID，如果未登录则返回默认用户ID
 */
export const getCurrentUserId = () => {
  const currentUserId = localStorage.getItem('currentUserId');
  if (currentUserId) {
    const userId = parseInt(currentUserId, 10);
    if (!isNaN(userId)) {
      return userId;
    }
  }
  // 如果localStorage中没有用户ID，返回默认值（向后兼容）
  return DEFAULT_USER_ID;
};

/**
 * 获取当前登录用户的认证token
 * @returns {string|null} 认证token，如果未登录则返回null
 */
export const getAuthToken = () => {
  return localStorage.getItem('authToken');
};

/**
 * 获取当前登录用户的完整信息
 * @returns {Object|null} 用户信息对象，如果未登录则返回null
 */
export const getCurrentUserData = () => {
  const userDataStr = localStorage.getItem('userData');
  if (userDataStr) {
    try {
      return JSON.parse(userDataStr);
    } catch (e) {
      console.error('解析用户数据失败:', e);
      return null;
    }
  }
  return null;
};

// API端点配置
export const API_ENDPOINTS = {
  // 认证相关
  LOGIN: '/api/auth/login',
  REGISTER: '/api/auth/register',
  LOGOUT: '/api/auth/logout',
  
  // 用户相关
  USER_PROFILE: (userId) => `/api/user-profiles/${userId}/getUserinfo`,
  UPDATE_USER_PROFILE: (userId) => `/api/user-profiles/${userId}/updateUserinfo`,
  CREATE_USER_PROFILE: '/api/user-profiles',
  
  // 文件上传
  UPLOAD_FILE: (userId) => `/api/upload/${userId}/uploadFile`,
  UPLOAD_MULTIPLE: (userId) => `/api/upload/${userId}/multiple`,
  GET_FILE: (userId) => `/api/upload/${userId}/getFile`,
  DELETE_FILE: (fileId) => `/api/upload/${fileId}/deleteFile`,
  
  // 学生相关
  GET_STUDENT_LIST: (userId) => `/api/students/${userId}/getlist-student`,
  CREATE_STUDENT: '/api/students/createStudent',
  UPDATE_STUDENT: (studentId) => `/api/students/${studentId}/updateStudent`,
  DELETE_STUDENT: (studentId) => `/api/students/${studentId}/deleteStudent`,
  EXPORT_STUDENTS: '/api/students/export',
  
  // 学生考试成绩相关
  GET_STUDENT_SCORES: (studentId) => `/api/student-scores/student/${studentId}/getlist`,
  CREATE_STUDENT_SCORE: '/api/student-scores/createScore',
  UPDATE_STUDENT_SCORE: (scoreId) => `/api/student-scores/${scoreId}/updateScore`,
  DELETE_STUDENT_SCORE: (scoreId) => `/api/student-scores/${scoreId}/deleteScore`,
  
  // 课程相关
  GET_COURSE_LIST:(userId) => `/api/course-schedules/${userId}/getlist`,
  CREATE_COURSE: '/api/course-schedules/createCourse',
  UPDATE_COURSE: (userId) => `/api/course-schedules/${userId}/updateCourse`,
  DELETE_COURSE: (courseId) => `/api/course-schedules/${courseId}/deleteCourse`,
  
  // 考试相关
  GET_EXAM_LIST: (userId) => `/api/exams/${userId}/getlist`,
  CREATE_EXAM: (userId) => `/api/exams/${userId}/createExam`,
  UPDATE_EXAM: (examId) => `/api/exams/${examId}/updateExam`,
  DELETE_EXAM: (examId) => `/api/exams/${examId}/deleteExam`,
  UPDATE_EXAM_STATUS: (examId) => `/api/exams/${examId}/updateStatus`,
  
  // 作业相关
  AI_GRADING_STATS: '/api/homework/ai-grading/stats',
  
  // 文件夹相关
  CREATE_FOLDER: (userId) => `/api/folders/${userId}/createFolder`,
  GET_FOLDER_LIST: (userId, folderId) => `/api/folders/${userId}/${folderId}/getlist`,
  GET_FOLDER_FILES: (folderId) => `/api/folders/${folderId}/getFiles`,
  UPDATE_FOLDER: (folderId) => `/api/folders/${folderId}/updateFolder`,
};

// 导出完整的API URL构建函数
export const getApiUrl = (endpoint) => {
  // 如果endpoint已经是完整URL，直接返回
  if (endpoint.startsWith('http://') || endpoint.startsWith('https://')) {
    return endpoint;
  }
  // 否则拼接BASE_URL
  return `${API_BASE_URL}${endpoint}`;
};

