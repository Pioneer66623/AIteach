import React, { useState, useEffect, useRef } from 'react';
import { API_ENDPOINTS, getApiUrl, getCurrentUserId } from './config/api';
import {
  Container,
  Grid,
  Card,
  CardContent,
  Button,
  Typography,
  Box,
  Stack,
  Avatar,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  DialogContentText,
  TextField,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  Alert,
  CircularProgress,
  Divider,
  Chip,
  IconButton,
  Snackbar,
  Pagination,
} from '@mui/material';
import {
  Home,
  Create,
  Group,
  Assignment,
  Assessment,
  Edit,
  VideoCall,
  Settings,
  Person,
  School,
  SupervisorAccount,
  Wc,
  Face,
  AccessTime,
  Book,
  TrendingUp,
  ManageAccounts,
  Inbox,
  LibraryBooks,
  Visibility,
  Publish,
  Delete,
  CalendarToday,
  People,
  PhotoCamera,
  CloudUpload,
  Close,
  Save,
  Cancel,
  Error as ErrorIcon,
  CheckCircle,
  Send,
  Email,
  Phone,
} from '@mui/icons-material';
import { TechCard, TechChip, GlowButton } from './styles';
import {
  getUserProfile,
  updateUserProfile,
  uploadAvatar,
  getGenderOptions,
  validateProfile
} from './services/userProfileApi';

// 个人中心页面组件
const ProfilePage = ({ onBack, onNavigate, onProfileUpdate, profileUpdateTrigger }) => {
  // 用户资料状态管理
  const [userProfile, setUserProfile] = useState(null);
  const [editProfile, setEditProfile] = useState(null);
  const [profileDialogOpen, setProfileDialogOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [profileError, setProfileError] = useState(null);
  const [profileSuccess, setProfileSuccess] = useState(null);
  const [validationErrors, setValidationErrors] = useState({});

  // 头像状态管理
  const [currentAvatar, setCurrentAvatar] = useState({ icon: 'AI', color: 'primary.main' });
  const [avatarDialogOpen, setAvatarDialogOpen] = useState(false);

  // 文件上传相关状态
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [courseDialogOpen, setCourseDialogOpen] = useState(false);

  // 学生管理状态
  const [studentDialogOpen, setStudentDialogOpen] = useState(false);
  const [students, setStudents] = useState([]); // 学生列表数据，从API获取
  const [studentSearchTerm, setStudentSearchTerm] = useState('');
  const [studentGradeFilter, setStudentGradeFilter] = useState('全部');
  const [studentCount, setStudentCount] = useState(0); // 学生总数
  const [isLoadingStudents, setIsLoadingStudents] = useState(false); // 学生数据加载状态
  const [studentPage, setStudentPage] = useState(1); // 学生列表当前页码
  const studentRowsPerPage = 9; // 每页显示的学生数量
  const [viewStudentDialogOpen, setViewStudentDialogOpen] = useState(false); // 查看学生详情弹窗
  const [messageStudentDialogOpen, setMessageStudentDialogOpen] = useState(false); // 发送消息弹窗
  const [selectedStudentForAction, setSelectedStudentForAction] = useState(null); // 当前操作的学生
  const [messageContent, setMessageContent] = useState(''); // 消息内容

  // 考试管理状态
  const [examDialogOpen, setExamDialogOpen] = useState(false);
  const [createExamDialogOpen, setCreateExamDialogOpen] = useState(false);
  const [manageExamDialogOpen, setManageExamDialogOpen] = useState(false);
  const [exams, setExams] = useState([]);
  const [examSearchTerm, setExamSearchTerm] = useState('');
  const [examStatusFilter, setExamStatusFilter] = useState('全部');
  const [examsLoading, setExamsLoading] = useState(false);
  const [examPage, setExamPage] = useState(1);
  const examDialogContentRef = useRef(null);
  const examsPerPage = 6; // 每页显示6条数据
  const [viewExamDialogOpen, setViewExamDialogOpen] = useState(false);
  const [editExamDialogOpen, setEditExamDialogOpen] = useState(false);
  const [deleteExamConfirmDialogOpen, setDeleteExamConfirmDialogOpen] = useState(false);
  const [selectedExam, setSelectedExam] = useState(null);
  const [newExam, setNewExam] = useState({
    exam_title: '',
    subject: '',
    grade_class: '',
    duration: '',
    difficulty_level: '',
    description: '',
    total_score: 100,
    questionCount: 0
  });
  const [editExam, setEditExam] = useState({
    exam_title: '',
    subject: '',
    grade_class: '',
    difficulty_level: '',
    druation: '',
    total_score: 100
  });
  const [examSnackbar, setExamSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success' // 'success' | 'error' | 'warning' | 'info'
  });

  // 最近活动状态
  const [recentActivities, setRecentActivities] = useState([]);
  const [isLoadingActivities, setIsLoadingActivities] = useState(false);

  // 预定义头像选项
  const avatarOptions = [
    { icon: 'AI', color: 'primary.main', label: 'AI助手' },
    { icon: <Person />, color: 'secondary.main', label: '专业人员' },
    { icon: <School />, color: 'success.main', label: '教师' },
    { icon: <SupervisorAccount />, color: 'warning.main', label: '导师' },
    { icon: <Wc />, color: 'info.main', label: '专家' },
    { icon: <Face />, color: 'error.main', label: '智能体' },
  ];

  // 头像选择处理函数
  const handleAvatarSelect = (avatar) => {
    setCurrentAvatar(avatar);
    setAvatarDialogOpen(false);
  };

  // 文件上传处理函数
  const handleFileSelect = (file) => {
    if (file && file.type.startsWith('image/')) {
      setSelectedFile(file);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    } else {
      alert('请选择图片文件');
    }
  };

  // 拖拽处理函数
  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  // 文件选择处理
  const handleFileInputChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  // 确认上传头像
  const handleConfirmUpload = async () => {
    if (!selectedFile) return;

    try {
      // 使用新的头像上传处理函数
      await handleAvatarUpload(selectedFile);

      setAvatarDialogOpen(false);
      setSelectedFile(null);
      setPreviewUrl(null);

      // 清除预览URL
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    } catch (error) {
      console.error('头像上传失败:', error);
      // 错误处理已在handleAvatarUpload中处理
    }
  };

  // 清除选择
  const handleClearSelection = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
  };

  // 课程相关处理函数
  const [createCourseDialogOpen, setCreateCourseDialogOpen] = useState(false);
  const [manageCourseDialogOpen, setManageCourseDialogOpen] = useState(false);
  const [browseCourseDialogOpen, setBrowseCourseDialogOpen] = useState(false);
  
  // 快捷操作相关状态
  const [editLessonPlanDialogOpen, setEditLessonPlanDialogOpen] = useState(false);
  const [startLiveDialogOpen, setStartLiveDialogOpen] = useState(false);
  const [settingsDialogOpen, setSettingsDialogOpen] = useState(false);
  
  // 从localStorage加载临时课程数据，如果没有则使用默认值
  const loadTempCourseData = () => {
    try {
      const savedData = localStorage.getItem('tempCourseData');
      return savedData ? JSON.parse(savedData) : {
        title: '',
        subject: '',
        grade: '',
        description: '',
        duration: '',
        difficulty_level: ''
      };
    } catch (error) {
      console.error('加载临时课程数据失败:', error);
      return {
        title: '',
        subject: '',
        grade: '',
        description: '',
        duration: '',
        difficulty_level: ''
      };
    }
  };
  
  const [newCourse, setNewCourse] = useState(loadTempCourseData());
  const [showSuccessAlert, setShowSuccessAlert] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  // 课程管理状态
  // 从localStorage加载课程列表，如果没有则使用空数组
  const loadCourseList = () => {
    try {
      const savedCourses = localStorage.getItem('courseList');
      return savedCourses ? JSON.parse(savedCourses) : [];
    } catch (error) {
      console.error('加载课程列表失败:', error);
      return [];
    }
  };
  
  // 课程列表状态：从localStorage加载已保存的课程数据，用于存储和管理用户创建的所有课程
  const [courseList, setCourseList] = useState(loadCourseList());

  // 搜索关键词状态：用于课程列表的搜索功能，用户输入的关键词会过滤显示匹配的课程
  const [searchTerm, setSearchTerm] = useState('');
  // 课程状态筛选器：用于按课程状态（全部/已发布/草稿等）筛选显示课程列表
  const [statusFilter, setStatusFilter] = useState('全部');
  
  // 课程操作对话框状态
  const [viewCourseDialogOpen, setViewCourseDialogOpen] = useState(false);
  const [editCourseDialogOpen, setEditCourseDialogOpen] = useState(false);
  const [deleteConfirmDialogOpen, setDeleteConfirmDialogOpen] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [editingCourse, setEditingCourse] = useState(null);

  // 获取最近活动数据
  const fetchRecentActivities = async () => {
    try {
      setIsLoadingActivities(true);
      const activities = [];

      // 从课程数据中提取最近创建的课程
      try {
        const userId = getCurrentUserId();
        const courseResponse = await fetch(getApiUrl(API_ENDPOINTS.GET_COURSE_LIST(userId)), {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' }
        });
        
        if (courseResponse.ok) {
          const courseResult = await courseResponse.json();
          let courses = [];
          
          if (courseResult.data?.data && Array.isArray(courseResult.data.data)) {
            courses = courseResult.data.data;
          } else if (Array.isArray(courseResult.data)) {
            courses = courseResult.data;
          } else if (Array.isArray(courseResult)) {
            courses = courseResult;
          }

          // 按创建时间排序，取最近5条
          courses
            .filter(course => course.created_at || course.createDate || course.create_date)
            .sort((a, b) => {
              const dateA = new Date(a.created_at || a.createDate || a.create_date || 0);
              const dateB = new Date(b.created_at || b.createDate || b.create_date || 0);
              return dateB - dateA;
            })
            .slice(0, 5)
            .forEach(course => {
              const courseTitle = course.title || course.course_name || course.name || '未命名课程';
              const subject = course.subject || course.subject_name || '';
              const createDate = course.created_at || course.createDate || course.create_date;
              activities.push({
                type: 'course',
                icon: Create,
                text: `创建了新的${subject || '课程'}《${courseTitle}》`,
                time: formatTimeAgo(createDate),
                color: 'primary',
                timestamp: new Date(createDate).getTime()
              });
            });
        }
      } catch (error) {
        console.error('获取课程活动失败:', error);
      }

      // 从学生数据中提取最近添加的学生
      try {
        const userId = getCurrentUserId();
        const studentResponse = await fetch(getApiUrl(API_ENDPOINTS.GET_STUDENT_LIST(userId)), {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' }
        });
        
        if (studentResponse.ok) {
          const studentResult = await studentResponse.json();
          let studentsData = [];
          
          if (studentResult.data?.data && Array.isArray(studentResult.data.data)) {
            studentsData = studentResult.data.data;
          } else if (Array.isArray(studentResult.data)) {
            studentsData = studentResult.data;
          } else if (Array.isArray(studentResult)) {
            studentsData = studentResult;
          }

          // 按创建时间排序，取最近3条
          studentsData
            .filter(student => student.created_at || student.createDate || student.create_date)
            .sort((a, b) => {
              const dateA = new Date(a.created_at || a.createDate || a.create_date || 0);
              const dateB = new Date(b.created_at || b.createDate || b.create_date || 0);
              return dateB - dateA;
            })
            .slice(0, 3)
            .forEach(student => {
              const studentName = student.name || student.username || '学生';
              const gradeClass = student.grade_class || student.grade || '';
              const createDate = student.created_at || student.createDate || student.create_date;
              activities.push({
                type: 'student',
                icon: Group,
                text: `添加了学生：${studentName}${gradeClass ? `（${gradeClass}）` : ''}`,
                time: formatTimeAgo(createDate),
                color: 'secondary',
                timestamp: new Date(createDate).getTime()
              });
            });
        }
      } catch (error) {
        console.error('获取学生活动失败:', error);
      }

      // 从考试数据中提取最近创建的考试
      try {
        const userId = getCurrentUserId();
        const examResponse = await fetch(getApiUrl(API_ENDPOINTS.GET_EXAM_LIST(userId)), {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' }
        });
        
        if (examResponse.ok) {
          const examResult = await examResponse.json();
          let examsData = [];
          
          if (examResult.data?.data && Array.isArray(examResult.data.data)) {
            examsData = examResult.data.data;
          } else if (Array.isArray(examResult.data)) {
            examsData = examResult.data;
          } else if (Array.isArray(examResult)) {
            examsData = examResult;
          }

          // 按创建时间排序，取最近3条
          examsData
            .filter(exam => exam.created_at || exam.createDate || exam.create_date)
            .sort((a, b) => {
              const dateA = new Date(a.created_at || a.createDate || a.create_date || 0);
              const dateB = new Date(b.created_at || b.createDate || b.create_date || 0);
              return dateB - dateA;
            })
            .slice(0, 3)
            .forEach(exam => {
              const examTitle = exam.exam_title || exam.title || '未命名考试';
              const subject = exam.subject || '';
              const createDate = exam.created_at || exam.createDate || exam.create_date;
              activities.push({
                type: 'exam',
                icon: Assessment,
                text: `创建了${subject || '考试'}《${examTitle}》`,
                time: formatTimeAgo(createDate),
                color: 'warning',
                timestamp: new Date(createDate).getTime()
              });
            });
        }
      } catch (error) {
        console.error('获取考试活动失败:', error);
      }

      // 按时间戳排序，取最近10条
      activities.sort((a, b) => b.timestamp - a.timestamp);
      setRecentActivities(activities.slice(0, 10));
    } catch (error) {
      console.error('获取最近活动失败:', error);
      setRecentActivities([]);
    } finally {
      setIsLoadingActivities(false);
    }
  };

  // 格式化时间差（相对时间）
  const formatTimeAgo = (dateString) => {
    if (!dateString) return '未知时间';
    
    try {
      const date = new Date(dateString);
      const now = new Date();
      const diffMs = now - date;
      const diffMins = Math.floor(diffMs / 60000);
      const diffHours = Math.floor(diffMs / 3600000);
      const diffDays = Math.floor(diffMs / 86400000);
      
      if (diffMins < 1) return '刚刚';
      if (diffMins < 60) return `${diffMins}分钟前`;
      if (diffHours < 24) return `${diffHours}小时前`;
      if (diffDays < 7) return `${diffDays}天前`;
      
      // 超过7天显示具体日期
      return date.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' });
    } catch (error) {
      return '未知时间';
    }
  };

  // 页面加载时获取用户资料和课程数据
  useEffect(() => {
    loadUserProfile();
    // 页面加载时从API同步最新的课程列表
    fetchCourseListFromAPI();
    // 页面加载时获取学生列表数据
    fetchStudentList();
    // 页面加载时获取考试列表数据
    fetchExamsList();
    // 页面加载时获取最近活动数据
    fetchRecentActivities();
  }, []);

  // 监听 profileUpdateTrigger 变化，当父组件（App.js）更新用户资料时，刷新 ProfilePage 的用户资料
  useEffect(() => {
    if (profileUpdateTrigger > 0) {
      console.log('检测到用户资料更新触发器变化，刷新用户资料...');
      loadUserProfile();
    }
  }, [profileUpdateTrigger]);

  // 监听管理考试弹窗打开，获取考试列表数据
  useEffect(() => {
    if (manageExamDialogOpen) {
      fetchExamsList();
      setExamPage(1); // 打开弹窗时重置到第一页
    }
  }, [manageExamDialogOpen]);

  // 当筛选条件改变导致总页数变化时，确保页码在有效范围内
  useEffect(() => {
    if (!exams || !Array.isArray(exams)) return;
    
    const filtered = exams.filter(exam => {
      if (!exam) return false;
      const matchesSearch = (exam.title || '').toLowerCase().includes((examSearchTerm || '').toLowerCase()) ||
        (exam.subject || '').toLowerCase().includes((examSearchTerm || '').toLowerCase());
      const matchesStatus = examStatusFilter === '全部' || exam.status === examStatusFilter;
      return matchesSearch && matchesStatus;
    });
    const totalPages = Math.max(1, Math.ceil(filtered.length / examsPerPage));
    if (examPage > totalPages && totalPages > 0) {
      setExamPage(totalPages);
    } else if (examPage < 1 && filtered.length > 0) {
      setExamPage(1);
    }
  }, [exams, examSearchTerm, examStatusFilter, examPage, examsPerPage]);

  // 获取学生列表数据
  const fetchStudentList = async () => {
    try {
      setIsLoadingStudents(true);
      const userId = getCurrentUserId();
      const response = await fetch(getApiUrl(API_ENDPOINTS.GET_STUDENT_LIST(userId)), {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        console.warn('获取学生列表失败:', response.statusText);
        setStudents([]);
        setStudentCount(0);
        return;
      }

      const result = await response.json();
      console.log('API返回的学生数据:', result);

      // 处理返回的数据格式
      // 兼容多种数据格式：分页格式、标准格式、直接数组格式
      let studentsData = [];
      
      if (result.data) {
        // 分页格式：{ success: true, data: { data: [...], ... } }
        if (result.data.data && Array.isArray(result.data.data)) {
          studentsData = result.data.data;
        }
        // 标准格式：{ data: [...] }
        else if (Array.isArray(result.data)) {
          studentsData = result.data;
        }
      }
      // 直接数组格式：[...]
      else if (Array.isArray(result)) {
        studentsData = result;
      }

      // 转换数据格式以匹配组件期望的格式
      const formattedStudents = studentsData.map((student, index) => ({
        id: student.id || student.student_id || index + 1,
        name: student.name || student.username || '',
        grade: student.grade_class || student.grade || '',
        subject: student.major || student.subject || '',
        progress: student.progress || student.learning_progress || 0,
        lastActive: student.last_active || student.lastActive || student.last_login_at || '',
        email: student.email || '',
        phone: student.phone || '',
      }));

      // 设置学生列表和学生总数
      setStudents(formattedStudents);
      setStudentCount(formattedStudents.length);
    } catch (error) {
      console.error('获取学生列表错误:', error);
      setStudents([]);
      setStudentCount(0);
    } finally {
      setIsLoadingStudents(false);
    }
  };

  // 加载用户资料
  const loadUserProfile = async () => {
    try {
      setIsLoading(true);
      setProfileError(null);
      const profile = await getUserProfile();
      setUserProfile(profile);

      // 设置当前头像
      if (profile.avatar) {
        setCurrentAvatar({ icon: 'image', color: 'primary.main', image: profile.avatar });
      } else {
        // 使用姓名首字母作为头像
        const initials = `${profile.username || ''}`.trim().charAt(0) || 'U';
        setCurrentAvatar({ icon: initials, color: 'primary.main' });
      }
    } catch (error) {
      console.error('加载用户资料失败:', error);
      setProfileError('加载用户资料失败，请刷新页面重试');
    } finally {
      setIsLoading(false);
    }
  };

  // 静默刷新用户资料（无感刷新，不显示加载状态）
  const refreshUserProfileSilently = async () => {
    try {
      const profile = await getUserProfile();
      setUserProfile(profile);

      // 设置当前头像
      if (profile.avatar) {
        setCurrentAvatar({ icon: 'image', color: 'primary.main', image: profile.avatar });
      } else {
        // 使用姓名首字母作为头像
        const initials = `${profile.username || ''}`.trim().charAt(0) || 'U';
        setCurrentAvatar({ icon: initials, color: 'primary.main' });
      }
    } catch (error) {
      console.error('静默刷新用户资料失败:', error);
      // 静默失败，不显示错误提示
    }
  };

  // 打开用户资料编辑对话框
  const handleEditProfile = () => {
    if (userProfile) {
      setEditProfile({ ...userProfile });
      setProfileDialogOpen(true);
      setValidationErrors({});
      setProfileError(null);
      setProfileSuccess(null);
    }
  };

  // 从系统设置打开个人资料编辑对话框
  const handleEditProfileFromSettings = async () => {
    setSettingsDialogOpen(false);
    try {
      // 总是获取最新的用户资料数据，确保数据同步
      setIsLoading(true);
      setProfileError(null);
      const profileData = await getUserProfile();
      setUserProfile(profileData);
      setIsLoading(false);
      
      // 使用最新的数据打开编辑对话框
      if (profileData) {
        setEditProfile({ ...profileData });
        setProfileDialogOpen(true);
        setValidationErrors({});
        setProfileError(null);
        setProfileSuccess(null);
      } else {
        // 如果数据为空，使用空对象打开对话框
        setEditProfile({});
        setProfileDialogOpen(true);
        setValidationErrors({});
        setProfileError(null);
        setProfileSuccess(null);
      }
    } catch (error) {
      console.error('加载用户资料失败:', error);
      setIsLoading(false);
      setProfileError('加载用户资料失败，请刷新页面重试');
      // 即使加载失败，也打开对话框（使用当前 userProfile 或空数据）
      setEditProfile(userProfile ? { ...userProfile } : {});
      setProfileDialogOpen(true);
      setValidationErrors({});
      setProfileSuccess(null);
    }
  };

  // 关闭用户资料编辑对话框
  const handleCloseProfileDialog = () => {
    setProfileDialogOpen(false);
    setEditProfile(null);
    setValidationErrors({});
    setProfileError(null);
    setProfileSuccess(null);
  };

  // 更新用户资料字段
  const handleProfileFieldChange = (field, value) => {
    if (editProfile) {
      setEditProfile(prev => ({
        ...prev,
        [field]: value
      }));

      // 清除对应字段的验证错误
      if (validationErrors[field]) {
        setValidationErrors(prev => ({
          ...prev,
          [field]: undefined
        }));
      }
    }
  };

  // 保存用户资料
  const handleSaveProfile = async () => {
    if (!editProfile) return;

    try {
      setIsSaving(true);
      setProfileError(null);
      setProfileSuccess(null);

      // 获取用户ID，优先使用 editProfile 中的 user_id，其次使用 userProfile 中的 user_id，最后使用当前登录用户的ID
      const userId = editProfile.user_id || editProfile.id || userProfile?.user_id || userProfile?.id || getCurrentUserId();

      // 验证数据（跳过 first_name 和 last_name 的验证，因为当前数据结构不使用这些字段）
      const validation = validateProfile(editProfile);
      // 只检查邮箱和手机号的验证错误，忽略 first_name 和 last_name 的错误
      const relevantErrors = {};
      if (validation.errors.email) relevantErrors.email = validation.errors.email;
      if (validation.errors.phone) relevantErrors.phone = validation.errors.phone;
      if (validation.errors.date_of_birth) relevantErrors.date_of_birth = validation.errors.date_of_birth;
      
      if (Object.keys(relevantErrors).length > 0) {
        setValidationErrors(relevantErrors);
        setIsSaving(false);
        return;
      }

      // 准备要提交的数据
      const profileDataToUpdate = {
        username: editProfile.username || '',
        email: editProfile.email || '',
        phone: editProfile.phone || '',
        subject: editProfile.subject || '',
        department: editProfile.department || '',
        bio: editProfile.bio || '',
        avatar: editProfile.avatar || '',
        gender: editProfile.gender || 'other',
        date_of_birth: editProfile.date_of_birth || '',
        address: editProfile.address || '',
        city: editProfile.city || '',
        country: editProfile.country || '',
        postal_code: editProfile.postal_code || '',
      };

      // 提交更新到接口 http://www.test.com/api/user-profiles/${userId}/updateUserinfo
      console.log(`正在更新用户 ${userId} 的资料...`, profileDataToUpdate);
      await updateUserProfile(userId, profileDataToUpdate);

      // 立即更新本地状态，确保个人中心页面立即显示最新数据（无感刷新）
      setUserProfile(editProfile);

      // 更新头像
      if (editProfile.avatar) {
        setCurrentAvatar({ icon: 'image', color: 'primary.main', image: editProfile.avatar });
      } else {
        const initials = `${editProfile.username || ''}`.trim().charAt(0) || 'U';
        setCurrentAvatar({ icon: initials, color: 'primary.main' });
      }

      // 显示成功提示
      setProfileSuccess('用户资料更新成功！');

      // 后台静默刷新用户资料，从服务器获取最新数据以确保数据同步（无感刷新）
      // 刷新会自动更新 userProfile 和 currentAvatar 状态，个人中心页面会自动显示最新数据
      // 如果刷新成功，会用服务器数据覆盖本地数据；如果失败，本地数据已经更新，不影响用户体验
      refreshUserProfileSilently().catch(err => {
        console.error('静默刷新用户资料失败:', err);
        // 静默失败不影响用户体验，本地数据已经更新
      });

      // 通知父组件（App.js）更新用户资料，确保右上角弹窗中的用户信息卡片也能实时更新
      if (onProfileUpdate && typeof onProfileUpdate === 'function') {
        onProfileUpdate().catch(err => {
          console.error('通知父组件更新用户资料失败:', err);
          // 失败不影响用户体验
        });
      }

      // 2秒后自动关闭对话框
      setTimeout(() => {
        handleCloseProfileDialog();
      }, 2000);

    } catch (error) {
      console.error('保存用户资料失败:', error);
      setProfileError('保存失败，请检查网络连接后重试');
    } finally {
      setIsSaving(false);
    }
  };

  // 处理头像上传
  const handleAvatarUpload = async (file) => {
    if (!file) return;

    try {
      setIsSaving(true);
      setProfileError(null);
      setProfileSuccess(null);
      
      const avatarUrl = await uploadAvatar(file);

      // 更新头像状态
      setCurrentAvatar({ icon: 'image', color: 'primary.main', image: avatarUrl });

      // 如果正在编辑资料，也更新编辑状态中的头像
      if (editProfile) {
        setEditProfile(prev => ({
          ...prev,
          avatar: avatarUrl
        }));
      }

      // 如果有用户资料，也更新用户资料中的头像
      if (userProfile) {
        setUserProfile(prev => ({
          ...prev,
          avatar: avatarUrl
        }));
      }
      
      // 静默刷新用户资料（无感刷新）
      // 在后台静默从服务器获取最新数据，确保数据同步
      refreshUserProfileSilently().catch(err => {
        console.error('静默刷新用户资料失败:', err);
        // 静默失败，不影响用户体验
      });
      
      // 显示成功提示
      setProfileSuccess('头像上传成功！');
      
      // 3秒后自动清除成功提示
      setTimeout(() => {
        setProfileSuccess(null);
      }, 3000);
    } catch (error) {
      console.error('头像上传失败:', error);
      setProfileError(`头像上传失败: ${error.message || '请稍后重试'}`);
      // 5秒后自动清除错误提示
      setTimeout(() => {
        setProfileError(null);
      }, 5000);
    } finally {
      setIsSaving(false);
    }
  };

  const handleCourseClick = () => {
    setCourseDialogOpen(true);
  };

  // 学生管理点击处理函数
  const handleStudentClick = () => {
    // 打开对话框时刷新学生数据，确保显示最新数据
    fetchStudentList();
    setStudentPage(1); // 重置到第一页
    setStudentDialogOpen(true);
  };

  // 关闭学生管理弹窗
  const handleCloseStudentDialog = () => {
    setStudentDialogOpen(false);
    setStudentPage(1); // 关闭时重置页码
  };

  // 考试管理点击处理函数
  const handleExamClick = () => {
    setExamDialogOpen(true);
  };

  // 考试操作处理函数
  const handleExamAction = (action) => {
    console.log(`执行考试操作: ${action}`);
    setExamDialogOpen(false);
    // 这里可以根据action参数执行相应的操作
    switch (action) {
      case 'create':
        setCreateExamDialogOpen(true);
        break;
      case 'manage':
        setManageExamDialogOpen(true);
        break;
      case 'view':
        // 跳转到考试文件管理器或查看考试列表
        onNavigate('examfiles');
        break;
      default:
        break;
    }
  };

  // 过滤学生数据
  const filteredStudents = students.filter(student => {
    const matchesSearch = student.name.toLowerCase().includes(studentSearchTerm.toLowerCase()) ||
      student.subject.toLowerCase().includes(studentSearchTerm.toLowerCase());
    const matchesGrade = studentGradeFilter === '全部' || student.grade === studentGradeFilter;
    return matchesSearch && matchesGrade;
  });

  // 计算学生列表分页
  const studentTotalPages = Math.ceil(filteredStudents.length / studentRowsPerPage);
  const paginatedStudents = filteredStudents.slice(
    (studentPage - 1) * studentRowsPerPage,
    studentPage * studentRowsPerPage
  );

  // 当学生筛选条件改变时，重置到第一页
  useEffect(() => {
    setStudentPage(1);
  }, [studentSearchTerm, studentGradeFilter]);

  // 处理学生列表分页变化
  const handleStudentPageChange = (event, value) => {
    setStudentPage(value);
  };

  // 过滤考试数据
  const filteredExams = (exams || []).filter(exam => {
    if (!exam) return false;
    const matchesSearch = (exam.title || '').toLowerCase().includes((examSearchTerm || '').toLowerCase()) ||
      (exam.subject || '').toLowerCase().includes((examSearchTerm || '').toLowerCase());
    const matchesStatus = examStatusFilter === '全部' || exam.status === examStatusFilter;
    return matchesSearch && matchesStatus;
  });

  // 计算分页数据
  const totalExamPages = Math.max(1, Math.ceil(filteredExams.length / examsPerPage));
  const startIndex = Math.max(0, (examPage - 1) * examsPerPage);
  const endIndex = Math.min(filteredExams.length, startIndex + examsPerPage);
  const paginatedExams = filteredExams.slice(startIndex, endIndex);

  // 处理分页变化
  const handleExamPageChange = (event, value) => {
    setExamPage(value);
    // 滚动到顶部
    if (examDialogContentRef.current) {
      examDialogContentRef.current.scrollTop = 0;
    }
  };

  const handleCourseAction = (action) => {
    console.log(`执行课程操作: ${action}`);
    setCourseDialogOpen(false);
    // 这里可以根据action参数执行相应的操作
    switch (action) {
      case 'create':
        setCreateCourseDialogOpen(true);
        break;
      case 'manage':
        // 打开课程管理弹窗时，先从API获取最新的课程列表
        fetchCourseListFromAPI().then(() => {
          setManageCourseDialogOpen(true);
        });
        break;
      case 'view':
        // 打开浏览课程弹窗时，先从API获取最新的课程列表
        fetchCourseListFromAPI().then(() => {
          setBrowseCourseDialogOpen(true);
        });
        break;
      default:
        break;
    }
  };

  // 课程管理相关函数
  const filteredCourses = courseList.filter(course => {
    // 安全地处理可能为空或undefined的字段
    const title = (course.title || course.course_name || course.name || '').toLowerCase();
    const subject = (course.subject || course.subject_name || '').toLowerCase();
    const searchLower = searchTerm.toLowerCase();
    
    const matchesSearch = title.includes(searchLower) || subject.includes(searchLower);
    const matchesStatus = statusFilter === '全部' || (course.status || course.course_status || '草稿') === statusFilter;
    
    return matchesSearch && matchesStatus;
  });
  
  // 调试日志：在课程管理弹窗打开时打印
  useEffect(() => {
    if (manageCourseDialogOpen) {
      console.log('课程管理弹窗已打开');
      console.log('当前课程列表数量:', courseList.length);
      console.log('当前课程列表:', courseList);
      console.log('过滤后的课程数量:', filteredCourses.length);
      console.log('过滤后的课程:', filteredCourses);
      console.log('搜索关键词:', searchTerm);
      console.log('状态筛选:', statusFilter);
      // 打印第一条课程的所有字段，帮助调试
      if (courseList.length > 0) {
        console.log('第一条课程的所有字段:', Object.keys(courseList[0]));
        console.log('第一条课程数据:', courseList[0]);
      }
    }
  }, [manageCourseDialogOpen, courseList, filteredCourses, searchTerm, statusFilter]);

  const handleEditCourse = (courseId) => {
    console.log(`编辑课程 ID: ${courseId}`);
    const course = courseList.find(c => c.id === courseId);
    if (course) {
      setSelectedCourse(course);
      // 创建课程数据的副本用于编辑，统一使用 difficulty_level 字段
      const { difficulty, ...courseWithoutDifficulty } = course;
      setEditingCourse({
        ...courseWithoutDifficulty,
        difficulty_level: course.difficulty_level || course.difficulty || '中等'
      });
      setEditCourseDialogOpen(true);
    }
  };
  
  // 处理编辑课程表单字段变化
  const handleEditCourseFieldChange = (field, value) => {
    setEditingCourse(prev => ({
      ...prev,
      [field]: value
    }));
  };
  
  // 保存编辑后的课程
  const handleSaveCourse = async () => {
    if (!editingCourse) return;
    
    // 表单验证
    if (!editingCourse.title || !editingCourse.subject || !editingCourse.grade) {
      setShowSuccessAlert(true);
      setSuccessMessage('请填写课程标题、学科和年级');
      return;
    }
    
    try {
      // 获取当前用户信息
      console.log('正在获取用户信息...');
      const userProfile = await getUserProfile();
      console.log('获取到的用户信息:', userProfile);
      
      // 构建更新课程数据，统一使用 difficulty_level 字段
      const { difficulty, difficulty_level, ...courseWithoutDifficulty } = editingCourse;
      const updatedCourse = {
        ...courseWithoutDifficulty,
        difficulty_level: editingCourse.difficulty_level || '中等'
      };
      
      // 调用API接口更新课程
      const userId = userProfile.user_id;
      const response = await fetch(getApiUrl(API_ENDPOINTS.UPDATE_COURSE(userId)), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(updatedCourse)
      });
      
      // 记录完整的响应信息用于调试
      console.log('API响应状态:', response.status);
      console.log('API响应头:', Object.fromEntries(response.headers));
      
      // 解析响应数据
      const result = await response.json();
      console.log('API响应结果:', result);
      
      if (!response.ok) {
        // 处理错误响应
        let errorMessage = '课程更新失败：\n';
        
        if (response.status === 422) {
          // 422错误处理
          if (result.errors) {
            if (Array.isArray(result.errors)) {
              errorMessage += result.errors.join('\n');
            } else if (typeof result.errors === 'object') {
              for (const [field, errors] of Object.entries(result.errors)) {
                if (Array.isArray(errors)) {
                  errorMessage += `- ${field}: ${errors.join(', ')}\n`;
                } else {
                  errorMessage += `- ${field}: ${errors}\n`;
                }
              }
            }
          } else {
            errorMessage += result.message || result.error || `状态码: ${response.status}`;
          }
        } else {
          errorMessage += result.message || result.error || `HTTP error! status: ${response.status}`;
        }
        
        throw new Error(errorMessage.trim());
      }
      
      // 更新成功 - 更新本地课程列表
      const courseToUpdate = {
        ...updatedCourse,
        difficulty: editingCourse.difficulty_level || '中等',
        difficulty_level: editingCourse.difficulty_level || '中等'
      };
      
      const updatedCourseList = courseList.map(course =>
        course.id === updatedCourse.id ? courseToUpdate : course
      );
      setCourseList(updatedCourseList);
      saveCourseList(updatedCourseList);
      
      // 关闭对话框并重置状态
      setEditCourseDialogOpen(false);
      setSelectedCourse(null);
      setEditingCourse(null);
      
      // 显示成功提示
      const successMessage = result.message || result.data?.message || '课程编辑成功！';
      setShowSuccessAlert(true);
      setSuccessMessage(successMessage);
      
    } catch (error) {
      console.error('课程更新失败:', error);
      
      // 显示错误提示
      setShowSuccessAlert(true);
      setSuccessMessage(error.message || '课程更新失败，请检查网络连接后重试');
    }
  };

  const handleDeleteCourse = (courseId) => {
    console.log(`删除课程 ID: ${courseId}`);
    const course = courseList.find(c => c.id === courseId);
    if (course) {
      setSelectedCourse(course);
      setDeleteConfirmDialogOpen(true);
    }
  };
  
  const confirmDeleteCourse = async () => {
    if (!selectedCourse) return;
    
    try {
      // 获取用户信息以获取user_id
      // const userProfile = await getUserProfile();
      // const userId = userProfile.user_id;
      const courseId = selectedCourse.id;
      
      console.log(`正在删除课程 ID: ${courseId}`);
      
      // 调用API接口删除课程，将课程id作为查询参数传递
      const response = await fetch(getApiUrl(API_ENDPOINTS.DELETE_COURSE(courseId)), {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      // 解析响应数据
      const result = await response.json();
      console.log('删除API响应结果:', result);
      
      if (!response.ok) {
        // 处理错误响应
        let errorMessage = '课程删除失败：\n';
        errorMessage += result.message || result.error || `HTTP error! status: ${response.status}`;
        throw new Error(errorMessage.trim());
      }
      
      // 删除成功 - 更新本地课程列表
      const updatedCourseList = courseList.filter(course => course.id !== courseId);
      setCourseList(updatedCourseList);
      saveCourseList(updatedCourseList);
      
      // 关闭对话框并重置状态
      setDeleteConfirmDialogOpen(false);
      setSelectedCourse(null);
      
      // 显示成功提示
      const successMessage = result.message || result.data?.message || '课程删除成功！';
      setShowSuccessAlert(true);
      setSuccessMessage(successMessage);
      
    } catch (error) {
      console.error('课程删除失败:', error);
      
      // 显示错误提示
      setShowSuccessAlert(true);
      setSuccessMessage(error.message || '课程删除失败，请检查网络连接后重试');
    }
  };

  const handlePublishCourse = (courseId) => {
    console.log(`发布课程 ID: ${courseId}`);
    const updatedCourseList = courseList.map(course =>
      course.id === courseId ? { ...course, status: '已发布' } : course
    );
    setCourseList(updatedCourseList);
    saveCourseList(updatedCourseList);
  };

  const handleViewCourse = (courseId) => {
    console.log(`查看课程 ID: ${courseId}`);
    const course = courseList.find(c => c.id === courseId);
    if (course) {
      setSelectedCourse(course);
      setViewCourseDialogOpen(true);
    }
  };

  // 保存临时课程数据到localStorage
  const saveTempCourseData = (courseData) => {
    try {
      localStorage.setItem('tempCourseData', JSON.stringify(courseData));
    } catch (error) {
      console.error('保存临时课程数据失败:', error);
    }
  };
  
  // 更新新课程数据并保存到localStorage
  const updateNewCourse = (courseData) => {
    setNewCourse(courseData);
    saveTempCourseData(courseData);
  };
  
  // 处理课程表单字段变化
  const handleNewCourseFieldChange = (field, value) => {
    updateNewCourse(prev => ({
      ...prev,
      [field]: value
    }));
  };
  
  // 保存课程列表到localStorage
  const saveCourseList = (courses) => {
    try {
      localStorage.setItem('courseList', JSON.stringify(courses));
    } catch (error) {
      console.error('保存课程列表失败:', error);
    }
  };

  // 从API获取最新的课程列表
  const fetchCourseListFromAPI = async () => {
    try {
      // 获取用户信息以获取user_id
      const userProfile = await getUserProfile();
      const userId = userProfile.user_id;
      
      console.log(`正在从API获取用户 ${userId} 的课程列表...`);
      
      // 调用API接口获取课程列表
      const response = await fetch(getApiUrl(API_ENDPOINTS.GET_COURSE_LIST(userId)), {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        console.warn('获取课程列表失败，使用本地缓存数据');
        return;
      }
      
      // 解析响应数据
      const result = await response.json();
      console.log('API返回的原始数据:', result);
      
      // 处理返回的数据格式
      // 由于不同API可能返回不同的数据格式，需要兼容处理：
      // 1. 分页格式：{ success: true, data: { data: [...], current_page: 1, ... } } - Laravel分页格式，数据在 data.data 中
      // 2. 标准格式：{ data: [...] } - 数据包装在 data 字段中
      // 3. 直接格式：[...] - 数据直接是数组
      // 这段代码的目的是统一处理这些格式，确保后续代码能正确获取课程列表
      let courses = [];
      
      // 优先检查分页格式：数据在 result.data.data 中
      // Laravel分页器返回的格式，包含分页信息和实际数据数组
      if (result.data && result.data.data && Array.isArray(result.data.data)) {
        courses = result.data.data;
        console.log('从 result.data.data 获取分页数据，数量:', courses.length);
      } 
      // 其次检查标准API响应格式：数据在 result.data 中
      // 这种格式通常用于包装了状态码、消息等元数据的响应
      else if (result.data && Array.isArray(result.data)) {
        courses = result.data;
        console.log('从 result.data 获取数据，数量:', courses.length);
      } 
      // 如果不符合标准格式，检查是否为直接返回的数组格式
      // 这种格式通常用于简单的API端点，直接返回数据数组
      else if (Array.isArray(result)) {
        courses = result;
        console.log('从 result 直接获取数据，数量:', courses.length);
      } 
      // 如果所有格式都不匹配，说明数据格式异常，无法处理
      // 记录警告信息并提前返回，避免后续代码因数据格式错误而崩溃
      else {
        console.warn('无法识别的数据格式:', result);
        return;
      }
      
      // 检查并打印第一条数据的字段结构
      if (courses.length > 0) {
        console.log('第一条课程数据的字段:', Object.keys(courses[0]));
        console.log('第一条课程数据内容:', courses[0]);
      }
      
      // 确保数据格式正确，如果字段名不匹配，进行映射
      const normalizedCourses = courses.map((course, index) => {
        // 处理创建日期字段，支持多种可能的字段名格式
        let createDate = course.createDate || course.create_date || course.created_at || course.createdAt;
        
        // 如果日期是时间戳格式，转换为日期字符串
        if (createDate && typeof createDate === 'number') {
          createDate = new Date(createDate).toISOString().split('T')[0];
        }
        // 如果日期是 Date 对象或 ISO 字符串，提取日期部分
        else if (createDate && typeof createDate === 'string' && createDate.includes('T')) {
          createDate = createDate.split('T')[0];
        }
        // 如果没有创建日期，使用当前日期作为默认值
        else if (!createDate) {
          createDate = new Date().toISOString().split('T')[0];
        }
        
        // 如果API返回的字段名与前端使用的字段名不同，进行映射
        return {
          id: course.id || course.course_id || course.schedule_id || index,
          title: course.exam_title || course.course_name || course.name || '',
          subject: course.subject || course.subject_name || '',
          grade: course.grade_class || course.grade_level || '',
          description: course.description || course.desc || '',
          duration: course.duration || course.duration_time || '',
          difficulty: course.difficulty || course.difficulty_level || '中等',
          difficulty_level: course.difficulty_level || course.difficulty || '中等',
          status: course.status || course.course_status || '草稿',
          createDate: createDate,
          students: course.students || course.student_count || 0,
          total_score: course.total_score || 100,
          // 保留其他可能的字段
          ...course
        };
      });
      
      console.log('标准化后的课程数据:', normalizedCourses);
      console.log(`成功解析 ${normalizedCourses.length} 门课程`);
      
      // 更新课程列表状态和localStorage
      setCourseList(normalizedCourses);
      saveCourseList(normalizedCourses);
      console.log(`成功同步 ${normalizedCourses.length} 门课程到状态`);
    } catch (error) {
      console.error('从API获取课程列表失败:', error);
      // 如果API调用失败，继续使用本地缓存数据
    }
  };
  
  const handleCreateCourse = async () => {
    console.log('创建新课程:', newCourse);
    
    // 表单验证
    if (!newCourse.title || !newCourse.subject || !newCourse.grade) {
      alert('请填写课程标题、科目和年级');
      return;
    }
    
    try {
      // 首先调用用户资料API获取当前用户信息
      console.log('正在获取用户信息...');
      const userProfile = await getUserProfile();
      console.log('获取到的用户信息:', userProfile);
      
      // 将用户信息添加到课程数据中
      const courseDataWithUserInfo = {
        ...newCourse,
        user_id: userProfile.user_id,
        username: userProfile.username,
        id: Date.now(), // 生成临时ID用于本地显示
        status: '草稿'  // 设置初始状态
      };
      
      // 调用API接口创建课程
      const response = await fetch(getApiUrl(API_ENDPOINTS.CREATE_COURSE), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(courseDataWithUserInfo)
      });
      
      // 记录完整的响应信息用于调试
      console.log('API响应状态:', response.status);
      console.log('API响应头:', Object.fromEntries(response.headers));
      
      // 解析响应数据
      const result = await response.json();
      console.log('API响应结果:', result);
      
      if (!response.ok) {
        // 处理错误响应
        if (response.status === 422) {
          // 422错误处理
          let errorMessage = '课程创建失败：\n';
          
          if (result.errors) {
            // 处理常见的错误数组格式
            if (Array.isArray(result.errors)) {
              errorMessage += result.errors.join('\n');
            } else if (typeof result.errors === 'object') {
              for (const [field, errors] of Object.entries(result.errors)) {
                if (Array.isArray(errors)) {
                  errorMessage += `- ${field}: ${errors.join(', ')}\n`;
                } else {
                  errorMessage += `- ${field}: ${errors}\n`;
                }
              }
            }
          } else if (typeof result === 'object' && result !== null) {
            // 通用对象格式错误处理
            const errorMessages = [];
            for (const [key, value] of Object.entries(result)) {
              if (Array.isArray(value)) {
                errorMessages.push(`${key}: ${value.join(', ')}`);
              } else if (typeof value === 'object') {
                errorMessages.push(`${key}: ${JSON.stringify(value)}`);
              } else {
                errorMessages.push(`${key}: ${value}`);
              }
            }
            errorMessage += errorMessages.join('\n');
          } else {
            // 简单字符串错误
            errorMessage += result.message || result.error || result || `状态码: ${response.status}`;
          }
          
          throw new Error(errorMessage.trim());
        } else {
          throw new Error(result.message || result.error || `HTTP error! status: ${response.status}`);
        }
      }
      
      // 创建成功 - 显示成功提示
      // 首先构建消息内容，优先使用接口返回的message
      let messageContent = '';
      
      // 处理各种可能的响应格式，优先提取message
      if (result.message) {
        // 直接包含message字段
        messageContent = result.message;
      } else if (result.data && result.data.message) {
        // message在data对象中
        messageContent = result.data.message;
      } else if (result.msg) {
        // 使用msg字段
        messageContent = result.msg;
      } else if (result.data && result.data.msg) {
        // msg在data对象中
        messageContent = result.data.msg;
      } else if (typeof result === 'string' && result.includes('SUCCESS')) {
        // 处理SUCCESS格式的响应
        messageContent = result;
      } else {
        // 默认消息
        messageContent = `课程 "${newCourse.title}" 创建成功！`;
      }
      
      // 设置成功消息并显示提示
      setSuccessMessage(messageContent || `课程 "${newCourse.title}" 创建成功！`);
      console.log('课程创建成功，接口返回的message:', messageContent);
      
      // 处理创建日期字段，优先使用API返回的日期
      let createDate = result.data?.createDate || result.data?.create_date || result.data?.created_at || result.data?.createdAt;
      
      // 如果日期是时间戳格式，转换为日期字符串
      if (createDate && typeof createDate === 'number') {
        createDate = new Date(createDate).toISOString().split('T')[0];
      }
      // 如果日期是 Date 对象或 ISO 字符串，提取日期部分
      else if (createDate && typeof createDate === 'string' && createDate.includes('T')) {
        createDate = createDate.split('T')[0];
      }
      // 如果API没有返回创建日期，使用当前日期
      else if (!createDate) {
        createDate = new Date().toISOString().split('T')[0];
      }
      
      // 构建完整的课程对象，包含所有必需的字段
      const createdCourse = {
        id: result.data?.id || Date.now(), // 使用API返回的ID或时间戳
        ...newCourse,
        // 确保课程列表中使用difficulty字段（保持向后兼容性）
        difficulty: newCourse.difficulty_level || newCourse.difficulty || '中等',
        difficulty_level: newCourse.difficulty_level || newCourse.difficulty || '中等',
        status: '草稿',
        students: 0,
        createDate: createDate,
        user_id: userProfile.user_id,
        username: userProfile.username
      };
      
      // 添加新课程到列表并保存到localStorage
      const updatedCourseList = [...courseList, createdCourse];
      setCourseList(updatedCourseList);
      saveCourseList(updatedCourseList);
      
      // 刷新最近活动
      await fetchRecentActivities();
      
      // 清除临时保存的新课程数据
      const emptyCourse = {
        exam_title: '',
        subject: '',
        grade_class: '',
        description: '',
        duration: '',
        difficulty_level: ''
      };
      updateNewCourse(emptyCourse);
      
      // 显示成功提示（使用Snackbar）
      setShowSuccessAlert(true);
      
      // 关闭对话框并重置表单
      setCreateCourseDialogOpen(false);
      setNewCourse({
        exam_title: '',
        subject: '',
        grade_class: '',
        description: '',
        duration: '',
        difficulty_level: ''
      });
      
    } catch (error) {
      console.error('课程创建失败:', error);
      
      // 错误处理兜底，不再显示弹窗
      console.error('错误信息:', error.message || '课程创建失败，请稍后重试');
    }
  };

  const handleInputChange = (field, value) => {
    // 使用updateNewCourse来确保数据保存到localStorage
    updateNewCourse(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // 将英文状态转换为中文
  const translateExamStatus = (status) => {
    if (!status) return '-';
    
    const statusMap = {
      'scheduled': '已安排',
      'in_progress': '进行中',
      'completed': '已完成',
      'cancelled': '已取消',
      'postponed': '已延期',
      '已安排': '已安排',
      '进行中': '进行中',
      '已完成': '已完成',
      '已取消': '已取消',
      '已延期': '已延期'
    };
    
    // 转换为小写进行匹配，支持大小写不敏感
    const lowerStatus = status.toLowerCase();
    return statusMap[lowerStatus] || status;
  };

  // 获取考试列表
  const fetchExamsList = async () => {
    setExamsLoading(true);
    try {
      const response = await fetch(getApiUrl(API_ENDPOINTS.GET_EXAM_LIST(getCurrentUserId())), {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error('获取考试列表失败');
      }

      const result = await response.json();
      
      // 根据API返回的数据结构进行适配
      // 假设API返回格式为 { code: 200, data: [...] } 或直接返回数组
      let examsData = [];
      if (result.data.data && Array.isArray(result.data.data)) {
        examsData = result.data.data;
      } else if (Array.isArray(result)) {
        examsData = result;
      }

      // 转换数据格式以匹配前端显示需求
      const formattedExams = examsData.map((exam, index) => ({
        id: exam.id || exam.exam_id || index + 1,
        exam_title: exam.exam_title || exam.title || '未命名考试',        subject: exam.subject || '未知科目',
        grade_class: exam.grade_class || exam.grade || '未知年级',
        duration: exam.duration ? `${exam.duration}分钟` : '未知时长',
        difficulty_level: exam.difficulty_level || '中等',
        status: translateExamStatus(exam.status),
        participants: exam.participants || exam.participant_count || 0,
        createDate: exam.create_date || exam.createDate || exam.created_at || '未知日期',
        total_score: exam.total_score || 100
      }));

      setExams(formattedExams);
    } catch (error) {
      console.error('获取考试列表失败:', error);
      setExamSnackbar({
        open: true,
        message: '获取考试列表失败，请稍后重试',
        severity: 'error'
      });
      setExams([]);
    } finally {
      setExamsLoading(false);
    }
  };

  // 格式化日期时间：将 ISO 8601 格式转换为 YYYY-MM-DD HH:mm:ss
  const formatDateTime = (dateString) => {
    if (!dateString || dateString === '未知日期') return '未知日期';
    
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return dateString; // 如果日期无效，返回原字符串
      
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      const hours = String(date.getHours()).padStart(2, '0');
      const minutes = String(date.getMinutes()).padStart(2, '0');
      const seconds = String(date.getSeconds()).padStart(2, '0');
      
      return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
    } catch (error) {
      console.error('日期格式化错误:', error);
      return dateString;
    }
  };

  // 考试管理相关函数
  const handleEditExam = (examId) => {
    console.log(`编辑考试 ID: ${examId}`);
    const exam = exams.find(e => e.id === examId);
    if (exam) {
      setSelectedExam(exam);
      // 初始化编辑表单数据，从exam数据中提取并转换字段
      // 注意：exam.duration可能是"120分钟"这样的格式，需要提取数字
      const durationValue = exam.duration ? exam.duration.replace(/[^0-9]/g, '') : '';
      setEditExam({
        exam_title: exam.exam_title || '',
        subject: exam.subject || '',
        grade_class: exam.grade_class || '',
        difficulty_level: exam.difficulty_level || '中等',
        druation: durationValue,
        total_score: exam.total_score || 100
      });
      setEditExamDialogOpen(true);
    }
  };

  // 处理编辑考试表单输入变化
  const handleEditExamInputChange = (field, value) => {
    setEditExam(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // 更新考试信息
  const handleUpdateExam = async () => {
    if (!selectedExam) return;

    try {
      // 验证必填字段
      if (!editExam.exam_title || !editExam.subject || !editExam.grade_class || !editExam.druation) {
        setExamSnackbar({
          open: true,
          message: '请填写完整的考试信息！',
          severity: 'warning'
        });
        return;
      }

      const examId = selectedExam.id;
      const response = await fetch(getApiUrl(API_ENDPOINTS.UPDATE_EXAM(examId)), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(editExam)
      });

      const result = await response.json();
      console.log('更新考试响应:', result);

      if (!response.ok) {
        // 如果响应不成功，尝试从响应中获取错误消息
        const errorMessage = result.message || result.error || '更新考试信息失败';
        setExamSnackbar({
          open: true,
          message: errorMessage,
          severity: 'error'
        });
        return;
      }

      // 关闭弹窗并重置状态
      setEditExamDialogOpen(false);
      setSelectedExam(null);
      
      // 使用 API 返回的 message，如果没有则使用默认消息
      const successMessage = result.message || result.data?.message || `考试 "${editExam.exam_title}" 更新成功！`;
      setExamSnackbar({
        open: true,
        message: successMessage,
        severity: 'success'
      });

      // 更新成功后自动调用查询接口，确保展示的数据是最新的
      await fetchExamsList();
      // 刷新最近活动
      await fetchRecentActivities();
    } catch (error) {
      console.error('更新考试失败:', error);
      // 尝试从错误对象中获取消息
      const errorMessage = error.message || '更新考试失败，请稍后重试';
      setExamSnackbar({
        open: true,
        message: errorMessage,
        severity: 'error'
      });
    }
  };

  const handleDeleteExam = (examId) => {
    console.log(`删除考试 ID: ${examId}`);
    const exam = exams.find(e => e.id === examId);
    if (exam) {
      setSelectedExam(exam);
      setDeleteExamConfirmDialogOpen(true);
    }
  };

  const confirmDeleteExam = async () => {
    if (!selectedExam) return;

    try {
      const examId = selectedExam.id;
      const response = await fetch(getApiUrl(API_ENDPOINTS.DELETE_EXAM(examId)), {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json'
        }
      });

      const result = await response.json();
      console.log('删除考试API响应结果:', result);

      if (!response.ok) {
        // 处理错误响应
        const errorMessage = result.message || result.error || '删除考试失败';
        setExamSnackbar({
          open: true,
          message: errorMessage,
          severity: 'error'
        });
        return;
      }

      // 删除成功 - 关闭对话框并重置状态
      setDeleteExamConfirmDialogOpen(false);
      const deletedExamTitle = selectedExam.exam_title || selectedExam.title || '考试';
      setSelectedExam(null);

      // 显示成功提示
      const successMessage = result.message || result.data?.message || `考试 "${deletedExamTitle}" 删除成功！`;
      setExamSnackbar({
        open: true,
        message: successMessage,
        severity: 'success'
      });

      // 删除成功后自动调用查询接口，确保展示的数据是最新的
      await fetchExamsList();
      // 刷新最近活动
      await fetchRecentActivities();
    } catch (error) {
      console.error('删除考试失败:', error);
      const errorMessage = error.message || '删除考试失败，请稍后重试';
      setExamSnackbar({
        open: true,
        message: errorMessage,
        severity: 'error'
      });
    }
  };

  const handlePublishExam = (examId) => {
    console.log(`发布考试 ID: ${examId}`);
    setExams(exams.map(exam =>
      exam.id === examId ? { ...exam, status: '已发布' } : exam
    ));
  };

  // 更新考试状态
  const handleUpdateExamStatus = async (examId, newStatus) => {
    try {
      // 将中文状态转换为英文状态（用于API）
      const statusMap = {
        '已安排': 'scheduled',
        '进行中': 'in_progress',
        '已完成': 'completed',
        '已取消': 'cancelled',
        '已延期': 'postponed'
      };
      
      const englishStatus = statusMap[newStatus] || newStatus;

      const response = await fetch(getApiUrl(API_ENDPOINTS.UPDATE_EXAM_STATUS(examId)), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status: englishStatus })
      });

      if (!response.ok) {
        throw new Error('更新考试状态失败');
      }

      // 更新本地状态
      setExams(exams.map(exam =>
        exam.id === examId ? { ...exam, status: newStatus } : exam
      ));

      setExamSnackbar({
        open: true,
        message: `考试状态已更新为：${newStatus}`,
        severity: 'success'
      });
    } catch (error) {
      console.error('更新考试状态失败:', error);
      setExamSnackbar({
        open: true,
        message: '更新考试状态失败，请稍后重试',
        severity: 'error'
      });
    }
  };

  const handleViewExam = (examId) => {
    console.log(`查看考试 ID: ${examId}`);
    const exam = exams.find(e => e.id === examId);
    if (exam) {
      setSelectedExam(exam);
      setViewExamDialogOpen(true);
    }
  };

  // 处理考试管理弹窗的鼠标滚轮事件
  const handleExamDialogWheel = (e) => {
    if (examDialogContentRef.current) {
      e.preventDefault();
      examDialogContentRef.current.scrollTop += e.deltaY;
    }
  };

  // 处理考试管理弹窗关闭
  const handleCloseManageExamDialog = () => {
    setManageExamDialogOpen(false);
    setExamPage(1); // 关闭时重置到第一页
  };

  const handleCreateExam = async () => {
    try {
      console.log('创建新考试:', newExam);
      
      // 验证必填字段
      if (!newExam.exam_title || !newExam.subject || !newExam.grade || !newExam.duration) {
        setExamSnackbar({
          open: true,
          message: '请填写完整的考试信息！',
          severity: 'warning'
        });
        return;
      }

      // 构建API请求数据，使用API要求的字段名
      const examData = {
        exam_title: newExam.exam_title,
        subject: newExam.subject,
        grade_class: newExam.grade,
        difficulty_level: newExam.difficulty_level,
        duration: newExam.duration,
        total_score: newExam.totalScore || 100
      };

      console.log('发送考试数据:', examData);

      // 调用创建考试API
      const response = await fetch(getApiUrl(API_ENDPOINTS.CREATE_EXAM(getCurrentUserId())), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(examData)
      });

      console.log('API响应状态:', response.status);
      
      // 解析响应数据
      const result = await response.json();
      console.log('API响应结果:', result);

      if (!response.ok) {
        // 处理错误响应，优先使用接口返回的 message
        let errorMessage = result.message || '考试创建失败';
        
        // 如果没有 message，尝试从 errors 中获取错误信息
        if (!result.message && result.errors) {
          if (Array.isArray(result.errors)) {
            errorMessage = result.errors.join('；');
          } else if (typeof result.errors === 'object') {
            const errorList = [];
            for (const [field, errors] of Object.entries(result.errors)) {
              if (Array.isArray(errors)) {
                errorList.push(`${field}: ${errors.join(', ')}`);
              } else {
                errorList.push(`${field}: ${errors}`);
              }
            }
            errorMessage = errorList.join('；');
          }
        }
        
        // 如果都没有，使用默认错误信息
        if (!errorMessage || errorMessage === '考试创建失败') {
          errorMessage = `服务器错误: ${response.status}`;
        }
        
        setExamSnackbar({
          open: true,
          message: errorMessage,
          severity: 'error'
        });
        return;
      }

      // 创建成功，优先使用接口返回的 message
      const successMessage = result.message || `考试 "${newExam.title}" 创建成功！`;
      setExamSnackbar({
        open: true,
        message: successMessage,
        severity: 'success'
      });
      
      // 关闭弹窗
      setCreateExamDialogOpen(false);

      // 重置表单
      setNewExam({
        exam_title: '',
        subject: '',
        grade_class: '',
        duration: '',
        difficulty_level: '中等',
        description: '',
        total_score: 100,
        questionCount: 0
      });

      // 如果API返回了创建的考试数据，可以添加到本地列表
      if (result && result.data) {
        const examId = Math.max(...exams.map(e => e.id), 0) + 1;
        const newExamData = {
          id: examId,
          exam_title: newExam.exam_title,
          subject: newExam.subject,
          grade: newExam.grade_class,
          duration: newExam.duration,
          difficulty_level: newExam.difficulty_level,
          status: '草稿',
          participants: 0,
          createDate: new Date().toISOString().split('T')[0]
        };
        setExams([...exams, newExamData]);
      }
      
      // 刷新最近活动
      await fetchRecentActivities();
    } catch (error) {
      console.error('创建考试失败:', error);
      // 优先使用错误对象中的 message
      const errorMessage = error.message || '网络错误，请稍后重试';
      setExamSnackbar({
        open: true,
        message: errorMessage,
        severity: 'error'
      });
    }
  };

  const handleExamInputChange = (field, value) => {
    setNewExam(prev => ({
      ...prev,
      [field]: value
    }));
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ mb: 4 }}>
        {/* 返回工作台首页按钮 */}
        <Button
          startIcon={<Home />}
          onClick={onBack}
          sx={{
            mb: 2,
            color: 'primary.main',
            '&:hover': {
              background: 'rgba(139, 92, 246, 0.1)',
            }
          }}
        >
          返回工作台首页
        </Button>
        <Typography variant="h4" sx={{
          fontWeight: 'bold',
          background: 'linear-gradient(45deg, #8B5CF6 30%, #06B6D4 90%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          mb: 3
        }}>
          个人中心
        </Typography>
      </Box>

      <Grid container spacing={3}>
        {/* 用户信息卡片 */}
        <Grid item xs={12} md={4}>
          <TechCard>
            <CardContent sx={{ textAlign: 'center' }}>
              {isLoading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 120 }}>
                  <CircularProgress />
                </Box>
              ) : (
                <>
                  <Avatar
                    onClick={() => setAvatarDialogOpen(true)}
                    src={currentAvatar.image || undefined}
                    alt="用户头像"
                    sx={{
                      width: 80,
                      height: 80,
                      bgcolor: currentAvatar.color || 'primary.main',
                      fontSize: typeof currentAvatar.icon === 'string' ? '32px' : '40px',
                      fontWeight: 'bold',
                      mx: 'auto',
                      mb: 2,
                      boxShadow: '0 0 20px rgba(139, 92, 246, 0.5)',
                      cursor: 'pointer',
                      transition: 'all 0.3s ease',
                      '&:hover': {
                        transform: 'scale(1.1)',
                        boxShadow: '0 0 30px rgba(139, 92, 246, 0.8)',
                      }
                    }}
                    title="点击上传自定义头像"
                  >
                    {!currentAvatar.image && (typeof currentAvatar.icon === 'string' ? currentAvatar.icon : currentAvatar.icon)}
                  </Avatar>
                  <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 1 }}>
                    {/* {userProfile ? `${userProfile.username || ''}`.trim() || '未设置姓名' : '加载中...'} */}
                    {userProfile.username ? userProfile.username : '未设置姓名'}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                    {userProfile?.subject || '未设置科目'} | {userProfile?.department || '未设置部门'}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    {userProfile?.email || '未设置邮箱'}
                  </Typography>
                  {/* 用户状态与性别标签：直观展示账号激活状态及性别信息 */}
                  <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center', flexWrap: 'wrap', mb: 2 }}>
                    <TechChip label={userProfile?.is_active ? '已认证' : '未认证'} size="small" />
                    <TechChip label={userProfile?.gender === 'male' ? '男' : userProfile?.gender === 'female' ? '女' : '其他'} size="small" />
                  </Box>
                  <GlowButton
                    variant="contained"
                    startIcon={<Edit />}
                    onClick={handleEditProfile}
                    size="small"
                    sx={{ width: '80%' }}
                  >
                    编辑资料
                  </GlowButton>
                </>
              )}
              {profileError && (
                <Alert severity="error" sx={{ mt: 2 }}>
                  {profileError}
                </Alert>
              )}
            </CardContent>
          </TechCard>
        </Grid>

        {/* 统计信息 */}
        <Grid item xs={12} md={8}>
          <Grid container spacing={2}>
            <Grid item xs={6} sm={3}>
              <TechCard
                onClick={handleCourseClick}
                sx={{
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: '0 8px 25px rgba(139, 92, 246, 0.3)',
                  }
                }}
              >
                <CardContent sx={{ textAlign: 'center' }}>
                  <Create sx={{ fontSize: 40, color: 'primary.main', mb: 1 }} />
                  <Typography variant="h6" sx={{ fontWeight: 'bold' }}>{courseList.length}</Typography>
                  <Typography variant="body2" color="text.secondary">创建课程</Typography>
                </CardContent>
              </TechCard>
            </Grid>
            <Grid item xs={6} sm={3}>
              <TechCard
                onClick={handleStudentClick}
                sx={{
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: '0 8px 25px rgba(139, 92, 246, 0.3)',
                  }
                }}
              >
                <CardContent sx={{ textAlign: 'center' }}>
                  <Group sx={{ fontSize: 40, color: 'secondary.main', mb: 1 }} />
                  <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                    {isLoadingStudents ? '-' : studentCount.toLocaleString()}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">学生人数</Typography>
                </CardContent>
              </TechCard>
            </Grid>
            <Grid item xs={6} sm={3}>
              <TechCard>
                <CardContent
                  sx={{
                    textAlign: 'center',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease'
                  }}
                  onClick={() => onNavigate('homework')}
                >
                  <Assignment sx={{ fontSize: 40, color: 'success.main', mb: 1 }} />
                  <Typography variant="h6" sx={{ fontWeight: 'bold' }}>12</Typography>
                  <Typography variant="body2" color="text.secondary">批改作业</Typography>
                </CardContent>
              </TechCard>
            </Grid>
            <Grid item xs={6} sm={3}>
              <TechCard>
                <CardContent
                  sx={{
                    textAlign: 'center',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease'
                  }}
                  onClick={handleExamClick}
                >
                  <Assessment sx={{ fontSize: 40, color: 'warning.main', mb: 1 }} />
                  <Typography variant="h6" sx={{ fontWeight: 'bold' }}>{exams.length}</Typography>
                  <Typography variant="body2" color="text.secondary">考试管理</Typography>
                </CardContent>
              </TechCard>
            </Grid>
          </Grid>
        </Grid>

        {/* 最近活动 */}
        <Grid item xs={12}>
          <TechCard>
            <CardContent>
              <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 3 }}>
                最近活动
              </Typography>
              {isLoadingActivities ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 4 }}>
                  <CircularProgress size={24} />
                  <Typography variant="body2" color="text.secondary" sx={{ ml: 2 }}>
                    加载中...
                  </Typography>
                </Box>
              ) : recentActivities.length === 0 ? (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <Typography variant="body2" color="text.secondary">
                    暂无活动记录
                  </Typography>
                </Box>
              ) : (
                <Stack spacing={2}>
                  {recentActivities.map((activity, index) => {
                    const ActivityIcon = activity.icon;
                    return (
                      <Box key={index} sx={{
                        display: 'flex',
                        alignItems: 'center',
                        p: 2,
                        borderRadius: 2,
                        background: 'rgba(139, 92, 246, 0.05)',
                        transition: 'all 0.3s ease',
                        '&:hover': {
                          background: 'rgba(139, 92, 246, 0.1)',
                          transform: 'translateX(4px)'
                        }
                      }}>
                        <Box sx={{
                          p: 1,
                          borderRadius: '50%',
                          background: (theme) => theme.palette[activity.color]?.main || theme.palette.primary.main,
                          color: 'white',
                          mr: 2,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}>
                          <ActivityIcon fontSize="small" />
                        </Box>
                        <Box sx={{ flex: 1 }}>
                          <Typography variant="body1" sx={{ fontWeight: 500 }}>
                            {activity.text}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {activity.time}
                          </Typography>
                        </Box>
                      </Box>
                    );
                  })}
                </Stack>
              )}
            </CardContent>
          </TechCard>
        </Grid>

        {/* 快捷操作 */}
        <Grid item xs={12}>
          <TechCard>
            <CardContent>
              <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 3 }}>
                快捷操作
              </Typography>
              <Grid container spacing={2}>
                {[
                  { icon: Create, text: '创建新课程', color: 'primary', desc: '快速创建并发布新的课程内容', onClick: () => setCreateCourseDialogOpen(true) },
                  { icon: Edit, text: '编辑教案', color: 'secondary', desc: '修改和完善已有教学方案', onClick: () => setEditLessonPlanDialogOpen(true) },
                  { icon: VideoCall, text: '开始直播', color: 'success', desc: '一键开启在线直播授课', onClick: () => setStartLiveDialogOpen(true) },
                  { icon: Settings, text: '系统设置', color: 'warning', desc: '调整平台及个人信息配置', onClick: () => setSettingsDialogOpen(true) },
                ].map((action, index) => (
                  <Grid item xs={6} sm={3} key={index}>
                    <GlowButton
                      fullWidth
                      startIcon={<action.icon />}
                      onClick={action.onClick}
                      sx={{
                        background: `${action.color}.main`,
                        '&:hover': {
                          background: `${action.color}.dark`,
                        }
                      }}
                      title={action.desc} // 鼠标悬停时显示功能描述
                    >
                      {action.text}
                    </GlowButton>
                  </Grid>
                ))}
              </Grid>
            </CardContent>
          </TechCard>
        </Grid>
      </Grid>

      {/* 头像上传对话框 */}
      <Dialog open={avatarDialogOpen} onClose={() => setAvatarDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{
          background: 'linear-gradient(45deg, #8B5CF6 30%, #06B6D4 90%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          fontWeight: 'bold',
          fontSize: '24px',
          textAlign: 'center',
          borderBottom: '1px solid rgba(139, 92, 246, 0.2)',
          pb: 2,
          mb: 3
        }}>
          <PhotoCamera sx={{ mr: 1, verticalAlign: 'middle', color: '#8B5CF6' }} />
          上传自定义头像
        </DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ mb: 3, textAlign: 'center' }}>
            支持 JPG、PNG、GIF 格式，建议尺寸 200x200 像素
          </DialogContentText>

          {/* 预览区域 */}
          <Box sx={{
            display: 'flex',
            justifyContent: 'center',
            mb: 3
          }}>
            {previewUrl || currentAvatar.image ? (
              // 有预览图或当前头像时，显示图片而不是Avatar组件的默认人形轮廓
              <Box
                sx={{
                  width: 100,
                  height: 100,
                  borderRadius: '50%',
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  backgroundImage: previewUrl ? `url(${previewUrl})` : `url(${currentAvatar.image})`,
                  boxShadow: '0 0 20px rgba(139, 92, 246, 0.3)'
                }}
              />
            ) : (
              // 没有预览图且没有当前头像时，显示带默认图标的Avatar
              <Avatar
                sx={{
                  width: 100,
                  height: 100,
                  bgcolor: 'primary.main',
                  fontSize: '40px'
                }}
              >
                {typeof currentAvatar.icon === 'string' ? currentAvatar.icon : currentAvatar.icon}
              </Avatar>
            )}
          </Box>

          {/* 上传区域 */}
          <Box
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            sx={{
              border: `2px dashed ${isDragOver ? '#8B5CF6' : 'rgba(139, 92, 246, 0.3)'}`,
              borderRadius: 2,
              p: 4,
              textAlign: 'center',
              background: isDragOver ? 'rgba(139, 92, 246, 0.1)' : 'rgba(139, 92, 246, 0.05)',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              mb: 2
            }}
            onClick={() => document.getElementById('avatar-file-input').click()}
          >
            <CloudUpload sx={{ fontSize: 48, color: 'primary.main', mb: 2 }} />
            <Typography variant="h6" sx={{ mb: 1 }}>
              {isDragOver ? '释放以上传文件' : '拖拽文件到此处或点击上传'}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              支持 JPG、PNG、GIF 格式，最大 10MB
            </Typography>
          </Box>

          {/* 文件输入 */}
          <input
            id="avatar-file-input"
            type="file"
            accept="image/*"
            onChange={handleFileInputChange}
            style={{ display: 'none' }}
          />

          {selectedFile && (
            <Box sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              p: 2,
              background: 'rgba(139, 92, 246, 0.1)',
              borderRadius: 1,
              mb: 2
            }}>
              <Typography variant="body2">
                已选择: {selectedFile.name}
              </Typography>
              <IconButton
                onClick={handleClearSelection}
                size="small"
                sx={{ color: 'error.main' }}
              >
                <Close />
              </IconButton>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => setAvatarDialogOpen(false)}
            sx={{ color: 'text.secondary' }}
          >
            取消
          </Button>
          <GlowButton
            onClick={handleConfirmUpload}
            disabled={!selectedFile}
            sx={{
              background: selectedFile ? 'primary.main' : 'grey.500',
              '&:hover': {
                background: selectedFile ? 'primary.dark' : 'grey.600',
              },
              '&:disabled': {
                background: 'grey.500',
                cursor: 'not-allowed'
              }
            }}
          >
            确认上传
          </GlowButton>
        </DialogActions>
      </Dialog>

      {/* 课程操作对话框 */}
      <Dialog open={courseDialogOpen} onClose={() => setCourseDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>课程管理</DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ mb: 3 }}>
            请选择您要进行的操作
          </DialogContentText>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={4}>
              <GlowButton
                fullWidth
                startIcon={<Create />}
                sx={{
                  background: 'primary.main',
                  py: 2,
                  '&:hover': {
                    background: 'primary.dark',
                  }
                }}
                onClick={() => handleCourseAction('create')}
              >
                创建新课程
              </GlowButton>
            </Grid>
            <Grid item xs={12} sm={4}>
              <GlowButton
                fullWidth
                startIcon={<Edit />}
                sx={{
                  background: 'secondary.main',
                  py: 2,
                  '&:hover': {
                    background: 'secondary.dark',
                  }
                }}
                onClick={() => handleCourseAction('manage')}
              >
                管理课程
              </GlowButton>
            </Grid>
            <Grid item xs={12} sm={4}>
              <GlowButton
                fullWidth
                startIcon={<Group />}
                sx={{
                  background: 'success.main',
                  py: 2,
                  '&:hover': {
                    background: 'success.dark',
                  }
                }}
                onClick={() => handleCourseAction('view')}
              >
                浏览课程
              </GlowButton>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCourseDialogOpen(false)}>取消</Button>
        </DialogActions>
      </Dialog>

      {/* 创建新课程对话框 */}
      <Dialog
        open={createCourseDialogOpen}
        onClose={() => setCreateCourseDialogOpen(false)}
        maxWidth="md"
        fullWidth
        scroll="body"
        PaperProps={{
          sx: {
            background: 'rgba(15, 23, 42, 0.95)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(139, 92, 246, 0.2)',
          }
        }}
      >
        <DialogTitle sx={{
          background: 'linear-gradient(45deg, #8B5CF6 30%, #06B6D4 90%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          fontWeight: 'bold',
          fontSize: '24px',
          textAlign: 'center',
          borderBottom: '1px solid rgba(139, 92, 246, 0.2)',
          pb: 2,
          mb: 3
        }}>
          <Create sx={{ mr: 1, verticalAlign: 'middle', color: '#8B5CF6' }} />
          创建新课程
        </DialogTitle>
        <DialogContent sx={{ pt: 4 }}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="课程标题"
                value={newCourse.title || ''}
                onChange={(e) => {
                  // 限制最大长度为100个字符
                  const value = e.target.value.slice(0, 100);
                  handleInputChange('title', value);
                }}
                placeholder="请输入课程标题"
                inputProps={{
                  maxLength: 100,
                }}
                sx={{ mb: 2, mt: 1 }}
                InputProps={{
                  sx: {
                    background: 'rgba(139, 92, 246, 0.1)',
                    '& .MuiOutlinedInput-root': {
                      '& fieldset': {
                        borderColor: 'rgba(139, 92, 246, 0.3)',
                      },
                      '&:hover fieldset': {
                        borderColor: 'rgba(139, 92, 246, 0.5)',
                      },
                      '&.Mui-focused fieldset': {
                        borderColor: '#8B5CF6',
                      },
                    },
                  },
                }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth sx={{ mb: 2, mt: 1 }}>
                <InputLabel sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>学科</InputLabel>
                <Select
                  value={newCourse.subject}
                  onChange={(e) => handleInputChange('subject', e.target.value)}
                  label="学科"
                  sx={{
                    background: 'rgba(139, 92, 246, 0.1)',
                    '& .MuiOutlinedInput-notchedOutline': {
                      borderColor: 'rgba(139, 92, 246, 0.3)',
                    },
                    '&:hover .MuiOutlinedInput-notchedOutline': {
                      borderColor: 'rgba(139, 92, 246, 0.5)',
                    },
                    '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                      borderColor: '#8B5CF6',
                    },
                  }}
                >
                  <MenuItem value="数学">数学</MenuItem>
                  <MenuItem value="语文">语文</MenuItem>
                  <MenuItem value="英语">英语</MenuItem>
                  <MenuItem value="物理">物理</MenuItem>
                  <MenuItem value="化学">化学</MenuItem>
                  <MenuItem value="生物">生物</MenuItem>
                  <MenuItem value="历史">历史</MenuItem>
                  <MenuItem value="地理">地理</MenuItem>
                  <MenuItem value="政治">政治</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth sx={{ mb: 2, mt: 1 }}>
                <InputLabel sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>年级</InputLabel>
                <Select
                  value={newCourse.grade}
                  onChange={(e) => handleInputChange('grade', e.target.value)}
                  label="年级"
                  sx={{
                    background: 'rgba(139, 92, 246, 0.1)',
                    '& .MuiOutlinedInput-notchedOutline': {
                      borderColor: 'rgba(139, 92, 246, 0.3)',
                    },
                    '&:hover .MuiOutlinedInput-notchedOutline': {
                      borderColor: 'rgba(139, 92, 246, 0.5)',
                    },
                    '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                      borderColor: '#8B5CF6',
                    },
                  }}
                >
                  <MenuItem value="一年级">一年级</MenuItem>
                  <MenuItem value="二年级">二年级</MenuItem>
                  <MenuItem value="三年级">三年级</MenuItem>
                  <MenuItem value="四年级">四年级</MenuItem>
                  <MenuItem value="五年级">五年级</MenuItem>
                  <MenuItem value="六年级">六年级</MenuItem>
                  <MenuItem value="初一">初一</MenuItem>
                  <MenuItem value="初二">初二</MenuItem>
                  <MenuItem value="初三">初三</MenuItem>
                  <MenuItem value="高一">高一</MenuItem>
                  <MenuItem value="高二">高二</MenuItem>
                  <MenuItem value="高三">高三</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth sx={{ mb: 2, mt: 1 }}>
                <InputLabel sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>难度等级</InputLabel>
                <Select
                  value={newCourse.difficulty_level}
                  onChange={(e) => handleInputChange('difficulty_level', e.target.value)}
                  label="难度等级"
                  sx={{
                    background: 'rgba(139, 92, 246, 0.1)',
                    '& .MuiOutlinedInput-notchedOutline': {
                      borderColor: 'rgba(139, 92, 246, 0.3)',
                    },
                    '&:hover .MuiOutlinedInput-notchedOutline': {
                      borderColor: 'rgba(139, 92, 246, 0.5)',
                    },
                    '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                      borderColor: '#8B5CF6',
                    },
                  }}
                >
                  <MenuItem value="简单">简单</MenuItem>
                  <MenuItem value="中等">中等</MenuItem>
                  <MenuItem value="困难">困难</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                type="number"
                label="课程时长"
                value={newCourse.duration}
                onChange={(e) => {
                  // 只允许输入整数，过滤掉非数字字符和小数点
                  let value = e.target.value.replace(/[^\d]/g, '');
                  // 限制最大值为10000
                  if (value && parseInt(value) > 10000) {
                    value = '10000';
                  }
                  handleInputChange('duration', value);
                }}
                placeholder="例：45分钟"
                inputProps={{
                  min: 0,
                  max: 10000,
                  step: 1,
                }}
                sx={{ mb: 2, mt: 1 }}
                InputProps={{
                  startAdornment: <AccessTime sx={{ mr: 1, color: '#8B5CF6' }} />,
                  sx: {
                    background: 'rgba(139, 92, 246, 0.1)',
                    '& .MuiOutlinedInput-root': {
                      '& fieldset': {
                        borderColor: 'rgba(139, 92, 246, 0.3)',
                      },
                      '&:hover fieldset': {
                        borderColor: 'rgba(139, 92, 246, 0.5)',
                      },
                      '&.Mui-focused fieldset': {
                        borderColor: '#8B5CF6',
                      },
                    },
                  },
                }}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={4}
                label="课程描述"
                value={newCourse.description || ''}
                onChange={(e) => {
                  // 限制最大长度为1000个字符
                  const value = e.target.value.slice(0, 1000);
                  handleInputChange('description', value);
                }}
                placeholder="请详细描述课程内容、教学目标、课程特色等..."
                inputProps={{
                  maxLength: 1000,
                }}
                sx={{ mb: 2, mt: 1 }}
                InputProps={{
                  startAdornment: <Book sx={{ mr: 1, mt: 1, color: '#8B5CF6', alignSelf: 'flex-start' }} />,
                  sx: {
                    background: 'rgba(139, 92, 246, 0.1)',
                    '& .MuiOutlinedInput-root': {
                      '& fieldset': {
                        borderColor: 'rgba(139, 92, 246, 0.3)',
                      },
                      '&:hover fieldset': {
                        borderColor: 'rgba(139, 92, 246, 0.5)',
                      },
                      '&.Mui-focused fieldset': {
                        borderColor: '#8B5CF6',
                      },
                    },
                  },
                }}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button
            onClick={() => setCreateCourseDialogOpen(false)}
            sx={{
              color: 'text.secondary',
              '&:hover': {
                background: 'rgba(139, 92, 246, 0.1)',
              }
            }}
          >
            取消
          </Button>
          <GlowButton
            onClick={handleCreateCourse}
            disabled={!newCourse.title || !newCourse.subject || !newCourse.grade}
            sx={{
              minWidth: 120,
              opacity: (!newCourse.title || !newCourse.subject || !newCourse.grade) ? 0.5 : 1
            }}
          >
            <TrendingUp sx={{ mr: 1 }} />
            创建课程
          </GlowButton>
        </DialogActions>
      </Dialog>

      {/* 编辑教案对话框 */}
      <Dialog
        open={editLessonPlanDialogOpen}
        onClose={() => setEditLessonPlanDialogOpen(false)}
        maxWidth="md"
        fullWidth
        scroll="body"
        PaperProps={{
          sx: {
            background: 'rgba(15, 23, 42, 0.95)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(139, 92, 246, 0.2)',
          }
        }}
      >
        <DialogTitle sx={{
          background: 'linear-gradient(45deg, #8B5CF6 30%, #06B6D4 90%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          fontWeight: 'bold',
          fontSize: '24px',
          textAlign: 'center',
          borderBottom: '1px solid rgba(139, 92, 246, 0.2)',
          pb: 2,
          mb: 3
        }}>
          <Edit sx={{ mr: 1, verticalAlign: 'middle', color: '#8B5CF6' }} />
          编辑教案
        </DialogTitle>
        <DialogContent sx={{ pt: 4 }}>
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <Typography variant="h6" sx={{ mb: 2, color: 'text.secondary' }}>
              选择要编辑的教案
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
              您可以选择跳转到智能备课中心进行教案编辑
            </Typography>
            <Stack direction="row" spacing={2} justifyContent="center">
              <Button
                onClick={() => setEditLessonPlanDialogOpen(false)}
                sx={{
                  color: 'text.secondary',
                  '&:hover': {
                    background: 'rgba(139, 92, 246, 0.1)',
                  }
                }}
              >
                取消
              </Button>
              <GlowButton
                onClick={() => {
                  setEditLessonPlanDialogOpen(false);
                  if (onNavigate) {
                    onNavigate('preparation');
                  }
                }}
                sx={{
                  background: 'secondary.main',
                  '&:hover': {
                    background: 'secondary.dark',
                  }
                }}
              >
                <Edit sx={{ mr: 1 }} />
                前往智能备课中心
              </GlowButton>
            </Stack>
          </Box>
        </DialogContent>
      </Dialog>

      {/* 开始直播对话框 */}
      <Dialog
        open={startLiveDialogOpen}
        onClose={() => setStartLiveDialogOpen(false)}
        maxWidth="md"
        fullWidth
        scroll="body"
        PaperProps={{
          sx: {
            background: 'rgba(15, 23, 42, 0.95)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(139, 92, 246, 0.2)',
          }
        }}
      >
        <DialogTitle sx={{
          background: 'linear-gradient(45deg, #8B5CF6 30%, #06B6D4 90%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          fontWeight: 'bold',
          fontSize: '24px',
          textAlign: 'center',
          borderBottom: '1px solid rgba(139, 92, 246, 0.2)',
          pb: 2,
          mb: 3
        }}>
          <VideoCall sx={{ mr: 1, verticalAlign: 'middle', color: '#8B5CF6' }} />
          开始直播
        </DialogTitle>
        <DialogContent sx={{ pt: 4 }}>
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <Typography variant="h6" sx={{ mb: 2, color: 'text.secondary' }}>
              准备开始在线直播授课
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
              您将跳转到互动课堂助手，在那里可以开启直播功能
            </Typography>
            <Stack direction="row" spacing={2} justifyContent="center">
              <Button
                onClick={() => setStartLiveDialogOpen(false)}
                sx={{
                  color: 'text.secondary',
                  '&:hover': {
                    background: 'rgba(139, 92, 246, 0.1)',
                  }
                }}
              >
                取消
              </Button>
              <GlowButton
                onClick={() => {
                  setStartLiveDialogOpen(false);
                  if (onNavigate) {
                    onNavigate('classroom');
                  }
                }}
                sx={{
                  background: 'success.main',
                  '&:hover': {
                    background: 'success.dark',
                  }
                }}
              >
                <VideoCall sx={{ mr: 1 }} />
                前往互动课堂
              </GlowButton>
            </Stack>
          </Box>
        </DialogContent>
      </Dialog>

      {/* 系统设置对话框 */}
      <Dialog
        open={settingsDialogOpen}
        onClose={() => setSettingsDialogOpen(false)}
        maxWidth="sm"
        fullWidth
        scroll="body"
        PaperProps={{
          sx: {
            background: 'rgba(15, 23, 42, 0.95)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(139, 92, 246, 0.2)',
          }
        }}
      >
        <DialogTitle sx={{
          background: 'linear-gradient(45deg, #8B5CF6 30%, #06B6D4 90%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          fontWeight: 'bold',
          fontSize: '24px',
          textAlign: 'center',
          borderBottom: '1px solid rgba(139, 92, 246, 0.2)',
          pb: 2,
          mb: 3
        }}>
          <Settings sx={{ mr: 1, verticalAlign: 'middle', color: '#8B5CF6' }} />
          系统设置
        </DialogTitle>
        <DialogContent sx={{ pt: 4 }}>
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 'bold', color: 'text.primary' }}>
                个人信息设置
              </Typography>
              <Button
                fullWidth
                variant="outlined"
                startIcon={<Person />}
                onClick={handleEditProfileFromSettings}
                sx={{
                  mb: 2,
                  borderColor: 'rgba(139, 92, 246, 0.3)',
                  color: 'text.primary',
                  '&:hover': {
                    borderColor: '#8B5CF6',
                    background: 'rgba(139, 92, 246, 0.1)',
                  }
                }}
              >
                编辑个人资料
              </Button>
            </Grid>
            <Grid item xs={12}>
              <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 'bold', color: 'text.primary' }}>
                平台设置
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                更多系统设置功能正在开发中...
              </Typography>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button
            onClick={() => setSettingsDialogOpen(false)}
            sx={{
              color: 'text.secondary',
              '&:hover': {
                background: 'rgba(139, 92, 246, 0.1)',
              }
            }}
          >
            关闭
          </Button>
        </DialogActions>
      </Dialog>

      {/* 管理课程对话框 */}
      <Dialog
        open={manageCourseDialogOpen}
        onClose={() => setManageCourseDialogOpen(false)}
        maxWidth="md"
        fullWidth
        scroll="body"
        PaperProps={{
          sx: {
            background: 'rgba(15, 23, 42, 0.95)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(139, 92, 246, 0.2)',
          }
        }}
      >
        <DialogTitle sx={{
          background: 'linear-gradient(45deg, #8B5CF6 30%, #06B6D4 90%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          fontWeight: 'bold',
          fontSize: '24px',
          textAlign: 'center',
          borderBottom: '1px solid rgba(139, 92, 246, 0.2)',
          pb: 2,
          mb: 3,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <Group sx={{ mr: 1, verticalAlign: 'middle', color: '#8B5CF6' }} />
          课程管理
        </DialogTitle>

        <DialogContent sx={{ pt: 4 }}>
          {/* 搜索和过滤栏 */}
          <Box sx={{
            display: 'flex',
            gap: 2,
            mb: 3,
            flexWrap: 'wrap',
            //mt: 1.25（10px）
            mt: 1.25
          }}>
            <TextField
              size="small"
              label="搜索课程"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              sx={{ 
                flex: 1, 
                minWidth: 200,
                '& .MuiInputLabel-root': {
                  color: 'rgba(255, 255, 255, 0.7)',
                },
                '& .MuiOutlinedInput-root': {
                  color: 'rgba(255, 255, 255, 0.9)',
                  backgroundColor: 'rgba(139, 92, 246, 0.1)',
                  '& fieldset': {
                    borderColor: 'rgba(139, 92, 246, 0.3)',
                  },
                  '&:hover fieldset': {
                    borderColor: 'rgba(139, 92, 246, 0.5)',
                  },
                  '&.Mui-focused fieldset': {
                    borderColor: '#8B5CF6',
                  },
                },
              }}
            />
            <FormControl 
              size="small" 
              sx={{ 
                minWidth: 120,
                '& .MuiInputLabel-root': {
                  color: 'rgba(255, 255, 255, 0.7)',
                },
              }}
            >
              <InputLabel>状态</InputLabel>
              <Select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                label="状态"
                sx={{
                  color: 'rgba(255, 255, 255, 0.9)',
                  backgroundColor: 'rgba(139, 92, 246, 0.1)',
                  '& .MuiOutlinedInput-notchedOutline': {
                    borderColor: 'rgba(139, 92, 246, 0.3)',
                  },
                  '&:hover .MuiOutlinedInput-notchedOutline': {
                    borderColor: 'rgba(139, 92, 246, 0.5)',
                  },
                  '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                    borderColor: '#8B5CF6',
                  },
                  '& .MuiSvgIcon-root': {
                    color: 'rgba(255, 255, 255, 0.7)',
                  },
                }}
                MenuProps={{
                  PaperProps: {
                    sx: {
                      backgroundColor: 'rgba(15, 23, 42, 0.95)',
                      backdropFilter: 'blur(20px)',
                      border: '1px solid rgba(139, 92, 246, 0.2)',
                      '& .MuiMenuItem-root': {
                        color: 'rgba(255, 255, 255, 0.9)',
                        '&:hover': {
                          backgroundColor: 'rgba(139, 92, 246, 0.2)',
                        },
                        '&.Mui-selected': {
                          backgroundColor: 'rgba(139, 92, 246, 0.3)',
                        },
                      },
                    },
                  },
                }}
              >
                <MenuItem value="全部">全部</MenuItem>
                <MenuItem value="已发布">已发布</MenuItem>
                <MenuItem value="草稿">草稿</MenuItem>
              </Select>
            </FormControl>
          </Box>

          {/* 课程列表 */}
          <Box sx={{
            maxHeight: 400,
            overflow: 'auto',
            '&::-webkit-scrollbar': {
              width: '8px',
            },
            '&::-webkit-scrollbar-track': {
              background: 'rgba(139,92,246,0.1)',
              borderRadius: '4px',
            },
            '&::-webkit-scrollbar-thumb': {
              background: 'rgba(139,92,246,0.3)',
              borderRadius: '4px',
              '&:hover': {
                background: 'rgba(139,92,246,0.5)',
              },
            },
          }}>
            {filteredCourses.map((course) => (
              <Box
                key={course.id}
                sx={{
                  p: 2,
                  mb: 2,
                  background: 'rgba(139, 92, 246, 0.1)',
                  border: '1px solid rgba(139, 92, 246, 0.2)',
                  borderRadius: '12px',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    transform: 'translateY(-2px)',
                    boxShadow: '0 8px 25px rgba(139,92,246,0.3)',
                    border: '1px solid rgba(139,92,246,0.4)',
                    background: 'rgba(139, 92, 246, 0.15)',
                  }
                }}
              >
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                  <Box>
                    <Typography variant="h6" sx={{
                      color: 'rgba(255, 255, 255, 0.9)',
                      fontWeight: 'bold',
                      mb: 0.5
                    }}>
                      {course.title}
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mb: 1 }}>
                      <Chip
                        label={course.subject}
                        sx={{
                          backgroundColor: 'rgba(59,130,246,0.2)',
                          color: '#60a5fa',
                          border: '1px solid rgba(59,130,246,0.3)',
                          fontSize: '0.75rem',
                          fontWeight: 'bold',
                          height: '24px'
                        }}
                      />
                      <Chip
                        label={course.grade}
                        sx={{
                          backgroundColor: 'rgba(16,185,129,0.2)',
                          color: '#34d399',
                          border: '1px solid rgba(16,185,129,0.3)',
                          fontSize: '0.75rem',
                          fontWeight: 'bold',
                          height: '24px'
                        }}
                      />
                      <Chip
                        label={course.difficulty_level || course.difficulty || '中等'}
                        sx={{
                          backgroundColor: (course.difficulty_level || course.difficulty || '中等') === '简单' ? 'rgba(34,197,94,0.2)' :
                            (course.difficulty_level || course.difficulty || '中等') === '中等' ? 'rgba(245,158,11,0.2)' : 'rgba(239,68,68,0.2)',
                          color: (course.difficulty_level || course.difficulty || '中等') === '简单' ? '#4ade80' :
                            (course.difficulty_level || course.difficulty || '中等') === '中等' ? '#fbbf24' : '#f87171',
                          border: (course.difficulty_level || course.difficulty || '中等') === '简单' ? '1px solid rgba(34,197,94,0.3)' :
                            (course.difficulty_level || course.difficulty || '中等') === '中等' ? '1px solid rgba(245,158,11,0.3)' : '1px solid rgba(239,68,68,0.3)',
                          fontSize: '0.75rem',
                          fontWeight: 'bold',
                          height: '24px'
                        }}
                      />
                      <Chip
                        label={course.status}
                        sx={{
                          backgroundColor: course.status === '已发布' ? 'rgba(34,197,94,0.2)' : 'rgba(245,158,11,0.2)',
                          color: course.status === '已发布' ? '#4ade80' : '#fbbf24',
                          border: course.status === '已发布' ? '1px solid rgba(34,197,94,0.3)' : '1px solid rgba(245,158,11,0.3)',
                          fontSize: '0.75rem',
                          fontWeight: 'bold',
                          height: '24px'
                        }}
                      />
                    </Box>
                  </Box>
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <Button
                      size="small"
                      onClick={() => handleViewCourse(course.id)}
                      sx={{
                        color: '#a78bfa',
                        minWidth: 'auto',
                        '&:hover': {
                          backgroundColor: 'rgba(139,92,246,0.2)',
                        }
                      }}
                    >
                      查看
                    </Button>
                    <Button
                      size="small"
                      onClick={() => handleEditCourse(course.id)}
                      sx={{
                        color: '#60a5fa',
                        minWidth: 'auto',
                        '&:hover': {
                          backgroundColor: 'rgba(59,130,246,0.2)',
                        }
                      }}
                    >
                      编辑
                    </Button>
                    <Button
                      size="small"
                      onClick={() => handlePublishCourse(course.id)}
                      sx={{
                        color: '#34d399',
                        minWidth: 'auto',
                        '&:hover': {
                          backgroundColor: 'rgba(16,185,129,0.2)',
                        }
                      }}
                    >
                      发布
                    </Button>
                    <Button
                      size="small"
                      onClick={() => handleDeleteCourse(course.id)}
                      sx={{
                        color: '#f87171',
                        minWidth: 'auto',
                        '&:hover': {
                          backgroundColor: 'rgba(239,68,68,0.2)',
                        }
                      }}
                    >
                      删除
                    </Button>
                  </Box>
                </Box>

                <Box sx={{ display: 'flex', gap: 3, color: 'rgba(255, 255, 255, 0.7)', fontSize: '0.875rem' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <AccessTime sx={{ fontSize: 16, mr: 0.5, color: '#8B5CF6' }} />
                    {course.duration}
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <Group sx={{ fontSize: 16, mr: 0.5, color: '#8B5CF6' }} />
                    {course.students} 学生
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <Book sx={{ fontSize: 16, mr: 0.5, color: '#8B5CF6' }} />
                    {course.createDate}
                  </Box>
                </Box>
              </Box>
            ))}

            {filteredCourses.length === 0 && (
              <Box sx={{
                textAlign: 'center',
                py: 4,
                color: 'rgba(255, 255, 255, 0.7)'
              }}>
                <Typography variant="h6" sx={{ color: 'rgba(255, 255, 255, 0.9)' }}>暂无课程</Typography>
                <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
                  {searchTerm || statusFilter !== '全部' ? '没有找到符合条件的课程' : '您还没有创建任何课程'}
                </Typography>
              </Box>
            )}
          </Box>
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 3 }}>
          <GlowButton
            onClick={() => setManageCourseDialogOpen(false)}
            sx={{
              background: 'linear-gradient(135deg, #8b5cf6 0%, #a855f7 100%)',
              color: 'white',
              px: 3,
              py: 1,
              borderRadius: '25px',
              fontWeight: 'bold',
              textTransform: 'none',
              boxShadow: '0 4px 15px rgba(139,92,246,0.4)',
              '&:hover': {
                background: 'linear-gradient(135deg, #7c3aed 0%, #9333ea 100%)',
                boxShadow: '0 6px 20px rgba(139,92,246,0.6)',
                transform: 'translateY(-2px)'
              }
            }}
          >
            关闭
          </GlowButton>
        </DialogActions>
      </Dialog>

      {/* 查看课程对话框 */}
      <Dialog
        open={viewCourseDialogOpen}
        onClose={() => {
          setViewCourseDialogOpen(false);
          setSelectedCourse(null);
        }}
        maxWidth="md"
        fullWidth
        scroll="body"
        PaperProps={{
          sx: {
            background: 'rgba(15, 23, 42, 0.95)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(139, 92, 246, 0.2)',
          }
        }}
      >
        <DialogTitle sx={{
          background: 'linear-gradient(45deg, #8B5CF6 30%, #06B6D4 90%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          fontWeight: 'bold',
          fontSize: '24px',
          textAlign: 'center',
          borderBottom: '1px solid rgba(139, 92, 246, 0.2)',
          pb: 2,
          mb: 3,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <Visibility sx={{ mr: 1, verticalAlign: 'middle', color: '#8B5CF6' }} />
          查看课程详情
        </DialogTitle>
        <DialogContent sx={{ pt: 4 }}>
          {selectedCourse && (
            <Box>
              <Typography variant="h5" sx={{ mb: 2, color: 'rgba(255, 255, 255, 0.9)', fontWeight: 'bold' }}>
                {selectedCourse.title}
              </Typography>
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mb: 3 }}>
                <Chip 
                  label={selectedCourse.subject} 
                  sx={{ 
                    backgroundColor: 'rgba(59,130,246,0.2)', 
                    color: '#60a5fa',
                    border: '1px solid rgba(59,130,246,0.3)'
                  }} 
                />
                <Chip 
                  label={selectedCourse.grade} 
                  sx={{ 
                    backgroundColor: 'rgba(16,185,129,0.2)', 
                    color: '#34d399',
                    border: '1px solid rgba(16,185,129,0.3)'
                  }} 
                />
                <Chip 
                  label={selectedCourse.difficulty || selectedCourse.difficulty_level || '中等'} 
                  sx={{ 
                    backgroundColor: (selectedCourse.difficulty_level || selectedCourse.difficulty || '中等') === '简单' ? 'rgba(34,197,94,0.2)' :
                      (selectedCourse.difficulty_level || selectedCourse.difficulty || '中等') === '中等' ? 'rgba(245,158,11,0.2)' : 'rgba(239,68,68,0.2)',
                    color: (selectedCourse.difficulty_level || selectedCourse.difficulty || '中等') === '简单' ? '#4ade80' :
                      (selectedCourse.difficulty_level || selectedCourse.difficulty || '中等') === '中等' ? '#fbbf24' : '#f87171',
                    border: (selectedCourse.difficulty_level || selectedCourse.difficulty || '中等') === '简单' ? '1px solid rgba(34,197,94,0.3)' :
                      (selectedCourse.difficulty_level || selectedCourse.difficulty || '中等') === '中等' ? '1px solid rgba(245,158,11,0.3)' : '1px solid rgba(239,68,68,0.3)'
                  }} 
                />
                <Chip 
                  label={selectedCourse.status} 
                  sx={{ 
                    backgroundColor: selectedCourse.status === '已发布' ? 'rgba(34,197,94,0.2)' : 'rgba(245,158,11,0.2)',
                    color: selectedCourse.status === '已发布' ? '#4ade80' : '#fbbf24',
                    border: selectedCourse.status === '已发布' ? '1px solid rgba(34,197,94,0.3)' : '1px solid rgba(245,158,11,0.3)'
                  }} 
                />
              </Box>
              <Divider sx={{ my: 2, borderColor: 'rgba(139, 92, 246, 0.2)' }} />
              <Box sx={{ mb: 2 }}>
                <Typography variant="subtitle2" sx={{ color: 'rgba(255, 255, 255, 0.7)', mb: 1 }}>课程描述</Typography>
                <Typography variant="body1" sx={{ color: 'rgba(255, 255, 255, 0.9)' }}>
                  {selectedCourse.description || '暂无描述'}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', gap: 3, color: 'rgba(255, 255, 255, 0.7)', fontSize: '0.875rem', mt: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <AccessTime sx={{ fontSize: 16, mr: 0.5, color: '#8B5CF6' }} />
                  {selectedCourse.duration}
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Group sx={{ fontSize: 16, mr: 0.5, color: '#8B5CF6' }} />
                  {selectedCourse.students || 0} 学生
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Book sx={{ fontSize: 16, mr: 0.5, color: '#8B5CF6' }} />
                  {selectedCourse.createDate}
                </Box>
              </Box>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <GlowButton
            onClick={() => {
              setViewCourseDialogOpen(false);
              setSelectedCourse(null);
            }}
            sx={{
              background: 'linear-gradient(135deg, #8b5cf6 0%, #a855f7 100%)',
              color: 'white',
              px: 3,
              py: 1,
              borderRadius: '25px',
              fontWeight: 'bold',
              textTransform: 'none',
              boxShadow: '0 4px 15px rgba(139,92,246,0.4)',
              '&:hover': {
                background: 'linear-gradient(135deg, #7c3aed 0%, #9333ea 100%)',
                boxShadow: '0 6px 20px rgba(139,92,246,0.6)',
                transform: 'translateY(-2px)'
              }
            }}
          >
            关闭
          </GlowButton>
        </DialogActions>
      </Dialog>

      {/* 编辑课程对话框 */}
      <Dialog
        open={editCourseDialogOpen}
        onClose={() => {
          setEditCourseDialogOpen(false);
          setSelectedCourse(null);
          setEditingCourse(null);
        }}
        maxWidth="md"
        fullWidth
        scroll="body"
        PaperProps={{
          sx: {
            background: 'rgba(15, 23, 42, 0.95)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(59, 130, 246, 0.2)',
          }
        }}
      >
        <DialogTitle sx={{
          background: 'linear-gradient(45deg, #3B82F6 30%, #06B6D4 90%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          fontWeight: 'bold',
          fontSize: '24px',
          textAlign: 'center',
          borderBottom: '1px solid rgba(59, 130, 246, 0.2)',
          pb: 2,
          mb: 3
        }}>
          <Edit sx={{ mr: 1, verticalAlign: 'middle', color: '#3B82F6' }} />
          编辑课程
        </DialogTitle>
        <DialogContent sx={{ pt: 4 }}>
          {editingCourse && (
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="课程标题"
                  value={editingCourse.title || ''}
                  onChange={(e) => {
                    // 限制最大长度为100个字符
                    const value = e.target.value.slice(0, 100);
                    handleEditCourseFieldChange('title', value);
                  }}
                  placeholder="请输入课程标题"
                  inputProps={{
                    maxLength: 100,
                  }}
                  sx={{ mb: 2, mt: 1 }}
                  InputProps={{
                    sx: {
                      background: 'rgba(59, 130, 246, 0.1)',
                      '& .MuiOutlinedInput-root': {
                        '& fieldset': {
                          borderColor: 'rgba(59, 130, 246, 0.3)',
                        },
                        '&:hover fieldset': {
                          borderColor: 'rgba(59, 130, 246, 0.5)',
                        },
                        '&.Mui-focused fieldset': {
                          borderColor: '#3B82F6',
                        },
                      },
                    },
                  }}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth sx={{ mb: 2, mt: 1 }}>
                  <InputLabel sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>学科</InputLabel>
                  <Select
                    value={editingCourse.subject || ''}
                    onChange={(e) => handleEditCourseFieldChange('subject', e.target.value)}
                    label="学科"
                    sx={{
                      background: 'rgba(59, 130, 246, 0.1)',
                      '& .MuiOutlinedInput-notchedOutline': {
                        borderColor: 'rgba(59, 130, 246, 0.3)',
                      },
                      '&:hover .MuiOutlinedInput-notchedOutline': {
                        borderColor: 'rgba(59, 130, 246, 0.5)',
                      },
                      '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                        borderColor: '#3B82F6',
                      },
                    }}
                  >
                    <MenuItem value="数学">数学</MenuItem>
                    <MenuItem value="语文">语文</MenuItem>
                    <MenuItem value="英语">英语</MenuItem>
                    <MenuItem value="物理">物理</MenuItem>
                    <MenuItem value="化学">化学</MenuItem>
                    <MenuItem value="生物">生物</MenuItem>
                    <MenuItem value="历史">历史</MenuItem>
                    <MenuItem value="地理">地理</MenuItem>
                    <MenuItem value="政治">政治</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth sx={{ mb: 2, mt: 1 }}>
                  <InputLabel sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>年级</InputLabel>
                  <Select
                    value={editingCourse.grade || ''}
                    onChange={(e) => handleEditCourseFieldChange('grade', e.target.value)}
                    label="年级"
                    sx={{
                      background: 'rgba(59, 130, 246, 0.1)',
                      '& .MuiOutlinedInput-notchedOutline': {
                        borderColor: 'rgba(59, 130, 246, 0.3)',
                      },
                      '&:hover .MuiOutlinedInput-notchedOutline': {
                        borderColor: 'rgba(59, 130, 246, 0.5)',
                      },
                      '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                        borderColor: '#3B82F6',
                      },
                    }}
                  >
                    <MenuItem value="一年级">一年级</MenuItem>
                    <MenuItem value="二年级">二年级</MenuItem>
                    <MenuItem value="三年级">三年级</MenuItem>
                    <MenuItem value="四年级">四年级</MenuItem>
                    <MenuItem value="五年级">五年级</MenuItem>
                    <MenuItem value="六年级">六年级</MenuItem>
                    <MenuItem value="初一">初一</MenuItem>
                    <MenuItem value="初二">初二</MenuItem>
                    <MenuItem value="初三">初三</MenuItem>
                    <MenuItem value="高一">高一</MenuItem>
                    <MenuItem value="高二">高二</MenuItem>
                    <MenuItem value="高三">高三</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth sx={{ mb: 2, mt: 1 }}>
                  <InputLabel sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>难度等级</InputLabel>
                  <Select
                    value={editingCourse?.difficulty_level || '中等'}
                    onChange={(e) => handleEditCourseFieldChange('difficulty_level', e.target.value)}
                    label="难度等级"
                    sx={{
                      background: 'rgba(59, 130, 246, 0.1)',
                      '& .MuiOutlinedInput-notchedOutline': {
                        borderColor: 'rgba(59, 130, 246, 0.3)',
                      },
                      '&:hover .MuiOutlinedInput-notchedOutline': {
                        borderColor: 'rgba(59, 130, 246, 0.5)',
                      },
                      '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                        borderColor: '#3B82F6',
                      },
                    }}
                  >
                    <MenuItem value="简单">简单</MenuItem>
                    <MenuItem value="中等">中等</MenuItem>
                    <MenuItem value="困难">困难</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  type="number"
                  label="课程时长"
                  value={editingCourse.duration || ''}
                  onChange={(e) => {
                    // 只允许输入整数，过滤掉非数字字符和小数点
                    let value = e.target.value.replace(/[^\d]/g, '');
                    // 限制最大值为10000
                    if (value && parseInt(value) > 10000) {
                      value = '10000';
                    }
                    handleEditCourseFieldChange('duration', value);
                  }}
                  placeholder="例：45分钟"
                  inputProps={{
                    min: 0,
                    max: 10000,
                    step: 1,
                  }}
                  sx={{ mb: 2, mt: 1 }}
                  InputProps={{
                    startAdornment: <AccessTime sx={{ mr: 1, color: '#3B82F6' }} />,
                    sx: {
                      background: 'rgba(59, 130, 246, 0.1)',
                      '& .MuiOutlinedInput-root': {
                        '& fieldset': {
                          borderColor: 'rgba(59, 130, 246, 0.3)',
                        },
                        '&:hover fieldset': {
                          borderColor: 'rgba(59, 130, 246, 0.5)',
                        },
                        '&.Mui-focused fieldset': {
                          borderColor: '#3B82F6',
                        },
                      },
                    },
                  }}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth sx={{ mb: 2, mt: 1 }}>
                  <InputLabel sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>课程状态</InputLabel>
                  <Select
                    value={editingCourse.status || '草稿'}
                    onChange={(e) => handleEditCourseFieldChange('status', e.target.value)}
                    label="课程状态"
                    sx={{
                      background: 'rgba(59, 130, 246, 0.1)',
                      '& .MuiOutlinedInput-notchedOutline': {
                        borderColor: 'rgba(59, 130, 246, 0.3)',
                      },
                      '&:hover .MuiOutlinedInput-notchedOutline': {
                        borderColor: 'rgba(59, 130, 246, 0.5)',
                      },
                      '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                        borderColor: '#3B82F6',
                      },
                    }}
                  >
                    <MenuItem value="草稿">草稿</MenuItem>
                    <MenuItem value="已发布">已发布</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  multiline
                  rows={4}
                  label="课程描述"
                  value={editingCourse.description || ''}
                  onChange={(e) => {
                    // 限制最大长度为1000个字符
                    const value = e.target.value.slice(0, 1000);
                    handleEditCourseFieldChange('description', value);
                  }}
                  placeholder="请详细描述课程内容、教学目标、课程特色等..."
                  inputProps={{
                    maxLength: 1000,
                  }}
                  sx={{ mb: 2, mt: 1 }}
                  InputProps={{
                    startAdornment: <Book sx={{ mr: 1, mt: 1, color: '#3B82F6', alignSelf: 'flex-start' }} />,
                    sx: {
                      background: 'rgba(59, 130, 246, 0.1)',
                      '& .MuiOutlinedInput-root': {
                        '& fieldset': {
                          borderColor: 'rgba(59, 130, 246, 0.3)',
                        },
                        '&:hover fieldset': {
                          borderColor: 'rgba(59, 130, 246, 0.5)',
                        },
                        '&.Mui-focused fieldset': {
                          borderColor: '#3B82F6',
                        },
                      },
                    },
                  }}
                />
              </Grid>
            </Grid>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button
            onClick={() => {
              setEditCourseDialogOpen(false);
              setSelectedCourse(null);
              setEditingCourse(null);
            }}
            sx={{
              color: 'text.secondary',
              '&:hover': {
                background: 'rgba(59, 130, 246, 0.1)',
              }
            }}
          >
            取消
          </Button>
          <GlowButton
            onClick={handleSaveCourse}
            disabled={!editingCourse || !editingCourse.title || !editingCourse.subject || !editingCourse.grade}
            sx={{
              minWidth: 120,
              opacity: (!editingCourse || !editingCourse.title || !editingCourse.subject || !editingCourse.grade) ? 0.5 : 1,
              background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
              color: 'white',
              px: 3,
              py: 1,
              borderRadius: '25px',
              fontWeight: 'bold',
              textTransform: 'none',
              boxShadow: '0 4px 15px rgba(59,130,246,0.4)',
              '&:hover': {
                background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
                boxShadow: '0 6px 20px rgba(59,130,246,0.6)',
                transform: 'translateY(-2px)'
              }
            }}
          >
            <Save sx={{ mr: 1 }} />
            保存修改
          </GlowButton>
        </DialogActions>
      </Dialog>

      {/* 删除确认对话框 */}
      <Dialog
        open={deleteConfirmDialogOpen}
        onClose={() => {
          setDeleteConfirmDialogOpen(false);
          setSelectedCourse(null);
        }}
        maxWidth="sm"
        scroll="body"
        PaperProps={{
          sx: {
            background: 'rgba(15, 23, 42, 0.95)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(239, 68, 68, 0.2)',
          }
        }}
      >
        <DialogTitle sx={{
          background: 'linear-gradient(45deg, #EF4444 30%, #DC2626 90%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          fontWeight: 'bold',
          fontSize: '24px',
          textAlign: 'center',
          borderBottom: '1px solid rgba(239, 68, 68, 0.2)',
          pb: 2,
          mb: 3,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <ErrorIcon sx={{ mr: 1, verticalAlign: 'middle', color: '#EF4444' }} />
          确认删除
        </DialogTitle>
        <DialogContent sx={{ pt: 4 }}>
          {selectedCourse && (
            <Box>
              <DialogContentText sx={{ mb: 2, textAlign: 'center', fontSize: '1rem', color: 'rgba(255, 255, 255, 0.9)' }}>
                确定要删除课程 <strong style={{ color: '#f87171' }}>"{selectedCourse.title}"</strong> 吗？
              </DialogContentText>
              <Alert 
                severity="warning" 
                sx={{ 
                  mt: 2,
                  backgroundColor: 'rgba(245, 158, 11, 0.1)',
                  border: '1px solid rgba(245, 158, 11, 0.3)',
                  color: 'rgba(255, 255, 255, 0.9)',
                  '& .MuiAlert-icon': {
                    color: '#fbbf24'
                  }
                }}
              >
                此操作不可撤销，删除后课程数据将无法恢复。
              </Alert>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3, justifyContent: 'center', gap: 2 }}>
          <Button
            onClick={() => {
              setDeleteConfirmDialogOpen(false);
              setSelectedCourse(null);
            }}
            sx={{
              color: 'rgba(255, 255, 255, 0.7)',
              px: 3,
              py: 1,
              borderRadius: '25px',
              textTransform: 'none',
              fontWeight: 'bold',
              '&:hover': {
                backgroundColor: 'rgba(107, 114, 128, 0.2)'
              }
            }}
          >
            取消
          </Button>
          <GlowButton
            onClick={confirmDeleteCourse}
            sx={{
              background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
              color: 'white',
              px: 3,
              py: 1,
              borderRadius: '25px',
              fontWeight: 'bold',
              textTransform: 'none',
              boxShadow: '0 4px 15px rgba(239,68,68,0.4)',
              '&:hover': {
                background: 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)',
                boxShadow: '0 6px 20px rgba(239,68,68,0.6)',
                transform: 'translateY(-2px)'
              }
            }}
          >
            确认删除
          </GlowButton>
        </DialogActions>
      </Dialog>

      {/* 浏览课程对话框 */}
      <Dialog
        open={browseCourseDialogOpen}
        onClose={() => setBrowseCourseDialogOpen(false)}
        maxWidth="lg"
        fullWidth
        PaperProps={{
          sx: {
            background: 'linear-gradient(135deg, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.9) 100%)',
            backdropFilter: 'blur(10px)',
            borderRadius: '20px',
            border: '1px solid rgba(139,92,246,0.2)',
            boxShadow: '0 20px 40px rgba(139,92,246,0.1)',
          }
        }}
      >
        <DialogTitle sx={{
          textAlign: 'center',
          color: '#8b5cf6',
          fontWeight: 'bold',
          fontSize: '1.5rem',
          pb: 2
        }}>
          <Book sx={{ mr: 1, verticalAlign: 'middle' }} />
          浏览课程
        </DialogTitle>

        <DialogContent>
          {/* 搜索和排序栏 */}
          <Box sx={{
            display: 'flex',
            gap: 2,
            mb: 3,
            flexWrap: 'wrap'
          }}>
            <TextField
              size="small"
              label="搜索课程"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              sx={{ flex: 1, minWidth: 200 }}
            />
            <FormControl size="small" sx={{ minWidth: 120 }}>
              <InputLabel>学科</InputLabel>
              <Select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                label="学科"
              >
                <MenuItem value="全部">全部学科</MenuItem>
                <MenuItem value="数学">数学</MenuItem>
                <MenuItem value="语文">语文</MenuItem>
                <MenuItem value="英语">英语</MenuItem>
                <MenuItem value="物理">物理</MenuItem>
                <MenuItem value="化学">化学</MenuItem>
              </Select>
            </FormControl>
          </Box>

          {/* 课程网格展示 */}
          <Grid container spacing={3}>
            {filteredCourses.map((course) => (
              <Grid item xs={12} sm={6} md={4} key={course.id}>
                <Box
                  sx={{
                    height: '100%',
                    background: 'linear-gradient(135deg, rgba(139,92,246,0.05) 0%, rgba(139,92,246,0.02) 100%)',
                    border: '1px solid rgba(139,92,246,0.1)',
                    borderRadius: '16px',
                    transition: 'all 0.3s ease',
                    cursor: 'pointer',
                    '&:hover': {
                      transform: 'translateY(-8px)',
                      boxShadow: '0 20px 40px rgba(139,92,246,0.2)',
                      border: '1px solid rgba(139,92,246,0.4)',
                    }
                  }}
                  onClick={() => handleViewCourse(course.id)}
                >
                  <CardContent sx={{ p: 3 }}>
                    <Box sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      mb: 2
                    }}>
                      <Typography variant="h6" sx={{
                        color: '#374151',
                        fontWeight: 'bold',
                        lineHeight: 1.2,
                        flex: 1
                      }}>
                        {course.title}
                      </Typography>
                      <TrendingUp
                        sx={{
                          color: course.status === '已发布' ? '#10b981' : '#f59e0b',
                          fontSize: 20
                        }}
                      />
                    </Box>

                    <Box sx={{ display: 'flex', gap: 1, mb: 2, flexWrap: 'wrap' }}>
                      <Box sx={{
                        px: 1,
                        py: 0.5,
                        borderRadius: 1,
                        backgroundColor: 'rgba(59,130,246,0.1)',
                        color: '#3b82f6',
                        fontSize: '0.75rem',
                        fontWeight: 'bold'
                      }}>
                        {course.subject}
                      </Box>
                      <Box sx={{
                        px: 1,
                        py: 0.5,
                        borderRadius: 1,
                        backgroundColor: 'rgba(16,185,129,0.1)',
                        color: '#10b981',
                        fontSize: '0.75rem',
                        fontWeight: 'bold'
                      }}>
                        {course.grade}
                      </Box>
                    </Box>

                    <Box sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      mb: 2
                    }}>
                      <Box sx={{
                        px: 1,
                        py: 0.5,
                        borderRadius: 1,
                        backgroundColor: (course.difficulty_level || course.difficulty || '中等') === '简单' ? 'rgba(34,197,94,0.1)' :
                          (course.difficulty_level || course.difficulty || '中等') === '中等' ? 'rgba(245,158,11,0.1)' : 'rgba(239,68,68,0.1)',
                        color: (course.difficulty_level || course.difficulty || '中等') === '简单' ? '#22c55e' :
                          (course.difficulty_level || course.difficulty || '中等') === '中等' ? '#f59e0b' : '#ef4444',
                        fontSize: '0.75rem',
                        fontWeight: 'bold'
                      }}>
                        {course.difficulty_level || course.difficulty || '中等'}
                      </Box>
                      <Box sx={{
                        px: 1,
                        py: 0.5,
                        borderRadius: 1,
                        backgroundColor: course.status === '已发布' ? 'rgba(34,197,94,0.1)' : 'rgba(245,158,11,0.1)',
                        color: course.status === '已发布' ? '#22c55e' : '#f59e0b',
                        fontSize: '0.75rem',
                        fontWeight: 'bold'
                      }}>
                        {course.status}
                      </Box>
                    </Box>

                    <Box sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      color: '#6b7280',
                      fontSize: '0.875rem',
                      mb: 2
                    }}>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <AccessTime sx={{ fontSize: 16, mr: 0.5 }} />
                        {course.duration}
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Group sx={{ fontSize: 16, mr: 0.5 }} />
                        {course.students}
                      </Box>
                    </Box>

                    <Box sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      pt: 1,
                      borderTop: '1px solid rgba(139,92,246,0.1)'
                    }}>
                      <Typography variant="caption" sx={{ color: '#9ca3af' }}>
                        创建于 {course.createDate}
                      </Typography>
                      <Box sx={{ display: 'flex', gap: 0.5 }}>
                        <Button
                          size="small"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleViewCourse(course.id);
                          }}
                          sx={{
                            color: '#8b5cf6',
                            minWidth: 'auto',
                            '&:hover': {
                              backgroundColor: 'rgba(139,92,246,0.1)',
                            }
                          }}
                        >
                          查看
                        </Button>
                        <Button
                          size="small"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleEditCourse(course.id);
                          }}
                          sx={{
                            color: '#3b82f6',
                            minWidth: 'auto',
                            '&:hover': {
                              backgroundColor: 'rgba(59,130,246,0.1)',
                            }
                          }}
                        >
                          编辑
                        </Button>
                      </Box>
                    </Box>
                  </CardContent>
                </Box>
              </Grid>
            ))}
          </Grid>

          {filteredCourses.length === 0 && (
            <Box sx={{
              textAlign: 'center',
              py: 4,
              color: '#6b7280'
            }}>
              <Typography variant="h6">暂无课程</Typography>
              <Typography variant="body2">
                {searchTerm || statusFilter !== '全部' ? '没有找到符合条件的课程' : '您还没有创建任何课程'}
              </Typography>
            </Box>
          )}
        </DialogContent>

        <DialogActions sx={{ p: 3, pt: 1 }}>
          <GlowButton
            onClick={() => setBrowseCourseDialogOpen(false)}
            sx={{
              background: 'linear-gradient(135deg, #8b5cf6 0%, #a855f7 100%)',
              color: 'white',
              px: 3,
              py: 1,
              borderRadius: '25px',
              fontWeight: 'bold',
              textTransform: 'none',
              boxShadow: '0 4px 15px rgba(139,92,246,0.4)',
              '&:hover': {
                background: 'linear-gradient(135deg, #7c3aed 0%, #9333ea 100%)',
                boxShadow: '0 6px 20px rgba(139,92,246,0.6)',
                transform: 'translateY(-2px)'
              }
            }}
          >
            关闭
          </GlowButton>
        </DialogActions>
      </Dialog>

      {/* 学生管理对话框 */}
      <Dialog open={studentDialogOpen} onClose={handleCloseStudentDialog} maxWidth="lg" fullWidth>
        <DialogTitle sx={{
          background: 'linear-gradient(135deg, #8b5cf6 0%, #a855f7 100%)',
          color: 'white',
          fontWeight: 'bold'
        }}>
          学生管理中心
        </DialogTitle>
        <DialogContent sx={{ 
          p: 4, 
          pt: 6, 
          maxHeight: '80vh', 
          overflowY: 'auto',
          // 隐藏滚动条但保持滚动功能
          '&::-webkit-scrollbar': {
            display: 'none', // 隐藏 WebKit 浏览器的滚动条
          },
          scrollbarWidth: 'none', // 隐藏 Firefox 的滚动条
          msOverflowStyle: 'none', // 隐藏 IE/Edge 的滚动条
        }}>
          {/* 搜索和过滤栏 */}
          <Box sx={{ mb: 4, minHeight: '100px', mt: 3 }}>
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="搜索学生姓名或科目"
                  variant="outlined"
                  size="medium"
                  value={studentSearchTerm}
                  onChange={(e) => setStudentSearchTerm(e.target.value)}
                  placeholder="输入学生姓名或科目名称..."
                  InputProps={{
                    startAdornment: <Group sx={{ mr: 1, color: 'text.secondary' }} />,
                    sx: {
                      fontSize: '14px',
                      '& .MuiInputBase-input': {
                        padding: '12px 14px'
                      }
                    }
                  }}
                  InputLabelProps={{
                    sx: {
                      fontSize: '14px',
                      '&.Mui-focused': {
                        color: '#8b5cf6'
                      }
                    }
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth size="medium">
                  <InputLabel sx={{
                    fontSize: '14px',
                    '&.Mui-focused': {
                      color: '#8b5cf6'
                    }
                  }}>班级筛选</InputLabel>
                  <Select
                    value={studentGradeFilter}
                    onChange={(e) => setStudentGradeFilter(e.target.value)}
                    label="班级筛选"
                    sx={{
                      fontSize: '16px',
                      '& .MuiSelect-select': {
                        padding: '12px 14px'
                      }
                    }}
                  >
                    <MenuItem value="全部" sx={{ fontSize: '14px' }}>全部班级</MenuItem>
                    <MenuItem value="高三(10)班" sx={{ fontSize: '14px' }}>高三(10)班</MenuItem>
                    <MenuItem value="高三(20)班" sx={{ fontSize: '14px' }}>高三(20)班</MenuItem>
                    <MenuItem value="高三(23)班" sx={{ fontSize: '14px' }}>高三(23)班</MenuItem>
                    <MenuItem value="高三(25)班" sx={{ fontSize: '14px' }}>高三(25)班</MenuItem>
                    <MenuItem value="高三(26)班" sx={{ fontSize: '14px' }}>高三(26)班</MenuItem>
                    <MenuItem value="高三(27)班" sx={{ fontSize: '14px' }}>高三(27)班</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </Grid>

            {/* 筛选结果显示 */}
            {(studentSearchTerm || studentGradeFilter !== '全部') && (
              <Box sx={{ mt: 2, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                <Typography variant="body2" color="text.secondary">
                  筛选结果：
                </Typography>
                {studentSearchTerm && (
                  <Box sx={{
                    px: 2,
                    py: 0.5,
                    borderRadius: 2,
                    backgroundColor: 'rgba(139,92,246,0.1)',
                    color: '#8b5cf6',
                    fontSize: '12px',
                    fontWeight: 'bold'
                  }}>
                    搜索: {studentSearchTerm}
                  </Box>
                )}
                {studentGradeFilter !== '全部' && (
                  <Box sx={{
                    px: 2,
                    py: 0.5,
                    borderRadius: 2,
                    backgroundColor: 'rgba(59,130,246,0.1)',
                    color: '#3b82f6',
                    fontSize: '12px',
                    fontWeight: 'bold'
                  }}>
                    班级: {studentGradeFilter}
                  </Box>
                )}
                <Button
                  size="small"
                  onClick={() => {
                    setStudentSearchTerm('');
                    setStudentGradeFilter('全部');
                  }}
                  sx={{
                    color: '#6b7280',
                    fontSize: '12px',
                    textTransform: 'none',
                    minWidth: 'auto'
                  }}
                >
                  清除筛选
                </Button>
              </Box>
            )}
          </Box>

          {/* 学生列表 */}
          <Grid container spacing={3}>
            {paginatedStudents.map((student) => (
              <Grid item xs={12} md={6} lg={4} key={student.id}>
                <Box
                  sx={{
                    background: 'linear-gradient(135deg, rgba(139,92,246,0.1) 0%, rgba(168,85,247,0.05) 100%)',
                    border: '1px solid rgba(139,92,246,0.2)',
                    borderRadius: 3,
                    p: 3,
                    transition: 'all 0.3s ease',
                    cursor: 'pointer',
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      boxShadow: '0 10px 25px rgba(139,92,246,0.15)',
                      border: '1px solid rgba(139,92,246,0.4)',
                    }
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Avatar
                      sx={{
                        width: 50,
                        height: 50,
                        bgcolor: 'secondary.main',
                        mr: 2,
                        fontWeight: 'bold'
                      }}
                    >
                      {student.name.charAt(0)}
                    </Avatar>
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 0.5 }}>
                        {student.name}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {student.grade} • {student.subject}
                      </Typography>
                    </Box>
                  </Box>

                  <Box sx={{ mb: 2 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2" color="text.secondary">学习进度</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
                        {student.progress}%
                      </Typography>
                    </Box>
                    <Box sx={{
                      height: 8,
                      backgroundColor: 'rgba(139,92,246,0.1)',
                      borderRadius: 4,
                      overflow: 'hidden'
                    }}>
                      <Box sx={{
                        width: `${student.progress}%`,
                        height: '100%',
                        background: 'linear-gradient(90deg, #8b5cf6 0%, #a855f7 100%)',
                        borderRadius: 4,
                        transition: 'width 0.3s ease'
                      }} />
                    </Box>
                  </Box>

                  <Box sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    pt: 2,
                    borderTop: '1px solid rgba(139,92,246,0.1)'
                  }}>
                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                      最后活跃: {student.lastActive}
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <Button
                        size="small"
                        sx={{
                          color: '#8b5cf6',
                          minWidth: 'auto',
                          '&:hover': {
                            backgroundColor: 'rgba(139,92,246,0.1)',
                          }
                        }}
                        onClick={() => {
                          setSelectedStudentForAction(student);
                          setViewStudentDialogOpen(true);
                        }}
                      >
                        查看
                      </Button>
                      <Button
                        size="small"
                        sx={{
                          color: '#3b82f6',
                          minWidth: 'auto',
                          '&:hover': {
                            backgroundColor: 'rgba(59,130,246,0.1)',
                          }
                        }}
                        onClick={() => {
                          setSelectedStudentForAction(student);
                          setMessageContent('');
                          setMessageStudentDialogOpen(true);
                        }}
                      >
                        消息
                      </Button>
                    </Box>
                  </Box>
                </Box>
              </Grid>
            ))}
          </Grid>

          {/* 学生列表分页组件 */}
          {!isLoadingStudents && filteredStudents.length > 0 && (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', mt: 4, gap: 2 }}>
              <Typography variant="body2" color="text.secondary">
                共 {filteredStudents.length} 条数据，第 {studentPage} / {studentTotalPages} 页
              </Typography>
              <Pagination
                count={studentTotalPages}
                page={studentPage}
                onChange={handleStudentPageChange}
                color="primary"
                sx={{
                  '& .MuiPaginationItem-root': {
                    color: '#8b5cf6',
                    '&.Mui-selected': {
                      background: 'linear-gradient(135deg, #8b5cf6 0%, #a855f7 100%)',
                      color: 'white',
                      '&:hover': {
                        background: 'linear-gradient(135deg, #7c3aed 0%, #9333ea 100%)',
                      },
                    },
                    '&:hover': {
                      background: 'rgba(139, 92, 246, 0.1)',
                    },
                  },
                }}
              />
            </Box>
          )}

          {filteredStudents.length === 0 && (
            <Box sx={{
              textAlign: 'center',
              py: 4,
              color: 'text.secondary'
            }}>
              <Typography variant="h6" sx={{ mb: 1 }}>暂无学生</Typography>
              <Typography variant="body2">
                {studentSearchTerm || studentGradeFilter !== '全部' ? '没有找到符合条件的学生' : '暂无学生数据'}
              </Typography>
            </Box>
          )}
        </DialogContent>

        <DialogActions sx={{ p: 3, pt: 1 }}>
          <GlowButton
            onClick={handleCloseStudentDialog}
            sx={{
              background: 'linear-gradient(135deg, #8b5cf6 0%, #a855f7 100%)',
              color: 'white',
              px: 3,
              py: 1,
              borderRadius: '25px',
              fontWeight: 'bold',
              textTransform: 'none',
              boxShadow: '0 4px 15px rgba(139,92,246,0.4)',
              '&:hover': {
                background: 'linear-gradient(135deg, #7c3aed 0%, #9333ea 100%)',
                boxShadow: '0 6px 20px rgba(139,92,246,0.6)',
                transform: 'translateY(-2px)'
              }
            }}
          >
            关闭
          </GlowButton>
        </DialogActions>
      </Dialog>

      {/* 查看学生详情对话框 */}
      <Dialog 
        open={viewStudentDialogOpen} 
        onClose={() => {
          setViewStudentDialogOpen(false);
          setSelectedStudentForAction(null);
        }} 
        maxWidth="md" 
        fullWidth
      >
        <DialogTitle sx={{
          background: 'linear-gradient(135deg, #8b5cf6 0%, #a855f7 100%)',
          color: 'white',
          fontWeight: 'bold',
          display: 'flex',
          alignItems: 'center',
          gap: 1
        }}>
          <Visibility sx={{ fontSize: '24px' }} />
          学生详细信息
        </DialogTitle>
        <DialogContent sx={{ 
          p: 4, 
          pt: 4,
          maxHeight: '70vh', 
          overflowY: 'auto',
          '&::-webkit-scrollbar': {
            display: 'none',
          },
          scrollbarWidth: 'none',
          msOverflowStyle: 'none',
        }}>
          {selectedStudentForAction && (
            <Grid container spacing={3} sx={{ mt: 1 }}>
              <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'center' }}>
                <Avatar
                  sx={{
                    width: 100,
                    height: 100,
                    bgcolor: 'secondary.main',
                    fontSize: '2.5rem',
                    fontWeight: 'bold',
                    background: 'linear-gradient(135deg, #8b5cf6 0%, #a855f7 100%)',
                  }}
                >
                  {selectedStudentForAction.name.charAt(0)}
                </Avatar>
              </Grid>
              <Grid item xs={12} md={6}>
                <Box sx={{
                  p: 2,
                  borderRadius: 2,
                  background: 'rgba(139,92,246,0.05)',
                  border: '1px solid rgba(139,92,246,0.2)'
                }}>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                    姓名
                  </Typography>
                  <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                    {selectedStudentForAction.name}
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} md={6}>
                <Box sx={{
                  p: 2,
                  borderRadius: 2,
                  background: 'rgba(139,92,246,0.05)',
                  border: '1px solid rgba(139,92,246,0.2)'
                }}>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                    年级班级
                  </Typography>
                  <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                    {selectedStudentForAction.grade}
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} md={6}>
                <Box sx={{
                  p: 2,
                  borderRadius: 2,
                  background: 'rgba(139,92,246,0.05)',
                  border: '1px solid rgba(139,92,246,0.2)'
                }}>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                    科目
                  </Typography>
                  <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                    {selectedStudentForAction.subject}
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} md={6}>
                <Box sx={{
                  p: 2,
                  borderRadius: 2,
                  background: 'rgba(139,92,246,0.05)',
                  border: '1px solid rgba(139,92,246,0.2)'
                }}>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                    学习进度
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Box sx={{
                      flex: 1,
                      height: 10,
                      backgroundColor: 'rgba(139,92,246,0.1)',
                      borderRadius: 5,
                      overflow: 'hidden'
                    }}>
                      <Box sx={{
                        width: `${selectedStudentForAction.progress}%`,
                        height: '100%',
                        background: 'linear-gradient(90deg, #8b5cf6 0%, #a855f7 100%)',
                        borderRadius: 5,
                        transition: 'width 0.3s ease'
                      }} />
                    </Box>
                    <Typography variant="h6" sx={{ fontWeight: 'bold', color: 'primary.main', minWidth: 50 }}>
                      {selectedStudentForAction.progress}%
                    </Typography>
                  </Box>
                </Box>
              </Grid>
              <Grid item xs={12} md={6}>
                <Box sx={{
                  p: 2,
                  borderRadius: 2,
                  background: 'rgba(139,92,246,0.05)',
                  border: '1px solid rgba(139,92,246,0.2)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1
                }}>
                  <Email sx={{ color: '#8b5cf6' }} />
                  <Box>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                      邮箱
                    </Typography>
                    <Typography variant="body1" sx={{ fontWeight: 500 }}>
                      {selectedStudentForAction.email || '未设置'}
                    </Typography>
                  </Box>
                </Box>
              </Grid>
              <Grid item xs={12} md={6}>
                <Box sx={{
                  p: 2,
                  borderRadius: 2,
                  background: 'rgba(139,92,246,0.05)',
                  border: '1px solid rgba(139,92,246,0.2)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1
                }}>
                  <Phone sx={{ color: '#8b5cf6' }} />
                  <Box>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                      电话
                    </Typography>
                    <Typography variant="body1" sx={{ fontWeight: 500 }}>
                      {selectedStudentForAction.phone || '未设置'}
                    </Typography>
                  </Box>
                </Box>
              </Grid>
              <Grid item xs={12}>
                <Box sx={{
                  p: 2,
                  borderRadius: 2,
                  background: 'rgba(139,92,246,0.05)',
                  border: '1px solid rgba(139,92,246,0.2)'
                }}>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                    最后活跃时间
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 500 }}>
                    {selectedStudentForAction.lastActive || '暂无记录'}
                  </Typography>
                </Box>
              </Grid>
            </Grid>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 1 }}>
          <GlowButton
            onClick={() => {
              setViewStudentDialogOpen(false);
              setSelectedStudentForAction(null);
            }}
            sx={{
              background: 'linear-gradient(135deg, #8b5cf6 0%, #a855f7 100%)',
              color: 'white',
              px: 3,
              py: 1,
              borderRadius: '25px',
              fontWeight: 'bold',
              textTransform: 'none',
              boxShadow: '0 4px 15px rgba(139,92,246,0.4)',
              '&:hover': {
                background: 'linear-gradient(135deg, #7c3aed 0%, #9333ea 100%)',
                boxShadow: '0 6px 20px rgba(139,92,246,0.6)',
                transform: 'translateY(-2px)'
              }
            }}
          >
            关闭
          </GlowButton>
        </DialogActions>
      </Dialog>

      {/* 发送消息对话框 */}
      <Dialog 
        open={messageStudentDialogOpen} 
        onClose={() => {
          setMessageStudentDialogOpen(false);
          setSelectedStudentForAction(null);
          setMessageContent('');
        }} 
        maxWidth="sm" 
        fullWidth
      >
        <DialogTitle sx={{
          background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
          color: 'white',
          fontWeight: 'bold',
          display: 'flex',
          alignItems: 'center',
          gap: 1
        }}>
          <Send sx={{ fontSize: '24px' }} />
          发送消息
        </DialogTitle>
        <DialogContent sx={{ 
          p: 4, 
          pt: 4,
        }}>
          {selectedStudentForAction && (
            <Box>
              <Box sx={{ mb: 3, p: 2, borderRadius: 2, background: 'rgba(59,130,246,0.05)', border: '1px solid rgba(59,130,246,0.2)' }}>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                  发送给
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Avatar
                    sx={{
                      width: 40,
                      height: 40,
                      bgcolor: 'primary.main',
                      background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
                    }}
                  >
                    {selectedStudentForAction.name.charAt(0)}
                  </Avatar>
                  <Box>
                    <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                      {selectedStudentForAction.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {selectedStudentForAction.grade} • {selectedStudentForAction.subject}
                    </Typography>
                  </Box>
                </Box>
              </Box>
              <TextField
                fullWidth
                multiline
                rows={6}
                label="消息内容"
                value={messageContent}
                onChange={(e) => setMessageContent(e.target.value)}
                placeholder="请输入要发送的消息内容..."
                sx={{
                  '& .MuiOutlinedInput-root': {
                    '& fieldset': {
                      borderColor: 'rgba(59,130,246,0.3)',
                    },
                    '&:hover fieldset': {
                      borderColor: 'rgba(59,130,246,0.5)',
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: '#3b82f6',
                    },
                  },
                }}
              />
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 1 }}>
          <Button
            onClick={() => {
              setMessageStudentDialogOpen(false);
              setSelectedStudentForAction(null);
              setMessageContent('');
            }}
            sx={{
              color: 'text.secondary',
              textTransform: 'none',
            }}
          >
            取消
          </Button>
          <GlowButton
            onClick={() => {
              // 这里可以添加发送消息的逻辑
              console.log(`发送消息给 ${selectedStudentForAction?.name}: ${messageContent}`);
              setMessageStudentDialogOpen(false);
              setSelectedStudentForAction(null);
              setMessageContent('');
            }}
            disabled={!messageContent.trim()}
            sx={{
              background: messageContent.trim() 
                ? 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)' 
                : 'rgba(59,130,246,0.3)',
              color: 'white',
              px: 3,
              py: 1,
              borderRadius: '25px',
              fontWeight: 'bold',
              textTransform: 'none',
              boxShadow: messageContent.trim() ? '0 4px 15px rgba(59,130,246,0.4)' : 'none',
              '&:hover': {
                background: messageContent.trim() 
                  ? 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)' 
                  : 'rgba(59,130,246,0.3)',
                boxShadow: messageContent.trim() ? '0 6px 20px rgba(59,130,246,0.6)' : 'none',
                transform: messageContent.trim() ? 'translateY(-2px)' : 'none',
              },
              '&:disabled': {
                background: 'rgba(59,130,246,0.3)',
                color: 'rgba(255,255,255,0.5)',
              }
            }}
          >
            <Send sx={{ mr: 1, fontSize: '18px' }} />
            发送
          </GlowButton>
        </DialogActions>
      </Dialog>

      {/* 考试操作对话框 */}
      <Dialog open={examDialogOpen} onClose={() => setExamDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>考试管理</DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ mb: 3 }}>
            请选择您要进行的操作
          </DialogContentText>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={4}>
              <GlowButton
                fullWidth
                startIcon={<Create />}
                sx={{
                  background: 'primary.main',
                  py: 2,
                  '&:hover': {
                    background: 'primary.dark',
                  }
                }}
                onClick={() => handleExamAction('create')}
              >
                创建考试
              </GlowButton>
            </Grid>
            <Grid item xs={12} sm={4}>
              <GlowButton
                fullWidth
                startIcon={<Edit />}
                sx={{
                  background: 'secondary.main',
                  py: 2,
                  '&:hover': {
                    background: 'secondary.dark',
                  }
                }}
                onClick={() => handleExamAction('manage')}
              >
                管理考试
              </GlowButton>
            </Grid>
            <Grid item xs={12} sm={4}>
              <GlowButton
                fullWidth
                startIcon={<Visibility />}
                sx={{
                  background: 'success.main',
                  py: 2,
                  '&:hover': {
                    background: 'success.dark',
                  }
                }}
                onClick={() => handleExamAction('view')}
              >
                浏览考试
              </GlowButton>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setExamDialogOpen(false)}>取消</Button>
        </DialogActions>
      </Dialog>

      {/* 创建考试对话框 */}
      <Dialog open={createExamDialogOpen} onClose={() => setCreateExamDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>创建新考试</DialogTitle>
        <DialogContent>
          <Grid container spacing={3} sx={{ mt: 1 }}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="考试标题"
                value={newExam.exam_title}
                onChange={(e) => handleExamInputChange('exam_title', e.target.value)}
                variant="outlined"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>学科</InputLabel>
                <Select
                  value={newExam.subject}
                  onChange={(e) => handleExamInputChange('subject', e.target.value)}
                  label="学科"
                >
                  <MenuItem value="数学">数学</MenuItem>
                  <MenuItem value="语文">语文</MenuItem>
                  <MenuItem value="英语">英语</MenuItem>
                  <MenuItem value="物理">物理</MenuItem>
                  <MenuItem value="化学">化学</MenuItem>
                  <MenuItem value="生物">生物</MenuItem>
                  <MenuItem value="历史">历史</MenuItem>
                  <MenuItem value="地理">地理</MenuItem>
                  <MenuItem value="政治">政治</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>年级</InputLabel>
                <Select
                  value={newExam.grade}
                  onChange={(e) => handleExamInputChange('grade', e.target.value)}
                  label="年级"
                >
                  <MenuItem value="高一">高一</MenuItem>
                  <MenuItem value="高二">高二</MenuItem>
                  <MenuItem value="高三">高三</MenuItem>
                  <MenuItem value="初三">初三</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="考试时长"
                value={newExam.duration}
                onChange={(e) => handleExamInputChange('duration', e.target.value)}
                variant="outlined"
                placeholder="如：120分钟"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>难度</InputLabel>
                <Select
                  value={newExam.difficulty_level}
                  onChange={(e) => handleExamInputChange('difficulty_level', e.target.value)}
                  label="难度"
                >
                  <MenuItem value="简单">简单</MenuItem>
                  <MenuItem value="中等">中等</MenuItem>
                  <MenuItem value="困难">困难</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="总分"
                type="number"
                value={newExam.totalScore}
                onChange={(e) => handleExamInputChange('totalScore', parseInt(e.target.value))}
                variant="outlined"
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="考试说明"
                value={newExam.description}
                onChange={(e) => handleExamInputChange('description', e.target.value)}
                multiline
                rows={3}
                variant="outlined"
                placeholder="请输入考试的详细说明和要求"
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button
            onClick={() => setCreateExamDialogOpen(false)}
            sx={{ color: 'text.secondary' }}
          >
            取消
          </Button>
          <GlowButton
            onClick={handleCreateExam}
            sx={{
              background: 'linear-gradient(135deg, #8b5cf6 0%, #a855f7 100%)',
              color: 'white',
              px: 3,
              py: 1,
              borderRadius: '25px',
              fontWeight: 'bold',
              textTransform: 'none',
              boxShadow: '0 4px 15px rgba(139,92,246,0.4)',
              '&:hover': {
                background: 'linear-gradient(135deg, #7c3aed 0%, #9333ea 100%)',
                boxShadow: '0 6px 20px rgba(139,92,246,0.6)',
                transform: 'translateY(-2px)'
              }
            }}
          >
            创建考试
          </GlowButton>
        </DialogActions>
      </Dialog>

      {/* 考试管理对话框 */}
      <Dialog 
        open={manageExamDialogOpen} 
        onClose={handleCloseManageExamDialog} 
        maxWidth="lg" 
        fullWidth
        PaperProps={{
          sx: {
            maxHeight: '90vh',
            overflow: 'hidden',
            '& .MuiDialogContent-root': {
              overflow: 'hidden'
            }
          }
        }}
      >
        <DialogTitle>考试管理</DialogTitle>
        <DialogContent
          ref={examDialogContentRef}
          onWheel={handleExamDialogWheel}
          sx={{
            overflow: 'auto',
            overflowX: 'hidden',
            '&::-webkit-scrollbar': {
              display: 'none'
            },
            scrollbarWidth: 'none',
            msOverflowStyle: 'none',
            maxHeight: 'calc(90vh - 120px)'
          }}
        >
          {/* 加载状态 */}
          {examsLoading && (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 4 }}>
              <CircularProgress />
            </Box>
          )}
          
          {/* 搜索和筛选区域 */}
          {!examsLoading && (
            <>
            <Box sx={{ mb: 3 }}>
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  size="small"
                  label="搜索考试"
                  value={examSearchTerm}
                  onChange={(e) => {
                    setExamSearchTerm(e.target.value);
                    setExamPage(1); // 搜索时重置到第一页
                  }}
                  sx={{
                    marginTop: '10px'
                  }}
                  InputProps={{
                    startAdornment: <Visibility sx={{ mr: 1, color: 'text.secondary' }} />
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={3}>
                <FormControl
                  fullWidth
                  size="small"
                  sx={{
                    marginTop: '10px'
                  }}
                >
                  <InputLabel>状态</InputLabel>
                  <Select
                    value={examStatusFilter}
                    onChange={(e) => {
                      setExamStatusFilter(e.target.value);
                      setExamPage(1); // 筛选时重置到第一页
                    }}
                    label="状态"
                  >
                    <MenuItem value="全部">全部</MenuItem>
                    <MenuItem value="已安排">已安排</MenuItem>
                    <MenuItem value="进行中">进行中</MenuItem>
                    <MenuItem value="已完成">已完成</MenuItem>
                    <MenuItem value="已取消">已取消</MenuItem>
                    <MenuItem value="已延期">已延期</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={3}>
                <Typography variant="body2" color="text.secondary">
                  共 {filteredExams.length} 场考试
                </Typography>
              </Grid>
            </Grid>

            {/* 筛选标签显示 */}
            <Box sx={{ mt: 2, display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'center' }}>
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                筛选条件:
              </Typography>
              {examSearchTerm && (
                <Box sx={{
                  px: 2,
                  py: 0.5,
                  borderRadius: 2,
                  backgroundColor: 'rgba(139,92,246,0.1)',
                  color: '#8b5cf6',
                  fontSize: '12px',
                  fontWeight: 'bold'
                }}>
                  搜索: {examSearchTerm}
                </Box>
              )}
              {examStatusFilter !== '全部' && (
                <Box sx={{
                  px: 2,
                  py: 0.5,
                  borderRadius: 2,
                  backgroundColor: 'rgba(59,130,246,0.1)',
                  color: '#3b82f6',
                  fontSize: '12px',
                  fontWeight: 'bold'
                }}>
                  状态: {examStatusFilter}
                </Box>
              )}
              <Button
                size="small"
                onClick={() => {
                  setExamSearchTerm('');
                  setExamStatusFilter('全部');
                  setExamPage(1); // 重置到第一页
                }}
                sx={{
                  color: '#6b7280',
                  fontSize: '12px',
                  textTransform: 'none',
                  minWidth: 'auto'
                }}
              >
                清除筛选
              </Button>
            </Box>
          </Box>

          {/* 考试列表 */}
          <Grid container spacing={3}>
            {paginatedExams.map((exam) => (
              <Grid item xs={12} md={6} lg={4} key={exam.id}>
                <Box
                  sx={{
                    background: 'linear-gradient(135deg, rgba(245,158,11,0.1) 0%, rgba(217,119,6,0.05) 100%)',
                    border: '1px solid rgba(245,158,11,0.2)',
                    borderRadius: 3,
                    p: 3,
                    transition: 'all 0.3s ease',
                    cursor: 'pointer',
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      boxShadow: '0 10px 25px rgba(245,158,11,0.15)',
                      border: '1px solid rgba(245,158,11,0.4)',
                    }
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Assessment sx={{ color: 'warning.main', mr: 2, fontSize: 30 }} />
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 0.5 }}>
                        {exam.exam_title}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {exam.subject} • {exam.grade_class} • {exam.difficulty_level}
                      </Typography>
                    </Box>
                  </Box>

                  <Box sx={{ mb: 2 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2" color="text.secondary">参与人数：</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 'bold', color: 'warning.main' }}>
                        {exam.participants} 人
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2" color="text.secondary">考试时长：</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                        {exam.duration}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                      <Typography variant="body2" color="text.secondary">状态：</Typography>
                      <FormControl size="small" sx={{ minWidth: 120 }}>
                        <Select
                          value={exam.status || '-'}
                          onChange={(e) => handleUpdateExamStatus(exam.id, e.target.value)}
                          sx={{
                            height: '28px',
                            fontSize: '0.75rem',
                            '& .MuiSelect-select': {
                              py: 0.5,
                              px: 1
                            },
                            backgroundColor: 
                              exam.status === '已安排' ? 'rgba(59,130,246,0.1)' :
                              exam.status === '进行中' ? 'rgba(16,185,129,0.1)' :
                              exam.status === '已完成' ? 'rgba(139,92,246,0.1)' :
                              exam.status === '已取消' ? 'rgba(239,68,68,0.1)' :
                              exam.status === '已延期' ? 'rgba(245,158,11,0.1)' :
                              'rgba(0,0,0,0.05)',
                            color:
                              exam.status === '已安排' ? '#3b82f6' :
                              exam.status === '进行中' ? '#10b981' :
                              exam.status === '已完成' ? '#8b5cf6' :
                              exam.status === '已取消' ? '#ef4444' :
                              exam.status === '已延期' ? '#f59e0b' :
                              '#6b7280',
                            fontWeight: 'bold',
                            '&:hover': {
                              backgroundColor: 
                                exam.status === '已安排' ? 'rgba(59,130,246,0.2)' :
                                exam.status === '进行中' ? 'rgba(16,185,129,0.2)' :
                                exam.status === '已完成' ? 'rgba(139,92,246,0.2)' :
                                exam.status === '已取消' ? 'rgba(239,68,68,0.2)' :
                                exam.status === '已延期' ? 'rgba(245,158,11,0.2)' :
                                'rgba(0,0,0,0.1)'
                            }
                          }}
                        >
                          <MenuItem value="已安排">已安排</MenuItem>
                          <MenuItem value="进行中">进行中</MenuItem>
                          <MenuItem value="已完成">已完成</MenuItem>
                          <MenuItem value="已取消">已取消</MenuItem>
                          <MenuItem value="已延期">已延期</MenuItem>
                        </Select>
                      </FormControl>
                    </Box>
                  </Box>

                  <Box sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    pt: 2,
                    borderTop: '1px solid rgba(245,158,11,0.1)'
                  }}>
                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                      创建: {formatDateTime(exam.createDate)}
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <Button
                        size="small"
                        sx={{
                          color: '#8b5cf6',
                          minWidth: 'auto',
                          '&:hover': {
                            backgroundColor: 'rgba(139,92,246,0.1)',
                          }
                        }}
                        onClick={() => handleViewExam(exam.id)}
                      >
                        查看
                      </Button>
                      {exam.status === '草稿' && (
                        <Button
                          size="small"
                          sx={{
                            color: '#10b981',
                            minWidth: 'auto',
                            '&:hover': {
                              backgroundColor: 'rgba(16,185,129,0.1)',
                            }
                          }}
                          onClick={() => handlePublishExam(exam.id)}
                        >
                          发布
                        </Button>
                      )}
                      <Button
                        size="small"
                        sx={{
                          color: '#3b82f6',
                          minWidth: 'auto',
                          '&:hover': {
                            backgroundColor: 'rgba(59,130,246,0.1)',
                          }
                        }}
                        onClick={() => handleEditExam(exam.id)}
                      >
                        编辑
                      </Button>
                      <Button
                        size="small"
                        sx={{
                          color: '#ef4444',
                          minWidth: 'auto',
                          '&:hover': {
                            backgroundColor: 'rgba(239,68,68,0.1)',
                          }
                        }}
                        onClick={() => handleDeleteExam(exam.id)}
                      >
                        删除
                      </Button>
                    </Box>
                  </Box>
                </Box>
              </Grid>
            ))}
          </Grid>

          {filteredExams.length === 0 && (
            <Box sx={{
              textAlign: 'center',
              py: 4,
              color: 'text.secondary'
            }}>
              <Typography variant="h6" sx={{ mb: 1 }}>暂无考试</Typography>
              <Typography variant="body2">
                {examSearchTerm || examStatusFilter !== '全部' ? '没有找到符合条件的考试' : '暂无考试数据'}
              </Typography>
            </Box>
          )}

          {/* 分页组件 */}
          {filteredExams.length > 0 && totalExamPages > 1 && totalExamPages > 0 && (
            <Box sx={{ 
              display: 'flex', 
              justifyContent: 'center', 
              alignItems: 'center',
              mt: 4,
              pt: 3,
              borderTop: '1px solid rgba(139, 92, 246, 0.1)'
            }}>
              <Pagination
                count={totalExamPages}
                page={Math.min(examPage, totalExamPages)}
                onChange={handleExamPageChange}
                color="primary"
                sx={{
                  '& .MuiPaginationItem-root': {
                    color: '#8B5CF6',
                    '&.Mui-selected': {
                      background: 'linear-gradient(45deg, #8B5CF6 30%, #06B6D4 90%)',
                      color: 'white',
                      '&:hover': {
                        background: 'linear-gradient(45deg, #7C3AED 30%, #0891B2 90%)',
                      },
                    },
                    '&:hover': {
                      background: 'rgba(139, 92, 246, 0.1)',
                    },
                  },
                }}
              />
            </Box>
          )}
            </>
          )}
        </DialogContent>

        <DialogActions sx={{ p: 3, pt: 1 }}>
          <GlowButton
            onClick={handleCloseManageExamDialog}
            sx={{
              background: 'linear-gradient(135deg, #8b5cf6 0%, #a855f7 100%)',
              color: 'white',
              px: 3,
              py: 1,
              borderRadius: '25px',
              fontWeight: 'bold',
              textTransform: 'none',
              boxShadow: '0 4px 15px rgba(139,92,246,0.4)',
              '&:hover': {
                background: 'linear-gradient(135deg, #7c3aed 0%, #9333ea 100%)',
                boxShadow: '0 6px 20px rgba(139,92,246,0.6)',
                transform: 'translateY(-2px)'
              }
            }}
          >
            关闭
          </GlowButton>
        </DialogActions>
      </Dialog>

      {/* 查看考试对话框 */}
      <Dialog
        open={viewExamDialogOpen}
        onClose={() => {
          setViewExamDialogOpen(false);
          setSelectedExam(null);
        }}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            background: 'rgba(15, 23, 42, 0.95)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(139, 92, 246, 0.2)',
          }
        }}
      >
        <DialogTitle sx={{
          background: 'linear-gradient(45deg, #8B5CF6 30%, #06B6D4 90%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          fontWeight: 'bold',
          fontSize: '24px',
          textAlign: 'center',
          borderBottom: '1px solid rgba(139, 92, 246, 0.2)',
          pb: 2,
          mb: 3,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <Visibility sx={{ mr: 1, verticalAlign: 'middle', color: '#8B5CF6' }} />
          查看考试详情
        </DialogTitle>
        <DialogContent sx={{ pt: 4 }}>
          {selectedExam && (
            <Box>
              <Typography variant="h5" sx={{ mb: 2, color: 'rgba(255, 255, 255, 0.9)', fontWeight: 'bold' }}>
                {selectedExam.exam_title}
              </Typography>
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mb: 3 }}>
                <Chip 
                  label={selectedExam.subject} 
                  sx={{ 
                    backgroundColor: 'rgba(59,130,246,0.2)', 
                    color: '#60a5fa',
                    border: '1px solid rgba(59,130,246,0.3)'
                  }} 
                />
                <Chip 
                  label={selectedExam.grade_class} 
                  sx={{ 
                    backgroundColor: 'rgba(16,185,129,0.2)', 
                    color: '#34d399',
                    border: '1px solid rgba(16,185,129,0.3)'
                  }} 
                />
                <Chip 
                  label={selectedExam.difficulty_level || '中等'} 
                  sx={{ 
                    backgroundColor: selectedExam.difficulty_level === '简单' ? 'rgba(34,197,94,0.2)' :
                      selectedExam.difficulty_level === '中等' ? 'rgba(245,158,11,0.2)' : 'rgba(239,68,68,0.2)',
                    color: selectedExam.difficulty_level === '简单' ? '#4ade80' :
                      selectedExam.difficulty_level === '中等' ? '#fbbf24' : '#f87171',
                    border: selectedExam.difficulty_level === '简单' ? '1px solid rgba(34,197,94,0.3)' :
                      selectedExam.difficulty_level === '中等' ? '1px solid rgba(245,158,11,0.3)' : '1px solid rgba(239,68,68,0.3)'
                  }} 
                />
                <Chip 
                  label={selectedExam.status} 
                  sx={{ 
                    backgroundColor: selectedExam.status === '已完成' ? 'rgba(34,197,94,0.2)' : 
                      selectedExam.status === '进行中' ? 'rgba(16,185,129,0.2)' :
                      selectedExam.status === '已安排' ? 'rgba(59,130,246,0.2)' :
                      selectedExam.status === '已取消' ? 'rgba(239,68,68,0.2)' : 'rgba(245,158,11,0.2)',
                    color: selectedExam.status === '已完成' ? '#4ade80' : 
                      selectedExam.status === '进行中' ? '#34d399' :
                      selectedExam.status === '已安排' ? '#60a5fa' :
                      selectedExam.status === '已取消' ? '#f87171' : '#fbbf24',
                    border: selectedExam.status === '已完成' ? '1px solid rgba(34,197,94,0.3)' : 
                      selectedExam.status === '进行中' ? '1px solid rgba(16,185,129,0.3)' :
                      selectedExam.status === '已安排' ? '1px solid rgba(59,130,246,0.3)' :
                      selectedExam.status === '已取消' ? '1px solid rgba(239,68,68,0.3)' : '1px solid rgba(245,158,11,0.3)'
                  }} 
                />
              </Box>
              <Divider sx={{ my: 2, borderColor: 'rgba(139, 92, 246, 0.2)' }} />
              <Grid container spacing={2} sx={{ mt: 1 }}>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>参与人数</Typography>
                  <Typography variant="body1" sx={{ fontWeight: 'bold', color: 'warning.main' }}>
                    {selectedExam.participants || 0} 人
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>考试时长</Typography>
                  <Typography variant="body1" sx={{ fontWeight: 'bold' }}>
                    {selectedExam.duration}
                  </Typography>
                </Grid>
                <Grid item xs={12}>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>创建时间</Typography>
                  <Typography variant="body1" sx={{ fontWeight: 'bold' }}>
                    {formatDateTime(selectedExam.createDate)}
                  </Typography>
                </Grid>
              </Grid>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 1 }}>
          <GlowButton
            onClick={() => {
              setViewExamDialogOpen(false);
              setSelectedExam(null);
            }}
            sx={{
              background: 'linear-gradient(135deg, #8b5cf6 0%, #a855f7 100%)',
              color: 'white',
              px: 3,
              py: 1,
              borderRadius: '25px',
              fontWeight: 'bold',
              textTransform: 'none',
            }}
          >
            关闭
          </GlowButton>
        </DialogActions>
      </Dialog>

      {/* 编辑考试对话框 */}
      <Dialog
        open={editExamDialogOpen}
        onClose={() => {
          setEditExamDialogOpen(false);
          setSelectedExam(null);
        }}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            background: 'rgba(15, 23, 42, 0.95)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(139, 92, 246, 0.2)',
          }
        }}
      >
        <DialogTitle sx={{
          background: 'linear-gradient(45deg, #8B5CF6 30%, #06B6D4 90%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          fontWeight: 'bold',
          fontSize: '24px',
          textAlign: 'center',
          borderBottom: '1px solid rgba(139, 92, 246, 0.2)',
          pb: 2,
          mb: 3,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <Edit sx={{ mr: 1, verticalAlign: 'middle', color: '#8B5CF6' }} />
          编辑考试
        </DialogTitle>
        <DialogContent sx={{ pt: 4 }}>
          {selectedExam && (
            <Box>
              <Grid container spacing={3} sx={{ mt: 1 }}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="考试标题"
                    value={editExam.exam_title}
                    onChange={(e) => handleEditExamInputChange('exam_title', e.target.value)}
                    variant="outlined"
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        color: 'text.primary',
                        '& fieldset': {
                          borderColor: 'rgba(139, 92, 246, 0.3)',
                        },
                        '&:hover fieldset': {
                          borderColor: 'rgba(139, 92, 246, 0.5)',
                        },
                        '&.Mui-focused fieldset': {
                          borderColor: '#8B5CF6',
                        },
                      },
                      '& .MuiInputLabel-root': {
                        color: 'text.secondary',
                      },
                    }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth>
                    <InputLabel sx={{ color: 'text.secondary' }}>学科</InputLabel>
                    <Select
                      value={editExam.subject}
                      onChange={(e) => handleEditExamInputChange('subject', e.target.value)}
                      label="学科"
                      sx={{
                        color: 'text.primary',
                        '& .MuiOutlinedInput-notchedOutline': {
                          borderColor: 'rgba(139, 92, 246, 0.3)',
                        },
                        '&:hover .MuiOutlinedInput-notchedOutline': {
                          borderColor: 'rgba(139, 92, 246, 0.5)',
                        },
                        '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                          borderColor: '#8B5CF6',
                        },
                      }}
                    >
                      <MenuItem value="数学">数学</MenuItem>
                      <MenuItem value="语文">语文</MenuItem>
                      <MenuItem value="英语">英语</MenuItem>
                      <MenuItem value="物理">物理</MenuItem>
                      <MenuItem value="化学">化学</MenuItem>
                      <MenuItem value="生物">生物</MenuItem>
                      <MenuItem value="历史">历史</MenuItem>
                      <MenuItem value="地理">地理</MenuItem>
                      <MenuItem value="政治">政治</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth>
                    <InputLabel sx={{ color: 'text.secondary' }}>年级</InputLabel>
                    <Select
                      value={editExam.grade_class}
                      onChange={(e) => handleEditExamInputChange('grade_class', e.target.value)}
                      label="年级"
                      sx={{
                        color: 'text.primary',
                        '& .MuiOutlinedInput-notchedOutline': {
                          borderColor: 'rgba(139, 92, 246, 0.3)',
                        },
                        '&:hover .MuiOutlinedInput-notchedOutline': {
                          borderColor: 'rgba(139, 92, 246, 0.5)',
                        },
                        '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                          borderColor: '#8B5CF6',
                        },
                      }}
                    >
                      <MenuItem value="高一">高一</MenuItem>
                      <MenuItem value="高二">高二</MenuItem>
                      <MenuItem value="高三">高三</MenuItem>
                      <MenuItem value="初三">初三</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="考试时长（分钟）"
                    type="number"
                    value={editExam.druation}
                    onChange={(e) => handleEditExamInputChange('druation', e.target.value)}
                    variant="outlined"
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        color: 'text.primary',
                        '& fieldset': {
                          borderColor: 'rgba(139, 92, 246, 0.3)',
                        },
                        '&:hover fieldset': {
                          borderColor: 'rgba(139, 92, 246, 0.5)',
                        },
                        '&.Mui-focused fieldset': {
                          borderColor: '#8B5CF6',
                        },
                      },
                      '& .MuiInputLabel-root': {
                        color: 'text.secondary',
                      },
                    }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth>
                    <InputLabel sx={{ color: 'text.secondary' }}>难度</InputLabel>
                    <Select
                      value={editExam.difficulty_level}
                      onChange={(e) => handleEditExamInputChange('difficulty_level', e.target.value)}
                      label="难度"
                      sx={{
                        color: 'text.primary',
                        '& .MuiOutlinedInput-notchedOutline': {
                          borderColor: 'rgba(139, 92, 246, 0.3)',
                        },
                        '&:hover .MuiOutlinedInput-notchedOutline': {
                          borderColor: 'rgba(139, 92, 246, 0.5)',
                        },
                        '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                          borderColor: '#8B5CF6',
                        },
                      }}
                    >
                      <MenuItem value="简单">简单</MenuItem>
                      <MenuItem value="中等">中等</MenuItem>
                      <MenuItem value="困难">困难</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="总分"
                    type="number"
                    value={editExam.total_score}
                    onChange={(e) => handleEditExamInputChange('total_score', parseInt(e.target.value) || 0)}
                    variant="outlined"
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        color: 'text.primary',
                        '& fieldset': {
                          borderColor: 'rgba(139, 92, 246, 0.3)',
                        },
                        '&:hover fieldset': {
                          borderColor: 'rgba(139, 92, 246, 0.5)',
                        },
                        '&.Mui-focused fieldset': {
                          borderColor: '#8B5CF6',
                        },
                      },
                      '& .MuiInputLabel-root': {
                        color: 'text.secondary',
                      },
                    }}
                  />
                </Grid>
              </Grid>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 1 }}>
          <Button
            onClick={() => {
              setEditExamDialogOpen(false);
              setSelectedExam(null);
            }}
            sx={{
              color: 'text.secondary',
              mr: 2
            }}
          >
            取消
          </Button>
          <GlowButton
            onClick={handleUpdateExam}
            sx={{
              background: 'linear-gradient(135deg, #8b5cf6 0%, #a855f7 100%)',
              color: 'white',
              px: 3,
              py: 1,
              borderRadius: '25px',
              fontWeight: 'bold',
              textTransform: 'none',
              boxShadow: '0 4px 15px rgba(139,92,246,0.4)',
              '&:hover': {
                background: 'linear-gradient(135deg, #7c3aed 0%, #9333ea 100%)',
                boxShadow: '0 6px 20px rgba(139,92,246,0.6)',
                transform: 'translateY(-2px)'
              }
            }}
          >
            保存
          </GlowButton>
        </DialogActions>
      </Dialog>

      {/* 删除考试确认对话框 */}
      <Dialog
        open={deleteExamConfirmDialogOpen}
        onClose={() => {
          setDeleteExamConfirmDialogOpen(false);
          setSelectedExam(null);
        }}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            background: 'rgba(15, 23, 42, 0.95)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(239, 68, 68, 0.2)',
          }
        }}
      >
        <DialogTitle sx={{
          color: '#ef4444',
          fontWeight: 'bold',
          fontSize: '20px',
          textAlign: 'center',
          borderBottom: '1px solid rgba(239, 68, 68, 0.2)',
          pb: 2,
          mb: 3,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <Delete sx={{ mr: 1, verticalAlign: 'middle', color: '#ef4444' }} />
          确认删除
        </DialogTitle>
        <DialogContent sx={{ pt: 4 }}>
          {selectedExam && (
            <Box>
              <Typography variant="body1" sx={{ color: 'text.primary', textAlign: 'center', mb: 2 }}>
                确定要删除考试 <strong style={{ color: '#ef4444' }}>"{selectedExam.exam_title}"</strong> 吗？
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary', textAlign: 'center' }}>
                此操作不可恢复，请谨慎操作。
              </Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 1, justifyContent: 'center' }}>
          <Button
            onClick={() => {
              setDeleteExamConfirmDialogOpen(false);
              setSelectedExam(null);
            }}
            sx={{
              color: 'text.secondary',
              mr: 2,
              px: 3
            }}
          >
            取消
          </Button>
          <Button
            onClick={confirmDeleteExam}
            sx={{
              background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
              color: 'white',
              px: 3,
              py: 1,
              borderRadius: '25px',
              fontWeight: 'bold',
              textTransform: 'none',
              '&:hover': {
                background: 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)',
              }
            }}
          >
            确认删除
          </Button>
        </DialogActions>
      </Dialog>

      {/* 用户资料编辑对话框 */}
      <Dialog
        open={profileDialogOpen}
        onClose={handleCloseProfileDialog}
        maxWidth="md"
        fullWidth
        scroll="body"
        sx={{
          '& .MuiDialog-container': {
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          },
          '& .MuiDialog-paper': {
            background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.95) 0%, rgba(30, 41, 59, 0.95) 100%)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(139, 92, 246, 0.2)',
            borderRadius: '16px',
            maxHeight: '90vh',
            display: 'flex',
            flexDirection: 'column',
            margin: '32px',
            position: 'relative',
          }
        }}
      >
        <DialogTitle sx={{
          background: 'linear-gradient(45deg, #8B5CF6 30%, #06B6D4 90%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          fontWeight: 'bold',
          fontSize: '24px',
          textAlign: 'center',
          pb: 2,
          mb: 3,
          flexShrink: 0
        }}>
          <ManageAccounts sx={{ mr: 1, verticalAlign: 'middle', color: '#8B5CF6' }} />
          编辑个人资料
        </DialogTitle>

        <DialogContent 
          sx={{ 
            pb: 2,
            overflowY: 'auto',
            overflowX: 'hidden',
            flex: 1,
            '&::-webkit-scrollbar': {
              display: 'none', // 隐藏 WebKit 浏览器的滚动条
            },
            scrollbarWidth: 'none', // 隐藏 Firefox 的滚动条
            msOverflowStyle: 'none', // 隐藏 IE/Edge 的滚动条
          }}
        >
          {/* 成功和错误消息 */}
          {profileError && (
            <Alert severity="error" sx={{ mb: 3 }}>
              <ErrorIcon sx={{ mr: 1 }} />
              {profileError}
            </Alert>
          )}

          {profileSuccess && (
            <Alert severity="success" sx={{ mb: 3 }}>
              <CheckCircle sx={{ mr: 1 }} />
              {profileSuccess}
            </Alert>
          )}

          {editProfile && (
            <Grid container spacing={3}>
              {/* 基本信息 */}
              <Grid item xs={12}>
                <Typography variant="h6" sx={{
                  color: '#8B5CF6',
                  fontWeight: 'bold',
                  mb: 2,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1
                }}>
                  <Person fontSize="small" />
                  基本信息
                </Typography>
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="姓名"
                  value={editProfile.username || ''}
                  onChange={(e) => handleProfileFieldChange('username', e.target.value)}
                  error={!!validationErrors.username}
                  helperText={validationErrors.username}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="邮箱"
                  type="email"
                  value={editProfile.email || ''}
                  onChange={(e) => handleProfileFieldChange('email', e.target.value)}
                  error={!!validationErrors.email}
                  helperText={validationErrors.email}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="手机号"
                  value={editProfile.phone || ''}
                  onChange={(e) => handleProfileFieldChange('phone', e.target.value)}
                  error={!!validationErrors.phone}
                  helperText={validationErrors.phone}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <FormControl fullWidth error={!!validationErrors.gender}>
                  <InputLabel>性别</InputLabel>
                  <Select
                    value={editProfile.gender || 'other'}
                    onChange={(e) => handleProfileFieldChange('gender', e.target.value)}
                    label="性别"
                  >
                    {getGenderOptions().map((option) => (
                      <MenuItem key={option.value} value={option.value}>
                        {option.label}
                      </MenuItem>
                    ))}
                  </Select>
                  {validationErrors.gender && (
                    <Typography variant="caption" color="error" sx={{ mt: 0.5, ml: 2 }}>
                      {validationErrors.gender}
                    </Typography>
                  )}
                </FormControl>
              </Grid>

              {/* 联系信息 */}
              <Grid item xs={12}>
                <Divider sx={{ my: 2, borderColor: 'rgba(139, 92, 246, 0.2)' }} />
                <Typography variant="h6" sx={{
                  color: '#8B5CF6',
                  fontWeight: 'bold',
                  mb: 2,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1
                }}>
                  <Home fontSize="small" />
                  联系信息
                </Typography>
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="地址"
                  multiline
                  rows={2}
                  value={editProfile.address || ''}
                  onChange={(e) => handleProfileFieldChange('address', e.target.value)}
                />
              </Grid>

              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  label="城市"
                  value={editProfile.city || ''}
                  onChange={(e) => handleProfileFieldChange('city', e.target.value)}
                />
              </Grid>

              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  label="国家"
                  value={editProfile.country || ''}
                  onChange={(e) => handleProfileFieldChange('country', e.target.value)}
                />
              </Grid>

              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  label="邮政编码"
                  value={editProfile.postal_code || ''}
                  onChange={(e) => handleProfileFieldChange('postal_code', e.target.value)}
                />
              </Grid>

              {/* 职业信息 */}
              <Grid item xs={12}>
                <Divider sx={{ my: 2, borderColor: 'rgba(139, 92, 246, 0.2)' }} />
                <Typography variant="h6" sx={{
                  color: '#8B5CF6',
                  fontWeight: 'bold',
                  mb: 2,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1
                }}>
                  <School fontSize="small" />
                  职业信息
                </Typography>
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="科目"
                  value={editProfile.subject || ''}
                  onChange={(e) => handleProfileFieldChange('subject', e.target.value)}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="部门"
                  value={editProfile.department || ''}
                  onChange={(e) => handleProfileFieldChange('department', e.target.value)}
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="个人简介"
                  multiline
                  rows={3}
                  value={editProfile.bio || ''}
                  onChange={(e) => handleProfileFieldChange('bio', e.target.value)}
                  placeholder="请简单介绍一下自己..."
                />
              </Grid>

              {/* 头像设置 */}
              <Grid item xs={12}>
                <Divider sx={{ my: 2, borderColor: 'rgba(139, 92, 246, 0.2)' }} />
                <Typography variant="h6" sx={{
                  color: '#8B5CF6',
                  fontWeight: 'bold',
                  mb: 2,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1
                }}>
                  <PhotoCamera fontSize="small" />
                  头像设置
                </Typography>
              </Grid>

              <Grid item xs={12}>
                <Box sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 3,
                  p: 2,
                  border: '1px solid rgba(139, 92, 246, 0.2)',
                  borderRadius: 2,
                  background: 'rgba(139, 92, 246, 0.05)'
                }}>
                  <Avatar
                    src={editProfile.avatar || undefined}
                    alt="用户头像"
                    sx={{
                      width: 60,
                      height: 60,
                      bgcolor: editProfile.avatar ? 'transparent' : 'primary.main',
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                    }}
                  >
                    {!editProfile.avatar && (
                      `${editProfile.username || ''}`.trim().charAt(0) || 'U'
                    )}
                  </Avatar>
                  <Button
                    variant="outlined"
                    startIcon={<PhotoCamera />}
                    onClick={() => setAvatarDialogOpen(true)}
                    sx={{
                      borderColor: '#8B5CF6',
                      color: '#8B5CF6',
                      '&:hover': {
                        borderColor: '#7C3AED',
                        background: 'rgba(139, 92, 246, 0.1)'
                      }
                    }}
                  >
                    更改头像
                  </Button>
                  {editProfile.avatar && (
                    <Chip
                      label="已设置头像"
                      color="success"
                      size="small"
                    />
                  )}
                </Box>
              </Grid>
            </Grid>
          )}
        </DialogContent>

        <DialogActions sx={{ p: 3, pt: 1, flexShrink: 0 }}>
          <Button
            onClick={handleCloseProfileDialog}
            disabled={isSaving}
            sx={{
              color: 'text.secondary',
              '&:hover': {
                background: 'rgba(255, 255, 255, 0.1)',
              }
            }}
            startIcon={<Cancel />}
          >
            取消
          </Button>
          <GlowButton
            onClick={handleSaveProfile}
            disabled={isSaving || !editProfile}
            sx={{
              background: isSaving ? 'grey.500' : 'linear-gradient(135deg, #8b5cf6 0%, #a855f7 100%)',
              color: 'white',
              px: 3,
              py: 1,
              borderRadius: '25px',
              fontWeight: 'bold',
              textTransform: 'none',
              boxShadow: '0 4px 15px rgba(139,92,246,0.4)',
              '&:hover': {
                background: isSaving ? 'grey.500' : 'linear-gradient(135deg, #7c3aed 0%, #9333ea 100%)',
                boxShadow: '0 6px 20px rgba(139,92,246,0.6)',
                transform: 'translateY(-2px)'
              },
              '&:disabled': {
                background: 'grey.500',
                cursor: 'not-allowed'
              }
            }}
            startIcon={isSaving ? <CircularProgress size={20} /> : <Save />}
          >
            {isSaving ? '保存中...' : '保存'}
          </GlowButton>
        </DialogActions>
      </Dialog>

      {/* 成功提示Snackbar */}
      <Snackbar
        open={showSuccessAlert}
        autoHideDuration={3000}
        onClose={() => setShowSuccessAlert(false)}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert
          onClose={() => setShowSuccessAlert(false)}
          severity="success"
          sx={{
            width: '100%',
            minWidth: '300px',
            background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
            color: 'white',
            fontWeight: 'bold',
            fontSize: '1rem',
            borderRadius: '12px',
            boxShadow: '0 8px 25px rgba(16, 185, 129, 0.4)',
            '& .MuiAlert-icon': {
              color: 'white'
            },
            '& .MuiAlert-message': {
              fontWeight: 'bold',
              color: 'white'
            }
          }}
        >
          {successMessage || '课程创建成功！'}
        </Alert>
      </Snackbar>

      {/* 考试创建提示Snackbar */}
      <Snackbar
        open={examSnackbar.open}
        autoHideDuration={3000}
        onClose={() => setExamSnackbar({ ...examSnackbar, open: false })}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert
          onClose={() => setExamSnackbar({ ...examSnackbar, open: false })}
          severity={examSnackbar.severity}
          sx={{
            width: '100%',
            minWidth: '300px',
            background: examSnackbar.severity === 'success' 
              ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)'
              : examSnackbar.severity === 'error'
              ? 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)'
              : 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
            color: 'white',
            fontWeight: 'bold',
            fontSize: '1rem',
            borderRadius: '12px',
            boxShadow: examSnackbar.severity === 'success'
              ? '0 8px 25px rgba(16, 185, 129, 0.4)'
              : examSnackbar.severity === 'error'
              ? '0 8px 25px rgba(239, 68, 68, 0.4)'
              : '0 8px 25px rgba(245, 158, 11, 0.4)',
            '& .MuiAlert-icon': {
              color: 'white'
            },
            '& .MuiAlert-message': {
              fontWeight: 'bold',
              color: 'white'
            }
          }}
        >
          {examSnackbar.message}
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default ProfilePage;