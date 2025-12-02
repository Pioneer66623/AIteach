import React, { useState, useRef } from 'react';
import {
  Box,
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  CardActions,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Chip,
  IconButton,
  Paper,
  Divider,
  Menu,
  MenuItem,
  Breadcrumbs,
  Link,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Select,
  FormControl,
  InputLabel,
  Alert,
  LinearProgress,
  FormControlLabel,
  Switch,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Badge,
  Tooltip,
  Snackbar,
} from '@mui/material';
import {
  Folder,
  CloudUpload,
  Search,
  MoreVert,
  Delete,
  Edit,
  Download,
  Share,
  Star,
  StarBorder,
  InsertDriveFile,
  Image,
  VideoFile,
  AudioFile,
  PictureAsPdf,
  Sync,
  ViewList,
  ViewModule,
  CreateNewFolder,
  DriveFileMove,
  ContentCopy,
  Archive,
  Lock,
  Analytics,
  FolderOpen,
  Home,
  NavigateNext,
  CheckCircle,
  School,
  Book,
  Timeline,
  ContactSupport,
  EmojiEvents,
  Assignment,
  Quiz,
  Assessment,
  Grade,
  People,
  Timeline as TimelineIcon,
  FilterList,
  Refresh,
  GetApp,
  Publish,
  Description,
  BarChart,
  Psychology,
  Group,
  Timer,
  FileCopy,
  BackupTable,
  TableChart,
  NoteAdd,
  Autorenew,
  Print,
  Visibility,
  AutoAwesome,
} from '@mui/icons-material';

import { styled } from '@mui/material/styles';

// 样式化组件
const StyledPaper = styled(Paper)(({ theme }) => ({
  background: 'rgba(15, 23, 42, 0.9)',
  backdropFilter: 'blur(20px)',
  border: '1px solid rgba(139, 92, 246, 0.2)',
  borderRadius: '16px',
  padding: '20px',
  margin: '10px 0',
}));

const ExamFileCard = styled(Card)(({ theme }) => ({
  background: 'rgba(15, 23, 42, 0.95)',
  backdropFilter: 'blur(20px)',
  border: '1px solid rgba(139, 92, 246, 0.2)',
  borderRadius: '16px',
  height: '380px',
  display: 'flex',
  flexDirection: 'column',
  transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
  cursor: 'pointer',
  position: 'relative',
  overflow: 'hidden',
  '&::before': {
    content: '""',
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '3px',
    background: 'linear-gradient(90deg, #8B5CF6, #06B6D4, #10B981)',
    opacity: 0,
    transition: 'opacity 0.3s ease',
  },
  '&:hover': {
    transform: 'translateY(-8px) scale(1.02)',
    boxShadow: '0 20px 40px rgba(139, 92, 246, 0.25)',
    border: '1px solid rgba(139, 92, 246, 0.5)',
    '&::before': {
      opacity: 1,
    },
  },
}));

const GlowButton = styled(Button)(({ theme }) => ({
  background: 'linear-gradient(45deg, #8B5CF6 30%, #06B6D4 90%)',
  borderRadius: '25px',
  padding: '10px 20px',
  color: 'white',
  fontWeight: 'bold',
  textTransform: 'none',
  '&:hover': {
    background: 'linear-gradient(45deg, #7C3AED 30%, #0891B2 90%)',
    transform: 'translateY(-2px)',
  },
}));

const ActionButton = styled(IconButton)(({ theme }) => ({
  background: 'rgba(139, 92, 246, 0.1)',
  backdropFilter: 'blur(10px)',
  border: '1px solid rgba(139, 92, 246, 0.3)',
  color: '#8B5CF6',
  transition: 'all 0.3s ease',
  '&:hover': {
    background: 'rgba(139, 92, 246, 0.2)',
    transform: 'scale(1.1)',
    boxShadow: '0 8px 16px rgba(139, 92, 246, 0.3)',
  },
}));

// 考试文件类型图标映射
const getExamFileIcon = (type, category) => {
  const iconMap = {
    // 试卷相关
    'exam-paper': Assignment,
    'answer-sheet': Description,
    'exam-template': BackupTable,
    // 题库相关
    'question-bank': Quiz,
    'question': AutoAwesome,
    'test-item': Assessment,
    // 成绩相关
    'grade-report': BarChart,
    'score-sheet': TableChart,
    'statistics': Analytics,
    // 监控相关
    'monitoring-data': Visibility,
    'behavior-log': Timeline,
    'cheating-report': Psychology,
    // 其他
    'general': InsertDriveFile,
    'video': VideoFile,
    'audio': AudioFile,
    'image': Image,
    'pdf': PictureAsPdf,
  };
  
  return iconMap[category] || iconMap[type] || InsertDriveFile;
};

// 获取文件类型的颜色
const getExamFileColor = (category) => {
  const colorMap = {
    'exam-paper': 'primary',
    'answer-sheet': 'secondary',
    'exam-template': 'info',
    'question-bank': 'success',
    'question': 'warning',
    'test-item': 'error',
    'grade-report': 'primary',
    'score-sheet': 'secondary',
    'statistics': 'info',
    'monitoring-data': 'warning',
    'behavior-log': 'error',
    'cheating-report': 'warning',
  };
  return colorMap[category] || 'default';
};

// 模拟考试文件数据
const mockExamFiles = [
  {
    id: 1,
    name: '期中考试试卷_数学_八年级',
    category: 'exam-paper',
    type: 'exam-paper',
    size: '2.5MB',
    date: '2024-01-15',
    starred: true,
    path: '/考试文件/试卷/数学',
    subject: '数学',
    grade: '八年级',
    status: 'published',
    downloadCount: 45,
    tags: ['期中考试', '数学', '八年级'],
    metadata: {
      duration: '120分钟',
      totalScore: '100分',
      questionCount: 25,
      difficulty: '中等'
    }
  },
  {
    id: 2,
    name: '期末考试答案解析_语文_高一',
    category: 'answer-sheet',
    type: 'answer-sheet',
    size: '1.8MB',
    date: '2024-01-12',
    starred: false,
    path: '/考试文件/答案/语文',
    subject: '语文',
    grade: '高一',
    status: 'published',
    downloadCount: 32,
    tags: ['期末考试', '语文', '高一', '答案'],
    metadata: {
      hasExplanation: true,
      difficulty: '较难',
      avgScore: 78.5
    }
  },
  {
    id: 3,
    name: '题库_高考数学选择题库',
    category: 'question-bank',
    type: 'question-bank',
    size: '15.2MB',
    date: '2024-01-10',
    starred: true,
    path: '/考试文件/题库/数学',
    subject: '数学',
    grade: '高三',
    status: 'active',
    downloadCount: 128,
    tags: ['高考', '数学', '选择题', '题库'],
    metadata: {
      questionCount: 500,
      type: '选择题',
      difficulty: '高考难度'
    }
  },
  {
    id: 4,
    name: '成绩分析报告_期末考试_英语',
    category: 'grade-report',
    type: 'grade-report',
    size: '3.2MB',
    date: '2024-01-08',
    starred: false,
    path: '/考试文件/成绩/英语',
    subject: '英语',
    grade: '高二',
    status: 'completed',
    downloadCount: 18,
    tags: ['期末考试', '英语', '成绩分析'],
    metadata: {
      studentCount: 45,
      avgScore: 82.3,
      passRate: 91.1,
      hasCharts: true
    }
  },
  {
    id: 5,
    name: '监考监控记录_1月5日',
    category: 'monitoring-data',
    type: 'monitoring-data',
    size: '256MB',
    date: '2024-01-05',
    starred: false,
    path: '/考试文件/监控/2024-01',
    subject: '综合',
    grade: '全年级',
    status: 'archived',
    downloadCount: 5,
    tags: ['监考', '监控', '记录'],
    metadata: {
      duration: '180分钟',
      cameras: 8,
      incidents: 2,
      resolution: '1080p'
    }
  },
  {
    id: 6,
    name: '英语听力试题模板',
    category: 'exam-template',
    type: 'exam-template',
    size: '800KB',
    date: '2024-01-03',
    starred: true,
    path: '/考试文件/模板/英语',
    subject: '英语',
    grade: '通用',
    status: 'template',
    downloadCount: 23,
    tags: ['英语', '听力', '模板'],
    metadata: {
      audioLength: '30分钟',
      questions: 20,
      format: 'MP3'
    }
  },
  {
    id: 7,
    name: '物理实验考试题目集',
    category: 'test-item',
    type: 'test-item',
    size: '4.1MB',
    date: '2024-01-01',
    starred: false,
    path: '/考试文件/题目/物理',
    subject: '物理',
    grade: '高二',
    status: 'draft',
    downloadCount: 12,
    tags: ['物理', '实验', '题目'],
    metadata: {
      experiments: 10,
      difficulty: '中等',
      duration: '90分钟'
    }
  },
  {
    id: 8,
    name: '作弊行为检测报告',
    category: 'cheating-report',
    type: 'cheating-report',
    size: '512KB',
    date: '2023-12-28',
    starred: false,
    path: '/考试文件/异常/2023-12',
    subject: '综合',
    grade: '全年级',
    status: 'reviewed',
    downloadCount: 8,
    tags: ['异常', '检测', '报告'],
    metadata: {
      incidents: 3,
      severity: '中等',
      reviewed: true
    }
  }
];

// 快捷访问分类数据
const quickAccessCategories = [
  {
    id: 'recent',
    title: '最近文件',
    description: '最近使用的考试文件',
    icon: Timeline,
    color: 'primary',
    count: 12,
    path: '/recent'
  },
  {
    id: 'exam-papers',
    title: '试卷文件',
    description: '考试试卷和相关文档',
    icon: Assignment,
    color: 'secondary',
    count: 45,
    path: '/exam-papers'
  },
  {
    id: 'question-banks',
    title: '题库资源',
    description: '题目库和试题资源',
    icon: Quiz,
    color: 'success',
    count: 128,
    path: '/question-banks'
  },
  {
    id: 'grade-reports',
    title: '成绩报告',
    description: '成绩分析和统计报告',
    icon: BarChart,
    color: 'warning',
    count: 23,
    path: '/grade-reports'
  },
  {
    id: 'monitoring',
    title: '监控记录',
    description: '考试监控和行为记录',
    icon: Visibility,
    color: 'error',
    count: 8,
    path: '/monitoring'
  },
  {
    id: 'templates',
    title: '模板库',
    description: '考试模板和格式文件',
    icon: BackupTable,
    color: 'info',
    count: 15,
    path: '/templates'
  }
];

// 考试文件管理器主组件
const ExamFileManager = () => {
  const [viewMode, setViewMode] = useState('grid');
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPath, setCurrentPath] = useState('/考试文件');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('date');
  const [sortOrder, setSortOrder] = useState('desc');
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [newFolderDialog, setNewFolderDialog] = useState(false);
  const [uploadDialog, setUploadDialog] = useState(false);
  const [batchOperationMenu, setBatchOperationMenu] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [newFolderName, setNewFolderName] = useState('');

  const fileInputRef = useRef(null);

  // 过滤和搜索文件
  const filteredFiles = mockExamFiles.filter(file => {
    const matchesSearch = file.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         file.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCategory = selectedCategory === 'all' || file.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // 排序文件
  const sortedFiles = [...filteredFiles].sort((a, b) => {
    let aVal = a[sortBy];
    let bVal = b[sortBy];
    
    if (sortBy === 'date') {
      aVal = new Date(a.date);
      bVal = new Date(b.date);
    }
    
    if (sortOrder === 'asc') {
      return aVal < bVal ? -1 : aVal > bVal ? 1 : 0;
    } else {
      return aVal > bVal ? -1 : aVal < bVal ? 1 : 0;
    }
  });

  // 处理文件选择
  const handleFileSelect = (fileId) => {
    setSelectedFiles(prev => 
      prev.includes(fileId) 
        ? prev.filter(id => id !== fileId)
        : [...prev, fileId]
    );
  };

  // 全选/取消全选
  const handleSelectAll = () => {
    if (selectedFiles.length === sortedFiles.length) {
      setSelectedFiles([]);
    } else {
      setSelectedFiles(sortedFiles.map(file => file.id));
    }
  };

  // 批量操作
  const handleBatchOperation = (operation) => {
    setBatchOperationMenu(null);
    setSnackbar({
      open: true,
      message: `已对 ${selectedFiles.length} 个文件执行 ${operation} 操作`,
      severity: 'success'
    });
    setSelectedFiles([]);
  };

  // 新建文件夹
  const handleCreateFolder = () => {
    if (newFolderName.trim()) {
      setSnackbar({
        open: true,
        message: `已创建文件夹：${newFolderName}`,
        severity: 'success'
      });
      setNewFolderDialog(false);
      setNewFolderName('');
    }
  };

  // 文件上传
  const handleFileUpload = (event) => {
    const files = event.target.files;
    if (files.length > 0) {
      setSnackbar({
        open: true,
        message: `已上传 ${files.length} 个文件`,
        severity: 'success'
      });
      setUploadDialog(false);
    }
  };

  // 获取状态颜色
  const getStatusColor = (status) => {
    const colorMap = {
      'published': 'success',
      'draft': 'warning',
      'active': 'info',
      'completed': 'primary',
      'archived': 'default',
      'template': 'secondary',
      'reviewed': 'success'
    };
    return colorMap[status] || 'default';
  };

  // 获取状态标签
  const getStatusLabel = (status) => {
    const labelMap = {
      'published': '已发布',
      'draft': '草稿',
      'active': '活跃',
      'completed': '已完成',
      'archived': '已归档',
      'template': '模板',
      'reviewed': '已审核'
    };
    return labelMap[status] || status;
  };

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      {/* 页面标题 */}
      <Box sx={{ mb: 4 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <Typography sx={{ 
            mr: 1,
            fontSize: '1.5rem'
          }}>
            📁
          </Typography>
          <Typography variant="h4" sx={{ 
            fontWeight: 'bold',
            background: 'linear-gradient(45deg, #8B5CF6 30%, #06B6D4 90%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}>
            考试文件管理中心
          </Typography>
        </Box>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
          专业的考试文件管理系统，支持试卷、题库、成绩报告等考试相关文件的统一管理
        </Typography>
      </Box>

      {/* 快捷访问区域 */}
      <Box sx={{ mb: 6 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
          <Typography sx={{ 
            mr: 1,
            fontSize: '1.5rem'
          }}>
            ⚡
          </Typography>
          <Typography variant="h5" sx={{ 
            fontWeight: 'bold',
            background: 'linear-gradient(45deg, #8B5CF6 30%, #06B6D4 90%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}>
            快捷访问
          </Typography>
        </Box>
        
        <Grid container spacing={3}>
          {quickAccessCategories.map((category, index) => (
            <Grid item xs={12} sm={6} md={4} lg={2} key={index}>
              <Card sx={{ 
                background: 'rgba(15, 23, 42, 0.95)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(139, 92, 246, 0.2)',
                borderRadius: '16px',
                height: '140px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                cursor: 'pointer',
                '&:hover': {
                  transform: 'translateY(-8px) scale(1.02)',
                  boxShadow: '0 20px 40px rgba(139, 92, 246, 0.25)',
                  border: '1px solid rgba(139, 92, 246, 0.5)',
                },
              }}>
                <Badge 
                  badgeContent={category.count} 
                  color="error"
                  sx={{ 
                    '& .MuiBadge-badge': {
                      fontSize: '0.75rem',
                      height: '18px',
                      minWidth: '18px'
                    }
                  }}
                >
                  <category.icon sx={{ 
                    fontSize: 36, 
                    color: `${category.color}.main`,
                    mb: 1
                  }} />
                </Badge>
                <Typography variant="h6" sx={{ 
                  fontWeight: 'bold',
                  textAlign: 'center',
                  mb: 0.5
                }}>
                  {category.title}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ 
                  textAlign: 'center',
                  fontSize: '0.8rem'
                }}>
                  {category.description}
                </Typography>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Box>

      {/* 文件管理区域 */}
      <Box>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
          <Typography sx={{ 
            mr: 1,
            fontSize: '1.8rem'
          }}>
            📊
          </Typography>
          <Typography variant="h5" sx={{ 
            fontWeight: 'bold',
            background: 'linear-gradient(45deg, #8B5CF6 30%, #06B6D4 90%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}>
            文件管理
          </Typography>
        </Box>

        <StyledPaper>
          {/* 文件管理工具栏 */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
              <TextField
                size="small"
                placeholder="搜索考试文件..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: <Search sx={{ mr: 1, color: 'text.secondary' }} />
                }}
                sx={{ width: 300 }}
              />
              
              <FormControl size="small" sx={{ minWidth: 120 }}>
                <InputLabel>文件类型</InputLabel>
                <Select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  label="文件类型"
                >
                  <MenuItem value="all">全部文件</MenuItem>
                  <MenuItem value="exam-paper">试卷</MenuItem>
                  <MenuItem value="question-bank">题库</MenuItem>
                  <MenuItem value="grade-report">成绩报告</MenuItem>
                  <MenuItem value="monitoring-data">监控记录</MenuItem>
                  <MenuItem value="answer-sheet">答案解析</MenuItem>
                  <MenuItem value="exam-template">考试模板</MenuItem>
                  <MenuItem value="test-item">试题项目</MenuItem>
                  <MenuItem value="cheating-report">异常报告</MenuItem>
                </Select>
              </FormControl>

              <FormControl size="small" sx={{ minWidth: 100 }}>
                <InputLabel>排序</InputLabel>
                <Select
                  value={`${sortBy}-${sortOrder}`}
                  onChange={(e) => {
                    const [field, order] = e.target.value.split('-');
                    setSortBy(field);
                    setSortOrder(order);
                  }}
                  label="排序"
                >
                  <MenuItem value="date-desc">日期新→旧</MenuItem>
                  <MenuItem value="date-asc">日期旧→新</MenuItem>
                  <MenuItem value="name-asc">名称A→Z</MenuItem>
                  <MenuItem value="name-desc">名称Z→A</MenuItem>
                  <MenuItem value="size-desc">大小大→小</MenuItem>
                  <MenuItem value="size-asc">大小小→大</MenuItem>
                </Select>
              </FormControl>

              {selectedFiles.length > 0 && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Typography variant="body2" color="text.secondary">
                    已选择 {selectedFiles.length} 个文件
                  </Typography>
                  <ActionButton 
                    size="small"
                    onClick={(e) => setBatchOperationMenu(e.currentTarget)}
                  >
                    <MoreVert />
                  </ActionButton>
                </Box>
              )}
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Button
                variant="outlined"
                size="small"
                startIcon={<CreateNewFolder />}
                onClick={() => setNewFolderDialog(true)}
              >
                新建文件夹
              </Button>
              <Button
                variant="outlined"
                size="small"
                startIcon={<CloudUpload />}
                onClick={() => fileInputRef.current?.click()}
              >
                上传文件
              </Button>
              <ActionButton onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}>
                {viewMode === 'grid' ? <ViewList /> : <ViewModule />}
              </ActionButton>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                style={{ display: 'none' }}
                onChange={handleFileUpload}
                accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.mp4,.mp3,.jpg,.jpeg,.png"
              />
            </Box>
          </Box>

          {/* 面包屑导航 */}
          <Breadcrumbs sx={{ mb: 3 }} separator={<NavigateNext />}>
            <Link color="inherit" href="#" sx={{ display: 'flex', alignItems: 'center' }}>
              <Home sx={{ mr: 0.5 }} fontSize="small" />
              首页
            </Link>
            <Link color="inherit" href="#">
              考试文件管理
            </Link>
            <Typography color="text.primary" sx={{ display: 'flex', alignItems: 'center' }}>
              <FolderOpen sx={{ mr: 0.5 }} fontSize="small" />
              {currentPath.replace('/', '') || '根目录'}
            </Typography>
          </Breadcrumbs>

          {/* 文件网格视图 */}
          {viewMode === 'grid' && (
            <Box>
              {/* 全选按钮 */}
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={selectedFiles.length === sortedFiles.length && sortedFiles.length > 0}
                      onChange={handleSelectAll}
                      size="small"
                    />
                  }
                  label="全选"
                />
              </Box>

              <Grid container spacing={3}>
                {sortedFiles.map((file) => {
                  const FileIcon = getExamFileIcon(file.type, file.category);
                  const fileColor = getExamFileColor(file.category);
                  
                  return (
                    <Grid item xs={12} sm={6} md={4} lg={3} key={file.id}>
                      <ExamFileCard>
                        <CardContent sx={{ flex: 1, p: 2 }}>
                          {/* 文件选择和操作区 */}
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                            <FormControlLabel
                              control={
                                <Switch
                                  checked={selectedFiles.includes(file.id)}
                                  onChange={() => handleFileSelect(file.id)}
                                  size="small"
                                />
                              }
                              label=""
                              sx={{ m: 0 }}
                            />
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                              <ActionButton size="small">
                                {file.starred ? <Star sx={{ color: 'warning.main' }} /> : <StarBorder />}
                              </ActionButton>
                              <ActionButton size="small">
                                <MoreVert />
                              </ActionButton>
                            </Box>
                          </Box>

                          {/* 文件图标和信息 */}
                          <Box sx={{ textAlign: 'center', mb: 2 }}>
                            <Badge 
                              badgeContent={file.downloadCount} 
                              color="primary"
                              sx={{ 
                                '& .MuiBadge-badge': {
                                  fontSize: '0.7rem',
                                  height: '16px',
                                  minWidth: '16px'
                                }
                              }}
                            >
                              <FileIcon sx={{ 
                                fontSize: 48, 
                                color: `${fileColor}.main`,
                                mb: 1
                              }} />
                            </Badge>
                            <Typography 
                              variant="subtitle2" 
                              sx={{ 
                                fontWeight: 'bold',
                                mb: 1,
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap'
                              }}
                              title={file.name}
                            >
                              {file.name}
                            </Typography>
                            <Chip 
                              label={getStatusLabel(file.status)}
                              size="small"
                              color={getStatusColor(file.status)}
                              variant="outlined"
                              sx={{ mb: 1 }}
                            />
                          </Box>

                          {/* 文件详情 */}
                          <Box sx={{ mb: 2 }}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                              <Typography variant="caption" color="text.secondary">
                                大小
                              </Typography>
                              <Typography variant="caption" sx={{ fontWeight: 'bold' }}>
                                {file.size}
                              </Typography>
                            </Box>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                              <Typography variant="caption" color="text.secondary">
                                学科
                              </Typography>
                              <Typography variant="caption" sx={{ fontWeight: 'bold' }}>
                                {file.subject}
                              </Typography>
                            </Box>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                              <Typography variant="caption" color="text.secondary">
                                年级
                              </Typography>
                              <Typography variant="caption" sx={{ fontWeight: 'bold' }}>
                                {file.grade}
                              </Typography>
                            </Box>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                              <Typography variant="caption" color="text.secondary">
                                修改日期
                              </Typography>
                              <Typography variant="caption" sx={{ fontWeight: 'bold' }}>
                                {file.date}
                              </Typography>
                            </Box>
                          </Box>

                          {/* 元数据信息 */}
                          {file.metadata && (
                            <Box sx={{ mb: 2 }}>
                              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
                                关键信息
                              </Typography>
                              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                                {Object.entries(file.metadata).slice(0, 2).map(([key, value]) => (
                                  <Chip 
                                    key={key}
                                    label={`${key}: ${value}`}
                                    size="small"
                                    variant="outlined"
                                    sx={{ 
                                      fontSize: '0.65rem',
                                      height: '20px',
                                      '& .MuiChip-label': {
                                        px: 1
                                      }
                                    }}
                                  />
                                ))}
                              </Box>
                            </Box>
                          )}

                          {/* 标签 */}
                          <Box sx={{ mb: 2 }}>
                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                              {file.tags.slice(0, 3).map((tag, idx) => (
                                <Chip 
                                  key={idx}
                                  label={tag}
                                  size="small"
                                  variant="outlined"
                                  sx={{ 
                                    fontSize: '0.65rem',
                                    height: '18px',
                                    '& .MuiChip-label': {
                                      px: 0.5
                                    }
                                  }}
                                />
                              ))}
                              {file.tags.length > 3 && (
                                <Typography variant="caption" color="text.secondary">
                                  +{file.tags.length - 3}
                                </Typography>
                              )}
                            </Box>
                          </Box>
                        </CardContent>

                        <CardActions sx={{ p: 2, pt: 0 }}>
                          <Box sx={{ display: 'flex', gap: 1, width: '100%' }}>
                            <ActionButton size="small" title="下载">
                              <Download />
                            </ActionButton>
                            <ActionButton size="small" title="分享">
                              <Share />
                            </ActionButton>
                            <ActionButton size="small" title="预览">
                              <Visibility />
                            </ActionButton>
                            <ActionButton size="small" title="编辑">
                              <Edit />
                            </ActionButton>
                            <GlowButton 
                              size="small" 
                              sx={{ 
                                ml: 'auto',
                                px: 2,
                                fontSize: '0.75rem'
                              }}
                            >
                              查看
                            </GlowButton>
                          </Box>
                        </CardActions>
                      </ExamFileCard>
                    </Grid>
                  );
                })}
              </Grid>
            </Box>
          )}

          {/* 文件列表视图 */}
          {viewMode === 'list' && (
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell padding="checkbox">
                      <Switch
                        checked={selectedFiles.length === sortedFiles.length && sortedFiles.length > 0}
                        onChange={handleSelectAll}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>文件名</TableCell>
                    <TableCell>类型</TableCell>
                    <TableCell>学科</TableCell>
                    <TableCell>年级</TableCell>
                    <TableCell>状态</TableCell>
                    <TableCell>大小</TableCell>
                    <TableCell>修改日期</TableCell>
                    <TableCell>操作</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {sortedFiles.map((file) => {
                    const FileIcon = getExamFileIcon(file.type, file.category);
                    const fileColor = getExamFileColor(file.category);
                    
                    return (
                      <TableRow 
                        key={file.id}
                        selected={selectedFiles.includes(file.id)}
                        sx={{ 
                          '&:hover': {
                            backgroundColor: 'rgba(139, 92, 246, 0.1)',
                          }
                        }}
                      >
                        <TableCell padding="checkbox">
                          <Switch
                            checked={selectedFiles.includes(file.id)}
                            onChange={() => handleFileSelect(file.id)}
                            size="small"
                          />
                        </TableCell>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <FileIcon sx={{ mr: 2, color: `${fileColor}.main` }} />
                            <Box>
                              <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                                {file.name}
                              </Typography>
                              <Box sx={{ display: 'flex', gap: 0.5, mt: 0.5 }}>
                                {file.tags.slice(0, 3).map((tag, idx) => (
                                  <Chip 
                                    key={idx}
                                    label={tag}
                                    size="small"
                                    variant="outlined"
                                    sx={{ fontSize: '0.6rem', height: '16px' }}
                                  />
                                ))}
                              </Box>
                            </Box>
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Chip 
                            label={file.category}
                            size="small"
                            variant="outlined"
                            color={fileColor}
                          />
                        </TableCell>
                        <TableCell>{file.subject}</TableCell>
                        <TableCell>{file.grade}</TableCell>
                        <TableCell>
                          <Chip 
                            label={getStatusLabel(file.status)}
                            size="small"
                            color={getStatusColor(file.status)}
                          />
                        </TableCell>
                        <TableCell>{file.size}</TableCell>
                        <TableCell>{file.date}</TableCell>
                        <TableCell>
                          <Box sx={{ display: 'flex', gap: 0.5 }}>
                            <ActionButton size="small" title="下载">
                              <Download />
                            </ActionButton>
                            <ActionButton size="small" title="分享">
                              <Share />
                            </ActionButton>
                            <ActionButton size="small" title="更多">
                              <MoreVert />
                            </ActionButton>
                          </Box>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          )}

          {/* 空状态 */}
          {sortedFiles.length === 0 && (
            <Box sx={{ 
              textAlign: 'center', 
              py: 8,
              color: 'text.secondary'
            }}>
              <FolderOpen sx={{ fontSize: 64, mb: 2, opacity: 0.5 }} />
              <Typography variant="h6" sx={{ mb: 1 }}>
                没有找到相关文件
              </Typography>
              <Typography variant="body2">
                请尝试调整搜索条件或上传新文件
              </Typography>
            </Box>
          )}
        </StyledPaper>
      </Box>

      {/* 批量操作菜单 */}
      <Menu
        anchorEl={batchOperationMenu}
        open={Boolean(batchOperationMenu)}
        onClose={() => setBatchOperationMenu(null)}
      >
        <MenuItem onClick={() => handleBatchOperation('下载')}>
          <Download sx={{ mr: 1 }} />
          批量下载
        </MenuItem>
        <MenuItem onClick={() => handleBatchOperation('分享')}>
          <Share sx={{ mr: 1 }} />
          批量分享
        </MenuItem>
        <MenuItem onClick={() => handleBatchOperation('移动')}>
          <DriveFileMove sx={{ mr: 1 }} />
          批量移动
        </MenuItem>
        <MenuItem onClick={() => handleBatchOperation('复制')}>
          <ContentCopy sx={{ mr: 1 }} />
          批量复制
        </MenuItem>
        <Divider />
        <MenuItem onClick={() => handleBatchOperation('删除')} sx={{ color: 'error.main' }}>
          <Delete sx={{ mr: 1 }} />
          批量删除
        </MenuItem>
      </Menu>

      {/* 新建文件夹对话框 */}
      <Dialog open={newFolderDialog} onClose={() => setNewFolderDialog(false)}>
        <DialogTitle>新建文件夹</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="文件夹名称"
            type="text"
            fullWidth
            variant="outlined"
            value={newFolderName}
            onChange={(e) => setNewFolderName(e.target.value)}
            placeholder="请输入文件夹名称"
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setNewFolderDialog(false)}>取消</Button>
          <GlowButton onClick={handleCreateFolder}>
            创建
          </GlowButton>
        </DialogActions>
      </Dialog>

      {/* 文件上传对话框 */}
      <Dialog open={uploadDialog} onClose={() => setUploadDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>上传文件</DialogTitle>
        <DialogContent>
          <Box sx={{ 
            border: '2px dashed rgba(139, 92, 246, 0.3)',
            borderRadius: '12px',
            p: 4,
            textAlign: 'center',
            cursor: 'pointer',
            '&:hover': {
              borderColor: 'rgba(139, 92, 246, 0.6)',
              backgroundColor: 'rgba(139, 92, 246, 0.05)'
            }
          }}>
            <CloudUpload sx={{ fontSize: 48, color: 'primary.main', mb: 2 }} />
            <Typography variant="h6" sx={{ mb: 1 }}>
              拖拽文件到此处或点击上传
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              支持 PDF, DOC, XLS, PPT, MP4, MP3, JPG 等格式
            </Typography>
            <Button 
              variant="outlined" 
              onClick={() => fileInputRef.current?.click()}
            >
              选择文件
            </Button>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setUploadDialog(false)}>取消</Button>
        </DialogActions>
      </Dialog>

      {/* 通知消息 */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert 
          onClose={() => setSnackbar({ ...snackbar, open: false })} 
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default ExamFileManager;