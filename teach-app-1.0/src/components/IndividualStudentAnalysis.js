import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  Avatar,
  Chip,
  Tabs,
  Tab,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  LinearProgress,
  Button,
  Divider,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Autocomplete,
  TextField,
  CircularProgress,
  Pagination,
} from '@mui/material';
import {
  Person,
  School,
  TrendingUp,
  Analytics,
  Schedule,
  Assignment,
  Quiz,
  Download,
  ExpandMore,
  CheckCircle,
  Warning,
  Schedule as ScheduleIcon,
  Speed,
  Insights,
  SwapHoriz,
  Search,
} from '@mui/icons-material';
import { useTheme } from '@mui/material/styles';
import { styled } from '@mui/material/styles';
import { getStudentList } from '../services/userProfileApi';
import { API_ENDPOINTS, getApiUrl } from '../config/api';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
} from 'recharts';

const StyledCard = styled(Box)(({ theme }) => ({
  background: 'rgba(255, 255, 255, 0.05)',
  backdropFilter: 'blur(20px)',
  borderRadius: '16px',
  border: '1px solid rgba(255, 255, 255, 0.1)',
  padding: '24px',
  marginBottom: '24px',
  transition: 'all 0.3s ease',
  '&:hover': {
    background: 'rgba(255, 255, 255, 0.08)',
    transform: 'translateY(-2px)',
    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
  },
}));

const ProgressBar = styled(LinearProgress)(({ theme }) => ({
  height: 8,
  borderRadius: 4,
  backgroundColor: 'rgba(255, 255, 255, 0.1)',
  '& .MuiLinearProgress-bar': {
    borderRadius: 4,
    background: 'linear-gradient(90deg, #8B5CF6, #06B6D4)',
  },
}));

const GradientText = styled(Typography)(({ theme }) => ({
  background: 'linear-gradient(45deg, #8B5CF6 30%, #06B6D4 90%)',
  WebkitBackgroundClip: 'text',
  WebkitTextFillColor: 'transparent',
  fontWeight: 'bold',
}));

// 图表容器样式
const ChartContainer = styled(Box)(({ theme }) => ({
  width: '100%',
  height: 600,
  '& .recharts-tooltip-wrapper': {
    zIndex: 1000,
  },
  '& .recharts-default-tooltip': {
    backgroundColor: 'rgba(0, 0, 0, 0.95) !important',
    border: '1px solid rgba(255,255,255,0.2) !important',
    borderRadius: '8px',
    color: 'white !important',
    padding: '10px',
    '& .recharts-tooltip-label': {
      color: 'rgba(255,255,255,0.9) !important',
      backgroundColor: 'transparent !important',
    },
    '& .recharts-tooltip-item': {
      color: 'rgba(255,255,255,0.9) !important',
      backgroundColor: 'transparent !important',
    },
    '& .recharts-tooltip-item-list': {
      backgroundColor: 'transparent !important',
    },
  },
}));

const TabPanel = (props) => {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`student-analysis-tabpanel-${index}`}
      aria-labelledby={`student-analysis-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
};

const IndividualStudentAnalysis = () => {
  const theme = useTheme();
  const [activeTab, setActiveTab] = useState(0);
  const [studentsData, setStudentsData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [studentScores, setStudentScores] = useState([]);
  const [scoresLoading, setScoresLoading] = useState(false);
  const [subjectPage, setSubjectPage] = useState(1); // 学科成绩分布分页
  const [insightPage, setInsightPage] = useState(1); // 成绩洞察分页
  const [statsPage, setStatsPage] = useState(1); // 学科成绩统计分页

  const [selectedStudentId, setSelectedStudentId] = useState(null);
  
  // 安全地获取当前选中的学生数据
  const studentData = studentsData.length > 0 
    ? (studentsData.find(s => s.id === selectedStudentId) || studentsData[0])
    : null;

  // 格式化日期时间：将 ISO 8601 格式转换为 YYYY-MM-DD HH:mm:ss
  const formatDateTime = (dateString) => {
    if (!dateString) return '2023-09-01 00:00:00';
    
    try {
      const date = new Date(dateString);
      // 检查日期是否有效
      if (isNaN(date.getTime())) {
        return '2023-09-01 00:00:00';
      }
      
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      const hours = String(date.getHours()).padStart(2, '0');
      const minutes = String(date.getMinutes()).padStart(2, '0');
      const seconds = String(date.getSeconds()).padStart(2, '0');
      
      return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
    } catch (error) {
      console.error('日期格式化错误:', error);
      return '2023-09-01 00:00:00';
    }
  };

  // 获取学生列表
  const fetchStudentList = useCallback(async (keyword = '') => {
    setLoading(true);
    try {
      const data = await getStudentList(keyword);
      console.log('获取到的学生列表数据:', data);
      
      // 如果API返回的数据格式与组件期望的不同，需要进行数据转换
      // getStudentList 已经返回了实际的学生数组，所以这里直接使用 data
      if (data && Array.isArray(data) && data.length > 0) {
        // 转换API数据格式以匹配组件期望的格式
        // 根据实际API响应字段进行映射
        const transformedData = data.map((student, index) => ({
          id: student.id || student.student_id || student.studentId || `ST${String(index + 1).padStart(3, '0')}`,
          name: student.name || student.student_name || student.username || `学生${index + 1}`,
          grade: student.grade_class || student.grade || student.class_name || student.class || '未知班级',
          studentNumber: student.student_number || student.studentNumber || '',
          major: student.major || '',
          avatar: student.avatar || student.avatar_url || '/api/placeholder/80/80',
          joinDate: formatDateTime(student.enrollment_date || student.join_date || student.joinDate || student.created_at || '2023-09-01'),
          phone: student.phone || '',
          email: student.email || '',
          totalStudyTime: student.total_study_time || student.totalStudyTime || '0小时',
          completedTasks: student.completed_tasks || student.completedTasks || 0,
          pendingTasks: student.pending_tasks || student.pendingTasks || 0,
          averageScore: student.average_score || student.averageScore || 0,
          subjects: student.subjects || [
            { name: '语文', score: 0, trend: 'stable' },
            { name: '数学', score: 0, trend: 'stable' },
            { name: '英语', score: 0, trend: 'stable' },
          ],
          learningProgress: student.learning_progress || {
            '本学期': 0,
            '上月': 0,
            '本月目标': 0,
          },
          behaviorAnalysis: student.behavior_analysis || [],
          weeklySchedule: student.weekly_schedule || [],
          aiInsights: student.ai_insights || [],
        }));
        
        console.log('转换后的学生数据:', transformedData);
        setStudentsData(transformedData);
        
        // 如果还没有选中学生，默认选中第一个
        if (!selectedStudentId && transformedData.length > 0) {
          setSelectedStudentId(transformedData[0].id);
        }
      } else {
        // 如果接口返回空数组，清空学生列表
        console.log('接口返回空数据，清空学生列表');
        setStudentsData([]);
      }
    } catch (error) {
      console.error('获取学生列表失败:', error);
      // 出错时清空列表，不显示默认数据，让用户知道接口调用失败
      setStudentsData([]);
    } finally {
      setLoading(false);
    }
  }, [selectedStudentId]);

  // 获取学生成绩数据
  const fetchStudentScores = useCallback(async (studentId) => {
    if (!studentId) {
      setStudentScores([]);
      return;
    }

    try {
      setScoresLoading(true);
      const response = await fetch(getApiUrl(API_ENDPOINTS.GET_STUDENT_SCORES(studentId)), {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        console.warn('获取学生成绩失败:', response.statusText);
        setStudentScores([]);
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

      // 根据 student_id 过滤数据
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
        score: parseFloat(score.score || score.exam_score || 0),
        total_score: parseFloat(score.total_score || score.totalScore || 100),
        exam_date: score.exam_date || score.examDate || '',
        remark: score.remark || score.note || '',
      }));

      setStudentScores(formattedScores);
    } catch (error) {
      console.error('获取学生成绩错误:', error);
      setStudentScores([]);
    } finally {
      setScoresLoading(false);
    }
  }, []);

  // 组件加载时获取学生列表
  useEffect(() => {
    fetchStudentList();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 当选中学生变化时，获取该学生的成绩数据
  useEffect(() => {
    if (selectedStudentId) {
      fetchStudentScores(selectedStudentId);
    } else {
      setStudentScores([]);
    }
    // 切换学生时重置所有分页
    setSubjectPage(1);
    setInsightPage(1);
    setStatsPage(1);
  }, [selectedStudentId, fetchStudentScores]);

  // 当成绩数据变化时，重置所有分页
  useEffect(() => {
    setSubjectPage(1);
    setInsightPage(1);
    setStatsPage(1);
  }, [studentScores]);

  // 处理搜索框输入变化
  const handleInputChange = (event, newInputValue) => {
    setSearchKeyword(newInputValue);
    // 当用户输入时，调用API搜索
    if (newInputValue && newInputValue.trim().length > 0) {
      fetchStudentList(newInputValue.trim());
    } else {
      // 如果输入为空，重新获取全部列表
      fetchStudentList('');
    }
  };

  // 处理搜索框点击事件 - 点击搜索框时调用接口
  const handleSearchClick = () => {
    console.log('搜索框被点击，当前搜索关键词:', searchKeyword);
    // 点击搜索框时，调用接口获取学生列表
    // 如果有搜索关键词则传递关键词，否则获取全部列表
    const keyword = searchKeyword && searchKeyword.trim().length > 0 
      ? searchKeyword.trim() 
      : '';
    console.log('调用接口获取学生列表，关键词:', keyword);
    fetchStudentList(keyword);
  };

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
    // 切换标签页时重置所有分页
    setSubjectPage(1);
    setInsightPage(1);
    setStatsPage(1);
  };

  const handleStudentChange = (event, newValue) => {
    if (newValue) {
      setSelectedStudentId(newValue.id);
      setSearchKeyword(''); // 选中学生后清空搜索关键词
      setActiveTab(0); // 切换学生时重置到第一个标签页
      // 切换学生时重置所有分页
      setSubjectPage(1);
      setInsightPage(1);
      setStatsPage(1);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'excellent': return '#10B981';
      case 'good': return '#06B6D4';
      case 'warning': return '#F59E0B';
      case 'danger': return '#EF4444';
      default: return '#6B7280';
    }
  };

  const getTrendIcon = (trend) => {
    if (trend === 'up') return '↗️';
    if (trend === 'down') return '↘️';
    return '➡️';
  };

  // 处理成绩数据，按学科分组并计算统计信息
  const processSubjectScores = () => {
    if (!studentScores || studentScores.length === 0) {
      return [];
    }

    // 按学科分组
    const subjectMap = {};
    
    studentScores.forEach(score => {
      const subject = score.subject || '未知学科';
      if (!subjectMap[subject]) {
        subjectMap[subject] = [];
      }
      subjectMap[subject].push({
        ...score,
        examDate: score.exam_date ? new Date(score.exam_date) : null,
      });
    });

    // 计算每个学科的统计信息
    const subjectStats = Object.keys(subjectMap).map(subject => {
      const scores = subjectMap[subject];
      
      // 按考试时间排序
      const sortedScores = scores
        .filter(s => s.examDate && !isNaN(s.examDate.getTime()))
        .sort((a, b) => a.examDate - b.examDate);

      // 计算平均分
      const totalScore = scores.reduce((sum, s) => sum + (s.score || 0), 0);
      const averageScore = scores.length > 0 ? totalScore / scores.length : 0;

      // 计算最高分和最低分
      const scoreValues = scores.map(s => s.score || 0);
      const maxScore = Math.max(...scoreValues, 0);
      const minScore = Math.min(...scoreValues, 0);

      // 计算趋势（比较最早和最晚的两次考试）
      let trend = 'stable';
      if (sortedScores.length >= 2) {
        const firstScore = sortedScores[0].score || 0;
        const lastScore = sortedScores[sortedScores.length - 1].score || 0;
        const diff = lastScore - firstScore;
        
        if (diff > 2) {
          trend = 'up';
        } else if (diff < -2) {
          trend = 'down';
        }
      }

      // 计算百分比（基于总分）
      const totalScoreValue = scores[0]?.total_score || 100;
      const percentage = totalScoreValue > 0 ? (averageScore / totalScoreValue) * 100 : 0;

      return {
        name: subject,
        averageScore: Math.round(averageScore * 10) / 10,
        maxScore,
        minScore,
        trend,
        count: scores.length,
        percentage: Math.round(percentage * 10) / 10,
        scores: sortedScores,
      };
    });

    // 按平均分降序排序
    return subjectStats.sort((a, b) => b.averageScore - a.averageScore);
  };

  // 计算最新成绩的平均分（每个学科最新一次成绩的平均分）
  const calculateLatestAverageScore = () => {
    if (!studentScores || studentScores.length === 0) {
      return 0;
    }

    // 按学科分组
    const subjectMap = {};
    
    studentScores.forEach(score => {
      const subject = score.subject || '未知学科';
      if (!subjectMap[subject]) {
        subjectMap[subject] = [];
      }
      subjectMap[subject].push({
        ...score,
        examDate: score.exam_date ? new Date(score.exam_date) : null,
      });
    });

    // 获取每个学科的最新成绩
    const latestScores = [];
    Object.keys(subjectMap).forEach(subject => {
      const scores = subjectMap[subject];
      // 按考试时间排序，获取最新的成绩
      const sortedScores = scores
        .filter(s => s.examDate && !isNaN(s.examDate.getTime()))
        .sort((a, b) => b.examDate - a.examDate); // 降序，最新的在前
      
      if (sortedScores.length > 0) {
        latestScores.push(sortedScores[0].score || 0);
      } else {
        // 如果没有有效日期，使用第一个成绩
        if (scores.length > 0) {
          latestScores.push(scores[0].score || 0);
        }
      }
    });

    // 计算平均分
    if (latestScores.length === 0) {
      return 0;
    }
    
    const sum = latestScores.reduce((acc, score) => acc + score, 0);
    const average = sum / latestScores.length;
    return Math.round(average * 10) / 10; // 保留一位小数
  };

  // 获取成绩洞察数据
  const getScoreInsights = () => {
    const subjectStats = processSubjectScores();
    if (subjectStats.length === 0) {
      return {
        strongSubjects: [],
        weakSubjects: [],
        improvedSubjects: [],
        declinedSubjects: [],
      };
    }

    // 优势科目（平均分最高的前2个）
    const strongSubjects = subjectStats
      .filter(s => s.averageScore >= 80)
      .slice(0, 2)
      .map(s => ({
        name: s.name,
        score: s.averageScore,
        description: `${s.name}平均分${s.averageScore}分，表现优秀`,
      }));

    // 待提升科目（平均分最低的前2个）
    const weakSubjects = subjectStats
      .filter(s => s.averageScore < 80)
      .slice(-2)
      .reverse()
      .map(s => ({
        name: s.name,
        score: s.averageScore,
        description: `${s.name}平均分${s.averageScore}分，需要重点关注`,
      }));

    // 进步显著的科目（趋势上升且分数提升超过5分）
    const improvedSubjects = subjectStats
      .filter(s => {
        if (!s.scores || s.scores.length < 2) return false;
        const firstScore = s.scores[0].score || 0;
        const lastScore = s.scores[s.scores.length - 1].score || 0;
        return lastScore - firstScore >= 5;
      })
      .map(s => {
        const firstScore = s.scores[0].score || 0;
        const lastScore = s.scores[s.scores.length - 1].score || 0;
        const improvement = lastScore - firstScore;
        return {
          name: s.name,
          improvement: improvement.toFixed(1),
          description: `${s.name}成绩提升${improvement.toFixed(1)}分`,
        };
      });

    // 下降的科目（趋势下降）
    const declinedSubjects = subjectStats
      .filter(s => {
        if (!s.scores || s.scores.length < 2) return false;
        return s.trend === 'down';
      })
      .map(s => {
        const firstScore = s.scores[0].score || 0;
        const lastScore = s.scores[s.scores.length - 1].score || 0;
        const decline = firstScore - lastScore;
        return {
          name: s.name,
          decline: decline.toFixed(1),
          description: `${s.name}成绩下降${decline.toFixed(1)}分，需要关注`,
        };
      });

    return {
      strongSubjects,
      weakSubjects,
      improvedSubjects,
      declinedSubjects,
    };
  };

  // 获取所有成绩按时间排序的列表
  const getAllScoresByTime = () => {
    if (!studentScores || studentScores.length === 0) {
      return [];
    }

    return studentScores
      .map(score => ({
        ...score,
        examDate: score.exam_date ? new Date(score.exam_date) : null,
      }))
      .filter(score => score.examDate && !isNaN(score.examDate.getTime()))
      .sort((a, b) => a.examDate - b.examDate);
  };

  // 准备趋势图数据
  const prepareChartData = () => {
    if (!studentScores || studentScores.length === 0) {
      return [];
    }

    // 按学科分组
    const subjectMap = {};
    
    studentScores.forEach(score => {
      const subject = score.subject || '未知学科';
      if (!subjectMap[subject]) {
        subjectMap[subject] = [];
      }
      const examDate = score.exam_date ? new Date(score.exam_date) : null;
      if (examDate && !isNaN(examDate.getTime())) {
        subjectMap[subject].push({
          ...score,
          examDate,
        });
      }
    });

    // 获取所有唯一的考试日期
    const allDates = new Set();
    Object.values(subjectMap).forEach(scores => {
      scores.forEach(score => {
        if (score.examDate) {
          const dateStr = `${score.examDate.getFullYear()}-${String(score.examDate.getMonth() + 1).padStart(2, '0')}-${String(score.examDate.getDate()).padStart(2, '0')}`;
          allDates.add(dateStr);
        }
      });
    });

    // 按日期排序
    const sortedDates = Array.from(allDates).sort();

    // 为每个日期创建数据点
    const chartData = sortedDates.map(date => {
      const dataPoint = { date };
      
      // 为每个学科添加该日期的分数
      Object.keys(subjectMap).forEach(subject => {
        const score = subjectMap[subject].find(s => {
          const sDateStr = `${s.examDate.getFullYear()}-${String(s.examDate.getMonth() + 1).padStart(2, '0')}-${String(s.examDate.getDate()).padStart(2, '0')}`;
          return sDateStr === date;
        });
        dataPoint[subject] = score ? score.score : null;
      });

      return dataPoint;
    });

    return chartData;
  };

  // 获取所有学科列表（用于图例）
  const getSubjectList = () => {
    if (!studentScores || studentScores.length === 0) {
      return [];
    }

    const subjects = new Set();
    studentScores.forEach(score => {
      if (score.subject) {
        subjects.add(score.subject);
      }
    });

    return Array.from(subjects);
  };

  // 生成颜色数组
  const getSubjectColors = () => {
    const colors = [
      '#8B5CF6', // 紫色
      '#06B6D4', // 青色
      '#10B981', // 绿色
      '#F59E0B', // 橙色
      '#EF4444', // 红色
      '#6366F1', // 靛蓝色
      '#EC4899', // 粉色
      '#14B8A6', // 青绿色
    ];
    return colors;
  };

  // 基于真实成绩数据计算行为分析指标
  const calculateBehaviorAnalysis = () => {
    if (!studentScores || studentScores.length === 0) {
      return [
        {
          metric: '学习活跃度',
          value: 0,
          status: 'danger',
          description: '暂无考试记录，无法评估学习活跃度',
        },
        {
          metric: '成绩稳定性',
          value: 0,
          status: 'danger',
          description: '暂无成绩数据，无法评估成绩稳定性',
        },
        {
          metric: '进步速度',
          value: 0,
          status: 'danger',
          description: '需要至少2次考试数据才能评估进步速度',
        },
        {
          metric: '平均成绩水平',
          value: 0,
          status: 'danger',
          description: '暂无成绩数据',
        },
        {
          metric: '学科覆盖度',
          value: 0,
          status: 'danger',
          description: '暂无学科数据',
        },
      ];
    }

    const behaviors = [];

    // 1. 学习活跃度 - 基于考试次数
    const totalExams = studentScores.length;
    const activeScore = Math.min(100, (totalExams / 20) * 100); // 假设20次考试为满分
    let activeStatus = 'danger';
    if (activeScore >= 80) activeStatus = 'excellent';
    else if (activeScore >= 60) activeStatus = 'good';
    else if (activeScore >= 40) activeStatus = 'warning';
    
    behaviors.push({
      metric: '学习活跃度',
      value: Math.round(activeScore),
      status: activeStatus,
      description: `共参加${totalExams}次考试，${activeScore >= 80 ? '学习非常积极' : activeScore >= 60 ? '学习较为积极' : activeScore >= 40 ? '学习活跃度一般' : '需要提高学习频率'}`,
    });

    // 2. 成绩稳定性 - 基于成绩方差
    const allScores = studentScores.map(s => s.score || 0);
    const avgScore = allScores.reduce((sum, s) => sum + s, 0) / allScores.length;
    const variance = allScores.reduce((sum, s) => sum + Math.pow(s - avgScore, 2), 0) / allScores.length;
    const stdDev = Math.sqrt(variance);
    // 标准差越小，稳定性越高（假设标准差在0-20之间，20为最不稳定）
    const stabilityScore = Math.max(0, Math.min(100, 100 - (stdDev / 20) * 100));
    let stabilityStatus = 'danger';
    if (stabilityScore >= 80) stabilityStatus = 'excellent';
    else if (stabilityScore >= 60) stabilityStatus = 'good';
    else if (stabilityScore >= 40) stabilityStatus = 'warning';
    
    behaviors.push({
      metric: '成绩稳定性',
      value: Math.round(stabilityScore),
      status: stabilityStatus,
      description: `成绩标准差为${stdDev.toFixed(1)}分，${stabilityScore >= 80 ? '成绩非常稳定' : stabilityScore >= 60 ? '成绩较为稳定' : stabilityScore >= 40 ? '成绩波动较大' : '成绩波动很大，需要关注'}`,
    });

    // 3. 进步速度 - 基于成绩趋势
    if (studentScores.length >= 2) {
      // 按时间排序
      const sortedScores = [...studentScores]
        .map(s => ({
          ...s,
          examDate: s.exam_date ? new Date(s.exam_date) : new Date(0),
        }))
        .filter(s => s.examDate && !isNaN(s.examDate.getTime()))
        .sort((a, b) => a.examDate - b.examDate);

      if (sortedScores.length >= 2) {
        const firstScore = sortedScores[0].score || 0;
        const lastScore = sortedScores[sortedScores.length - 1].score || 0;
        const scoreDiff = lastScore - firstScore;
        const timeDiff = sortedScores[sortedScores.length - 1].examDate - sortedScores[0].examDate;
        const daysDiff = Math.max(1, timeDiff / (1000 * 60 * 60 * 24)); // 天数差
        
        // 计算进步速度评分
        // 如果进步，按每天进步0.5分为满分100分计算
        // 如果下降，按每天下降0.5分为0分计算
        let progressScore;
        if (scoreDiff > 0) {
          // 进步情况：每天进步0.5分为满分
          const improvementRate = scoreDiff / daysDiff;
          progressScore = Math.min(100, (improvementRate / 0.5) * 100);
        } else if (scoreDiff < 0) {
          // 下降情况：每天下降0.5分为0分
          const declineRate = Math.abs(scoreDiff) / daysDiff;
          progressScore = Math.max(0, 100 - (declineRate / 0.5) * 100);
        } else {
          // 保持稳定：50分
          progressScore = 50;
        }
        
        let progressStatus = 'danger';
        if (progressScore >= 70) progressStatus = 'excellent';
        else if (progressScore >= 50) progressStatus = 'good';
        else if (progressScore >= 30) progressStatus = 'warning';
        
        behaviors.push({
          metric: '进步速度',
          value: Math.round(progressScore),
          status: progressStatus,
          description: `从${firstScore.toFixed(1)}分${scoreDiff > 0 ? `提升到${lastScore.toFixed(1)}分，进步${scoreDiff.toFixed(1)}分` : scoreDiff < 0 ? `下降到${lastScore.toFixed(1)}分，下降${Math.abs(scoreDiff).toFixed(1)}分` : `保持${lastScore.toFixed(1)}分，保持稳定`}，${progressScore >= 70 ? '进步速度很快' : progressScore >= 50 ? '进步速度良好' : progressScore >= 30 ? '进步速度一般' : '需要加快学习进度'}`,
        });
      } else {
        behaviors.push({
          metric: '进步速度',
          value: 0,
          status: 'danger',
          description: '需要至少2次有效考试数据才能评估进步速度',
        });
      }
    } else {
      behaviors.push({
        metric: '进步速度',
        value: 0,
        status: 'danger',
        description: '需要至少2次考试数据才能评估进步速度',
      });
    }

    // 4. 平均成绩水平
    const averageScore = avgScore;
    let scoreStatus = 'danger';
    if (averageScore >= 90) scoreStatus = 'excellent';
    else if (averageScore >= 80) scoreStatus = 'good';
    else if (averageScore >= 60) scoreStatus = 'warning';
    
    behaviors.push({
      metric: '平均成绩水平',
      value: Math.round(averageScore),
      status: scoreStatus,
      description: `平均分为${averageScore.toFixed(1)}分，${averageScore >= 90 ? '成绩优秀' : averageScore >= 80 ? '成绩良好' : averageScore >= 60 ? '成绩及格' : '需要努力提高成绩'}`,
    });

    // 5. 学科覆盖度 - 基于参与的学科数量
    const uniqueSubjects = new Set(studentScores.map(s => s.subject || '').filter(s => s));
    const subjectCount = uniqueSubjects.size;
    // 假设5个学科为满分
    const coverageScore = Math.min(100, (subjectCount / 5) * 100);
    let coverageStatus = 'danger';
    if (coverageScore >= 80) coverageStatus = 'excellent';
    else if (coverageScore >= 60) coverageStatus = 'good';
    else if (coverageScore >= 40) coverageStatus = 'warning';
    
    behaviors.push({
      metric: '学科覆盖度',
      value: Math.round(coverageScore),
      status: coverageStatus,
      description: `共参与${subjectCount}个学科的学习，${coverageScore >= 80 ? '学科覆盖全面' : coverageScore >= 60 ? '学科覆盖较好' : coverageScore >= 40 ? '学科覆盖一般' : '需要扩大学习范围'}`,
    });

    // 6. 最近表现 - 最近3次考试的平均分
    if (studentScores.length >= 3) {
      const sortedScores = [...studentScores]
        .map(s => ({
          ...s,
          examDate: s.exam_date ? new Date(s.exam_date) : new Date(0),
        }))
        .filter(s => s.examDate && !isNaN(s.examDate.getTime()))
        .sort((a, b) => b.examDate - a.examDate); // 降序，最新的在前
      
      const recentScores = sortedScores.slice(0, 3).map(s => s.score || 0);
      const recentAvg = recentScores.reduce((sum, s) => sum + s, 0) / recentScores.length;
      const overallAvg = avgScore;
      const recentDiff = recentAvg - overallAvg;
      
      let recentStatus = 'warning';
      if (recentDiff > 5) recentStatus = 'excellent';
      else if (recentDiff > 0) recentStatus = 'good';
      else if (recentDiff > -5) recentStatus = 'warning';
      else recentStatus = 'danger';
      
      behaviors.push({
        metric: '最近表现',
        value: Math.round(recentAvg),
        status: recentStatus,
        description: `最近3次考试平均分为${recentAvg.toFixed(1)}分，${recentDiff > 5 ? '相比整体表现有明显提升' : recentDiff > 0 ? '相比整体表现有所提升' : recentDiff > -5 ? '与整体表现基本一致' : '相比整体表现有所下降，需要关注'}`,
      });
    }

    return behaviors;
  };

  // 基于真实数据生成AI洞察
  const generateAIInsights = () => {
    const insights = [];
    
    if (!studentScores || studentScores.length === 0) {
      return [
        {
          type: '数据不足',
          priority: 'medium',
          content: '当前暂无成绩数据，无法生成AI洞察。请先添加学生的考试成绩数据。',
          category: 'data',
        },
      ];
    }

    const subjectStats = processSubjectScores();
    const scoreInsights = getScoreInsights();
    const behaviors = calculateBehaviorAnalysis();
    
    // 1. 整体学习表现分析
    const avgScore = subjectStats.length > 0 
      ? subjectStats.reduce((sum, s) => sum + s.averageScore, 0) / subjectStats.length 
      : 0;
    
    if (avgScore >= 90) {
      insights.push({
        type: '优秀表现',
        priority: 'low',
        content: `恭喜！您的平均成绩达到${avgScore.toFixed(1)}分，表现优秀。继续保持当前的学习状态，可以尝试挑战更高难度的内容，或者帮助其他同学共同进步。`,
        category: 'performance',
      });
    } else if (avgScore >= 80) {
      insights.push({
        type: '良好表现',
        priority: 'low',
        content: `您的平均成绩为${avgScore.toFixed(1)}分，表现良好。建议继续保持，并在薄弱环节加强练习，争取达到优秀水平。`,
        category: 'performance',
      });
    } else if (avgScore >= 60) {
      insights.push({
        type: '需要提升',
        priority: 'high',
        content: `您的平均成绩为${avgScore.toFixed(1)}分，还有较大提升空间。建议制定详细的学习计划，加强基础知识的巩固，多做练习题，争取在下一次考试中取得更好的成绩。`,
        category: 'performance',
      });
    } else {
      insights.push({
        type: '重点关注',
        priority: 'high',
        content: `您的平均成绩为${avgScore.toFixed(1)}分，需要重点关注。建议：1) 制定系统的学习计划；2) 加强基础知识的学习；3) 寻求老师或同学的帮助；4) 增加学习时间投入。`,
        category: 'performance',
      });
    }

    // 2. 优势科目分析
    if (scoreInsights.strongSubjects.length > 0) {
      const strongSubjectNames = scoreInsights.strongSubjects.map(s => s.name).join('、');
      insights.push({
        type: '优势科目',
        priority: 'low',
        content: `${strongSubjectNames}是您的优势科目，平均分都在80分以上。建议：1) 保持优势科目的学习强度；2) 总结成功的学习方法，应用到其他科目；3) 可以适当帮助其他同学，教学相长。`,
        category: 'strength',
      });
    }

    // 3. 薄弱科目分析
    if (scoreInsights.weakSubjects.length > 0) {
      const weakSubjectNames = scoreInsights.weakSubjects.map(s => s.name).join('、');
      const weakScores = scoreInsights.weakSubjects.map(s => s.score);
      const minScore = Math.min(...weakScores);
      
      insights.push({
        type: '薄弱科目',
        priority: 'high',
        content: `${weakSubjectNames}需要重点关注，平均分较低（最低为${minScore.toFixed(1)}分）。建议：1) 增加这些科目的学习时间；2) 从基础知识开始系统复习；3) 多做相关练习题；4) 及时向老师请教不懂的问题；5) 可以寻找学习伙伴互相督促。`,
        category: 'weakness',
      });
    }

    // 4. 进步趋势分析
    if (scoreInsights.improvedSubjects.length > 0) {
      const improvedNames = scoreInsights.improvedSubjects.map(s => s.name).join('、');
      insights.push({
        type: '进步显著',
        priority: 'low',
        content: `恭喜！${improvedNames}的成绩有明显提升。这说明您的学习方法是有效的，建议继续保持当前的学习节奏和方法，并尝试将成功经验应用到其他科目。`,
        category: 'improvement',
      });
    }

    // 5. 下降趋势警告
    if (scoreInsights.declinedSubjects.length > 0) {
      const declinedNames = scoreInsights.declinedSubjects.map(s => s.name).join('、');
      insights.push({
        type: '成绩下降',
        priority: 'high',
        content: `需要关注：${declinedNames}的成绩出现下降趋势。建议：1) 分析成绩下降的原因；2) 检查是否在学习方法上出现问题；3) 增加这些科目的复习时间；4) 及时与老师沟通，寻求帮助。`,
        category: 'decline',
      });
    }

    // 6. 学习活跃度分析
    const activeBehavior = behaviors.find(b => b.metric === '学习活跃度');
    if (activeBehavior) {
      if (activeBehavior.value < 40) {
        insights.push({
          type: '学习频率',
          priority: 'high',
          content: `您的学习活跃度较低（${activeBehavior.value}%），考试次数较少。建议：1) 增加学习频率，定期进行自我测试；2) 积极参与课堂活动；3) 完成老师布置的所有作业和练习；4) 制定每周学习计划，确保学习时间。`,
          category: 'activity',
        });
      } else if (activeBehavior.value >= 80) {
        insights.push({
          type: '学习频率',
          priority: 'low',
          content: `您的学习活跃度很高（${activeBehavior.value}%），学习非常积极。继续保持这种学习状态，同时注意劳逸结合，避免过度疲劳。`,
          category: 'activity',
        });
      }
    }

    // 7. 成绩稳定性分析
    const stabilityBehavior = behaviors.find(b => b.metric === '成绩稳定性');
    if (stabilityBehavior && stabilityBehavior.value < 60) {
      insights.push({
        type: '成绩稳定性',
        priority: 'medium',
        content: `您的成绩波动较大（稳定性${stabilityBehavior.value}%），说明学习状态不够稳定。建议：1) 保持规律的学习作息；2) 制定系统的复习计划；3) 避免临时抱佛脚；4) 每次考试后及时总结，找出问题并改进。`,
        category: 'stability',
      });
    }

    // 8. 进步速度分析
    const progressBehavior = behaviors.find(b => b.metric === '进步速度');
    if (progressBehavior) {
      if (progressBehavior.value < 30) {
        insights.push({
          type: '进步速度',
          priority: 'medium',
          content: `您的进步速度较慢（${progressBehavior.value}%）。建议：1) 调整学习方法，寻找更高效的学习方式；2) 增加学习时间投入；3) 寻求老师或优秀同学的指导；4) 设定明确的学习目标，分阶段完成。`,
          category: 'progress',
        });
      } else if (progressBehavior.value >= 70) {
        insights.push({
          type: '进步速度',
          priority: 'low',
          content: `您的进步速度很快（${progressBehavior.value}%），学习效果显著。继续保持，同时可以尝试挑战更高难度的内容，进一步提升自己。`,
          category: 'progress',
        });
      }
    }

    // 9. 学科覆盖度分析
    const coverageBehavior = behaviors.find(b => b.metric === '学科覆盖度');
    if (coverageBehavior && coverageBehavior.value < 60) {
      insights.push({
        type: '学科覆盖',
        priority: 'medium',
        content: `您的学科覆盖度较低（${coverageBehavior.value}%），参与的学科数量较少。建议：1) 平衡各学科的学习时间；2) 不要偏科，全面发展；3) 即使是不擅长的学科也要保持基本的学习投入。`,
        category: 'coverage',
      });
    }

    // 10. 最近表现分析
    const recentBehavior = behaviors.find(b => b.metric === '最近表现');
    if (recentBehavior) {
      if (recentBehavior.status === 'excellent' || recentBehavior.status === 'good') {
        insights.push({
          type: '近期表现',
          priority: 'low',
          content: `您最近的表现很好，最近3次考试平均分为${recentBehavior.value}分，相比之前有明显提升。继续保持这种良好的学习状态，相信您会取得更好的成绩。`,
          category: 'recent',
        });
      } else if (recentBehavior.status === 'danger') {
        insights.push({
          type: '近期表现',
          priority: 'high',
          content: `需要关注：您最近的表现有所下降，最近3次考试平均分为${recentBehavior.value}分。建议：1) 分析最近学习状态不佳的原因；2) 调整学习计划；3) 增加学习时间；4) 及时寻求帮助。`,
          category: 'recent',
        });
      }
    }

    // 11. 综合建议
    if (insights.length === 0) {
      insights.push({
        type: '综合建议',
        priority: 'medium',
        content: '基于当前的学习数据，建议您：1) 保持当前的学习节奏；2) 定期复习已学内容；3) 多做练习题巩固知识；4) 及时总结学习经验。',
        category: 'general',
      });
    }

    // 按优先级排序：high > medium > low
    const priorityOrder = { high: 3, medium: 2, low: 1 };
    insights.sort((a, b) => priorityOrder[b.priority] - priorityOrder[a.priority]);

    return insights;
  };

  // 准备柱状图数据（各学科上一次和最新一次分数对比）
  const prepareBarChartData = () => {
    const subjectStats = processSubjectScores();
    if (subjectStats.length === 0) {
      return [];
    }

    return subjectStats
      .map(subject => {
        if (!subject.scores || subject.scores.length === 0) {
          return null;
        }

        const sortedScores = subject.scores.sort((a, b) => {
          const dateA = a.examDate ? new Date(a.examDate) : new Date(0);
          const dateB = b.examDate ? new Date(b.examDate) : new Date(0);
          return dateA - dateB;
        });
        
        const lastScore = sortedScores[sortedScores.length - 1]?.score || 0;
        const lastDate = sortedScores[sortedScores.length - 1]?.examDate;
        
        // 如果只有一次考试，上一次分数设为null（不显示）
        const hasMultipleScores = sortedScores.length >= 2;
        const firstScore = hasMultipleScores ? (sortedScores[0]?.score || 0) : null;
        const firstDate = hasMultipleScores ? sortedScores[0]?.examDate : null;
        
        // 格式化日期
        const formatDate = (date) => {
          if (!date) return '';
          const d = new Date(date);
          return `${d.getMonth() + 1}/${d.getDate()}`;
        };

        return {
          name: subject.name,
          上一次分数: firstScore,
          最新分数: lastScore,
          上一次日期: firstDate ? formatDate(firstDate) : '',
          最新日期: lastDate ? formatDate(lastDate) : '',
          变化: hasMultipleScores ? (lastScore - firstScore) : null,
          考试次数: sortedScores.length,
        };
      })
      .filter(item => item !== null); // 过滤掉无效数据
  };

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      {/* 学生选择器 */}
      <StyledCard sx={{ mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <SwapHoriz sx={{ color: '#8B5CF6', fontSize: 28 }} />
          <Autocomplete
            value={null}
            onChange={handleStudentChange}
            onInputChange={handleInputChange}
            inputValue={searchKeyword}
            options={studentsData}
            loading={loading}
            getOptionLabel={(option) => option?.name || ''}
            isOptionEqualToValue={(option, value) => {
              if (!value || !option) return false;
              return option.id === value.id;
            }}
            onOpen={handleSearchClick}
            sx={{
              minWidth: 400,
              '& .MuiOutlinedInput-root': {
                color: 'white',
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                '& fieldset': {
                  borderColor: 'rgba(255,255,255,0.3)',
                },
                '&:hover fieldset': {
                  borderColor: 'rgba(255,255,255,0.5)',
                },
                '&.Mui-focused fieldset': {
                  borderColor: '#8B5CF6',
                },
              },
              '& .MuiInputLabel-root': {
                color: 'rgba(255,255,255,0.7)',
                '&.Mui-focused': {
                  color: '#8B5CF6',
                },
              },
              '& .MuiAutocomplete-input': {
                color: 'white',
              },
              '& .MuiAutocomplete-popupIndicator': {
                color: 'white',
              },
              '& .MuiAutocomplete-clearIndicator': {
                color: 'white',
              },
            }}
            renderInput={(params) => (
              <TextField
                {...params}
                label="搜索学生姓名"
                placeholder="输入学生姓名进行搜索..."
                InputProps={{
                  ...params.InputProps,
                  startAdornment: (
                    <>
                      <Search sx={{ color: 'rgba(255,255,255,0.5)', mr: 1 }} />
                      {params.InputProps.startAdornment}
                    </>
                  ),
                  endAdornment: (
                    <>
                      {loading ? <CircularProgress color="inherit" size={20} /> : null}
                      {params.InputProps.endAdornment}
                    </>
                  ),
                }}
              />
            )}
            renderOption={(props, option) => (
              <Box
                component="li"
                {...props}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.5,
                  py: 1.5,
                  px: 2,
                  '&:hover': {
                    backgroundColor: 'rgba(139, 92, 246, 0.1)',
                  },
                }}
              >
                <Avatar
                  sx={{
                    width: 40,
                    height: 40,
                    background: 'linear-gradient(45deg, #8B5CF6, #06B6D4)',
                    fontSize: '1rem',
                    fontWeight: 'bold',
                  }}
                >
                  {option?.name?.charAt(0) || '?'}
                </Avatar>
                <Box sx={{ flexGrow: 1 }}>
                  <Typography variant="body1" sx={{ color: 'white', fontWeight: 500 }}>
                    {option?.name || '未知'}
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.6)' }}>
                    {option?.grade || '未知班级'} {option?.major ? `| ${option.major}` : ''} | 学号: {option?.studentNumber || option?.id || 'N/A'}
                  </Typography>
                </Box>
                <Chip
                  label={`${option?.completedTasks || 0}个任务`}
                  size="small"
                  sx={{
                    background: 'rgba(139, 92, 246, 0.2)',
                    color: '#8B5CF6',
                    border: '1px solid rgba(139, 92, 246, 0.3)',
                  }}
                />
              </Box>
            )}
            noOptionsText={loading ? "正在加载..." : "未找到匹配的学生"}
            filterOptions={(options) => {
              // 不进行客户端过滤，直接返回接口返回的所有数据
              // 搜索功能由后端接口处理
              return options;
            }}
          />
          <Box sx={{ flexGrow: 1 }} />
          <Chip
            label={`共 ${studentsData.length} 名学生`}
            variant="outlined"
            sx={{ color: 'white', borderColor: 'rgba(255,255,255,0.3)' }}
          />
        </Box>
      </StyledCard>

      {/* 学生基本信息卡片 */}
      {!studentData ? (
        <StyledCard>
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 8 }}>
            <CircularProgress sx={{ color: '#8B5CF6' }} />
            <Typography variant="h6" sx={{ ml: 2, color: 'white' }}>
              正在加载学生数据...
            </Typography>
          </Box>
        </StyledCard>
      ) : (
        <StyledCard>
          <Grid container spacing={3} alignItems="center">
            <Grid item xs={12} md={2}>
              <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                <Avatar
                  sx={{
                    width: 100,
                    height: 100,
                    background: 'linear-gradient(45deg, #8B5CF6, #06B6D4)',
                    fontSize: '2rem',
                    fontWeight: 'bold',
                  }}
                >
                  {studentData?.name?.charAt(0) || '?'}
                </Avatar>
              </Box>
            </Grid>
            <Grid item xs={12} md={8}>
              <GradientText variant="h4" gutterBottom>
                {studentData?.name || '未知学生'}
              </GradientText>
              <Box sx={{ display: 'flex', gap: 2, mb: 2, flexWrap: 'wrap' }}>
                <Chip
                  icon={<School />}
                  label={studentData?.grade || '未知班级'}
                  variant="outlined"
                  sx={{ color: 'white', borderColor: 'rgba(255,255,255,0.3)' }}
                />
                <Chip
                  icon={<ScheduleIcon />}
                  label={`入校日期: ${studentData?.joinDate || '未知'}`}
                  variant="outlined"
                  sx={{ color: 'white', borderColor: 'rgba(255,255,255,0.3)' }}
                />
              </Box>
              <Grid container spacing={2}>
                <Grid item xs={6} sm={3}>
                  <Typography variant="body2" color="text.secondary">
                    总学习时长
                  </Typography>
                  <GradientText variant="h6">
                    {studentData?.totalStudyTime || '0小时'}
                  </GradientText>
                </Grid>
                <Grid item xs={6} sm={3}>
                  <Typography variant="body2" color="text.secondary">
                    平均成绩
                  </Typography>
                  <GradientText variant="h6">
                    {scoresLoading 
                      ? '计算中...' 
                      : (studentScores && studentScores.length > 0 
                          ? `${calculateLatestAverageScore()}分` 
                          : `${studentData?.averageScore || 0}分`)}
                  </GradientText>
                </Grid>
                <Grid item xs={6} sm={3}>
                  <Typography variant="body2" color="text.secondary">
                    已完成任务
                  </Typography>
                  <GradientText variant="h6">
                    {studentData?.completedTasks || 0}个
                  </GradientText>
                </Grid>
                <Grid item xs={6} sm={3}>
                  <Typography variant="body2" color="text.secondary">
                    待完成任务
                  </Typography>
                  <Typography variant="h6" sx={{ color: '#F59E0B' }}>
                    {studentData?.pendingTasks || 0}个
                  </Typography>
                </Grid>
              </Grid>
            </Grid>
            <Grid item xs={12} md={2}>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                <Button
                  variant="contained"
                  startIcon={<Download />}
                  sx={{
                    background: 'linear-gradient(45deg, #8B5CF6, #06B6D4)',
                    color: 'white',
                    borderRadius: '12px',
                  }}
                >
                  生成报告
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<Insights />}
                  sx={{
                    color: 'white',
                    borderColor: 'rgba(255,255,255,0.3)',
                    borderRadius: '12px',
                  }}
                >
                  AI建议
                </Button>
              </Box>
            </Grid>
          </Grid>
        </StyledCard>
      )}

      {/* 标签页导航 */}
      <StyledCard sx={{ p: 0 }}>
        <Box sx={{ borderBottom: 1, borderColor: 'rgba(255,255,255,0.1)' }}>
          <Tabs
            value={activeTab}
            onChange={handleTabChange}
            aria-label="学生分析标签页"
            sx={{
              '& .MuiTab-root': {
                color: 'white',
                '&.Mui-selected': {
                  color: '#8B5CF6',
                },
              },
              '& .MuiTabs-indicator': {
                background: 'linear-gradient(90deg, #8B5CF6, #06B6D4)',
              },
            }}
          >
            <Tab icon={<Analytics />} label="学情概览" />
            <Tab icon={<TrendingUp />} label="成绩分析" />
            <Tab icon={<Speed />} label="行为分析" />
            <Tab icon={<Schedule />} label="学习计划" />
            <Tab icon={<Insights />} label="AI洞察" />
          </Tabs>
        </Box>

        {/* 学情概览 */}
        <TabPanel value={activeTab} index={0}>
          {!studentData ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 8 }}>
              <CircularProgress sx={{ color: '#8B5CF6' }} />
              <Typography variant="h6" sx={{ ml: 2, color: 'white' }}>
                正在加载学生数据...
              </Typography>
            </Box>
          ) : (
            <Grid container spacing={3} sx={{ alignItems: 'stretch' }}>
              <Grid item xs={12} lg={6}>
                <Card sx={{ 
                  background: 'rgba(0,0,0,0.2)', 
                  border: '1px solid rgba(255,255,255,0.1)',
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column'
                }}>
                  <CardContent sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                      <Typography variant="h6" sx={{ color: '#8B5CF6' }}>
                        📊 学科成绩分布
                      </Typography>
                      {scoresLoading && (
                        <CircularProgress size={20} sx={{ color: '#8B5CF6' }} />
                      )}
                    </Box>
                    {scoresLoading ? (
                      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 4, flexGrow: 1 }}>
                        <CircularProgress sx={{ color: '#8B5CF6' }} />
                        <Typography variant="body2" sx={{ ml: 2, color: 'rgba(255,255,255,0.7)' }}>
                          正在加载成绩数据...
                        </Typography>
                      </Box>
                    ) : processSubjectScores().length === 0 ? (
                      <Box sx={{ py: 4, textAlign: 'center', flexGrow: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.7)' }}>
                          暂无成绩数据
                        </Typography>
                      </Box>
                    ) : (() => {
                      const allSubjects = processSubjectScores();
                      const subjectsPerPage = 3;                        const totalPages = Math.ceil(allSubjects.length / subjectsPerPage);
                      const startIndex = (subjectPage - 1) * subjectsPerPage;
                      const endIndex = startIndex + subjectsPerPage;
                      const currentPageSubjects = allSubjects.slice(startIndex, endIndex);
                      
                      return (
                        <Box sx={{ display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
                          <List sx={{ flexGrow: 1 }}>
                            {currentPageSubjects.map((subject, index) => {
                              const status = subject.averageScore >= 90 ? 'excellent' : 
                                            subject.averageScore >= 80 ? 'good' : 
                                            subject.averageScore >= 60 ? 'warning' : 'danger';
                              return (
                                <ListItem key={startIndex + index} sx={{ px: 0, mb: 2 }}>
                                  <ListItemText
                                    primary={
                                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                                        <Typography variant="body1" sx={{ color: 'white', fontWeight: 500 }}>
                                          {subject.name}
                                        </Typography>
                                        <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.6)' }}>
                                          {getTrendIcon(subject.trend)}
                                        </Typography>
                                      </Box>
                                    }
                                    secondary={
                                      <Box>
                                        <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.7)', display: 'block' }}>
                                          平均分: {subject.averageScore}分 | 最高: {subject.maxScore}分 | 最低: {subject.minScore}分
                                        </Typography>
                                        <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)', display: 'block', mt: 0.5 }}>
                                          共 {subject.count} 次考试
                                        </Typography>
                                      </Box>
                                    }
                                  />
                                  {/* 科目成绩进度条，显示该科目的完成百分比 */}
                                  <Box sx={{ width: 230, mr: 2 }}>
                                    <ProgressBar variant="determinate" value={subject.percentage} />
                                  </Box>
                                  <Typography 
                                    variant="body2" 
                                    sx={{ 
                                      color: getStatusColor(status),
                                      minWidth: 60,
                                      textAlign: 'right'
                                    }}
                                  >
                                    {subject.averageScore >= 90 ? '优秀' : 
                                     subject.averageScore >= 80 ? '良好' : 
                                     subject.averageScore >= 60 ? '及格' : '需提升'}
                                  </Typography>
                                </ListItem>
                              );
                            })}
                          </List>
                          {totalPages > 1 && (
                            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 'auto', pt: 3 }}>
                              <Pagination
                                count={totalPages}
                                page={subjectPage}
                                onChange={(event, value) => setSubjectPage(value)}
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
                        </Box>
                      );
                    })()}
                  </CardContent>
                </Card>
              </Grid>

              <Grid item xs={12} lg={6}>
                <Card sx={{ 
                  background: 'rgba(0,0,0,0.2)', 
                  border: '1px solid rgba(255,255,255,0.1)',
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column'
                }}>
                  <CardContent sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                    <Typography variant="h6" gutterBottom sx={{ color: '#06B6D4' }}>
                      📈 成绩趋势对比
                    </Typography>
                    {scoresLoading ? (
                      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 4, flexGrow: 1 }}>
                        <CircularProgress sx={{ color: '#06B6D4' }} />
                      </Box>
                    ) : processSubjectScores().length === 0 ? (
                      <Box sx={{ py: 4, textAlign: 'center', flexGrow: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.7)' }}>
                          暂无成绩数据
                        </Typography>
                      </Box>
                    ) : (
                      <Box sx={{ mt: 2, flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                        {(() => {
                          const subjectsWithTrend = processSubjectScores().filter(
                            subject => subject.scores && subject.scores.length >= 2
                          );
                          
                          if (subjectsWithTrend.length === 0) {
                            return (
                              <Box sx={{ flexGrow: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.7)', textAlign: 'center', py: 2 }}>
                                  需要至少2次考试数据才能显示趋势对比
                                </Typography>
                              </Box>
                            );
                          }
                          
                          return (
                            <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                              {subjectsWithTrend.slice(0, 5).map((subject, index) => {
                                const firstScore = subject.scores[0].score || 0;
                                const lastScore = subject.scores[subject.scores.length - 1].score || 0;
                                const scoreDiff = lastScore - firstScore;
                                const progress = subject.scores.length > 0 ? 
                                  ((lastScore - subject.minScore) / (subject.maxScore - subject.minScore || 1)) * 100 : 0;
                                
                                return (
                                  <Box key={index} sx={{ mb: 3 }}>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                                      <Box>
                                        <Typography variant="body2" sx={{ color: 'white', fontWeight: 500 }}>
                                          {subject.name}
                                        </Typography>
                                        <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.6)' }}>
                                          上一次: {firstScore}分 → 最近: {lastScore}分
                                          {scoreDiff !== 0 && (
                                            <span style={{ 
                                              color: scoreDiff > 0 ? '#10B981' : '#EF4444',
                                              marginLeft: '8px'
                                            }}>
                                              {scoreDiff > 0 ? '↑' : '↓'} {Math.abs(scoreDiff).toFixed(1)}分
                                            </span>
                                          )}
                                        </Typography>
                                      </Box>
                                      <Typography variant="body2" sx={{ color: 'white' }}>
                                        {subject.averageScore.toFixed(1)}分
                                      </Typography>
                                    </Box>
                                    <ProgressBar variant="determinate" value={Math.max(0, Math.min(100, progress))} />
                                  </Box>
                                );
                              })}
                            </Box>
                          );
                        })()}
                      </Box>
                    )}
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          )}
        </TabPanel>

        {/* 成绩分析 */}
        <TabPanel value={activeTab} index={1}>
          {!studentData ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 8 }}>
              <CircularProgress sx={{ color: '#8B5CF6' }} />
              <Typography variant="h6" sx={{ ml: 2, color: 'white' }}>
                正在加载学生数据...
              </Typography>
            </Box>
          ) : (
            <>
              <Typography variant="h6" gutterBottom sx={{ color: '#8B5CF6', mb: 3 }}>
                📈 成绩趋势分析
              </Typography>
              <Grid container spacing={3}>
                {/* 成绩对比图 调整位置 ，可通过sx={{ mt: 10 }}调整位置*/}
                <Grid item xs={12} lg={8}>  
                  <Card sx={{ background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)' }}>
                    <CardContent>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                        <Typography variant="h6" sx={{ color: '#8B5CF6' }}>
                          📊 成绩对比图（上一次 vs 最新）
                        </Typography>
                        {scoresLoading && (
                          <CircularProgress size={20} sx={{ color: '#8B5CF6' }} />
                        )}
                      </Box>
                      {scoresLoading ? (
                        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 8 }}>
                          <CircularProgress sx={{ color: '#8B5CF6' }} />
                          <Typography variant="body2" sx={{ ml: 2, color: 'rgba(255,255,255,0.7)' }}>
                            正在加载成绩数据...
                          </Typography>
                        </Box>
                      ) : prepareBarChartData().length === 0 ? (
                        <Box sx={{ py: 8, textAlign: 'center' }}>
                          <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.7)' }}>
                            暂无成绩数据
                          </Typography>
                        </Box>
                      ) : (
                        <ChartContainer>
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                              data={prepareBarChartData()}
                              margin={{ top: 20, right: 30, left: 20, bottom: 60 }}
                              barCategoryGap="20%"
                            >
                              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                              <XAxis 
                                dataKey="name" 
                                stroke="rgba(255,255,255,0.7)"
                                style={{ fontSize: '12px' }}
                                angle={-45}
                                textAnchor="end"
                                height={100}
                              />
                              <YAxis 
                                stroke="rgba(255,255,255,0.7)"
                                style={{ fontSize: '12px' }}
                                domain={[0, 'auto']}
                                label={{ value: '分数', angle: -90, position: 'insideLeft', style: { fill: 'rgba(255,255,255,0.7)' } }}
                              />
                              <Tooltip 
                                contentStyle={{
                                  backgroundColor: 'rgba(0, 0, 0, 0.95)',
                                  border: '1px solid rgba(255,255,255,0.2)',
                                  borderRadius: '8px',
                                  color: 'white',
                                  padding: '10px'
                                }}
                                wrapperStyle={{
                                  backgroundColor: 'transparent'
                                }}
                                labelStyle={{ 
                                  color: 'rgba(255,255,255,0.9)',
                                  backgroundColor: 'transparent',
                                  marginBottom: '5px'
                                }}
                                itemStyle={{
                                  color: 'rgba(255,255,255,0.9)',
                                  backgroundColor: 'transparent'
                                }}
                                cursor={{ fill: 'rgba(255,255,255,0.1)' }}
                                formatter={(value, name) => {
                                  if (value === null || value === undefined) return ['暂无', name];
                                  if (name === '上一次分数') return [`${value.toFixed(1)}分`, '上一次分数'];
                                  if (name === '最新分数') return [`${value.toFixed(1)}分`, '最新分数'];
                                  if (name === '变化') {
                                    if (value === null || value === undefined) return ['暂无', '变化'];
                                    const change = parseFloat(value);
                                    const sign = change >= 0 ? '+' : '';
                                    return [`${sign}${change.toFixed(1)}分`, '变化'];
                                  }
                                  return [value, name];
                                }}
                                labelFormatter={(label) => {
                                  const data = prepareBarChartData().find(d => d.name === label);
                                  if (data) {
                                    if (data.上一次日期 && data.上一次日期 !== '') {
                                      return `${label} (${data.上一次日期} → ${data.最新日期})`;
                                    } else {
                                      return `${label} (${data.最新日期})`;
                                    }
                                  }
                                  return label;
                                }}
                              />
                              <Legend 
                                wrapperStyle={{ color: 'rgba(255,255,255,0.9)' }}
                                iconType="rect"
                              />
                              <Bar 
                                dataKey="上一次分数" 
                                fill="#8B5CF6"
                                radius={[8, 8, 0, 0]}
                                name="上一次分数"
                                barSize={40}
                              />
                              <Bar 
                                dataKey="最新分数" 
                                fill="#10B981"
                                radius={[8, 8, 0, 0]}
                                name="最新分数"
                                barSize={40}
                              />
                            </BarChart>
                          </ResponsiveContainer>
                        </ChartContainer>
                      )}
                    </CardContent>
                  </Card>
                </Grid>
                <Grid item xs={12} lg={4}>
                  <Card sx={{ background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)', mb: 3 }}>
                    <CardContent>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                        <Typography variant="h6" sx={{ color: '#10B981' }}>
                          💡 成绩洞察
                        </Typography>
                        {scoresLoading && (
                          <CircularProgress size={20} sx={{ color: '#10B981' }} />
                        )}
                      </Box>
                      {scoresLoading ? (
                        <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                          <CircularProgress sx={{ color: '#10B981' }} />
                        </Box>
                      ) : (() => {
                        const insights = getScoreInsights();
                        const hasInsights = insights.strongSubjects.length > 0 || 
                                          insights.weakSubjects.length > 0 || 
                                          insights.improvedSubjects.length > 0 ||
                                          insights.declinedSubjects.length > 0;
                        
                        if (!hasInsights) {
                          return (
                            <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.7)', textAlign: 'center', py: 2 }}>
                              暂无成绩洞察数据
                            </Typography>
                          );
                        }

                        // 将所有洞察项合并成一个数组
                        const allInsights = [
                          ...insights.strongSubjects.map(item => ({ ...item, type: 'strong', label: '优势科目', icon: TrendingUp, color: '#10B981' })),
                          ...insights.improvedSubjects.map(item => ({ ...item, type: 'improved', label: '进步显著', icon: CheckCircle, color: '#06B6D4' })),
                          ...insights.weakSubjects.map(item => ({ ...item, type: 'weak', label: '待提升', icon: Warning, color: '#F59E0B' })),
                          ...insights.declinedSubjects.map(item => ({ ...item, type: 'declined', label: '需要关注', icon: Warning, color: '#EF4444' })),
                        ];

                        // 分页逻辑
                        const insightsPerPage = 3;
                        const totalPages = Math.ceil(allInsights.length / insightsPerPage);
                        const startIndex = (insightPage - 1) * insightsPerPage;
                        const endIndex = startIndex + insightsPerPage;
                        const currentPageInsights = allInsights.slice(startIndex, endIndex);

                        return (
                          <>
                            <List>
                              {currentPageInsights.map((insight, index) => {
                                const IconComponent = insight.icon;
                                return (
                                  <ListItem key={`${insight.type}-${startIndex + index}`} sx={{ px: 0 }}>
                                    <ListItemIcon>
                                      <IconComponent sx={{ color: insight.color }} />
                                    </ListItemIcon>
                                    <ListItemText
                                      primary={insight.label}
                                      secondary={insight.description}
                                    />
                                  </ListItem>
                                );
                              })}
                            </List>
                            {totalPages > 1 && (
                              <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
                                <Pagination
                                  count={totalPages}
                                  page={insightPage}
                                  onChange={(event, value) => setInsightPage(value)}
                                  color="primary"
                                  size="small"
                                  sx={{
                                    '& .MuiPaginationItem-root': {
                                      color: 'rgba(255,255,255,0.7)',
                                      '&.Mui-selected': {
                                        backgroundColor: '#10B981',
                                        color: 'white',
                                        '&:hover': {
                                          backgroundColor: '#059669',
                                        },
                                      },
                                      '&:hover': {
                                        backgroundColor: 'rgba(16, 185, 129, 0.1)',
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
                    </CardContent>
                  </Card>

                  {/* 学科成绩统计 */}
                  <Card sx={{ background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)' }}>
                    <CardContent>
                      <Typography variant="h6" gutterBottom sx={{ color: '#06B6D4' }}>
                        📈 学科成绩统计
                      </Typography>
                      {scoresLoading ? (
                        <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                          <CircularProgress sx={{ color: '#06B6D4' }} />
                        </Box>
                      ) : processSubjectScores().length === 0 ? (
                        <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.7)', textAlign: 'center', py: 2 }}>
                          暂无学科数据
                        </Typography>
                      ) : (() => {
                        const allSubjects = processSubjectScores();
                        const subjectsPerPage = 3;
                        const totalPages = Math.ceil(allSubjects.length / subjectsPerPage);
                        const startIndex = (statsPage - 1) * subjectsPerPage;
                        const endIndex = startIndex + subjectsPerPage;
                        const currentPageSubjects = allSubjects.slice(startIndex, endIndex);

                        return (
                          <>
                            <List>
                              {currentPageSubjects.map((subject, index) => (
                                <ListItem key={startIndex + index} sx={{ px: 0, py: 1 }}>
                                  <ListItemText
                                    primary={
                                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <Typography variant="body2" sx={{ color: 'white' }}>
                                          {subject.name}
                                        </Typography>
                                        <Typography variant="body2" sx={{ color: getStatusColor(
                                          subject.averageScore >= 90 ? 'excellent' : 
                                          subject.averageScore >= 80 ? 'good' : 
                                          subject.averageScore >= 60 ? 'warning' : 'danger'
                                        ) }}>
                                          {subject.averageScore.toFixed(1)}分
                                        </Typography>
                                      </Box>
                                    }
                                    secondary={
                                      <Box sx={{ mt: 0.5 }}>
                                        <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.6)' }}>
                                          最高: {subject.maxScore}分 | 最低: {subject.minScore}分 | 共{subject.count}次
                                        </Typography>
                                      </Box>
                                    }
                                  />
                                </ListItem>
                              ))}
                            </List>
                            {totalPages > 1 && (
                              <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
                                <Pagination
                                  count={totalPages}
                                  page={statsPage}
                                  onChange={(event, value) => setStatsPage(value)}
                                  color="primary"
                                  size="small"
                                  sx={{
                                    '& .MuiPaginationItem-root': {
                                      color: 'rgba(255,255,255,0.7)',
                                      '&.Mui-selected': {
                                        backgroundColor: '#06B6D4',
                                        color: 'white',
                                        '&:hover': {
                                          backgroundColor: '#0891B2',
                                        },
                                      },
                                      '&:hover': {
                                        backgroundColor: 'rgba(6, 182, 212, 0.1)',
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
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>
            </>
          )}
        </TabPanel>

        {/* 行为分析 */}
        <TabPanel value={activeTab} index={2}>
          {!studentData ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 8 }}>
              <CircularProgress sx={{ color: '#8B5CF6' }} />
              <Typography variant="h6" sx={{ ml: 2, color: 'white' }}>
                正在加载学生数据...
              </Typography>
            </Box>
          ) : (
            <>
              <Typography variant="h6" gutterBottom sx={{ color: '#06B6D4', mb: 3 }}>
                ⚡ 学习行为分析
              </Typography>
              {scoresLoading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 8 }}>
                  <CircularProgress sx={{ color: '#06B6D4' }} />
                  <Typography variant="body2" sx={{ ml: 2, color: 'rgba(255,255,255,0.7)' }}>
                    正在加载行为分析数据...
                  </Typography>
                </Box>
              ) : (
                <Grid container spacing={3}>
                  {calculateBehaviorAnalysis().map((behavior, index) => (
                    <Grid item xs={12} md={6} key={index}>
                      <Card sx={{ background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)' }}>
                        <CardContent>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                            <Typography variant="h6" sx={{ color: 'white' }}>
                              {behavior?.metric || '未知指标'}
                            </Typography>
                            <Typography variant="h4" sx={{ color: getStatusColor(behavior?.status) }}>
                              {behavior?.value || 0}{behavior?.metric === '平均成绩水平' || behavior?.metric === '最近表现' ? '分' : '%'}
                            </Typography>
                          </Box>
                          <ProgressBar
                            variant="determinate"
                            value={behavior?.value || 0}
                            sx={{
                              mb: 2,
                              '& .MuiLinearProgress-bar': {
                                background: getStatusColor(behavior?.status),
                              },
                            }}
                          />
                          <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.7)' }}>
                            {behavior?.description || '暂无描述'}
                          </Typography>
                        </CardContent>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              )}
            </>
          )}
        </TabPanel>

        {/* 学习计划 */}
        <TabPanel value={activeTab} index={3}>
          {!studentData ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 8 }}>
              <CircularProgress sx={{ color: '#8B5CF6' }} />
              <Typography variant="h6" sx={{ ml: 2, color: 'white' }}>
                正在加载学生数据...
              </Typography>
            </Box>
          ) : (
            <>
              <Typography variant="h6" gutterBottom sx={{ color: '#F59E0B', mb: 3 }}>
                📅 学习计划安排
              </Typography>
              <Card sx={{ background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)' }}>
                <CardContent>
                  <Box sx={{ 
                    display: 'flex', 
                    flexDirection: 'column', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    py: 12,
                    textAlign: 'center'
                  }}>
                    <Schedule sx={{ fontSize: 80, color: '#F59E0B', mb: 3, opacity: 0.5 }} />
                    <Typography variant="h5" sx={{ color: 'rgba(255,255,255,0.9)', mb: 2, fontWeight: 500 }}>
                      数据分析功能正在开发中
                    </Typography>
                    <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.7)' }}>
                      敬请期待...
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            </>
          )}
        </TabPanel>

        {/* AI洞察 */}
        <TabPanel value={activeTab} index={4}>
          {!studentData ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 8 }}>
              <CircularProgress sx={{ color: '#8B5CF6' }} />
              <Typography variant="h6" sx={{ ml: 2, color: 'white' }}>
                正在加载学生数据...
              </Typography>
            </Box>
          ) : (
            <>
              <Typography variant="h6" gutterBottom sx={{ color: '#8B5CF6', mb: 3 }}>
                🤖 AI智能洞察
              </Typography>
              {scoresLoading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 8 }}>
                  <CircularProgress sx={{ color: '#8B5CF6' }} />
                  <Typography variant="body2" sx={{ ml: 2, color: 'rgba(255,255,255,0.7)' }}>
                    正在分析数据，生成AI洞察...
                  </Typography>
                </Box>
              ) : (
                <Grid container spacing={3}>
                  {generateAIInsights().map((insight, index) => {
                    const getPriorityColor = (priority) => {
                      switch (priority) {
                        case 'high': return '#EF4444';
                        case 'medium': return '#F59E0B';
                        case 'low': return '#10B981';
                        default: return '#6B7280';
                      }
                    };

                    const getPriorityLabel = (priority) => {
                      switch (priority) {
                        case 'high': return '高优先级';
                        case 'medium': return '中优先级';
                        case 'low': return '低优先级';
                        default: return '普通';
                      }
                    };

                    const getCategoryIcon = (category) => {
                      switch (category) {
                        case 'performance': return '📊';
                        case 'strength': return '⭐';
                        case 'weakness': return '⚠️';
                        case 'improvement': return '📈';
                        case 'decline': return '📉';
                        case 'activity': return '⚡';
                        case 'stability': return '📐';
                        case 'progress': return '🚀';
                        case 'coverage': return '📚';
                        case 'recent': return '🕐';
                        case 'data': return '📋';
                        default: return '💡';
                      }
                    };

                    return (
                      <Grid item xs={12} key={index}>
                        <Accordion 
                          defaultExpanded={insight.priority === 'high'}
                          sx={{ 
                            background: 'rgba(0,0,0,0.2)', 
                            border: '1px solid rgba(255,255,255,0.1)',
                            '&:before': {
                              display: 'none',
                            },
                          }}
                        >
                          <AccordionSummary 
                            expandIcon={<ExpandMore sx={{ color: 'white' }} />}
                            sx={{
                              '&:hover': {
                                backgroundColor: 'rgba(139, 92, 246, 0.05)',
                              },
                            }}
                          >
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%' }}>
                              <Typography variant="h6" sx={{ fontSize: '1.2rem' }}>
                                {getCategoryIcon(insight.category)}
                              </Typography>
                              <Typography 
                                variant="h6" 
                                sx={{ 
                                  color: getPriorityColor(insight.priority),
                                  fontWeight: insight.priority === 'high' ? 600 : 500,
                                  flexGrow: 1,
                                }}
                              >
                                {insight.type}
                              </Typography>
                              <Chip
                                label={getPriorityLabel(insight.priority)}
                                size="small"
                                sx={{
                                  background: getPriorityColor(insight.priority),
                                  color: 'white',
                                  fontWeight: 500,
                                }}
                              />
                            </Box>
                          </AccordionSummary>
                          <AccordionDetails>
                            <Typography 
                              variant="body1" 
                              sx={{ 
                                color: 'rgba(255,255,255,0.9)', 
                                lineHeight: 1.8,
                                whiteSpace: 'pre-line',
                              }}
                            >
                              {insight.content}
                            </Typography>
                            {insight.category && insight.category !== 'data' && (
                              <Box sx={{ mt: 3, pt: 2, borderTop: '1px solid rgba(255,255,255,0.1)' }}>
                                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)' }}>
                                  基于 {studentScores.length} 次考试成绩数据智能分析生成
                                </Typography>
                              </Box>
                            )}
                          </AccordionDetails>
                        </Accordion>
                      </Grid>
                    );
                  })}
                  {generateAIInsights().length === 0 && (
                    <Grid item xs={12}>
                      <Box sx={{ py: 8, textAlign: 'center' }}>
                        <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.7)' }}>
                          暂无AI洞察数据
                        </Typography>
                      </Box>
                    </Grid>
                  )}
                </Grid>
              )}
            </>
          )}
        </TabPanel>
      </StyledCard>
    </Container>
  );
};

export default IndividualStudentAnalysis;