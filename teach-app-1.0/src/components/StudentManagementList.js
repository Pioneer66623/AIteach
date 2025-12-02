import React, { useState, useEffect, useRef } from 'react';
import { API_ENDPOINTS, getApiUrl, getCurrentUserId } from '../config/api';
import {
  Box,
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  TextField,
  InputAdornment,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  IconButton,
  Avatar,
  Button,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Divider,
  LinearProgress,
  Pagination,
  Snackbar,
  Alert,
  major,
} from '@mui/material';
import {
  Search,
  FilterList,
  Person,
  School,
  Email,
  Phone,
  Edit,
  Delete,
  Visibility,
  Add,
  Download,
  Assessment,
  CalendarToday,
} from '@mui/icons-material';
import { styled } from '@mui/material/styles';

// 样式化组件
const StyledCard = styled(Card)(({ theme }) => ({
  background: 'rgba(15, 23, 42, 0.95)',
  backdropFilter: 'blur(20px)',
  border: '1px solid rgba(139, 92, 246, 0.2)',
  borderRadius: '16px',
  padding: '24px',
  marginBottom: '24px',
}));

const GradientText = styled(Typography)(({ theme }) => ({
  background: 'linear-gradient(45deg, #8B5CF6 30%, #06B6D4 90%)',
  WebkitBackgroundClip: 'text',
  WebkitTextFillColor: 'transparent',
  fontWeight: 'bold',
}));

const ActionButton = styled(IconButton)(({ theme }) => ({
  background: 'rgba(139, 92, 246, 0.1)',
  backdropFilter: 'blur(10px)',
  border: '1px solid rgba(139, 92, 246, 0.3)',
  color: '#8B5CF6',
  transition: 'all 0.3s ease',
  margin: '0 4px',
  '&:hover': {
    background: 'rgba(139, 92, 246, 0.2)',
    transform: 'scale(1.1)',
    boxShadow: '0 8px 16px rgba(139, 92, 246, 0.3)',
  },
}));

const PrimaryButton = styled(Button)(({ theme }) => ({
  background: 'linear-gradient(45deg, #8B5CF6 30%, #06B6D4 90%)',
  borderRadius: '12px',
  padding: '10px 24px',
  color: 'white',
  fontWeight: 'bold',
  textTransform: 'none',
  '&:hover': {
    background: 'linear-gradient(45deg, #7C3AED 30%, #0891B2 90%)',
    transform: 'translateY(-2px)',
    boxShadow: '0 8px 16px rgba(139, 92, 246, 0.3)',
  },
}));


const StudentManagementList = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [gradeFilter, setGradeFilter] = useState('全部');
  const [subjectFilter, setSubjectFilter] = useState('全部');
  const [statusFilter, setStatusFilter] = useState('全部');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [exportSuccessOpen, setExportSuccessOpen] = useState(false);
  const [scoreDialogOpen, setScoreDialogOpen] = useState(false);
  const [scores, setScores] = useState([]);
  const [scoreLoading, setScoreLoading] = useState(false);
  const [scoreFormOpen, setScoreFormOpen] = useState(false);
  const [editingScore, setEditingScore] = useState(null);
  const [deleteScoreDialogOpen, setDeleteScoreDialogOpen] = useState(false);
  const [scoreToDelete, setScoreToDelete] = useState(null);
  const [page, setPage] = useState(1);
  const rowsPerPage = 10;
  const [scorePage, setScorePage] = useState(1); // 成绩管理弹窗分页
  const scoreRowsPerPage = 10; // 每页显示10条成绩数据
  
  /**
   * 新增学生表单数据状态
   * 用于存储用户在新增学生弹窗中填写的表单信息
   * 包含字段：姓名、学号、年级班级、科目、邮箱、电话、性别
   */
  const [newStudentForm, setNewStudentForm] = useState({
    name: '',        // 学生姓名
    student_number: '',   // 学号
    grade_class: '',       // 年级班级
    major: '',     // 专业
    email: '',       // 邮箱
    phone: '',       // 电话
    gender: '',     // 性别：male, female, other
  });

  /**
   * 编辑学生表单数据状态
   * 用于存储用户在编辑学生弹窗中修改的表单信息
   * 包含字段：姓名、学号、年级班级、科目、邮箱、电话、性别
   */
  const [editStudentForm, setEditStudentForm] = useState({
    name: '',        // 学生姓名
    student_number: '',   // 学号
    grade_class: '',       // 年级班级
    major: '',     // 专业
    email: '',       // 邮箱
    phone: '',       // 电话
    gender: '',     // 性别：male, female, other
  });

  /**
   * 成绩表单数据状态
   * 用于存储用户在添加/编辑成绩弹窗中填写的表单信息
   */
  const [scoreForm, setScoreForm] = useState({
    exam_name: '',      // 考试名称
    subject: '',        // 科目
    score: '',          // 分数
    total_score: '',    // 总分
    exam_date: '',      // 考试日期
    exam_time: '',      // 考试时间
    remark: '',         // 备注
  });

  /**
   * 获取学生列表数据
   * 从API获取真实的学生数据
   */
  const fetchStudents = async () => {
    try {
      setLoading(true);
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
        student_number: student.student_number || student.student_id || student.studentId || '',
        grade_class: student.grade_class || student.grade || '',
        major: student.major || student.subject || '',
        email: student.email || '',
        phone: student.phone || '',
        gender: student.gender || '',
        progress: student.progress || student.learning_progress || 0,
        status: student.status === 'active' || student.is_active === 1 || student.is_active === true ? 'active' : 'inactive',
        lastActive: student.last_active || student.lastActive || student.last_login_at || '',
        avatar: student.avatar || null,
      }));

      setStudents(formattedStudents);
    } catch (error) {
      console.error('获取学生列表错误:', error);
      setStudents([]);
    } finally {
      setLoading(false);
    }
  };

  // 组件加载时获取学生数据
  useEffect(() => {
    fetchStudents();
  }, []);

  // 当成绩数据变化时，检查并调整分页
  const prevScoresLengthRef = useRef(0);
  useEffect(() => {
    const currentScoresLength = scores.length;
    const prevScoresLength = prevScoresLengthRef.current;
    
    // 只在成绩数量变化时检查分页
    if (currentScoresLength !== prevScoresLength) {
      if (currentScoresLength > 0) {
        const totalPages = Math.ceil(currentScoresLength / scoreRowsPerPage);
        // 如果当前页超出范围，重置到第一页
        setScorePage(prevPage => {
          if (prevPage > totalPages && totalPages > 0) {
            return 1;
          }
          return prevPage;
        });
      } else {
        // 如果没有成绩数据，重置到第一页
        setScorePage(1);
      }
      prevScoresLengthRef.current = currentScoresLength;
    }
  }, [scores.length, scoreRowsPerPage]);

  // 获取唯一年级列表
  const grades = ['全部', ...new Set(students.map(s => s.grade_class))];
  // 获取唯一科目列表
  const subjects = ['全部', ...new Set(students.map(s => s.major))];

  // 过滤学生
  const filteredStudents = students.filter(student => {
    const matchesSearch = 
      student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.student_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.email.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesGrade = gradeFilter === '全部' || student.grade_class === gradeFilter;
    const matchesSubject = subjectFilter === '全部' || student.major === subjectFilter;
    const matchesStatus = statusFilter === '全部' || student.status === statusFilter;

    return matchesSearch && matchesGrade && matchesSubject && matchesStatus;
  });

  // 计算分页
  const totalPages = Math.ceil(filteredStudents.length / rowsPerPage);
  const paginatedStudents = filteredStudents.slice(
    (page - 1) * rowsPerPage,
    page * rowsPerPage
  );

  // 当筛选条件改变时，重置到第一页
  useEffect(() => {
    setPage(1);
  }, [searchTerm, gradeFilter, subjectFilter, statusFilter]);

  // 处理分页变化
  const handlePageChange = (event, value) => {
    setPage(value);
  };

  // 获取状态颜色
  const getStatusColor = (status) => {
    return status === 'active' ? 'success' : 'default';
  };

  // 获取进度颜色
  const getProgressColor = (progress) => {
    if (progress >= 90) return '#10B981';
    if (progress >= 80) return '#06B6D4';
    if (progress >= 70) return '#F59E0B';
    return '#EF4444';
  };

  // 查看学生详情
  const handleView = (student) => {
    setSelectedStudent(student);
    setViewDialogOpen(true);
  };

  // 编辑学生
  const handleEdit = (student) => {
    setSelectedStudent(student);
    // 将选中学生的数据复制到编辑表单
    setEditStudentForm({
      name: student.name || '',
      student_number: student.student_number || '',
      grade_class: student.grade_class || '',
      major: student.major || '',
      email: student.email || '',
      phone: student.phone || '',
      gender: student.gender || '',
    });
    setEditDialogOpen(true);
  };

  // 删除学生
  const handleDelete = (student) => {
    setSelectedStudent(student);
    setDeleteDialogOpen(true);
  };

  // 确认删除
  const confirmDelete = async () => {
    try {
      // 调用删除API
      const response = await fetch(getApiUrl(API_ENDPOINTS.DELETE_STUDENT(selectedStudent.id)), {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        // 删除成功后刷新列表
        await fetchStudents();
      } else {
        console.error('删除学生失败:', response.statusText);
        // 即使API失败，也从本地状态中移除（可选）
        setStudents(students.filter(s => s.id !== selectedStudent.id));
      }
    } catch (error) {
      console.error('删除学生请求错误:', error);
      // 网络错误时，从本地状态中移除（可选）
      setStudents(students.filter(s => s.id !== selectedStudent.id));
    }
    
    setDeleteDialogOpen(false);
    setSelectedStudent(null);
  };

  /**
   * 导出学生数据函数
   * 调用导出API接口，下载学生数据文件
   */
  const handleExport = async () => {
    try {
      // 调用导出API接口
      const response = await fetch(getApiUrl(API_ENDPOINTS.EXPORT_STUDENTS), {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        console.error('导出学生数据失败:', response.statusText);
        alert('导出失败，请稍后重试');
        return;
      }

      // 获取响应中的文件名（从Content-Disposition头中提取，如果没有则使用默认名称）
      const contentDisposition = response.headers.get('Content-Disposition');
      let filename = '学生数据导出.xlsx';
      if (contentDisposition) {
        const filenameMatch = contentDisposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/);
        if (filenameMatch && filenameMatch[1]) {
          filename = filenameMatch[1].replace(/['"]/g, '');
          // 处理UTF-8编码的文件名
          if (filename.startsWith('UTF-8\'\'')) {
            filename = decodeURIComponent(filename.replace(/^UTF-8''/, ''));
          }
        }
      }

      // 获取文件blob数据
      const blob = await response.blob();
      
      // 创建下载链接并触发下载
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      
      // 清理
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      // 显示导出成功提示
      setExportSuccessOpen(true);
    } catch (error) {
      console.error('导出学生数据请求错误:', error);
      alert('导出失败，请稍后重试');
    }
  };

  /**
   * 新增学生函数
   * 当用户在新增学生弹窗中填写完信息并点击保存按钮时调用
   * 功能说明：
   * 1. 向服务器发送POST请求到 http://www.test.com/api/students/createStudent
   * 2. 请求体包含用户在表单中填写的所有学生信息（姓名、学号、年级班级、科目、邮箱、电话）
   * 3. 请求成功后会关闭弹窗并重置表单数据
   * 4. 请求失败会在控制台输出错误信息
   */
  const handleCreateStudent = async () => {
    try {
      // 获取当前登录用户ID
      const currentUserId = getCurrentUserId();
      
      // 将当前用户ID添加到表单数据中，绑定到当前用户
      const studentDataWithUserId = {
        ...newStudentForm,
        user_id: currentUserId,  // 绑定当前用户
      };
      
      // 发送POST请求到新增学生API接口
      const response = await fetch(getApiUrl(API_ENDPOINTS.CREATE_STUDENT), {
        method: 'POST',  // 使用POST方法
        headers: {
          'Content-Type': 'application/json',  // 设置请求头，指定JSON格式
        },
        body: JSON.stringify(studentDataWithUserId),  // 将包含用户ID的表单数据转换为JSON字符串作为请求体
      });

      // 判断请求是否成功（HTTP状态码200-299）
      if (response.ok) {
        const result = await response.json();  // 解析服务器返回的JSON数据
        
        // 请求成功后的处理：
        // 1. 关闭新增学生弹窗
        setEditDialogOpen(false);
        // 2. 清空选中的学生信息（确保下次打开是新增模式）
        setSelectedStudent(null);
        // 3. 重置表单数据为空值，方便下次新增
        setNewStudentForm({
          name: '',
          student_number: '',
          grade_class: '',
          major: '',
          email: '',
          phone: '',
          gender: '',
        });
        // 刷新学生列表
        await fetchStudents();
      } else {
        // 请求失败的处理：在控制台输出错误信息
        console.error('新增学生失败:', response.statusText);
      }
    } catch (error) {
      // 捕获网络错误或其他异常，在控制台输出错误信息
      console.error('新增学生请求错误:', error);
    }
  };

  /**
   * 更新学生函数
   * 当用户在编辑学生弹窗中修改完信息并点击保存按钮时调用
   * 功能说明：
   * 1. 向服务器发送PUT请求到 http://www.test.com/api/students/{id}/updateStudent
   * 2. 请求体包含用户在表单中修改的所有学生信息（姓名、学号、年级班级、科目、邮箱、电话）
   * 3. 请求成功后会关闭弹窗并重置表单数据
   * 4. 请求失败会在控制台输出错误信息
   */
  const handleUpdateStudent = async () => {
    if (!selectedStudent) return;

    try {
      // 发送PUT请求到更新学生API接口
      const response = await fetch(getApiUrl(API_ENDPOINTS.UPDATE_STUDENT(selectedStudent.id)), {
        method: 'POST',  // 使用PUT方法
        headers: {
          'Content-Type': 'application/json',  // 设置请求头，指定JSON格式
        },
        body: JSON.stringify(editStudentForm),  // 将表单数据转换为JSON字符串作为请求体
      });

      // 判断请求是否成功（HTTP状态码200-299）
      if (response.ok) {
        const result = await response.json();  // 解析服务器返回的JSON数据
        
        // 请求成功后的处理：
        // 1. 关闭编辑学生弹窗
        setEditDialogOpen(false);
        // 2. 清空选中的学生信息
        setSelectedStudent(null);
        // 3. 重置编辑表单数据
        setEditStudentForm({
          name: '',
          student_number: '',
          grade_class: '',
          major: '',
          email: '',
          phone: '',
          gender: '',
        });
        // 刷新学生列表
        await fetchStudents();
      } else {
        // 请求失败的处理：在控制台输出错误信息
        console.error('更新学生失败:', response.statusText);
      }
    } catch (error) {
      // 捕获网络错误或其他异常，在控制台输出错误信息
      console.error('更新学生请求错误:', error);
    }
  };

  /**
   * 获取学生成绩列表
   * 调用接口：/api/student-scores/student/{student_id}/getlist
   * @param {number} studentId - 学生ID
   */
  const fetchStudentScores = async (studentId) => {
    try {
      setScoreLoading(true);
      // 调用接口：/api/student-scores/student/{student_id}/getlist
      const response = await fetch(getApiUrl(API_ENDPOINTS.GET_STUDENT_SCORES(studentId)), {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        console.warn('获取学生成绩失败:', response.statusText);
        setScores([]);
        return;
      }

      const result = await response.json();
      console.log('API返回的成绩数据:', result);

      // 处理返回的数据格式
      let scoresData = [];
      if (result.data) {
        if (result.data.data && Array.isArray(result.data.data)) {
          scoresData = result.data.data;
        } else if (Array.isArray(result.data)) {
          scoresData = result.data;
        }
      } else if (Array.isArray(result)) {
        scoresData = result;
      }

      // 根据 student_id 过滤数据（虽然接口应该已经返回该学生的成绩，但为了安全起见还是过滤一下）
      const filteredScores = scoresData.filter(score => {
        const scoreStudentId = score.student_id || score.studentId;
        return scoreStudentId == studentId || scoreStudentId === studentId;
      });

      // 格式化成绩数据
      const formattedScores = filteredScores.map((score, index) => ({
        id: score.id || score.score_id || index + 1,
        student_id: score.student_id || score.studentId || studentId,
        exam_name: score.exam_name || score.examName || '',
        subject: score.subject || score.course || '',
        score: score.score || score.exam_score || 0,
        total_score: score.total_score || score.totalScore || 100,
        exam_date: score.exam_date || score.examDate || score.exam_date || '',
        remark: score.remark || score.note || '',
      }));

      setScores(formattedScores);
    } catch (error) {
      console.error('获取学生成绩错误:', error);
      setScores([]);
    } finally {
      setScoreLoading(false);
    }
  };

  /**
   * 打开成绩管理对话框
   * @param {Object} student - 学生对象
   */
  const handleManageScores = (student) => {
    setSelectedStudent(student);
    setScoreDialogOpen(true);
    fetchStudentScores(student.id);
  };

  /**
   * 打开添加成绩表单
   */
  const handleAddScore = () => {
    setEditingScore(null);
    setScoreForm({
      exam_name: '',
      subject: '',
      score: '',
      total_score: '100',
      exam_date: new Date().toISOString().split('T')[0],
      exam_time: new Date().toISOString().split('T')[0],
      remark: '',
    });
    setScoreFormOpen(true);
  };

  /**
   * 打开编辑成绩表单
   * @param {Object} score - 成绩对象
   */
  const handleEditScore = (score) => {
    setEditingScore(score);
    setScoreForm({
      exam_name: score.exam_name || '',
      subject: score.subject || '',
      score: score.score || '',
      total_score: score.total_score || '100',
      exam_date: score.exam_date ? score.exam_date.split('T')[0] : new Date().toISOString().split('T')[0],
      exam_time: score.exam_time ? score.exam_time.split('T')[0] : (score.exam_date ? score.exam_date.split('T')[0] : new Date().toISOString().split('T')[0]),
      remark: score.remark || '',
    });
    setScoreFormOpen(true);
  };

  /**
   * 保存成绩（新增或更新）
   */
  const handleSaveScore = async () => {
    if (!selectedStudent) return;

    try {
      const scoreData = {
        ...scoreForm,
        student_id: selectedStudent.id,
      };

      let response;
      if (editingScore) {
        // 更新成绩 - 通过成绩ID调用 /api/student-scores/{id}/updateScore 接口
        response = await fetch(getApiUrl(API_ENDPOINTS.UPDATE_STUDENT_SCORE(editingScore.id)), {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(scoreData),
        });
      } else {
        // 新增成绩 - 调用 /api/student-scores/createScore 接口
        response = await fetch(getApiUrl(API_ENDPOINTS.CREATE_STUDENT_SCORE), {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(scoreData),
        });
      }

      if (response.ok) {
        setScoreFormOpen(false);
        setEditingScore(null);
        setScoreForm({
          exam_time: new Date().toISOString().split('T')[0],
          exam_name: '',
          subject: '',
          score: '',
          total_score: '100',
          exam_date: '',
          remark: '',
        });
        // 保存成功后，调用获取成绩列表接口刷新数据
        await fetchStudentScores(selectedStudent.id);
      } else {
        const errorText = await response.text();
        console.error('保存成绩失败:', response.statusText, errorText);
        alert('保存成绩失败，请稍后重试');
      }
    } catch (error) {
      console.error('保存成绩请求错误:', error);
      alert('保存成绩失败，请稍后重试');
    }
  };

  /**
   * 删除成绩
   * @param {Object} score - 成绩对象
   */
  const handleDeleteScore = (score) => {
    setScoreToDelete(score);
    setDeleteScoreDialogOpen(true);
  };

  /**
   * 确认删除成绩
   * 调用 /api/student-scores/{id}/deleteScore 接口删除成绩
   * 删除成功后调用 /api/student-scores/student/{student_id}/getlist 接口刷新数据
   */
  const confirmDeleteScore = async () => {
    if (!scoreToDelete || !selectedStudent) return;

    try {
      // 调用删除接口：/api/student-scores/{id}/deleteScore
      const response = await fetch(getApiUrl(API_ENDPOINTS.DELETE_STUDENT_SCORE(scoreToDelete.id)), {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        setDeleteScoreDialogOpen(false);
        setScoreToDelete(null);
        // 删除成功后，调用获取成绩列表接口刷新数据
        await fetchStudentScores(selectedStudent.id);
      } else {
        const errorText = await response.text();
        console.error('删除成绩失败:', response.statusText, errorText);
        alert('删除成绩失败，请稍后重试');
      }
    } catch (error) {
      console.error('删除成绩请求错误:', error);
      alert('删除成绩失败，请稍后重试');
    }
  };

  /**
   * 计算平均分
   */
  const calculateAverageScore = () => {
    if (scores.length === 0) return 0;
    const total = scores.reduce((sum, score) => {
      const percentage = (parseFloat(score.score) / parseFloat(score.total_score)) * 100;
      return sum + percentage;
    }, 0);
    return (total / scores.length).toFixed(1);
  };

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      {/* 页面标题 */}
      <Box sx={{ mb: 4 }}>
        <GradientText variant="h4" sx={{ mb: 1 }}>
          学生管理列表
        </GradientText>
        <Typography variant="body1" color="text.secondary">
          管理学生信息、查看学习进度、编辑学生资料
        </Typography>
      </Box>

      {/* 搜索和筛选栏 */}
      <StyledCard>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              placeholder="搜索学生姓名、学号或邮箱..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search sx={{ color: '#8B5CF6' }} />
                  </InputAdornment>
                ),
                sx: {
                  background: 'rgba(139, 92, 246, 0.05)',
                  '& .MuiOutlinedInput-root': {
                    '& fieldset': { borderColor: 'rgba(139, 92, 246, 0.3)' },
                    '&:hover fieldset': { borderColor: '#8B5CF6' },
                    '&.Mui-focused fieldset': { borderColor: '#8B5CF6' },
                  },
                },
              }}
            />
          </Grid>
          <Grid item xs={12} md={2}>
            <FormControl fullWidth>
              <InputLabel>年级筛选</InputLabel>
              <Select
                value={gradeFilter}
                onChange={(e) => setGradeFilter(e.target.value)}
                label="年级筛选"
                sx={{
                  background: 'rgba(139, 92, 246, 0.05)',
                  '& .MuiOutlinedInput-notchedOutline': {
                    borderColor: 'rgba(139, 92, 246, 0.3)',
                  },
                  '&:hover .MuiOutlinedInput-notchedOutline': {
                    borderColor: '#8B5CF6',
                  },
                }}
              >
                {grades.map((grade_class) => (
                  <MenuItem key={grade_class} value={grade_class}>
                    {grade_class}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={2}>
            <FormControl fullWidth>
              <InputLabel>科目筛选</InputLabel>
              <Select
                value={subjectFilter}
                onChange={(e) => setSubjectFilter(e.target.value)}
                label="科目筛选"
                sx={{
                  background: 'rgba(139, 92, 246, 0.05)',
                  '& .MuiOutlinedInput-notchedOutline': {
                    borderColor: 'rgba(139, 92, 246, 0.3)',
                  },
                  '&:hover .MuiOutlinedInput-notchedOutline': {
                    borderColor: '#8B5CF6',
                  },
                }}
              >
                {subjects.map((major) => (
                  <MenuItem key={major} value={major}>
                    {major}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={2}>
            <FormControl fullWidth>
              <InputLabel>状态筛选</InputLabel>
              <Select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                label="状态筛选"
                sx={{
                  background: 'rgba(139, 92, 246, 0.05)',
                  '& .MuiOutlinedInput-notchedOutline': {
                    borderColor: 'rgba(139, 92, 246, 0.3)',
                  },
                  '&:hover .MuiOutlinedInput-notchedOutline': {
                    borderColor: '#8B5CF6',
                  },
                }}
              >
                <MenuItem value="全部">全部</MenuItem>
                <MenuItem value="active">活跃</MenuItem>
                <MenuItem value="inactive">非活跃</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={2}>
            <Box sx={{ display: 'flex', gap: 1 }}>
              {/* 
                新增学生按钮
                点击此按钮会：
                1. 清空选中的学生信息（确保是新增模式，不是编辑模式）
                2. 重置新增学生表单数据为空值
                3. 打开新增/编辑学生弹窗
              */}
              <PrimaryButton
                startIcon={<Add />}
                onClick={() => {
                  // 清空选中的学生，确保弹窗显示为"新增学生"模式
                  setSelectedStudent(null);
                  // 重置表单数据，清空所有输入框
                  setNewStudentForm({
                    name: '',
                    student_number: '',
                    grade_class: '',
                    major: '',
                    email: '',
                    phone: '',
                    gender: '',
                  });
                  // 打开新增学生弹窗
                  setEditDialogOpen(true);
                }}
              >
                新增学生
              </PrimaryButton>
            </Box>
          </Grid>
        </Grid>
      </StyledCard>

      {/* 统计信息卡片 */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} md={3}>
          <StyledCard>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
              学生总数
            </Typography>
            <Typography variant="h4" sx={{ color: '#8B5CF6', fontWeight: 'bold' }}>
              {loading ? '-' : students.length}
            </Typography>
          </StyledCard>
        </Grid>
        <Grid item xs={12} md={3}>
          <StyledCard>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
              活跃学生
            </Typography>
            <Typography variant="h4" sx={{ color: '#10B981', fontWeight: 'bold' }}>
              {loading ? '-' : students.filter(s => s.status === 'active').length}
            </Typography>
          </StyledCard>
        </Grid>
        <Grid item xs={12} md={3}>
          <StyledCard>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
              平均进度
            </Typography>
            <Typography variant="h4" sx={{ color: '#06B6D4', fontWeight: 'bold' }}>
              {loading || students.length === 0 ? '-' : Math.round(students.reduce((sum, s) => sum + s.progress, 0) / students.length) + '%'}
            </Typography>
          </StyledCard>
        </Grid>
        <Grid item xs={12} md={3}>
          <StyledCard>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
              筛选结果
            </Typography>
            <Typography variant="h4" sx={{ color: '#F59E0B', fontWeight: 'bold' }}>
              {loading ? '-' : filteredStudents.length}
            </Typography>
          </StyledCard>
        </Grid>
      </Grid>

      {/* 学生列表表格 */}
      <StyledCard>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
            学生列表 ({filteredStudents.length})
          </Typography>
          <Box>
            <ActionButton title="导出" onClick={handleExport}>
              <Download />
            </ActionButton>
          </Box>
        </Box>
        <Divider sx={{ mb: 2, borderColor: 'rgba(139, 92, 246, 0.2)' }} />
        
        <TableContainer
          sx={{
            '&::-webkit-scrollbar': {
              display: 'none', // 隐藏 WebKit 浏览器的滚动条
            },
            scrollbarWidth: 'none', // 隐藏 Firefox 的滚动条
            msOverflowStyle: 'none', // 隐藏 IE/Edge 的滚动条
            overflow: 'auto', // 保持滚动功能
          }}
        >
          <Table>
            <TableHead>
              <TableRow>
                <TableCell sx={{ color: '#8B5CF6', fontWeight: 'bold' }}>学生信息</TableCell>
                <TableCell sx={{ color: '#8B5CF6', fontWeight: 'bold' }}>学号</TableCell>
                <TableCell sx={{ color: '#8B5CF6', fontWeight: 'bold' }}>年级班级</TableCell>
                <TableCell sx={{ color: '#8B5CF6', fontWeight: 'bold' }}>科目</TableCell>
                <TableCell sx={{ color: '#8B5CF6', fontWeight: 'bold' }}>邮件</TableCell>
                <TableCell sx={{ color: '#8B5CF6', fontWeight: 'bold' }}>电话号码</TableCell>
                <TableCell sx={{ color: '#8B5CF6', fontWeight: 'bold' }}>状态</TableCell>
                <TableCell sx={{ color: '#8B5CF6', fontWeight: 'bold' }}>操作</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={8} align="center" sx={{ py: 4 }}>
                    <LinearProgress sx={{ mb: 2 }} />
                    <Typography variant="body1" color="text.secondary">
                      加载中...
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : filteredStudents.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} align="center" sx={{ py: 4 }}>
                    <Typography variant="body1" color="text.secondary">
                      {students.length === 0 ? '暂无数据' : '没有找到符合条件的学生'}
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                paginatedStudents.map((student) => (
                  <TableRow
                    key={student.id}
                    hover
                    sx={{
                      '&:hover': {
                        background: 'rgba(139, 92, 246, 0.05)',
                      },
                    }}
                  >
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Avatar
                          sx={{
                            bgcolor: 'linear-gradient(45deg, #8B5CF6 30%, #06B6D4 90%)',
                            background: 'linear-gradient(45deg, #8B5CF6 30%, #06B6D4 90%)',
                            width: 40,
                            height: 40,
                          }}
                        >
                          {student.name.charAt(0)}
                        </Avatar>
                        <Box>
                          <Typography variant="subtitle2" sx={{ fontWeight: 'bold' }}>
                            {student.name}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell>{student.student_number}</TableCell>
                    <TableCell>
                      <Chip
                        label={student.grade_class}
                        size="small"
                        sx={{
                          background: 'rgba(6, 182, 212, 0.1)',
                          color: '#06B6D4',
                          fontWeight: 'bold',
                        }}
                      />
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={student.major}
                        size="small"
                        sx={{
                          background: 'rgba(139, 92, 246, 0.1)',
                          color: '#8B5CF6',
                          fontWeight: 'bold',
                        }}
                      />
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Email sx={{ fontSize: 18, color: '#8B5CF6' }} />
                        <Typography variant="body2">{student.email || '-'}</Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Phone sx={{ fontSize: 18, color: '#8B5CF6' }} />
                        <Typography variant="body2">{student.phone || '-'}</Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={student.status === 'active' ? '活跃' : '非活跃'}
                        color={getStatusColor(student.status)}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex' }}>
                        <ActionButton
                          size="small"
                          onClick={() => handleView(student)}
                          title="查看详情"
                        >
                          <Visibility fontSize="small" />
                        </ActionButton>
                        <ActionButton
                          size="small"
                          onClick={() => handleEdit(student)}
                          title="编辑"
                        >
                          <Edit fontSize="small" />
                        </ActionButton>
                        <ActionButton
                          size="small"
                          onClick={() => handleManageScores(student)}
                          title="管理成绩"
                          sx={{
                            color: '#F59E0B',
                            '&:hover': {
                              background: 'rgba(245, 158, 11, 0.1)',
                            },
                          }}
                        >
                          <Assessment fontSize="small" />
                        </ActionButton>
                        <ActionButton
                          size="small"
                          onClick={() => handleDelete(student)}
                          title="删除"
                          sx={{
                            color: '#EF4444',
                            '&:hover': {
                              background: 'rgba(239, 68, 68, 0.1)',
                            },
                          }}
                        >
                          <Delete fontSize="small" />
                        </ActionButton>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
        
        {/* 分页组件 */}
        {!loading && filteredStudents.length > 0 && (
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', mt: 3, gap: 2 }}>
            <Typography variant="body2" color="text.secondary">
              共 {filteredStudents.length} 条数据，第 {page} / {totalPages} 页
            </Typography>
            <Pagination
              count={totalPages}
              page={page}
              onChange={handlePageChange}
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
      </StyledCard>

      {/* 查看学生详情对话框 */}
      <Dialog
        open={viewDialogOpen}
        onClose={() => setViewDialogOpen(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            background: 'rgba(15, 23, 42, 0.98)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(139, 92, 246, 0.2)',
            borderRadius: '16px',
          },
        }}
      >
        <DialogTitle>
          <GradientText variant="h6">学生详情</GradientText>
        </DialogTitle>
        <DialogContent>
          {selectedStudent && (
            <Grid container spacing={3} sx={{ mt: 1 }}>
              <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'center' }}>
                <Avatar
                  sx={{
                    width: 100,
                    height: 100,
                    bgcolor: 'linear-gradient(45deg, #8B5CF6 30%, #06B6D4 90%)',
                    background: 'linear-gradient(45deg, #8B5CF6 30%, #06B6D4 90%)',
                    fontSize: '2.5rem',
                  }}
                >
                  {selectedStudent.name.charAt(0)}
                </Avatar>
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="h6" color="text.secondary">姓名</Typography>
                <Typography variant="body2">{selectedStudent.name}</Typography>
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="h6" color="text.secondary">学号</Typography>
                <Typography variant="body2">{selectedStudent.student_number}</Typography>
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="h6" color="text.secondary">年级班级</Typography>
                <Typography variant="body2">{selectedStudent.grade_class}</Typography>
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="h6" color="text.secondary">专业</Typography>
                    <Typography variant="body2">{selectedStudent.major}</Typography>
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="h6" color="text.secondary">邮箱</Typography>
                <Typography variant="body2">{selectedStudent.email}</Typography>
              </Grid>
              <Grid item xs={12} md={6}>        
                <Typography variant="h6" color="text.secondary">电话</Typography>
                <Typography variant="body2">{selectedStudent.phone}</Typography>
              </Grid>
              {/* <Grid item xs={12}>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                  学习进度
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <LinearProgress
                    variant="determinate"
                    value={selectedStudent.progress}
                    sx={{
                      flex: 1,
                      height: 10,
                      borderRadius: 5,
                      backgroundColor: 'rgba(255, 255, 255, 0.1)',
                      '& .MuiLinearProgress-bar': {
                        borderRadius: 5,
                        backgroundColor: getProgressColor(selectedStudent.progress),
                      },
                    }}
                  />
                  <Typography variant="h6" sx={{ minWidth: 50 }}>
                    {selectedStudent.progress}%
                  </Typography>
                </Box>
              </Grid> */}
              <Grid item xs={12} md={6}>
                <Typography variant="h6" color="text.secondary">状态</Typography>
                <Chip
                  label={selectedStudent.status === 'active' ? '活跃' : '非活跃'}
                  color={getStatusColor(selectedStudent.status)}
                />
              </Grid>
              {/* <Grid item xs={12} md={6}>
                <Typography variant="body2" color="text.secondary">最后活跃时间</Typography>
                <Typography variant="h6">{selectedStudent.lastActive}</Typography>
              </Grid> */}
            </Grid>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setViewDialogOpen(false)}>关闭</Button>
        </DialogActions>
      </Dialog>

      {/* 
        编辑学生对话框（也用于新增学生）
        说明：此对话框在新增和编辑两种模式下共用
        - 新增模式：selectedStudent 为 null，表单绑定到 newStudentForm
        - 编辑模式：selectedStudent 不为 null，表单显示选中学生的信息
      */}
      <Dialog
        open={editDialogOpen}
        onClose={() => {
          // 关闭对话框时重置所有状态
          setEditDialogOpen(false);
          setSelectedStudent(null);
          // 重置新增学生表单数据
          setNewStudentForm({
            name: '',
            student_number: '',
            grade_class: '',
            major: '',
            email: '',
            phone: '',
            gender: '',
          });
          // 重置编辑学生表单数据
          setEditStudentForm({
            name: '',
            student_number: '',
            grade_class: '',
            major: '',
            email: '',
            phone: '',
            gender: '',
          });
        }}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            background: 'rgba(15, 23, 42, 0.98)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(139, 92, 246, 0.2)',
            borderRadius: '16px',
          },
        }}
      >
        <DialogTitle>
          <GradientText variant="h6">
            {selectedStudent ? '编辑学生' : '新增学生'}
          </GradientText>
        </DialogTitle>
        <DialogContent>
          {/* 
            新增/编辑学生表单
            说明：
            - 当 selectedStudent 为 null 时，显示为"新增学生"模式，表单字段绑定到 newStudentForm 状态
            - 当 selectedStudent 不为 null 时，显示为"编辑学生"模式，表单字段显示选中学生的信息
            - 在新增模式下，onChange 事件会更新 newStudentForm 状态
            - 在编辑模式下，onChange 事件不处理（保持原有编辑逻辑）
          */}
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} md={6}>
              {/* 姓名输入框：新增模式下绑定到 newStudentForm.name，编辑模式下绑定到 editStudentForm.name */}
              <TextField
                fullWidth
                label="姓名"
                value={selectedStudent ? editStudentForm.name : newStudentForm.name}
                onChange={(e) => {
                  if (selectedStudent) {
                    // 编辑模式：更新编辑表单状态
                    setEditStudentForm({ ...editStudentForm, name: e.target.value });
                  } else {
                    // 新增模式：更新新增表单状态
                    setNewStudentForm({ ...newStudentForm, name: e.target.value });
                  }
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    '& fieldset': { borderColor: 'rgba(139, 92, 246, 0.3)' },
                    '&:hover fieldset': { borderColor: '#8B5CF6' },
                    '&.Mui-focused fieldset': { borderColor: '#8B5CF6' },
                  },
                }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              {/* 学号输入框：新增模式下绑定到 newStudentForm.student_number，编辑模式下绑定到 editStudentForm.student_number，要求输入整数 */}
              <TextField
                fullWidth
                label="学号"
                type="number"
                value={selectedStudent ? editStudentForm.student_number : newStudentForm.student_number}
                onChange={(e) => {
                  // 只允许输入整数，过滤掉非数字字符和小数点
                  const value = e.target.value.replace(/[^\d]/g, '');
                  if (selectedStudent) {
                    // 编辑模式：更新编辑表单状态
                    setEditStudentForm({ ...editStudentForm, student_number: value });
                  } else {
                    // 新增模式：更新新增表单状态
                    setNewStudentForm({ ...newStudentForm, student_number: value });
                  }
                }}
                inputProps={{
                  step: 1,
                  min: 0,
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    '& fieldset': { borderColor: 'rgba(139, 92, 246, 0.3)' },
                    '&:hover fieldset': { borderColor: '#8B5CF6' },
                    '&.Mui-focused fieldset': { borderColor: '#8B5CF6' },
                  },
                }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              {/* 年级班级输入框：新增模式下绑定到 newStudentForm.grade_class，编辑模式下绑定到 editStudentForm.grade_class */}
              <TextField
                fullWidth
                label="年级班级"
                value={selectedStudent ? editStudentForm.grade_class : newStudentForm.grade_class}
                onChange={(e) => {
                  if (selectedStudent) {
                    // 编辑模式：更新编辑表单状态
                    setEditStudentForm({ ...editStudentForm, grade_class: e.target.value });
                  } else {
                    // 新增模式：更新新增表单状态
                    setNewStudentForm({ ...newStudentForm, grade_class: e.target.value });
                  }
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    '& fieldset': { borderColor: 'rgba(139, 92, 246, 0.3)' },
                    '&:hover fieldset': { borderColor: '#8B5CF6' },
                    '&.Mui-focused fieldset': { borderColor: '#8B5CF6' },
                  },
                }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              {/* 科目输入框：新增模式下绑定到 newStudentForm.major，编辑模式下绑定到 editStudentForm.major */}
              <TextField
                fullWidth
                label="科目"
                value={selectedStudent ? editStudentForm.major : newStudentForm.major}
                onChange={(e) => {
                  if (selectedStudent) {
                    // 编辑模式：更新编辑表单状态
                    setEditStudentForm({ ...editStudentForm, major: e.target.value });
                  } else {
                    // 新增模式：更新新增表单状态
                    setNewStudentForm({ ...newStudentForm, major: e.target.value });
                  }
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    '& fieldset': { borderColor: 'rgba(139, 92, 246, 0.3)' },
                    '&:hover fieldset': { borderColor: '#8B5CF6' },
                    '&.Mui-focused fieldset': { borderColor: '#8B5CF6' },
                  },
                }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              {/* 邮箱输入框：新增模式下绑定到 newStudentForm.email，编辑模式下绑定到 editStudentForm.email */}
              <TextField
                fullWidth
                label="邮箱"
                value={selectedStudent ? editStudentForm.email : newStudentForm.email}
                onChange={(e) => {
                  if (selectedStudent) {
                    // 编辑模式：更新编辑表单状态
                    setEditStudentForm({ ...editStudentForm, email: e.target.value });
                  } else {
                    // 新增模式：更新新增表单状态
                    setNewStudentForm({ ...newStudentForm, email: e.target.value });
                  }
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    '& fieldset': { borderColor: 'rgba(139, 92, 246, 0.3)' },
                    '&:hover fieldset': { borderColor: '#8B5CF6' },
                    '&.Mui-focused fieldset': { borderColor: '#8B5CF6' },
                  },
                }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              {/* 电话输入框：新增模式下绑定到 newStudentForm.phone，编辑模式下绑定到 editStudentForm.phone */}
              <TextField
                fullWidth
                label="电话"
                value={selectedStudent ? editStudentForm.phone : newStudentForm.phone}
                onChange={(e) => {
                  if (selectedStudent) {
                    // 编辑模式：更新编辑表单状态
                    setEditStudentForm({ ...editStudentForm, phone: e.target.value });
                  } else {
                    // 新增模式：更新新增表单状态
                    setNewStudentForm({ ...newStudentForm, phone: e.target.value });
                  }
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    '& fieldset': { borderColor: 'rgba(139, 92, 246, 0.3)' },
                    '&:hover fieldset': { borderColor: '#8B5CF6' },
                    '&.Mui-focused fieldset': { borderColor: '#8B5CF6' },
                  },
                }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              {/* 性别选择框：新增模式下绑定到 newStudentForm.gender，编辑模式下绑定到 editStudentForm.gender */}
              <FormControl fullWidth>
                <InputLabel>性别</InputLabel>
                <Select
                  value={selectedStudent ? editStudentForm.gender : newStudentForm.gender}
                  onChange={(e) => {
                    if (selectedStudent) {
                      // 编辑模式：更新编辑表单状态
                      setEditStudentForm({ ...editStudentForm, gender: e.target.value });
                    } else {
                      // 新增模式：更新新增表单状态
                      setNewStudentForm({ ...newStudentForm, gender: e.target.value });
                    }
                  }}
                  label="性别"
                  sx={{
                    '& .MuiOutlinedInput-notchedOutline': {
                      borderColor: 'rgba(139, 92, 246, 0.3)',
                    },
                    '&:hover .MuiOutlinedInput-notchedOutline': {
                      borderColor: '#8B5CF6',
                    },
                    '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                      borderColor: '#8B5CF6',
                    },
                  }}
                >
                  <MenuItem value="male">男</MenuItem>
                  <MenuItem value="female">女</MenuItem>
                  <MenuItem value="other">其他</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          {/* 
            取消按钮
            点击后关闭对话框并重置所有状态，不保存任何数据
          */}
          <Button onClick={() => {
            // 关闭对话框
            setEditDialogOpen(false);
            // 清空选中的学生
            setSelectedStudent(null);
            // 重置新增学生表单数据
            setNewStudentForm({
              name: '',
              student_number: '',
              grade_class: '',
              major: '',
              email: '',
              phone: '',
              gender: '',
            });
            // 重置编辑学生表单数据
            setEditStudentForm({
              name: '',
              student_number: '',
              grade_class: '',
              major: '',
              email: '',
              phone: '',
              gender: '',
            });
          }}>
            取消
          </Button>
          {/* 
            保存按钮
            功能说明：
            - 当 selectedStudent 为 null 时（新增模式）：调用 handleCreateStudent() 函数发送新增学生请求
            - 当 selectedStudent 不为 null 时（编辑模式）：调用 handleUpdateStudent() 函数发送更新学生请求
          */}
          <PrimaryButton onClick={() => {
            if (!selectedStudent) {
              // 新增学生模式：调用新增学生API
              handleCreateStudent();
            } else {
              // 编辑学生模式：调用更新学生API
              handleUpdateStudent();
            }
          }}>
            保存
          </PrimaryButton>
        </DialogActions>
      </Dialog>

      {/* 删除确认对话框 */}
      <Dialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        PaperProps={{
          sx: {
            background: 'rgba(15, 23, 42, 0.98)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(239, 68, 68, 0.2)',
            borderRadius: '16px',
          },
        }}
      >
        <DialogTitle>
          <Typography variant="h6" sx={{ color: '#EF4444' }}>
            确认删除
          </Typography>
        </DialogTitle>
        <DialogContent>
          <Typography>
            确定要删除学生 <strong>{selectedStudent?.name}</strong> 吗？此操作不可恢复。
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>取消</Button>
          <Button
            onClick={confirmDelete}
            sx={{
              color: '#EF4444',
              '&:hover': {
                background: 'rgba(239, 68, 68, 0.1)',
              },
            }}
          >
            删除
          </Button>
        </DialogActions>
      </Dialog>

      {/* 成绩管理对话框 */}
      <Dialog
        open={scoreDialogOpen}
        onClose={() => {
          setScoreDialogOpen(false);
          setSelectedStudent(null);
          setScores([]);
          setScorePage(1); // 关闭弹窗时重置分页
        }}
        maxWidth="lg"
        fullWidth
        PaperProps={{
          sx: {
            background: 'rgba(15, 23, 42, 0.98)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(139, 92, 246, 0.2)',
            borderRadius: '16px',
            maxHeight: '90vh',
            display: 'flex',
            flexDirection: 'column',
          },
        }}
      >
        <DialogTitle>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <GradientText variant="h6">
              {selectedStudent?.name} - 考试成绩管理
            </GradientText>
            <PrimaryButton
              startIcon={<Add />}
              onClick={handleAddScore}
              size="small"
            >
              添加成绩
            </PrimaryButton>
          </Box>
        </DialogTitle>
        <DialogContent
          sx={{
            overflow: 'auto',
            maxHeight: '70vh',
            // 隐藏滚动条但保持滚动功能
            '&::-webkit-scrollbar': {
              display: 'none',
            },
            scrollbarWidth: 'none', // Firefox
            msOverflowStyle: 'none', // IE/Edge
          }}
        >
          {scoreLoading ? (
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 4 }}>
              <LinearProgress sx={{ width: '100%', mb: 2 }} />
              <Typography variant="body1" color="text.secondary">
                加载中...
              </Typography>
            </Box>
          ) : scores.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <Assessment sx={{ fontSize: 64, color: 'rgba(139, 92, 246, 0.3)', mb: 2 }} />
              <Typography variant="body1" color="text.secondary">
                暂无成绩记录
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                点击"添加成绩"按钮添加第一条成绩记录
              </Typography>
            </Box>
          ) : (
            <>
              {/* 统计信息 */}
              <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid item xs={12} md={4}>
                  <StyledCard>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                      成绩总数
                    </Typography>
                    <Typography variant="h5" sx={{ color: '#8B5CF6', fontWeight: 'bold' }}>
                      {scores.length}
                    </Typography>
                  </StyledCard>
                </Grid>
                <Grid item xs={12} md={4}>
                  <StyledCard>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                      平均分
                    </Typography>
                    <Typography variant="h5" sx={{ color: '#10B981', fontWeight: 'bold' }}>
                      {calculateAverageScore()}%
                    </Typography>
                  </StyledCard>
                </Grid>
                <Grid item xs={12} md={4}>
                  <StyledCard>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                      最高分
                    </Typography>
                    <Typography variant="h5" sx={{ color: '#F59E0B', fontWeight: 'bold' }}>
                      {scores.length > 0 
                        ? Math.max(...scores.map(s => (parseFloat(s.score) / parseFloat(s.total_score)) * 100)).toFixed(1) + '%'
                        : '-'
                      }
                    </Typography>
                  </StyledCard>
                </Grid>
              </Grid>

              {/* 成绩列表 */}
              {(() => {
                // 计算分页数据
                const totalPages = Math.ceil(scores.length / scoreRowsPerPage);
                const startIndex = (scorePage - 1) * scoreRowsPerPage;
                const endIndex = startIndex + scoreRowsPerPage;
                const currentPageScores = scores.slice(startIndex, endIndex);
                
                return (
                  <>
                    <TableContainer>
                      <Table>
                        <TableHead>
                          <TableRow>
                            <TableCell sx={{ color: '#8B5CF6', fontWeight: 'bold' }}>考试名称</TableCell>
                            <TableCell sx={{ color: '#8B5CF6', fontWeight: 'bold' }}>科目</TableCell>
                            <TableCell sx={{ color: '#8B5CF6', fontWeight: 'bold' }}>分数</TableCell>
                            <TableCell sx={{ color: '#8B5CF6', fontWeight: 'bold' }}>考试日期</TableCell>
                            <TableCell sx={{ color: '#8B5CF6', fontWeight: 'bold' }}>备注</TableCell>
                            <TableCell sx={{ color: '#8B5CF6', fontWeight: 'bold' }}>操作</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {currentPageScores.map((score) => {
                      const percentage = (parseFloat(score.score) / parseFloat(score.total_score)) * 100;
                      const scoreColor = percentage >= 90 ? '#10B981' : percentage >= 80 ? '#06B6D4' : percentage >= 60 ? '#F59E0B' : '#EF4444';
                      
                      return (
                        <TableRow key={score.id} hover>
                          <TableCell>{score.exam_name}</TableCell>
                          <TableCell>
                            <Chip
                              label={score.subject}
                              size="small"
                              sx={{
                                background: 'rgba(139, 92, 246, 0.1)',
                                color: '#8B5CF6',
                                fontWeight: 'bold',
                              }}
                            />
                          </TableCell>
                          <TableCell>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <Typography variant="body1" sx={{ fontWeight: 'bold', color: scoreColor }}>
                                {score.score}
                              </Typography>
                              <Typography variant="body2" color="text.secondary">
                                / {score.total_score}
                              </Typography>
                              <Chip
                                label={`${percentage.toFixed(1)}%`}
                                size="small"
                                sx={{
                                  background: `${scoreColor}20`,
                                  color: scoreColor,
                                  fontWeight: 'bold',
                                  ml: 1,
                                }}
                              />
                            </Box>
                          </TableCell>
                          <TableCell>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <CalendarToday sx={{ fontSize: 18, color: '#8B5CF6' }} />
                              <Typography variant="body2">
                                {score.exam_date ? score.exam_date.split('T')[0] : '-'}
                              </Typography>
                            </Box>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2" color="text.secondary">
                              {score.remark || '-'}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Box sx={{ display: 'flex' }}>
                              <ActionButton
                                size="small"
                                onClick={() => handleEditScore(score)}
                                title="编辑"
                              >
                                <Edit fontSize="small" />
                              </ActionButton>
                              <ActionButton
                                size="small"
                                onClick={() => handleDeleteScore(score)}
                                title="删除"
                                sx={{
                                  color: '#EF4444',
                                  '&:hover': {
                                    background: 'rgba(239, 68, 68, 0.1)',
                                  },
                                }}
                              >
                                <Delete fontSize="small" />
                              </ActionButton>
                            </Box>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                        </TableBody>
                      </Table>
                    </TableContainer>
                    {/* 分页组件 */}
                    {totalPages > 1 && (
                      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
                        <Pagination
                          count={totalPages}
                          page={scorePage}
                          onChange={(event, value) => setScorePage(value)}
                          color="primary"
                          sx={{
                            '& .MuiPaginationItem-root': {
                              color: 'rgba(255,255,255,0.7)',
                              '&.Mui-selected': {
                                backgroundColor: '#8B5CF6',
                                color: 'white',
                                '&:hover': {
                                  backgroundColor: '#7C3AED',
                                },
                              },
                              '&:hover': {
                                backgroundColor: 'rgba(139, 92, 246, 0.1)',
                              },
                            },
                            '& .MuiPaginationItem-icon': {
                              color: 'rgba(255,255,255,0.7)',
                            },
                          }}
                        />
                      </Box>
                    )}
                  </>
                );
              })()}
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => {
            setScoreDialogOpen(false);
            setSelectedStudent(null);
            setScores([]);
            setScorePage(1); // 关闭弹窗时重置分页
          }}>
            关闭
          </Button>
        </DialogActions>
      </Dialog>

      {/* 添加/编辑成绩表单对话框 */}
      <Dialog
        open={scoreFormOpen}
        onClose={() => {
          setScoreFormOpen(false);
          setEditingScore(null);
          setScoreForm({
            exam_name: '',
            subject: '',
            score: '',
            total_score: '100',
            exam_date: '',
            exam_time: '',
            remark: '',
          });
        }}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            background: 'rgba(15, 23, 42, 0.98)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(139, 92, 246, 0.2)',
            borderRadius: '16px',
          },
        }}
      >
        <DialogTitle>
          <GradientText variant="h6">
            {editingScore ? '编辑成绩' : '添加成绩'}
          </GradientText>
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="考试名称"
                value={scoreForm.exam_name}
                onChange={(e) => setScoreForm({ ...scoreForm, exam_name: e.target.value })}
                required
                sx={{
                  '& .MuiOutlinedInput-root': {
                    '& fieldset': { borderColor: 'rgba(139, 92, 246, 0.3)' },
                    '&:hover fieldset': { borderColor: '#8B5CF6' },
                    '&.Mui-focused fieldset': { borderColor: '#8B5CF6' },
                  },
                }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="科目"
                value={scoreForm.subject}
                onChange={(e) => setScoreForm({ ...scoreForm, subject: e.target.value })}
                required
                sx={{
                  '& .MuiOutlinedInput-root': {
                    '& fieldset': { borderColor: 'rgba(139, 92, 246, 0.3)' },
                    '&:hover fieldset': { borderColor: '#8B5CF6' },
                    '&.Mui-focused fieldset': { borderColor: '#8B5CF6' },
                  },
                }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="考试日期"
                type="date"
                value={scoreForm.exam_date}
                onChange={(e) => setScoreForm({ ...scoreForm, exam_date: e.target.value })}
                InputLabelProps={{
                  shrink: true,
                }}
                required
                sx={{
                  '& .MuiOutlinedInput-root': {
                    '& fieldset': { borderColor: 'rgba(139, 92, 246, 0.3)' },
                    '&:hover fieldset': { borderColor: '#8B5CF6' },
                    '&.Mui-focused fieldset': { borderColor: '#8B5CF6' },
                  },
                }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="分数"
                type="number"
                value={scoreForm.score}
                onChange={(e) => setScoreForm({ ...scoreForm, score: e.target.value })}
                inputProps={{
                  step: 0.1,
                  min: 0,
                }}
                required
                sx={{
                  '& .MuiOutlinedInput-root': {
                    '& fieldset': { borderColor: 'rgba(139, 92, 246, 0.3)' },
                    '&:hover fieldset': { borderColor: '#8B5CF6' },
                    '&.Mui-focused fieldset': { borderColor: '#8B5CF6' },
                  },
                }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="总分"
                type="number"
                value={scoreForm.total_score}
                onChange={(e) => setScoreForm({ ...scoreForm, total_score: e.target.value })}
                inputProps={{
                  step: 1,
                  min: 1,
                }}
                required
                sx={{
                  '& .MuiOutlinedInput-root': {
                    '& fieldset': { borderColor: 'rgba(139, 92, 246, 0.3)' },
                    '&:hover fieldset': { borderColor: '#8B5CF6' },
                    '&.Mui-focused fieldset': { borderColor: '#8B5CF6' },
                  },
                }}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="备注"
                multiline
                rows={3}
                value={scoreForm.remark}
                onChange={(e) => setScoreForm({ ...scoreForm, remark: e.target.value })}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    '& fieldset': { borderColor: 'rgba(139, 92, 246, 0.3)' },
                    '&:hover fieldset': { borderColor: '#8B5CF6' },
                    '&.Mui-focused fieldset': { borderColor: '#8B5CF6' },
                  },
                }}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => {
            setScoreFormOpen(false);
            setEditingScore(null);
            setScoreForm({
              exam_name: '',
              subject: '',
              score: '',
              total_score: '100',
              exam_date: '',
              exam_time: '',
              remark: '',
            });
          }}>
            取消
          </Button>
          <PrimaryButton onClick={handleSaveScore}>
            保存
          </PrimaryButton>
        </DialogActions>
      </Dialog>

      {/* 删除成绩确认对话框 */}
      <Dialog
        open={deleteScoreDialogOpen}
        onClose={() => {
          setDeleteScoreDialogOpen(false);
          setScoreToDelete(null);
        }}
        PaperProps={{
          sx: {
            background: 'rgba(15, 23, 42, 0.98)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(239, 68, 68, 0.2)',
            borderRadius: '16px',
          },
        }}
      >
        <DialogTitle>
          <Typography variant="h6" sx={{ color: '#EF4444' }}>
            确认删除
          </Typography>
        </DialogTitle>
        <DialogContent>
          <Typography>
            确定要删除成绩记录 <strong>{scoreToDelete?.exam_name}</strong> 吗？此操作不可恢复。
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => {
            setDeleteScoreDialogOpen(false);
            setScoreToDelete(null);
          }}>
            取消
          </Button>
          <Button
            onClick={confirmDeleteScore}
            sx={{
              color: '#EF4444',
              '&:hover': {
                background: 'rgba(239, 68, 68, 0.1)',
              },
            }}
          >
            删除
          </Button>
        </DialogActions>
      </Dialog>

      {/* 导出成功提示 */}
      <Snackbar
        open={exportSuccessOpen}
        autoHideDuration={3000}
        onClose={() => setExportSuccessOpen(false)}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert
          onClose={() => setExportSuccessOpen(false)}
          severity="success"
          sx={{ width: '100%' }}
        >
          导出成功！请查看浏览器右上角下载内容
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default StudentManagementList;

