// 用户资料API服务
import { API_BASE_URL, DEFAULT_USER_ID, API_ENDPOINTS, getApiUrl, getCurrentUserId } from '../config/api';

/**
 * 通用API请求函数
 * @param {string} endpoint - API端点
 * @param {Object} options - 请求选项
 */
const apiRequest = async (endpoint, options = {}) => {
  const url = getApiUrl(endpoint);
  
  const defaultHeaders = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  };

  const config = {
    method: 'GET',
    headers: { ...defaultHeaders, ...options.headers },
    ...options,
  };

  // 如果是POST或PUT请求且有数据，添加到body中
  if (config.method !== 'GET' && options.data) {
    config.body = JSON.stringify(options.data);
  }

  try {
    const response = await fetch(url, config);
    
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`API请求失败: ${response.status} - ${errorText}`);
    }

    const contentType = response.headers.get('content-type');
    if (contentType && contentType.includes('application/json')) {
      return await response.json();
    }
    
    return await response.text();
  } catch (error) {
    console.error('API请求错误:', error);
    throw error;
  }
};

/**
 * 获取用户资料
 * @param {number} userId - 用户ID，如果不提供则使用当前登录用户的ID
 * @returns {Promise<Object>} 用户资料数据
 */
export const getUserProfile = async (userId = null) => {
  // 如果没有提供userId，使用当前登录用户的ID
  if (userId === null) {
    userId = getCurrentUserId();
  }
  try {
    console.log('API请求开始，userId:', userId);
    const response = await apiRequest(API_ENDPOINTS.USER_PROFILE(userId));
    console.log('API原始响应:', response);
    
    // 如果API返回数据不是预期格式，转换为标准格式
    if (response && typeof response === 'object') {
      // 确保所有必需字段都存在
      const profile = {
        id: response.data.id || userId,
        user_id: response.data.user_id || userId,
        // first_name: response.data.first_name || '',
        // last_name: response.data.last_name || '',
        username: response.data.name || '',
        email: response.data.email || '',
        phone: response.data.phone || '',
        date_of_birth: response.data.date_of_birth || '',
        gender: response.data.gender || 'other',
        address: response.data.address || '',
        city: response.data.city || '',
        country: response.data.country || '',
        postal_code: response.data.postal_code || '',
        avatar: response.data.avatar || '',
        bio: response.data.bio || '',
        subject: response.data.subject || '',
        department: response.data.department || '',
        is_active: response.data.is_active !== undefined ? response.data.is_active : 1,
        last_login_at: response.data.last_login_at || '',
        created_at: response.data.created_at || '',
        updated_at: response.data.updated_at || '',
      };
      console.log('处理后的用户资料:', profile);
      return profile;
    }
    
    console.log('API返回数据格式异常，返回默认数据结构');
    // 如果返回的不是对象，返回默认数据结构
    return {
      id: userId,
      user_id: userId,
      // first_name: '',
      // last_name: '',
      username: '',
      email: '',
      phone: '',
      date_of_birth: '',
      gender: 'other',
      address: '',
      city: '',
      country: '',
      postal_code: '',
      avatar: '',
      bio: '',
      subject: '',
      department: '',
      is_active: 1,
      last_login_at: '',
      created_at: '',
      updated_at: '',
    };
  } catch (error) {
    console.error('获取用户资料失败:', error);
    // 返回默认数据结构而不是抛出错误，避免页面崩溃
    const defaultProfile = {
      id: userId,
      user_id: userId,
      // first_name: '张',
      // last_name: '老师',
      username: 'zhang_teacher',
      email: 'zhang.teacher@example.com',
      phone: '13800138000',
      date_of_birth: '1985-05-15',
      gender: 'male',
      address: '北京市朝阳区教育路123号',
      city: '北京',
      country: '中国',
      postal_code: '100000',
      avatar: '',
      bio: '热爱教育事业的资深教师，专注于学生的全面发展。',
      subject: '数学',
      department: '数学教研组',
      is_active: 1,
      last_login_at: new Date().toISOString(),
      created_at: '',
      updated_at: '',
    };
    console.log('返回默认用户资料:', defaultProfile);
    return defaultProfile;
  }
};

/**
 * 更新用户资料
 * @param {number} userId - 用户ID，如果不提供则使用当前登录用户的ID
 * @param {Object} profileData - 用户资料数据
 * @returns {Promise<Object>} 更新后的用户资料
 */
export const updateUserProfile = async (userId = null, profileData) => {
  // 如果没有提供userId，使用当前登录用户的ID
  if (userId === null) {
    userId = getCurrentUserId();
  }
  try {
    const response = await apiRequest(API_ENDPOINTS.UPDATE_USER_PROFILE(userId), {
      method: 'POST',
      data: profileData,
    });
    
    console.log('用户资料更新成功:', response);
    return response;
  } catch (error) {
    console.error('更新用户资料失败:', error);
    // 在开发模式下，模拟更新成功
    if (process.env.NODE_ENV === 'development' || API_BASE_URL === 'http://www.test.com') {
      console.log('开发模式：模拟更新成功');
      return {
        ...profileData,
        id: userId,
        user_id: userId,
        updated_at: new Date().toISOString(),
        message: '更新成功（模拟）'
      };
    }
    throw error;
  }
};

/**
 * 创建用户资料
 * @param {Object} profileData - 用户资料数据
 * @param {number} userId - 用户ID，如果不提供则使用当前登录用户的ID
 * @returns {Promise<Object>} 创建后的用户资料
 */
export const createUserProfile = async (profileData, userId = null) => {
  // 如果没有提供userId，使用当前登录用户的ID
  if (userId === null) {
    userId = getCurrentUserId();
  }
  try {
    const response = await apiRequest(API_ENDPOINTS.CREATE_USER_PROFILE, {
      method: 'POST',
      data: {
        ...profileData,
        user_id: userId,
      },
    });
    
    console.log('用户资料创建成功:', response);
    return response;
  } catch (error) {
    console.error('创建用户资料失败:', error);
    throw error;
  }
};

/**
 * 上传头像
 * @param {File} file - 头像文件
 * @param {number} userId - 用户ID，如果不提供则使用当前登录用户的ID
 * @returns {Promise<string>} 头像URL
 */
export const uploadAvatar = async (file, userId = null) => {
  // 如果没有提供userId，使用当前登录用户的ID
  if (userId === null) {
    userId = getCurrentUserId();
  }
  try {
    // 第一步：调用/api/upload接口上传文件
    const formData = new FormData();
    formData.append('file', file);

    const uploadResponse = await fetch(getApiUrl(API_ENDPOINTS.UPLOAD_FILE(userId)), {
      method: 'POST',
      body: formData,
      // 不需要设置Content-Type，浏览器会自动设置并包含boundary
    });

    if (!uploadResponse.ok) {
      throw new Error(`文件上传失败: ${uploadResponse.status}`);
    }

    const uploadData = await uploadResponse.json();
    
    if (!uploadData.success) {
      throw new Error(`文件上传失败: ${uploadData.message || '未知错误'}`);
    }

    // 获取上传成功后的文件URL
    const fileUrl = uploadData.data.url;
    
    // 第二步：调用/api/user-profiles/{userId}接口更新用户头像
    const updateResponse = await updateUserProfile(userId, { avatar: fileUrl });
    
    console.log('头像上传并更新成功:', fileUrl);
    return fileUrl;
  } catch (error) {
    console.error('头像上传失败:', error);
    
    // 在开发模式下返回模拟URL
    if (process.env.NODE_ENV === 'development' || API_BASE_URL === 'http://www.test.com') {
      console.log('开发模式：模拟头像上传');
      return `https://via.placeholder.com/200x200/8B5CF6/FFFFFF?text=Avatar`;
    }
    
    throw error;
  }
};

/**
 * 获取性别选项
 * @returns {Array} 性别选项数组
 */
export const getGenderOptions = () => [
  { value: 'male', label: '男' },
  { value: 'female', label: '女' },
  { value: 'other', label: '其他' },
];

/**
 * 格式化用户资料用于显示
 * @param {Object} profile - 用户资料对象
 * @returns {Object} 格式化后的用户资料
 */
export const formatProfileForDisplay = (profile) => {
  const genderOptions = getGenderOptions();
  const genderLabel = genderOptions.find(option => option.value === profile.gender)?.label || '未设置';
  
  return {
    ...profile,
    // fullName: `${profile.username || ''} ${profile.last_name || ''}`.trim() || '未设置姓名',
    genderLabel,
    formattedDate: profile.date_of_birth ? new Date(profile.date_of_birth).toLocaleDateString('zh-CN') : '未设置',
    isActiveLabel: profile.is_active ? '已激活' : '未激活',
    lastLoginFormatted: profile.last_login_at ? new Date(profile.last_login_at).toLocaleString('zh-CN') : '从未登录',
  };
};

/**
 * 验证用户资料数据
 * @param {Object} profile - 用户资料对象
 * @returns {Object} 验证结果
 */
export const validateProfile = (profile) => {
  const errors = {};
  
  // 验证邮箱
  if (profile.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email)) {
    errors.email = '请输入有效的邮箱地址';
  }
  
  // 验证手机号
  if (profile.phone && !/^1[3-9]\d{9}$/.test(profile.phone)) {
    errors.phone = '请输入有效的手机号码';
  }
  
  // 验证出生日期
  if (profile.date_of_birth) {
    const birthDate = new Date(profile.date_of_birth);
    const today = new Date();
    if (birthDate > today) {
      errors.date_of_birth = '出生日期不能超过今天';
    }
    if (birthDate < new Date('1900-01-01')) {
      errors.date_of_birth = '出生日期不能早于1900年';
    }
  }
  
  // 验证必填字段
  if (!profile.first_name || profile.first_name.trim().length === 0) {
    errors.first_name = '名字不能为空';
  }
  
  if (!profile.last_name || profile.last_name.trim().length === 0) {
    errors.last_name = '姓氏不能为空';
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

/**
 * 获取学生列表
 * @param {string} keyword - 搜索关键词（可选）
 * @param {number} userId - 用户ID（可选，默认使用当前登录用户ID）
 * @returns {Promise<Array>} 学生列表数据
 */
export const getStudentList = async (keyword = '', userId = null) => {
  try {
    const targetUserId = userId || getCurrentUserId();
    console.log('获取学生列表，用户ID:', targetUserId, '关键词:', keyword);
    const endpoint = API_ENDPOINTS.GET_STUDENT_LIST(targetUserId);
    const url = keyword 
      ? `${getApiUrl(endpoint)}?keyword=${encodeURIComponent(keyword)}`
      : getApiUrl(endpoint);
    
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`获取学生列表失败: ${response.status} - ${errorText}`);
    }

    const contentType = response.headers.get('content-type');
    let data;
    
    if (contentType && contentType.includes('application/json')) {
      data = await response.json();
    } else {
      const text = await response.text();
      data = JSON.parse(text);
    }

    console.log('学生列表API原始响应:', data);
    
    // 处理分页响应格式：data.data.data 是实际的学生数组
    if (data && data.success && data.data && data.data.data && Array.isArray(data.data.data)) {
      console.log('找到学生数据，数量:', data.data.data.length);
      return data.data.data; // 返回实际的学生数组
    } 
    // 处理非分页格式：data.data 是学生数组
    else if (data && data.data && Array.isArray(data.data)) {
      return data.data;
    } 
    // 处理直接数组格式
    else if (Array.isArray(data)) {
      return data;
    } 
    // 处理其他可能的格式
    else if (data && data.list && Array.isArray(data.list)) {
      return data.list;
    } else if (data && data.students && Array.isArray(data.students)) {
      return data.students;
    }
    
    console.warn('API返回数据格式异常，返回空数组');
    return [];
  } catch (error) {
    console.error('获取学生列表失败:', error);
    // 返回空数组而不是抛出错误，避免页面崩溃
    return [];
  }
};

export default {
  getUserProfile,
  updateUserProfile,
  createUserProfile,
  uploadAvatar,
  getGenderOptions,
  formatProfileForDisplay,
  validateProfile,
  getStudentList,
};