import React, { useState, useRef, useEffect, useCallback } from 'react';
import { API_ENDPOINTS, getApiUrl, getCurrentUserId } from '../config/api';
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
  CircularProgress,
  FormControlLabel,
  Switch,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Tabs,
  Tab,
  Badge,
  Snackbar,
  Pagination,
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
  AutoAwesome,
  Psychology,
  Group,
  Timeline as TimelineIcon,
  Description,
  Publish,
  Visibility,
  TrendingUp,
  ExpandMore,
  Close,
  Settings,
  FilterList,
  Refresh,
  ArrowBack,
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

const ModuleCard = styled(Card)(({ theme }) => ({
  background: 'rgba(15, 23, 42, 0.95)',
  backdropFilter: 'blur(20px)',
  border: '1px solid rgba(139, 92, 246, 0.2)',
  borderRadius: '16px',
  height: '280px',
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

// TabPanel组件用于标签页
function TabPanel(props) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`tabpanel-${index}`}
      aria-labelledby={`tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ p: 3 }}>
          {children}
        </Box>
      )}
    </div>
  );
}

// 从批改结果中提取错误题数和总题数
const extractQuestionInfo = (content) => {
  if (!content) {
    return { errorCount: null, totalCount: null, accuracy: null, correctCount: null };
  }

  // 预处理：去除 Markdown 干扰符号 (###, **, ##)
  // 这样可以简化正则匹配，避免修饰符干扰
  const cleanContent = content
    .replace(/###/g, '')
    .replace(/##/g, '')
    .replace(/\*\*/g, '')
    .replace(/\*/g, ''); // 也可以考虑去掉单个星号

  // 1. 优先匹配明确的统计总结块 (这是最准确的)
  // 格式如：【统计数据】总题数：5，错误题数：1
  const explicitSummaryPatterns = [
    /总题数[：:]\s*(\d+)[^0-9]*错误(?:题数)?[：:]\s*(\d+)/,
    /总题数[：:]\s*(\d+)[^0-9]*正确(?:题数)?[：:]\s*(\d+)/,
    /共\s*(\d+)\s*题[^0-9]*错\s*(\d+)\s*题/,
    /共\s*(\d+)\s*题[^0-9]*对\s*(\d+)\s*题/,
    /Total Questions[：:]\s*(\d+)[^0-9]*Errors[：:]\s*(\d+)/i,
  ];

  for (const pattern of explicitSummaryPatterns) {
    const match = cleanContent.match(pattern);
    if (match) {
      const v1 = parseInt(match[1], 10);
      const v2 = parseInt(match[2], 10);
      
      let total = v1;
      let other = v2;
      let error = 0;
      
      // 判断 pattern 匹配的是错误还是正确
      if (pattern.source.includes('错误') || pattern.source.includes('错') || pattern.source.includes('Errors')) {
        error = other;
      } else {
        error = total - other;
      }
      
      if (total > 0) {
        const accuracy = ((1 - error / total) * 100).toFixed(1);
        return {
          errorCount: error,
          totalCount: total,
          accuracy: parseFloat(accuracy),
          correctCount: total - error
        };
      }
    }
  }

  // 2. 扫描全文，通过统计“正确/错误”标记来计算
  
  // 2.1 优先扫描列表项格式 (e.g. "1. 正确", "3. 错误", "9. 部分正确")
  // 使用非贪婪匹配 .*? 来跨越题目编号和结果之间的修饰符
  // 此时 cleanContent 中已经没有了 **, 所以匹配会更简单
  const listItemRegex = /(?:^|\n)\s*(\d+)\s*[.、]\s*.*?(部分正确|正确|错误|Correct|Wrong)/gi;
  const listMatches = [...cleanContent.matchAll(listItemRegex)];
  
  if (listMatches.length > 0) {
    let correct = 0;
    let error = 0;
    const detectedQuestions = new Set(); // 用于去重题目编号
    
    listMatches.forEach(m => {
      const questionNum = m[1];
      const keyword = m[2].toLowerCase(); // 捕获到的关键词
      
      // 如果同一个题目编号出现多次，只统计第一次（通常不会发生，除非格式重复）
      if (!detectedQuestions.has(questionNum)) {
        detectedQuestions.add(questionNum);
        
        if (keyword === '正确' || keyword === 'correct') {
          correct++;
        } else {
          // 错误、部分正确、Wrong 统统归为非正确
          error++;
        }
      }
    });
    
    const total = correct + error;
    // 如果列表扫描找到了题目，直接返回结果
    if (total > 0) {
      const accuracy = ((correct / total) * 100).toFixed(1);
      return {
        errorCount: error,
        totalCount: total,
        accuracy: parseFloat(accuracy),
        correctCount: correct
      };
    }
  }

  // 2.2 扫描通用关键词 (不依赖题目编号)
  // 匹配常见的判分标记
  const correctnessPatterns = [
    /答案[：:]\s*(正确|错误)/g,
    /答案\s*(正确|错误)/g,
    /(Correct|Wrong)/ig,
    /Result[：:]\s*(Pass|Fail)/ig,
  ];
  
  let detectedCorrect = 0;
  let detectedError = 0;
  let foundMarks = false;

  // 遍历所有匹配模式
  for (const pattern of correctnessPatterns) {
    const matches = [...cleanContent.matchAll(pattern)];
    if (matches.length > 0) {
      foundMarks = true;
      matches.forEach(m => {
        const text = m[0].toLowerCase();
        if (text.includes('正确') || text.includes('correct') || text.includes('pass')) {
          detectedCorrect++;
        } else if (text.includes('错误') || text.includes('wrong') || text.includes('fail')) {
          detectedError++;
        }
      });
      break; 
    }
  }

  // 如果上面的通用模式没找到，尝试找分值 "0分" vs "满分/X分"
  if (!foundMarks) {
    const scoreMatches = [...cleanContent.matchAll(/题目\d+[：:]\s*(\d+)\s*分/g)];
    if (scoreMatches.length > 0) {
      scoreMatches.forEach(m => {
        const score = parseInt(m[1], 10);
        if (score === 0) detectedError++;
        else detectedCorrect++; // 假设非0分就是正确（或者部分正确）
      });
      foundMarks = true;
    }
  }

  // 如果找到了判分标记，直接使用累计值
  if (foundMarks && (detectedCorrect + detectedError > 0)) {
    const total = detectedCorrect + detectedError;
    const accuracy = ((detectedCorrect / total) * 100).toFixed(1);
    return {
      errorCount: detectedError,
      totalCount: total,
      accuracy: parseFloat(accuracy),
      correctCount: detectedCorrect
    };
  }

  // 3. 降级策略：使用原有的基于“题目编号”和“共X题”的推断逻辑
  // (保留部分原有逻辑作为最后的兜底)
  
  const questionNumberPatterns = [
    /题目\s*(\d+)[：:]/g,
    /(\d+)[、.]\s*[^：:]*[：:]/g,
    /第\s*(\d+)\s*题/g,
    // 增加这种纯编号的匹配，防止 "1. 正确" 这种没有冒号的格式被漏掉
    /(?:^|\n)\s*(\d+)[.、]/g 
  ];
  
  let maxQuestionNumber = 0;
  for (const pattern of questionNumberPatterns) {
    const matches = [...cleanContent.matchAll(pattern)];
    if (matches.length > 0) {
      const numbers = matches.map(m => parseInt(m[1], 10)).filter(n => !isNaN(n));
      if (numbers.length > 0) {
        maxQuestionNumber = Math.max(maxQuestionNumber, ...numbers);
      }
    }
  }
  
  if (maxQuestionNumber > 0) {
    // 既然找到了题目编号，但之前没找到明确的“正确/错误”标记
    // 尝试查找更隐晦的错误标记
    const subtleErrorPatterns = [
        /错误/g,  // 加入“错误”关键字
        /部分正确/g, // 加入“部分正确”
        /错选/g, 
        /漏选/g,
        /不正确/g,
        /需修改/g
    ];
    
    let subtleErrors = 0;
    for (const p of subtleErrorPatterns) {
        const m = cleanContent.match(p);
        if (m) subtleErrors += m.length;
    }
    
    const total = maxQuestionNumber;
    // 这里要小心，如果 subtleErrors 只是关键字统计，可能多算（比如“错误”出现在描述中而非判分）
    // 但作为兜底，聊胜于无。如果之前没有匹配到结构化列表，只能猜了。
    // 限制错误数不能超过总题数
    const error = Math.min(subtleErrors, total); 
    const correct = total - error;
    const accuracy = ((correct / total) * 100).toFixed(1);
    
    return {
        errorCount: error,
        totalCount: total,
        accuracy: parseFloat(accuracy),
        correctCount: correct
    };
  }

  return { errorCount: null, totalCount: null, accuracy: null, correctCount: null };
};

// Markdown 渲染函数 - 用于渲染批改结果中的Markdown格式
const renderMarkdownContent = (text) => {
  if (!text) return '';
  
  // 转义 HTML 特殊字符
  let html = text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  
  // 按行处理
  const lines = html.split('\n');
  const result = [];
  
  for (let i = 0; i < lines.length; i++) {
    let line = lines[i];
    const trimmedLine = line.trim();
    
    // 处理分隔线 *** (三个或更多星号)
    if (trimmedLine.match(/^\*{3,}$/)) {
      result.push('<hr style="border: none; border-top: 1px solid rgba(139, 92, 246, 0.3); margin: 16px 0;" />');
      continue;
    }
    
    // 处理标题 ### (三级标题)
    if (trimmedLine.match(/^###/)) {
      let titleText = trimmedLine.replace(/^###+\s*/, '').replace(/\s*#+$/, '').trim();
      if (titleText) {
        result.push(`<h3 style="color: #8B5CF6; font-size: 1.2rem; font-weight: bold; margin: 16px 0 8px 0;">${titleText}</h3>`);
        continue;
      }
    }
    
    // 处理标题 ## (二级标题)
    if (trimmedLine.match(/^##/) && !trimmedLine.match(/^###/)) {
      let titleText = trimmedLine.replace(/^##+\s*/, '').replace(/\s*#+$/, '').trim();
      if (titleText) {
        result.push(`<h2 style="color: #8B5CF6; font-size: 1.4rem; font-weight: bold; margin: 20px 0 10px 0;">${titleText}</h2>`);
        continue;
      }
    }
    
    // 处理标题 # (一级标题)
    if (trimmedLine.match(/^#/) && !trimmedLine.match(/^##/)) {
      let titleText = trimmedLine.replace(/^#+\s*/, '').replace(/\s*#+$/, '').trim();
      if (titleText) {
        result.push(`<h1 style="color: #8B5CF6; font-size: 1.6rem; font-weight: bold; margin: 24px 0 12px 0;">${titleText}</h1>`);
        continue;
      }
    }
    
    // 处理无序列表
    const listMatch = trimmedLine.match(/^[-*]\s+(.+)$/);
    if (listMatch) {
      result.push(`<li style="margin: 4px 0; padding-left: 8px;">${listMatch[1]}</li>`);
      continue;
    }
    
    // 处理有序列表
    const numListMatch = trimmedLine.match(/^\d+\.\s+(.+)$/);
    if (numListMatch) {
      result.push(`<li style="margin: 4px 0; padding-left: 8px;">${numListMatch[1]}</li>`);
      continue;
    }
    
    // 普通文本段落
    if (trimmedLine) {
      result.push(`<p style="margin: 8px 0; line-height: 1.8;">${trimmedLine}</p>`);
    } else {
      result.push('<br />');
    }
  }
  
  html = result.join('\n');
  
  // 处理粗体 ***text*** (三个星号)
  html = html.replace(/\*\*\*([^*]+?)\*\*\*/g, '<strong style="font-weight: bold; color: #FFD700;">$1</strong>');
  
  // 处理粗体 **text** (两个星号)
  html = html.replace(/\*\*([^*]+?)\*\*/g, '<strong style="font-weight: bold;">$1</strong>');
  
  // 处理斜体 *text* (单个星号，但不在粗体标记内)
  html = html.replace(/(?<!\*)\*([^*\n]+?)\*(?!\*)/g, '<em style="font-style: italic;">$1</em>');
  
  // 包装列表项
  html = html.replace(/(<li[^>]*>.*?<\/li>(?:\s*<li[^>]*>.*?<\/li>)*)/g, (match) => {
    if (!match.includes('<ul') && !match.includes('<ol')) {
      return `<ul style="margin: 8px 0; padding-left: 24px;">${match}</ul>`;
    }
    return match;
  });
  
  return html;
};

// 作业与测评中心主组件
const HomeworkAssessmentCenter = ({ onNavigate }) => {
  // 文件卡片间距常量
  const FILE_CARD_SPACING = 1; // 控制文件卡片的间距大小，可调整
  const FILE_CONTENT_SPACING = 1; // 控制卡片内容内部间距大小
  
  const [activeTab, setActiveTab] = useState(0);
  const [currentPath, setCurrentPath] = useState('/作业与测评中心');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const filesPerPage = 8; // 每页显示8个文件
  const [anchorEl, setAnchorEl] = useState(null);
  const [fileMenuAnchor, setFileMenuAnchor] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const fileInputRef = useRef(null);

  // 对话框状态
  const [newFolderDialog, setNewFolderDialog] = useState(false);
  const [renameDialog, setRenameDialog] = useState(false);
  const [uploadDialog, setUploadDialog] = useState(false);
  const [viewFileDialog, setViewFileDialog] = useState(false);
  const [viewingFile, setViewingFile] = useState(null);
  const [newFolderName, setNewFolderName] = useState('');
  const [renameName, setRenameName] = useState('');
  
  // 模块详情弹窗状态
  const [moduleDialogOpen, setModuleDialogOpen] = useState(false);
  const [selectedModule, setSelectedModule] = useState(null);
  
  // AI作业批改文件上传状态
  const [aiGradingFiles, setAiGradingFiles] = useState([]);
  const [aiGradingUploading, setAiGradingUploading] = useState(false);
  const [aiGradingUploadError, setAiGradingUploadError] = useState(null);
  const [aiGradingProcessing, setAiGradingProcessing] = useState(false);
  const [aiGradingResult, setAiGradingResult] = useState(null);
  const [aiGradingResultDialogOpen, setAiGradingResultDialogOpen] = useState(false);
  const aiGradingFileInputRef = useRef(null);
  
  // Snackbar提示状态
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [snackbarSeverity, setSnackbarSeverity] = useState('success');
  
  // AI作业批改统计数据
  const [aiGradingStats, setAiGradingStats] = useState({
    processed: 0,
    pending: 0,
    accuracy: '0%'
  });
  const [loadingStats, setLoadingStats] = useState(false);

  // 文件上传状态
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState(null);
  const [uploadSuccess, setUploadSuccess] = useState(false);

  // 文件查看状态
  const [textFileContent, setTextFileContent] = useState('');
  const [loadingTextContent, setLoadingTextContent] = useState(false);

  // 文件数据
  const [files, setFiles] = useState([]);
  const [loadingFiles, setLoadingFiles] = useState(false);
  const [filesError, setFilesError] = useState(null);

  // 作业与测评功能模块数据
  const assessmentModules = [
    {
      title: 'AI作业批改',
      description: '智能识别手写答案，自动评分和批改反馈',
      icon: AutoAwesome,
      color: 'primary',
      badge: 12,
      modules: ['自动评分', '错误分析', '批改报告', 'AI评语生成'],
      stats: { processed: 156, pending: 8, accuracy: '94%' }
    },
    {
      title: '智能组卷系统',
      description: '基于知识点覆盖度和难度分布的智能出题',
      icon: Quiz,
      color: 'secondary',
      badge: 5,
      modules: ['题库管理', '组卷策略', '难度调节', '知识点标签'],
      stats: { papers: 23, questions: 1456, coverage: '98%' }
    },
    {
      title: '学情分析报告',
      description: '深度分析学生学习情况，生成个性化报告',
      icon: Analytics,
      color: 'success',
      badge: 3,
      modules: ['成绩趋势', '能力画像', '薄弱分析', '学习建议'],
      stats: { students: 45, insights: 89, improvement: '+15%' }
    },
    {
      title: '错题本管理',
      description: '自动收集整理错题，智能推荐复习内容',
      icon: Book,
      color: 'warning',
      badge: 7,
      modules: ['错题收集', '分类整理', '复习提醒', '知识点关联'],
      stats: { errors: 234, reviewed: 156, mastery: '87%' }
    },
    {
      title: '测评数据统计',
      description: '多维度数据统计，可视化图表展示',
      icon: TimelineIcon,
      color: 'info',
      badge: 2,
      modules: ['成绩分布', '排名统计', '趋势分析', '对比报告'],
      stats: { tests: 12, students: 45, avgScore: '85.6' }
    },
    {
      title: '学生管理',
      description: '学生档案管理，学习进度跟踪',
      icon: Group,
      color: 'error',
      badge: 0,
      modules: ['学生档案', '分组管理', '进度跟踪', '个性化设置'],
      stats: { total: 45, active: 42, completion: '93%' }
    }
  ];

  // 处理模块进入按钮点击
  const handleModuleEnter = (module) => {
    // 如果是学生管理模块，直接跳转到学生管理页面
    if (module.title === '学生管理' && onNavigate) {
      onNavigate('studentmanagement');
      return;
    }
    
    // 其他模块打开详情弹窗
    setSelectedModule(module);
    setModuleDialogOpen(true);
  };

  // 关闭模块详情弹窗
  const handleCloseModuleDialog = () => {
    setModuleDialogOpen(false);
    setSelectedModule(null);
    // 清空AI作业批改文件上传状态
    setAiGradingFiles([]);
    setAiGradingUploadError(null);
    if (aiGradingFileInputRef.current) {
      aiGradingFileInputRef.current.value = '';
    }
  };

  // 处理AI作业批改文件上传
  const handleAiGradingFileUpload = async (event) => {
    const uploadedFiles = Array.from(event.target.files);
    
    if (uploadedFiles.length === 0) {
      return;
    }

    setAiGradingUploading(true);
    setAiGradingUploadError(null);

    try {
      const newFiles = [];

      for (const file of uploadedFiles) {
        const formData = new FormData();
        formData.append('file', file);

        const response = await fetch(getApiUrl(API_ENDPOINTS.UPLOAD_FILE(getCurrentUserId())), {
          method: 'POST',
          body: formData,
        });

        if (!response.ok) {
          throw new Error(`文件 ${file.name} 上传失败: ${response.status}`);
        }

        const result = await response.json();
        
        // 提取上传接口返回的URL和file_id
        // 优先使用file_id字段，而不是id字段
        let fileUrl = '';
        let fileId = null;
        
        if (result.success && result.data) {
          fileUrl = result.data.url || result.data.fileUrl || '';
          fileId = result.data.file_id || result.data.fileId || null;
        } else if (result.data) {
          fileUrl = result.data.url || result.data.fileUrl || '';
          fileId = result.data.file_id || result.data.fileId || null;
        } else {
          fileUrl = result.url || result.fileUrl || '';
          fileId = result.file_id || result.fileId || null;
        }
        
        
        newFiles.push({
          id: fileId || Date.now() + Math.random(), // 使用上传接口返回的file_id
          name: file.name,
          size: file.size,
          type: file.type,
          uploadTime: new Date().toISOString(),
          url: fileUrl, // 使用从上传接口返回的URL
          file_id: fileId, // 保存file_id
        });
      }

      setAiGradingFiles(prev => [...prev, ...newFiles]);
      setAiGradingUploading(false);
      
      // 清空文件输入
      if (aiGradingFileInputRef.current) {
        aiGradingFileInputRef.current.value = '';
      }
      
      // 显示上传成功提示
      if (newFiles.length > 0) {
        setSnackbarMessage(`成功上传 ${newFiles.length} 个文件`);
        setSnackbarSeverity('success');
        setSnackbarOpen(true);
      }
    } catch (error) {
      console.error('AI作业批改文件上传失败:', error);
      setAiGradingUploadError(error.message || '文件上传失败，请重试');
      setAiGradingUploading(false);
    }
  };

  // 删除AI作业批改文件
  const handleRemoveAiGradingFile = (fileId) => {
    setAiGradingFiles(prev => prev.filter(file => file.id !== fileId));
  };

  // 处理返回上一步（从批改结果返回到上传文件弹窗）
  const handleBackToUpload = () => {
    // 在关闭批改结果弹窗前，确保统计数据中的准确率已更新
    // 如果批改结果中有准确率信息，确保统计数据已保存
    if (aiGradingResult && aiGradingResult.accuracy !== null) {
      setAiGradingStats(prev => ({
        ...prev,
        accuracy: `${aiGradingResult.accuracy}%`
      }));
    }
    
    // 关闭批改结果弹窗
    setAiGradingResultDialogOpen(false);
    setAiGradingResult(null);
    
    // 找到AI作业批改模块并重新打开上传文件弹窗
    const aiGradingModule = assessmentModules.find(module => module.title === 'AI作业批改');
    if (aiGradingModule) {
      setSelectedModule(aiGradingModule);
      setModuleDialogOpen(true);
    }
  };

  // 开始AI批改
  const handleStartAiGrading = async () => {
    if (aiGradingFiles.length === 0) {
      setAiGradingUploadError('请先上传作业文件');
      return;
    }

    setAiGradingProcessing(true);
    setAiGradingUploadError(null);

    try {
      const userId = getCurrentUserId();
      const url = getApiUrl(`/api/qianwen-chat/${userId}/chat`);
      
      // 获取所有文件的file_id（只使用file_id字段，不使用id字段）
      const fileIds = aiGradingFiles
        .map(file => file.file_id)
        .filter(id => id !== null && id !== undefined);
      
      if (fileIds.length === 0) {
        throw new Error('缺少file_id，无法进行批改');
      }
      
      // 构建请求内容，传递file_id数组
      const content = `请批改以下作业文件：${fileIds.join(', ')}`;
      
      
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          user_id: userId,
          file_id: fileIds.length === 1 ? fileIds[0] : fileIds, // 单个文件传单个ID，多个文件传数组
          content: content,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('AI批改请求失败:', response.status, errorText);
        throw new Error(`AI批改请求失败: ${response.status} - ${errorText}`);
      }

      const result = await response.json();
      
      // 解析响应结果
      if (result.success && result.data && result.data.ai_message) {
        const aiContent = result.data.ai_message.content || '';
        const sessionId = result.data.session_id || null;
        
        // 提取题目信息（错误题数、总题数、准确率）
        const questionInfo = extractQuestionInfo(aiContent);
        
        // 保存批改结果
        const gradingResult = {
          content: aiContent,
          sessionId: sessionId,
          files: aiGradingFiles,
          timestamp: new Date().toISOString(),
          errorCount: questionInfo.errorCount,
          totalCount: questionInfo.totalCount,
          accuracy: questionInfo.accuracy,
          correctCount: questionInfo.correctCount
        };
        
        
        setAiGradingResult(gradingResult);
        
        // 显示成功消息并打开结果对话框
        setSnackbarMessage(`AI批改完成！已批改 ${aiGradingFiles.length} 个文件。`);
        setSnackbarSeverity('success');
        setSnackbarOpen(true);
        
        // 关闭上传对话框，打开结果对话框
        handleCloseModuleDialog();
        setAiGradingResultDialogOpen(true);
        
        // 更新统计数据（只显示当次的准确率，不累积）
        const newAccuracy = questionInfo.accuracy !== null ? `${questionInfo.accuracy}%` : '0%';
        setAiGradingStats(prev => ({
          ...prev,
          processed: prev.processed + aiGradingFiles.length,
          accuracy: newAccuracy
        }));
      } else {
        throw new Error('AI批改响应格式不正确');
      }
    } catch (error) {
      console.error('AI批改启动失败:', error);
      setSnackbarMessage(`启动AI批改失败: ${error.message || '请重试'}`);
      setSnackbarSeverity('error');
      setSnackbarOpen(true);
      setAiGradingUploadError(error.message || '批改失败，请重试');
    } finally {
      setAiGradingProcessing(false);
    }
  };

  // 关闭Snackbar
  const handleCloseSnackbar = (event, reason) => {
    if (reason === 'clickaway') {
      return;
    }
    setSnackbarOpen(false);
  };

  // 获取文件扩展名
  const getFileExtension = (fileName) => {
    return fileName.split('.').pop().toLowerCase();
  };

  // 判断文件类型
  const getFileType = (fileName) => {
    const extension = getFileExtension(fileName);
    if (['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp'].includes(extension)) {
      return 'image';
    } else if (['pdf'].includes(extension)) {
      return 'pdf';
    } else if (['mp4', 'avi', 'mov', 'wmv', 'flv', 'webm'].includes(extension)) {
      return 'video';
    } else if (['mp3', 'wav', 'flac', 'aac', 'ogg'].includes(extension)) {
      return 'audio';
    } else if (['txt', 'md', 'json', 'xml', 'csv'].includes(extension)) {
      return 'text';
    } else {
      return 'other';
    }
  };

  // 文件类型图标映射
  const getFileIcon = (type, fileName) => {
    if (type === 'folder') return <Folder sx={{ fontSize: 40, color: '#8B5CF6' }} />;
    
    const extension = getFileExtension(fileName);
    switch (extension) {
      case 'pdf':
        return <PictureAsPdf sx={{ fontSize: 40, color: '#FF5722' }} />;
      case 'doc':
      case 'docx':
        return <Description sx={{ fontSize: 40, color: '#2196F3' }} />;
      case 'xls':
      case 'xlsx':
        return <Analytics sx={{ fontSize: 40, color: '#4CAF50' }} />;
      case 'ppt':
      case 'pptx':
        return <School sx={{ fontSize: 40, color: '#FF9800' }} />;
      case 'jpg':
      case 'jpeg':
      case 'png':
      case 'gif':
        return <Image sx={{ fontSize: 40, color: '#E91E63' }} />;
      case 'mp4':
      case 'avi':
      case 'mov':
        return <VideoFile sx={{ fontSize: 40, color: '#9C27B0' }} />;
      case 'mp3':
      case 'wav':
      case 'flac':
        return <AudioFile sx={{ fontSize: 40, color: '#00BCD4' }} />;
      default:
        return <InsertDriveFile sx={{ fontSize: 40, color: '#757575' }} />;
    }
  };

  // 处理打开文件查看
  const handleViewFile = async () => {
    if (selectedFile) {
      setViewingFile(selectedFile);
      setViewFileDialog(true);
      setFileMenuAnchor(null);
      
      // 如果是文本文件，尝试加载内容
      const fileType = getFileType(selectedFile.name);
      if (fileType === 'text' && selectedFile.url) {
        setLoadingTextContent(true);
        setTextFileContent('');
        try {
          const response = await fetch(selectedFile.url);
          if (response.ok) {
            const text = await response.text();
            setTextFileContent(text);
          } else {
            setTextFileContent('无法加载文件内容：' + response.statusText);
          }
        } catch (error) {
          setTextFileContent('加载文件内容失败：' + error.message);
        } finally {
          setLoadingTextContent(false);
        }
      } else {
        setTextFileContent('');
      }
    }
  };

  // 处理标签页切换
  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  // 处理文件选择
  const handleFileSelect = (fileId) => {
    if (selectedFiles.includes(fileId)) {
      setSelectedFiles(selectedFiles.filter(id => id !== fileId));
    } else {
      setSelectedFiles([...selectedFiles, fileId]);
    }
  };

  // 处理文件上传
  const handleFileUpload = async (event) => {
    const uploadedFiles = Array.from(event.target.files);
    
    if (uploadedFiles.length === 0) {
      return;
    }

    setUploading(true);
    setUploadError(null);
    setUploadSuccess(false);

    try {
      let uploadedFileData = [];

      if (uploadedFiles.length === 1) {
        // 单个文件：调用 uploadFile 接口
        const file = uploadedFiles[0];
        const formData = new FormData();
        formData.append('file', file);

        const response = await fetch(getApiUrl(API_ENDPOINTS.UPLOAD_FILE(getCurrentUserId())), {
          method: 'POST',
          body: formData,
        });

        if (!response.ok) {
          throw new Error(`文件上传失败: ${response.status}`);
        }

        const result = await response.json();
        
        if (!result.success) {
          throw new Error(result.message || '文件上传失败');
        }

        uploadedFileData = [{
          id: Date.now(),
          name: file.name,
          type: 'file',
          size: formatFileSize(file.size),
          date: formatDateTime(new Date().toISOString()),
          starred: false,
          categories: ['作业文件'],
          path: `${currentPath}/${file.name}`,
          url: result.data?.url || '',
        }];
      } else {
        // 多个文件：调用 multiple 接口
        // 后端要求接收一个文件数组，使用 FormData 多次 append 同一字段名会形成数组
        const formData = new FormData();
        uploadedFiles.forEach((file) => {
          formData.append('files[]', file); // 使用 files[] 明确表示数组格式
        });

        const response = await fetch(getApiUrl(API_ENDPOINTS.UPLOAD_MULTIPLE(getCurrentUserId())), {
          method: 'POST',
          body: formData,
        });

        if (!response.ok) {
          throw new Error(`批量上传失败: ${response.status}`);
        }

        const result = await response.json();
        
        if (!result.success) {
          throw new Error(result.message || '批量上传失败');
        }

        // 处理批量上传返回的数据
        const uploadedUrls = result.data?.urls || result.data || [];
        uploadedFileData = uploadedFiles.map((file, index) => ({
          id: Date.now() + index,
          name: file.name,
          type: 'file',
          size: formatFileSize(file.size),
          date: formatDateTime(new Date().toISOString()),
          starred: false,
          categories: ['作业文件'],
          path: `${currentPath}/${file.name}`,
          url: Array.isArray(uploadedUrls) ? uploadedUrls[index] : uploadedUrls[file.name] || '',
        }));
      }

      // 更新文件列表
      setFiles([...files, ...uploadedFileData]);
      setUploadSuccess(true);
      
      // 清空文件输入
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }

      // 延迟关闭对话框，让用户看到成功消息
      setTimeout(() => {
        setUploadDialog(false);
        setUploadSuccess(false);
        setUploading(false);
        // 上传成功后刷新文件列表
        fetchFiles();
      }, 1500);
    } catch (error) {
      console.error('文件上传错误:', error);
      setUploadError(error.message || '上传失败，请重试');
      setUploading(false);
    }
  };

  // 格式化文件大小
  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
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

  // 获取文件列表
  const fetchFiles = useCallback(async () => {
    setLoadingFiles(true);
    setFilesError(null);

    try {
      const response = await fetch(getApiUrl(API_ENDPOINTS.GET_FILE(getCurrentUserId())), {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`获取文件列表失败: ${response.status}`);
      }

      const result = await response.json();
      
      // 处理API返回的数据
      if (result.success && result.data.files) {
        // 将API返回的数据映射到文件对象格式
        const fileList = Array.isArray(result.data.files) ? result.data.files : [];
        const formattedFiles = fileList.map((file, index) => {
          const rawDate = file.date || file.created_at || file.upload_date || new Date().toISOString();
          return {
            id: file.id || file.file_id || Date.now() + index,
            name: file.original_name || file.file_name || file.filename || '未命名文件',
            type: file.type || (file.is_folder ? 'folder' : 'file'),
            size: file.size ? formatFileSize(file.size) : (file.file_size ? formatFileSize(file.file_size) : '0 B'),
            date: formatDateTime(rawDate),
            starred: file.starred || file.is_starred || false,
            categories: file.categories || file.tags || ['作业文件'],
            path: file.path || `${currentPath}/${file.name || file.file_name || file.filename || '未命名文件'}`,
            url: file.url || file.file_url || file.download_url || '',
          };
        });
        
        setFiles(formattedFiles);
      } else {
        // 如果返回格式不是预期的，尝试直接使用data
        if (result.data && Array.isArray(result.data)) {
          const formattedFiles = result.data.map((file, index) => {
            const rawDate = file.date || file.created_at || file.upload_date || new Date().toISOString();
            return {
              id: file.id || file.file_id || Date.now() + index,
              name: file.name || file.file_name || file.filename || '未命名文件',
              type: file.type || (file.is_folder ? 'folder' : 'file'),
              size: file.size ? formatFileSize(file.size) : (file.file_size ? formatFileSize(file.file_size) : '0 B'),
              date: formatDateTime(rawDate),
              starred: file.starred || file.is_starred || false,
              categories: file.categories || file.tags || ['作业文件'],
              path: file.path || `${currentPath}/${file.name || file.file_name || file.filename || '未命名文件'}`,
              url: file.url || file.file_url || file.download_url || '',
            };
          });
          setFiles(formattedFiles);
        } else {
          setFiles([]);
        }
      }
    } catch (error) {
      console.error('获取文件列表错误:', error);
      setFilesError(error.message || '获取文件列表失败，请重试');
      setFiles([]);
    } finally {
      setLoadingFiles(false);
    }
  }, [currentPath]);

  // 获取AI作业批改统计数据
  const fetchAiGradingStats = useCallback(async () => {
    setLoadingStats(true);
    try {
      // 尝试从API获取统计数据
      // 已注释：暂时禁用此 API 请求
      /*
      const response = await fetch(getApiUrl(API_ENDPOINTS.AI_GRADING_STATS), {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const result = await response.json();
        // 如果API返回了数据，使用API数据
        if (result.success && result.data) {
          setAiGradingStats({
            processed: result.data.processed || 0,
            pending: result.data.pending || 0,
            accuracy: result.data.accuracy ? `${result.data.accuracy}%` : '0%'
          });
        }
      }
      */
    } catch (error) {
      console.error('获取AI作业批改统计数据失败:', error);
      // 如果API调用失败，保持当前统计数据不变，不重置为0
      // 这样可以避免统计数据被意外重置
    } finally {
      setLoadingStats(false);
    }
  }, []);

  // 组件首次加载时获取统计数据（只执行一次）
  useEffect(() => {
    fetchAiGradingStats();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 获取文件列表（当路径变化时）
  useEffect(() => {
    fetchFiles();
  }, [fetchFiles]);

  // 创建新文件夹
  const handleCreateFolder = () => {
    if (newFolderName.trim()) {
      const newFolder = {
        id: Date.now(),
        name: newFolderName,
        type: 'folder',
        size: '0B',
        date: formatDateTime(new Date().toISOString()),
        starred: false,
        categories: ['文件夹'],
        path: `${currentPath}/${newFolderName}`,
        children: []
      };
      setFiles([...files, newFolder]);
      setNewFolderDialog(false);
      setNewFolderName('');
    }
  };

  // 重命名文件/文件夹
  const handleRename = () => {
    if (renameName.trim() && selectedFile) {
      setFiles(files.map(file => 
        file.id === selectedFile.id 
          ? { ...file, name: renameName }
          : file
      ));
      setRenameDialog(false);
      setRenameName('');
      setSelectedFile(null);
    }
  };

  // 删除文件/文件夹
  const handleDelete = async () => {
    if (!selectedFile) {
      return;
    }

    // 如果文件查看对话框打开，先关闭它
    if (viewFileDialog) {
      setViewFileDialog(false);
      setViewingFile(null);
      setTextFileContent('');
      setLoadingTextContent(false);
    }
    
    // 关闭操作菜单
    setFileMenuAnchor(null);

    try {
      // 第一步：调用 getFile 接口获取文件列表，找到对应的 file_id
      const getFileResponse = await fetch(getApiUrl(API_ENDPOINTS.GET_FILE(getCurrentUserId())), {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!getFileResponse.ok) {
        throw new Error(`获取文件列表失败: ${getFileResponse.status}`);
      }

      const getFileResult = await getFileResponse.json();
      
      // 从响应中提取文件列表
      let fileList = [];
      if (getFileResult.success && getFileResult.data && getFileResult.data.files) {
        fileList = Array.isArray(getFileResult.data.files) ? getFileResult.data.files : [];
      } else if (getFileResult.data && Array.isArray(getFileResult.data)) {
        fileList = getFileResult.data;
      }

      // 根据文件名和其他属性找到对应的 file_id
      // 优先匹配文件名，如果文件名相同，进一步匹配文件大小等其他属性
      const targetFileName = selectedFile.name;
      const targetFileSize = selectedFile.size;
      
      const matchedFile = fileList.find(file => {
        const fileName = file.original_name || file.file_name || file.filename || file.name || '';
        const fileSize = file.size || file.file_size || 0;
        const formattedFileSize = fileSize ? formatFileSize(fileSize) : '';
        
        // 先匹配文件名
        if (fileName !== targetFileName) {
          return false;
        }
        
        // 如果文件名相同，进一步匹配文件大小（如果可用）
        if (targetFileSize && formattedFileSize && formattedFileSize !== targetFileSize) {
          return false;
        }
        
        return true;
      });

      if (!matchedFile) {
        throw new Error('未找到要删除的文件');
      }

      // 获取 file_id（优先使用 file_id，如果没有则使用 id）
      const fileId = matchedFile.file_id || matchedFile.id;
      
      if (!fileId) {
        throw new Error('文件ID不存在，无法删除');
      }

      // 第二步：调用删除API接口
      const deleteResponse = await fetch(getApiUrl(API_ENDPOINTS.DELETE_FILE(fileId)), {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const deleteResult = await deleteResponse.json();

      if (!deleteResponse.ok) {
        throw new Error(deleteResult.message || deleteResult.error || `删除失败: ${deleteResponse.status}`);
      }

      // 删除成功 - 从本地文件列表中移除
      setFiles(files.filter(file => file.id !== selectedFile.id));
      setSelectedFile(null);

      // 显示成功提示
      setSnackbarMessage(deleteResult.message || '文件删除成功！');
      setSnackbarSeverity('success');
      setSnackbarOpen(true);
    } catch (error) {
      console.error('删除文件失败:', error);
      
      // 显示错误提示
      setSnackbarMessage(error.message || '文件删除失败，请稍后重试');
      setSnackbarSeverity('error');
      setSnackbarOpen(true);
    }
  };

  // 切换收藏状态
  const toggleStar = (fileId) => {
    setFiles(files.map(file => 
      file.id === fileId 
        ? { ...file, starred: !file.starred }
        : file
    ));
  };

  // 过滤文件
  const filteredFiles = files.filter(file =>
    file.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    file.categories.some(cat => cat.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  // 分页计算
  const totalPages = Math.ceil(filteredFiles.length / filesPerPage);
  const startIndex = (currentPage - 1) * filesPerPage;
  const endIndex = startIndex + filesPerPage;
  const paginatedFiles = filteredFiles.slice(startIndex, endIndex);

  // 当搜索词变化或文件列表变化时，重置到第一页
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, files.length]);

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      {/* 页面标题 */}
      {/* 页面标题区：展示“作业与测评中心”主标题与副标题，帮助教师快速了解本模块的整体定位与价值 */}
      <Box sx={{ mb: 4 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          {/* 左侧图标：使用“📚”符号强化“作业”与“学习”场景的视觉联想 */}
          <Typography sx={{ 
            mr: 1,
            fontSize: '1.5rem'
          }}>
            📚
          </Typography>
          {/* 主标题：渐变紫色到青色，突出“智能化”科技感，吸引教师注意力 */}
          <Typography variant="h4" sx={{ 
            fontWeight: 'bold',
            background: 'linear-gradient(45deg, #8B5CF6 30%, #06B6D4 90%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}>
             作业与测评中心
          </Typography>
        </Box>
        {/* 副标题：用简洁文字说明本模块的核心价值——“智能化作业管理与测评”，让教师一眼看懂用途 */}
        <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
          智能化作业管理与测评系统，提供全方位的教学评估解决方案
        </Typography>
      </Box>

      {/* 功能模块概览 */}
      <Box sx={{ mb: 6 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
          <Typography sx={{ 
            mr: 1,
            fontSize: '1.5rem'
          }}>
            🎯
          </Typography>
          <Typography variant="h5" sx={{ 
            fontWeight: 'bold',
            background: 'linear-gradient(45deg, #8B5CF6 30%, #06B6D4 90%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}>
            核心功能模块
          </Typography>
        </Box>
        
        <Grid container spacing={3}>
          {assessmentModules.map((module, index) => (
            <Grid item xs={12} sm={6} md={4} key={index}>
              <ModuleCard>
                <CardContent sx={{ flex: 1 }}>
                  {/* 模块标题区：展示功能模块图标、未读数量角标及名称，方便教师快速识别模块 */}
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Badge 
                      badgeContent={
                        module.title === 'AI作业批改' 
                          ? (aiGradingStats.pending > 0 ? aiGradingStats.pending : null)
                          : module.badge
                      } 
                      color="error" 
                      sx={{ mr: 2 }}
                    >
                      <module.icon sx={{ fontSize: 32, color: `${module.color}.main` }} />
                    </Badge>
                    <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                      {module.title}
                    </Typography>
                  </Box>
                  
                  {/* 模块简介：用简洁文字说明该功能模块的核心用途，帮助教师了解其教学场景 */}
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    {module.description}
                  </Typography>
                  
                  {/* 核心子功能标签：仅展示前两项子功能，用于快速概览模块能力范围 */}
                  <Box sx={{ mb: 2 }}>
                    {module.modules.slice(0, 2).map((subModule, idx) => (
                      <Chip 
                        key={idx} 
                        label={subModule} 
                        size="small" 
                        variant="outlined" 
                        sx={{ mr: 1, mb: 1 }}
                      />
                    ))}
                  </Box>
                  
                  {/* 统计数据展示区：展示该功能模块的核心运行指标，便于教师快速了解当前模块的使用情况与效果 */}
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, flex: 1, minWidth: 0 }}>
                      {Object.entries(module.stats).map(([key, value], idx) => {
                        const statLabels = {
                          processed: '已处理',
                          pending: '待处理', 
                          accuracy: '准确率',
                          papers: '试卷数',
                          questions: '题目数',
                          coverage: '覆盖率',
                          students: '学生数',
                          insights: '洞察数',
                          improvement: '提升',
                          errors: '错题数',
                          reviewed: '已复习',
                          mastery: '掌握度',
                          tests: '考试数',
                          avgScore: '平均分',
                          total: '总数',
                          active: '活跃',
                          completion: '完成率'
                        };
                        
                        // 如果是AI作业批改模块，使用真实统计数据
                        let displayValue = value;
                        if (module.title === 'AI作业批改') {
                          if (key === 'processed') {
                            displayValue = aiGradingStats.processed || 0;
                          } else if (key === 'pending') {
                            displayValue = aiGradingStats.pending || 0;
                          } else if (key === 'accuracy') {
                            displayValue = aiGradingStats.accuracy || '0%';
                          }
                        }
                        
                        return (
                          <Chip 
                            key={idx}
                            label={`${statLabels[key] || key}: ${displayValue}`}
                            size="small"
                            variant="outlined"
                            sx={{ 
                              fontSize: '0.75rem',
                              height: '24px',
                              background: 'rgba(139, 92, 246, 0.1)',
                              borderColor: 'rgba(139, 92, 246, 0.3)',
                              color: 'primary.main'
                            }}
                          />
                        );
                      })}
                    </Box>
                    <GlowButton 
                      size="small" 
                      sx={{ minWidth: '60px', flexShrink: 0 }}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleModuleEnter(module);
                      }}
                    >
                      进入
                    </GlowButton>
                  </Box>
                </CardContent>
              </ModuleCard>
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
            📁
          </Typography>
          <Typography variant="h5" sx={{ 
            fontWeight: 'bold',
            background: 'linear-gradient(45deg, #8B5CF6 30%, #06B6D4 90%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}>
            文件管理中心
          </Typography>
        </Box>

        <StyledPaper>
          {/* 文件管理工具栏 */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <TextField
                size="small"
                placeholder="搜索文件或文件夹..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: <Search sx={{ mr: 1, color: 'text.secondary' }} />
                }}
                sx={{ width: 300 }}
              />
              <Button
                variant="outlined"
                size="small"
                startIcon={<FilterList />}
                onClick={() => {/* 实现过滤功能 */}}
              >
                过滤
              </Button>
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              {/* <Button
                variant="outlined"
                size="small"
                startIcon={<CreateNewFolder />}
                onClick={() => setNewFolderDialog(true)}
              >
                新建文件夹
              </Button> */}
              <Button
                variant="outlined"
                size="small"
                startIcon={<Refresh />}
                onClick={fetchFiles}
                disabled={loadingFiles}
              >
                刷新
              </Button>
              <Button
                variant="outlined"
                size="small"
                startIcon={<CloudUpload />}
                onClick={() => setUploadDialog(true)}
              >
                上传文件
              </Button>
              <ActionButton onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}>
                {viewMode === 'grid' ? <ViewList /> : <ViewModule />}
              </ActionButton>
            </Box>
          </Box>

          {/* 面包屑导航 */}
          <Breadcrumbs sx={{ mb: 3 }} separator={<NavigateNext />}>
            <Link color="inherit" href="#" sx={{ display: 'flex', alignItems: 'center' }}>
              <Home sx={{ mr: 0.5 }} fontSize="small" />
              首页
            </Link>
            <Typography color="text.primary">作业与测评中心</Typography>
          </Breadcrumbs>

          {/* 文件列表 */}
          {loadingFiles ? (
            <Box sx={{ 
              display: 'flex', 
              flexDirection: 'column', 
              alignItems: 'center', 
              justifyContent: 'center',
              py: 8,
              textAlign: 'center'
            }}>
              <LinearProgress sx={{ width: '100%', maxWidth: '400px', mb: 2 }} />
              <Typography variant="body2" color="text.secondary">
                正在加载文件列表...
              </Typography>
            </Box>
          ) : filesError ? (
            <Box sx={{ 
              display: 'flex', 
              flexDirection: 'column', 
              alignItems: 'center', 
              justifyContent: 'center',
              py: 8,
              textAlign: 'center'
            }}>
              <Alert severity="error" sx={{ mb: 2, maxWidth: '500px' }}>
                {filesError}
              </Alert>
              <Button
                variant="outlined"
                startIcon={<Refresh />}
                onClick={fetchFiles}
              >
                重新加载
              </Button>
            </Box>
          ) : filteredFiles.length === 0 ? (
            <Box sx={{ 
              display: 'flex', 
              flexDirection: 'column', 
              alignItems: 'center', 
              justifyContent: 'center',
              py: 8,
              textAlign: 'center'
            }}>
              <FolderOpen sx={{ fontSize: 64, color: 'text.secondary', mb: 2, opacity: 0.5 }} />
              <Typography variant="h6" color="text.secondary" sx={{ mb: 1 }}>
                暂无数据
              </Typography>
              <Typography variant="body2" color="text.secondary">
                请上传文件或创建文件夹开始使用
              </Typography>
            </Box>
          ) : viewMode === 'grid' ? (
            <>
            <Grid container spacing={FILE_CARD_SPACING}>
              {paginatedFiles.map((file) => (
                <Grid item xs={12} sm={6} md={4} lg={3} key={file.id}>
                  <Card 
                    sx={{ 
                      background: 'rgba(15, 23, 42, 0.8)',
                      border: selectedFiles.includes(file.id) 
                        ? '2px solid #8B5CF6' 
                        : '1px solid rgba(139, 92, 246, 0.2)',
                      borderRadius: '10px',
                      cursor: 'pointer',
                      '&:hover': {
                        background: 'rgba(15, 23, 42, 0.9)',
                        transform: 'translateY(-2px)',
                      }
                    }}
                    onClick={() => handleFileSelect(file.id)}
                  >
                    <CardContent sx={{ textAlign: 'center', pb: FILE_CONTENT_SPACING }}>
                      <Box sx={{ position: 'relative', mb: FILE_CONTENT_SPACING + 1 }}>
                        {getFileIcon(file.type, file.name)}
                        {file.starred && (
                          <Star sx={{ 
                            position: 'absolute', 
                            top: -8, 
                            right: -8, 
                            color: '#FFD700',
                            fontSize: 20 
                          }} />
                        )}
                      </Box>
                      
                      <Typography 
                        variant="body2" 
                        sx={{ 
                          fontWeight: 'bold', 
                          mb: FILE_CONTENT_SPACING,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap'
                        }}
                      >
                        {file.name}
                      </Typography>
                      
                      <Typography variant="caption" color="text.secondary">
                        {file.size} • {file.date}
                      </Typography>
                      
                      <Box sx={{ mt: FILE_CONTENT_SPACING }}>
                        {file.categories.slice(0, 2).map((category, idx) => (
                          <Chip 
                            key={idx} 
                            label={category} 
                            size="small" 
                            variant="outlined"
                            sx={{ mr: 0.5, mb: 0.5, fontSize: '0.6rem' }}
                          />
                        ))}
                      </Box>
                      
                      {file.uploadProgress < 100 && (
                        <LinearProgress 
                          variant="determinate" 
                          value={file.uploadProgress} 
                          sx={{ mt: FILE_CONTENT_SPACING }}
                        />
                      )}
                    </CardContent>
                    
                    <CardActions sx={{ justifyContent: 'flex-end', px: 2, pb: 2 }}>
                      <ActionButton size="small" onClick={(e) => {
                        e.stopPropagation();
                        toggleStar(file.id);
                      }}>
                        {file.starred ? <Star /> : <StarBorder />}
                      </ActionButton>
                      <ActionButton 
                        size="small"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedFile(file);
                          setFileMenuAnchor(e.currentTarget);
                        }}
                      >
                        <MoreVert />
                      </ActionButton>
                    </CardActions>
                  </Card>
                </Grid>
              ))}
            </Grid>
            {totalPages > 1 && (
              <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
                <Pagination
                  count={totalPages}
                  page={currentPage}
                  onChange={(event, value) => setCurrentPage(value)}
                  color="primary"
                  sx={{
                    '& .MuiPaginationItem-root': {
                      color: 'rgba(255, 255, 255, 0.7)',
                      '&.Mui-selected': {
                        backgroundColor: 'rgba(139, 92, 246, 0.3)',
                        color: '#8B5CF6',
                        '&:hover': {
                          backgroundColor: 'rgba(139, 92, 246, 0.4)',
                        },
                      },
                      '&:hover': {
                        backgroundColor: 'rgba(139, 92, 246, 0.1)',
                      },
                    },
                  }}
                />
              </Box>
            )}
            </>
          ) : (
            <>
            <TableContainer component={Paper} sx={{ 
              background: 'rgba(15, 23, 42, 0.5)',
              borderRadius: '12px'
            }}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>名称</TableCell>
                    <TableCell>大小</TableCell>
                    <TableCell>修改日期</TableCell>
                    <TableCell>分类</TableCell>
                    <TableCell align="right">操作</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {paginatedFiles.map((file) => (
                    <TableRow 
                      key={file.id}
                      sx={{ 
                        '&:hover': { background: 'rgba(139, 92, 246, 0.1)' },
                        background: selectedFiles.includes(file.id) 
                          ? 'rgba(139, 92, 246, 0.2)' 
                          : 'transparent'
                      }}
                    >
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          {getFileIcon(file.type, file.name)}
                          <Typography 
                            variant="body2" 
                            sx={{ ml: 2, fontWeight: file.starred ? 'bold' : 'normal' }}
                          >
                            {file.name}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>{file.size}</TableCell>
                      <TableCell>{file.date}</TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                          {file.categories.map((category, idx) => (
                            <Chip 
                              key={idx} 
                              label={category} 
                              size="small" 
                              variant="outlined"
                              sx={{ fontSize: '0.6rem' }}
                            />
                          ))}
                        </Box>
                      </TableCell>
                      <TableCell align="right">
                        <ActionButton size="small" onClick={() => toggleStar(file.id)}>
                          {file.starred ? <Star /> : <StarBorder />}
                        </ActionButton>
                        <ActionButton 
                          size="small"
                          onClick={(e) => {
                            setSelectedFile(file);
                            setFileMenuAnchor(e.currentTarget);
                          }}
                        >
                          <MoreVert />
                        </ActionButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
            {totalPages > 1 && (
              <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
                <Pagination
                  count={totalPages}
                  page={currentPage}
                  onChange={(event, value) => setCurrentPage(value)}
                  color="primary"
                  sx={{
                    '& .MuiPaginationItem-root': {
                      color: 'rgba(255, 255, 255, 0.7)',
                      '&.Mui-selected': {
                        backgroundColor: 'rgba(139, 92, 246, 0.3)',
                        color: '#8B5CF6',
                        '&:hover': {
                          backgroundColor: 'rgba(139, 92, 246, 0.4)',
                        },
                      },
                      '&:hover': {
                        backgroundColor: 'rgba(139, 92, 246, 0.1)',
                      },
                    },
                  }}
                />
              </Box>
            )}
            </>
          )}
        </StyledPaper>
      </Box>

      {/* 新建文件夹对话框 */}
      <Dialog 
        open={newFolderDialog} 
        onClose={() => setNewFolderDialog(false)}
        maxWidth="sm"
        fullWidth
        sx={{
          '& .MuiDialog-paper': {
            minWidth: '400px',
            minHeight: '200px'
          }
        }}
      >
        <DialogTitle>新建文件夹</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="文件夹名称"
            fullWidth
            variant="outlined"
            value={newFolderName}
            onChange={(e) => setNewFolderName(e.target.value)}
            sx={{ mt: 2 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setNewFolderDialog(false)}>取消</Button>
          <Button onClick={handleCreateFolder} variant="contained">创建</Button>
        </DialogActions>
      </Dialog>

      {/* 上传文件对话框 */}
      <Dialog 
        open={uploadDialog} 
        onClose={() => {
          if (!uploading) {
            setUploadDialog(false);
            setUploadError(null);
            setUploadSuccess(false);
            if (fileInputRef.current) {
              fileInputRef.current.value = '';
            }
          }
        }}
        maxWidth="sm"
        fullWidth
        sx={{
          '& .MuiDialog-paper': {
            minWidth: '500px',
            minHeight: '350px'
          }
        }}
      >
        <DialogTitle>上传文件</DialogTitle>
        <DialogContent>
          <Box sx={{ textAlign: 'center', py: 6 }}>
            {uploadSuccess ? (
              <>
                <CheckCircle sx={{ fontSize: 80, color: 'success.main', mb: 3 }} />
                <Typography variant="h6" sx={{ mb: 2, color: 'success.main' }}>
                  上传成功！
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  文件已成功上传到服务器
                </Typography>
              </>
            ) : uploading ? (
              <>
                <CloudUpload sx={{ fontSize: 80, color: 'primary.main', mb: 3 }} />
                <Typography variant="h6" sx={{ mb: 2 }}>
                  正在上传文件...
                </Typography>
                <LinearProgress sx={{ mb: 2 }} />
                <Typography variant="body2" color="text.secondary">
                  请稍候，文件正在上传中
                </Typography>
              </>
            ) : (
              <>
                <CloudUpload sx={{ fontSize: 80, color: 'text.secondary', mb: 3 }} />
                <Typography variant="h6" sx={{ mb: 2 }}>
                  选择要上传的文件
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                  支持多文件上传，点击下方按钮选择文件
                </Typography>
                {uploadError && (
                  <Alert severity="error" sx={{ mb: 3, textAlign: 'left' }}>
                    {uploadError}
                  </Alert>
                )}
                <input
                  type="file"
                  multiple
                  style={{ display: 'none' }}
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  disabled={uploading}
                />
                <Button 
                  variant="contained"
                  size="large"
                  startIcon={<CloudUpload />}
                  onClick={() => fileInputRef.current?.click()}
                  sx={{ px: 4, py: 1.5 }}
                  disabled={uploading}
                >
                  选择文件
                </Button>
              </>
            )}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button 
            onClick={() => {
              setUploadDialog(false);
              setUploadError(null);
              setUploadSuccess(false);
              setUploading(false);
              if (fileInputRef.current) {
                fileInputRef.current.value = '';
              }
            }}
            disabled={uploading}
          >
            {uploadSuccess ? '关闭' : '取消'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* 重命名对话框 */}
      <Dialog open={renameDialog} onClose={() => setRenameDialog(false)}>
        <DialogTitle>重命名</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="新名称"
            fullWidth
            variant="outlined"
            value={renameName}
            onChange={(e) => setRenameName(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setRenameDialog(false)}>取消</Button>
          <Button onClick={handleRename} variant="contained">重命名</Button>
        </DialogActions>
      </Dialog>

      {/* 文件操作菜单 */}
      <Menu
        anchorEl={fileMenuAnchor}
        open={Boolean(fileMenuAnchor) && !viewFileDialog}
        onClose={() => setFileMenuAnchor(null)}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
        MenuListProps={{
          'aria-labelledby': 'file-menu-button',
        }}
      >
        <MenuItem onClick={handleViewFile}>
          <Visibility sx={{ mr: 1 }} />
          打开
        </MenuItem>
        <MenuItem onClick={() => {
          setRenameName(selectedFile?.name || '');
          setRenameDialog(true);
          setFileMenuAnchor(null);
        }}>
          <Edit sx={{ mr: 1 }} />
          重命名
        </MenuItem>
        <MenuItem onClick={() => {/* 下载文件 */}}>
          <Download sx={{ mr: 1 }} />
          下载
        </MenuItem>
        <MenuItem onClick={() => {/* 分享文件 */}}>
          <Share sx={{ mr: 1 }} />
          分享
        </MenuItem>
        <Divider />
        <MenuItem onClick={handleDelete} sx={{ color: 'error.main' }}>
          <Delete sx={{ mr: 1 }} />
          删除
        </MenuItem>
      </Menu>

      {/* 文件查看对话框 */}
      <Dialog
        open={viewFileDialog}
        onClose={() => {
          setViewFileDialog(false);
          setViewingFile(null);
          setTextFileContent('');
          setLoadingTextContent(false);
        }}
        maxWidth="lg"
        fullWidth
        sx={{
          '& .MuiDialog-paper': {
            minWidth: '800px',
            minHeight: '600px',
            maxHeight: '90vh'
          }
        }}
      >
        {viewingFile && (
          <>
            <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                {getFileIcon(viewingFile.type, viewingFile.name)}
                <Box>
                  <Typography variant="h6">{viewingFile.name}</Typography>
                  <Typography variant="caption" color="text.secondary">
                    {viewingFile.size} • {viewingFile.date}
                  </Typography>
                </Box>
              </Box>
              <IconButton
                onClick={() => {
                  setViewFileDialog(false);
                  setViewingFile(null);
                }}
              >
                <Close />
              </IconButton>
            </DialogTitle>
            <DialogContent sx={{ p: 0, position: 'relative', minHeight: '500px' }}>
              {(() => {
                const fileType = getFileType(viewingFile.name);
                const fileUrl = viewingFile.url || '';

                if (!fileUrl) {
                  return (
                    <Box sx={{ 
                      display: 'flex', 
                      flexDirection: 'column', 
                      alignItems: 'center', 
                      justifyContent: 'center',
                      height: '500px',
                      textAlign: 'center',
                      p: 4
                    }}>
                      <InsertDriveFile sx={{ fontSize: 80, color: 'text.secondary', mb: 2 }} />
                      <Typography variant="h6" color="text.secondary" sx={{ mb: 1 }}>
                        文件未上传或URL不可用
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        无法预览此文件
                      </Typography>
                    </Box>
                  );
                }

                switch (fileType) {
                  case 'image':
                    return (
                      <Box sx={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'center',
                        height: '100%',
                        p: 2,
                        backgroundColor: 'rgba(0, 0, 0, 0.05)'
                      }}>
                        <img
                          src={fileUrl}
                          alt={viewingFile.name}
                          style={{
                            maxWidth: '100%',
                            maxHeight: '70vh',
                            objectFit: 'contain'
                          }}
                          onError={(e) => {
                            e.target.style.display = 'none';
                            e.target.nextSibling.style.display = 'flex';
                          }}
                        />
                        <Box sx={{ 
                          display: 'none',
                          flexDirection: 'column', 
                          alignItems: 'center', 
                          justifyContent: 'center',
                          height: '500px',
                          textAlign: 'center',
                          p: 4
                        }}>
                          <Image sx={{ fontSize: 80, color: 'text.secondary', mb: 2 }} />
                          <Typography variant="h6" color="text.secondary" sx={{ mb: 1 }}>
                            图片加载失败
                          </Typography>
                          <Button
                            variant="outlined"
                            startIcon={<Download />}
                            onClick={() => window.open(fileUrl, '_blank')}
                          >
                            下载文件
                          </Button>
                        </Box>
                      </Box>
                    );

                  case 'pdf':
                    return (
                      <Box sx={{ width: '100%', height: '70vh' }}>
                        <iframe
                          src={fileUrl}
                          title={viewingFile.name}
                          style={{
                            width: '100%',
                            height: '100%',
                            border: 'none'
                          }}
                        />
                      </Box>
                    );

                  case 'video':
                    return (
                      <Box sx={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'center',
                        height: '100%',
                        p: 2,
                        backgroundColor: 'rgba(0, 0, 0, 0.05)'
                      }}>
                        <video
                          controls
                          style={{
                            maxWidth: '100%',
                            maxHeight: '70vh'
                          }}
                        >
                          <source src={fileUrl} type={`video/${getFileExtension(viewingFile.name)}`} />
                          您的浏览器不支持视频播放
                        </video>
                      </Box>
                    );

                  case 'audio':
                    return (
                      <Box sx={{ 
                        display: 'flex', 
                        flexDirection: 'column',
                        alignItems: 'center', 
                        justifyContent: 'center',
                        height: '100%',
                        p: 4
                      }}>
                        <AudioFile sx={{ fontSize: 80, color: 'primary.main', mb: 3 }} />
                        <audio
                          controls
                          style={{
                            width: '100%',
                            maxWidth: '600px'
                          }}
                        >
                          <source src={fileUrl} type={`audio/${getFileExtension(viewingFile.name)}`} />
                          您的浏览器不支持音频播放
                        </audio>
                        <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                          {viewingFile.name}
                        </Typography>
                      </Box>
                    );

                  case 'text':
                    return (
                      <Box sx={{ 
                        height: '70vh', 
                        overflow: 'auto',
                        p: 2,
                        backgroundColor: 'rgba(0, 0, 0, 0.02)'
                      }}>
                        {loadingTextContent ? (
                          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
                            <LinearProgress sx={{ width: '100%', maxWidth: '400px', mb: 2 }} />
                            <Typography variant="body2" color="text.secondary">
                              正在加载文件内容...
                            </Typography>
                          </Box>
                        ) : (
                          <Typography
                            component="pre"
                            sx={{
                              fontFamily: 'monospace',
                              whiteSpace: 'pre-wrap',
                              wordBreak: 'break-word',
                              fontSize: '0.875rem',
                              lineHeight: 1.6,
                              margin: 0
                            }}
                          >
                            {textFileContent || (fileUrl ? '无法加载文件内容' : '文件URL不可用')}
                          </Typography>
                        )}
                      </Box>
                    );

                  default:
                    return (
                      <Box sx={{ 
                        display: 'flex', 
                        flexDirection: 'column', 
                        alignItems: 'center', 
                        justifyContent: 'center',
                        height: '500px',
                        textAlign: 'center',
                        p: 4
                      }}>
                        {getFileIcon(viewingFile.type, viewingFile.name)}
                        <Typography variant="h6" sx={{ mt: 2, mb: 1 }}>
                          {viewingFile.name}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                          此文件类型不支持在线预览
                        </Typography>
                        <Button
                          variant="contained"
                          startIcon={<Download />}
                          onClick={() => window.open(fileUrl, '_blank')}
                        >
                          下载文件
                        </Button>
                      </Box>
                    );
                }
              })()}
            </DialogContent>
            <DialogActions>
              <Button
                startIcon={<Download />}
                onClick={() => {
                  if (viewingFile?.url) {
                    window.open(viewingFile.url, '_blank');
                  }
                }}
              >
                下载
              </Button>
              <Button onClick={() => {
                setViewFileDialog(false);
                setViewingFile(null);
                setTextFileContent('');
                setLoadingTextContent(false);
              }}>
                关闭
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      {/* 模块详情弹窗 */}
      <Dialog
        open={moduleDialogOpen}
        onClose={handleCloseModuleDialog}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            background: 'rgba(15, 23, 42, 0.95)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(139, 92, 246, 0.3)',
            borderRadius: '16px',
          }
        }}
      >
        {selectedModule && (
          <>
            <DialogTitle sx={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: 2,
              borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
              pb: 2
            }}>
              <Box sx={{ 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                width: 48,
                height: 48,
                borderRadius: '12px',
                background: `linear-gradient(135deg, rgba(139, 92, 246, 0.2), rgba(6, 182, 212, 0.2))`,
              }}>
                <selectedModule.icon sx={{ fontSize: 28, color: `${selectedModule.color}.main` }} />
              </Box>
              <Box sx={{ flex: 1 }}>
                <Typography variant="h5" sx={{ fontWeight: 'bold', color: 'white' }}>
                  {selectedModule.title}
                </Typography>
                <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.7)', mt: 0.5 }}>
                  {selectedModule.description}
                </Typography>
              </Box>
              <IconButton
                onClick={handleCloseModuleDialog}
                sx={{ color: 'rgba(255, 255, 255, 0.7)' }}
              >
                <Close />
              </IconButton>
            </DialogTitle>
            <DialogContent sx={{ pt: 3 }}>
              {/* 功能模块列表 */}
              <Box sx={{ mb: 3 }}>
                <Typography variant="h6" sx={{ mb: 2, color: 'white', fontWeight: 'bold' }}>
                  核心功能
                </Typography>
                <Grid container spacing={2}>
                  {selectedModule.modules.map((subModule, idx) => (
                    <Grid item xs={6} sm={4} key={idx}>
                      <Chip
                        label={subModule}
                        sx={{
                          width: '100%',
                          justifyContent: 'center',
                          background: 'rgba(139, 92, 246, 0.1)',
                          border: '1px solid rgba(139, 92, 246, 0.3)',
                          color: 'primary.main',
                          fontWeight: 500,
                          '&:hover': {
                            background: 'rgba(139, 92, 246, 0.2)',
                          }
                        }}
                      />
                    </Grid>
                  ))}
                </Grid>
              </Box>

              {/* AI作业批改文件上传区域 */}
              {selectedModule.title === 'AI作业批改' && (
                <Box sx={{ mb: 3 }}>
                  <Typography variant="h6" sx={{ mb: 2, color: 'white', fontWeight: 'bold' }}>
                    上传作业文件
                  </Typography>
                  
                  {/* 文件上传区域 */}
                  <Box
                    sx={{
                      border: '2px dashed rgba(139, 92, 246, 0.3)',
                      borderRadius: '12px',
                      p: 3,
                      textAlign: 'center',
                      backgroundColor: 'rgba(139, 92, 246, 0.05)',
                      transition: 'all 0.3s ease',
                      '&:hover': {
                        borderColor: 'rgba(139, 92, 246, 0.5)',
                        backgroundColor: 'rgba(139, 92, 246, 0.1)',
                      }
                    }}
                  >
                    <input
                      type="file"
                      ref={aiGradingFileInputRef}
                      onChange={handleAiGradingFileUpload}
                      multiple
                      accept="image/*,.pdf,.doc,.docx"
                      style={{ display: 'none' }}
                      disabled={aiGradingUploading}
                    />
                    
                    {aiGradingUploading ? (
                      <>
                        <CircularProgress sx={{ mb: 2 }} />
                        <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
                          正在上传文件...
                        </Typography>
                      </>
                    ) : (
                      <>
                        <CloudUpload sx={{ fontSize: 48, color: 'primary.main', mb: 2 }} />
                        <Typography variant="body1" sx={{ mb: 1, color: 'white' }}>
                          点击上传或拖拽文件到此处
                        </Typography>
                        <Typography variant="body2" sx={{ mb: 2, color: 'rgba(255, 255, 255, 0.6)' }}>
                          支持图片、PDF、Word文档格式，可多选
                        </Typography>
                        <Button
                          variant="contained"
                          startIcon={<CloudUpload />}
                          onClick={() => aiGradingFileInputRef.current?.click()}
                          sx={{
                            background: 'linear-gradient(45deg, #8B5CF6 30%, #06B6D4 90%)',
                            color: 'white',
                            '&:hover': {
                              background: 'linear-gradient(45deg, #7C3AED 30%, #0891B2 90%)',
                            }
                          }}
                        >
                          选择文件
                        </Button>
                      </>
                    )}
                    
                    {aiGradingUploadError && (
                      <Alert 
                        severity="error" 
                        sx={{ mt: 2, textAlign: 'left' }}
                        onClose={() => setAiGradingUploadError(null)}
                      >
                        {aiGradingUploadError}
                      </Alert>
                    )}
                  </Box>

                  {/* 已上传文件列表 */}
                  {aiGradingFiles.length > 0 && (
                    <Box sx={{ mt: 2 }}>
                      <Typography variant="body2" sx={{ mb: 1, color: 'rgba(255, 255, 255, 0.7)' }}>
                        已上传文件 ({aiGradingFiles.length})
                      </Typography>
                      <List sx={{ 
                        maxHeight: 200, 
                        overflow: 'auto',
                        backgroundColor: 'rgba(0, 0, 0, 0.2)',
                        borderRadius: '8px',
                        p: 1
                      }}>
                        {aiGradingFiles.map((file) => (
                          <ListItem
                            key={file.id}
                            sx={{
                              backgroundColor: 'rgba(139, 92, 246, 0.1)',
                              borderRadius: '8px',
                              mb: 1,
                              border: '1px solid rgba(139, 92, 246, 0.2)',
                            }}
                            secondaryAction={
                              <IconButton
                                edge="end"
                                onClick={() => handleRemoveAiGradingFile(file.id)}
                                sx={{ color: 'rgba(255, 255, 255, 0.7)' }}
                              >
                                <Delete />
                              </IconButton>
                            }
                          >
                            <ListItemIcon>
                              <Box sx={{ 
                                display: 'flex', 
                                alignItems: 'center',
                                '& svg': { fontSize: 24 }
                              }}>
                                {getFileIcon(file.type, file.name)}
                              </Box>
                            </ListItemIcon>
                            <ListItemText
                              primary={file.name}
                              secondary={`${(file.size / 1024).toFixed(2)} KB`}
                              primaryTypographyProps={{ 
                                sx: { color: 'white', fontSize: '0.9rem' } 
                              }}
                              secondaryTypographyProps={{ 
                                sx: { color: 'rgba(255, 255, 255, 0.6)', fontSize: '0.75rem' } 
                              }}
                            />
                          </ListItem>
                        ))}
                      </List>
                    </Box>
                  )}
                </Box>
              )}

              {/* 统计数据 */}
              <Box>
                <Typography variant="h6" sx={{ mb: 2, color: 'white', fontWeight: 'bold' }}>
                  运行数据
                </Typography>
                <Grid container spacing={2}>
                  {Object.entries(selectedModule.stats).map(([key, value], idx) => {
                    const statLabels = {
                      processed: '已处理',
                      pending: '待处理',
                      accuracy: '准确率',
                      papers: '试卷数',
                      questions: '题目数',
                      coverage: '覆盖率',
                      students: '学生数',
                      insights: '洞察数',
                      improvement: '提升',
                      errors: '错题数',
                      reviewed: '已复习',
                      mastery: '掌握度',
                      tests: '考试数',
                      avgScore: '平均分',
                      total: '总数',
                      active: '活跃',
                      completion: '完成率'
                    };
                    
                    // 如果是AI作业批改模块的特定字段，使用真实数据
                    let displayValue = value;
                    if (selectedModule.title === 'AI作业批改') {
                      if (key === 'processed') {
                        displayValue = aiGradingStats.processed || 0;
                      } else if (key === 'pending') {
                        displayValue = aiGradingStats.pending || 0;
                      } else if (key === 'accuracy') {
                        displayValue = aiGradingStats.accuracy || '0%';
                      }
                    }
                    
                    return (
                      <Grid item xs={6} sm={4} key={idx}>
                        <Box sx={{
                          p: 2,
                          borderRadius: '12px',
                          background: 'rgba(139, 92, 246, 0.05)',
                          border: '1px solid rgba(139, 92, 246, 0.2)',
                          textAlign: 'center'
                        }}>
                          <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.7)', mb: 0.5 }}>
                            {statLabels[key] || key}
                          </Typography>
                          <Typography variant="h6" sx={{ color: '#8B5CF6', fontWeight: 'bold' }}>
                            {loadingStats && (key === 'processed' || key === 'pending' || key === 'accuracy') ? (
                              <CircularProgress size={20} sx={{ color: '#8B5CF6' }} />
                            ) : (
                              displayValue
                            )}
                          </Typography>
                        </Box>
                      </Grid>
                    );
                  })}
                </Grid>
              </Box>
            </DialogContent>
            <DialogActions sx={{ 
              px: 3, 
              py: 2, 
              borderTop: '1px solid rgba(255, 255, 255, 0.1)',
              gap: 1
            }}>
              <Button
                onClick={handleCloseModuleDialog}
                sx={{
                  color: 'rgba(255, 255, 255, 0.7)',
                  '&:hover': {
                    background: 'rgba(255, 255, 255, 0.1)',
                  }
                }}
              >
                关闭
              </Button>
              <Button
                variant="contained"
                onClick={() => {
                  if (selectedModule.title === 'AI作业批改') {
                    handleStartAiGrading();
                  } else {
                    // 这里可以添加跳转到具体功能页面的逻辑
                    handleCloseModuleDialog();
                    // 例如：onNavigate?.(`${selectedModule.title}`);
                  }
                }}
                disabled={(selectedModule.title === 'AI作业批改' && aiGradingFiles.length === 0) || aiGradingProcessing}
                sx={{
                  background: 'linear-gradient(45deg, #8B5CF6 30%, #06B6D4 90%)',
                  color: 'white',
                  '&:hover': {
                    background: 'linear-gradient(45deg, #7C3AED 30%, #0891B2 90%)',
                  },
                  '&:disabled': {
                    background: 'rgba(255, 255, 255, 0.1)',
                    color: 'rgba(255, 255, 255, 0.3)',
                  }
                }}
              >
                {selectedModule.title === 'AI作业批改' 
                  ? (aiGradingProcessing ? '批改中...' : '开始批改')
                  : '立即使用'}
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      {/* Snackbar提示 */}
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert 
          onClose={handleCloseSnackbar} 
          severity={snackbarSeverity}
          sx={{ 
            width: '100%',
            backgroundColor: snackbarSeverity === 'success' 
              ? 'rgba(16, 185, 129, 0.9)' 
              : snackbarSeverity === 'warning'
              ? 'rgba(245, 158, 11, 0.9)'
              : 'rgba(239, 68, 68, 0.9)',
            color: 'white',
            '& .MuiAlert-icon': {
              color: 'white'
            }
          }}
        >
          {snackbarMessage}
        </Alert>
      </Snackbar>

      {/* AI批改结果对话框 */}
      <Dialog
        open={aiGradingResultDialogOpen}
        onClose={() => setAiGradingResultDialogOpen(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            background: 'rgba(15, 23, 42, 0.95)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(139, 92, 246, 0.3)',
            borderRadius: '16px',
            maxHeight: '90vh'
          }
        }}
      >
        <DialogTitle sx={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: 2,
          borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
          pb: 2
        }}>
          <AutoAwesome sx={{ fontSize: 28, color: 'primary.main' }} />
          <Box sx={{ flex: 1 }}>
            <Typography variant="h5" sx={{ fontWeight: 'bold', color: 'white' }}>
              AI批改结果
            </Typography>
            <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.7)', mt: 0.5 }}>
              批改完成时间: {aiGradingResult ? formatDateTime(aiGradingResult.timestamp) : ''}
            </Typography>
          </Box>
          <IconButton
            onClick={() => setAiGradingResultDialogOpen(false)}
            sx={{ color: 'rgba(255, 255, 255, 0.7)' }}
          >
            <Close />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ 
          pt: 3,
          overflow: 'auto',
          '&::-webkit-scrollbar': {
            display: 'none', // 隐藏 WebKit 浏览器的滚动条
          },
          scrollbarWidth: 'none', // 隐藏 Firefox 的滚动条
          msOverflowStyle: 'none', // 隐藏 IE/Edge 的滚动条
        }}>
          {aiGradingResult && (
            <>
              {/* 准确率显示（当次批改）- 总是显示 */}
              <Box sx={{ mb: 3 }}>
                <Typography variant="h6" sx={{ mb: 2, color: 'white', fontWeight: 'bold' }}>
                  批改统计
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={3}>
                    <Paper sx={{ 
                      p: 2,
                      backgroundColor: 'rgba(139, 92, 246, 0.1)',
                      borderRadius: '12px',
                      border: '1px solid rgba(139, 92, 246, 0.3)',
                      textAlign: 'center'
                    }}>
                      <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.7)', mb: 1 }}>
                        总题数
                      </Typography>
                      <Typography variant="h4" sx={{ color: '#8B5CF6', fontWeight: 'bold' }}>
                        {aiGradingResult.totalCount !== null && aiGradingResult.totalCount !== undefined 
                          ? aiGradingResult.totalCount 
                          : '--'}
                      </Typography>
                    </Paper>
                  </Grid>
                  <Grid item xs={3}>
                    <Paper sx={{ 
                      p: 2,
                      backgroundColor: 'rgba(239, 68, 68, 0.1)',
                      borderRadius: '12px',
                      border: '1px solid rgba(239, 68, 68, 0.3)',
                      textAlign: 'center'
                    }}>
                      <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.7)', mb: 1 }}>
                        错误题数
                      </Typography>
                      <Typography variant="h4" sx={{ color: '#EF4444', fontWeight: 'bold' }}>
                        {aiGradingResult.errorCount !== null && aiGradingResult.errorCount !== undefined 
                          ? aiGradingResult.errorCount 
                          : '--'}
                      </Typography>
                    </Paper>
                  </Grid>
                  <Grid item xs={3}>
                    <Paper sx={{ 
                      p: 2,
                      backgroundColor: 'rgba(16, 185, 129, 0.1)',
                      borderRadius: '12px',
                      border: '1px solid rgba(16, 185, 129, 0.3)',
                      textAlign: 'center'
                    }}>
                      <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.7)', mb: 1 }}>
                        正确题数
                      </Typography>
                      <Typography variant="h4" sx={{ color: '#10B981', fontWeight: 'bold' }}>
                        {aiGradingResult.correctCount !== null && aiGradingResult.correctCount !== undefined 
                          ? aiGradingResult.correctCount 
                          : (aiGradingResult.totalCount !== null && aiGradingResult.errorCount !== null
                            ? (aiGradingResult.totalCount - aiGradingResult.errorCount)
                            : '--')}
                      </Typography>
                    </Paper>
                  </Grid>
                  <Grid item xs={3}>
                    <Paper sx={{ 
                      p: 2,
                      background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.2), rgba(6, 182, 212, 0.2))',
                      borderRadius: '12px',
                      border: '1px solid rgba(139, 92, 246, 0.5)',
                      textAlign: 'center'
                    }}>
                      <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.9)', mb: 1, fontWeight: 'bold' }}>
                        准确率
                      </Typography>
                      <Typography variant="h4" sx={{ 
                        color: aiGradingResult.accuracy !== null && aiGradingResult.accuracy !== undefined
                          ? (aiGradingResult.accuracy >= 80 ? '#10B981' : aiGradingResult.accuracy >= 60 ? '#F59E0B' : '#EF4444')
                          : 'rgba(255, 255, 255, 0.7)',
                        fontWeight: 'bold' 
                      }}>
                        {aiGradingResult.accuracy !== null && aiGradingResult.accuracy !== undefined 
                          ? `${aiGradingResult.accuracy}%` 
                          : '--'}
                      </Typography>
                    </Paper>
                  </Grid>
                </Grid>
              </Box>

              {/* 批改文件列表 */}
              <Box sx={{ mb: 3 }}>
                <Typography variant="h6" sx={{ mb: 1, color: 'white', fontWeight: 'bold' }}>
                  已批改文件 ({aiGradingResult.files.length})
                </Typography>
                <List sx={{ 
                  backgroundColor: 'rgba(0, 0, 0, 0.2)',
                  borderRadius: '8px',
                  p: 1
                }}>
                  {aiGradingResult.files.map((file) => (
                    <ListItem
                      key={file.id}
                      sx={{
                        backgroundColor: 'rgba(139, 92, 246, 0.1)',
                        borderRadius: '8px',
                        mb: 1,
                        border: '1px solid rgba(139, 92, 246, 0.2)',
                      }}
                    >
                      <ListItemIcon>
                        <Box sx={{ 
                          display: 'flex', 
                          alignItems: 'center',
                          '& svg': { fontSize: 24 }
                        }}>
                          {getFileIcon(file.type, file.name)}
                        </Box>
                      </ListItemIcon>
                      <ListItemText
                        primary={file.name}
                        secondary={`${(file.size / 1024).toFixed(2)} KB`}
                        primaryTypographyProps={{ 
                          sx: { color: 'white', fontSize: '0.9rem' } 
                        }}
                        secondaryTypographyProps={{ 
                          sx: { color: 'rgba(255, 255, 255, 0.6)', fontSize: '0.75rem' } 
                        }}
                      />
                    </ListItem>
                  ))}
                </List>
              </Box>

              {/* AI批改结果内容 */}
              <Box>
                <Typography variant="h6" sx={{ mb: 2, color: 'white', fontWeight: 'bold' }}>
                  批改反馈
                </Typography>
                <Paper sx={{ 
                  p: 3,
                  backgroundColor: 'rgba(0, 0, 0, 0.3)',
                  borderRadius: '12px',
                  border: '1px solid rgba(139, 92, 246, 0.2)',
                  maxHeight: '400px',
                  overflow: 'auto',
                  '&::-webkit-scrollbar': {
                    display: 'none', // 隐藏 WebKit 浏览器的滚动条
                  },
                  scrollbarWidth: 'none', // 隐藏 Firefox 的滚动条
                  msOverflowStyle: 'none', // 隐藏 IE/Edge 的滚动条
                }}>
                  <Box
                    sx={{
                      color: 'rgba(255, 255, 255, 0.9)',
                      wordBreak: 'break-word',
                      lineHeight: 1.8,
                      fontSize: '0.95rem',
                      '& h1, & h2, & h3': {
                        color: '#8B5CF6',
                        fontWeight: 'bold',
                        marginTop: '16px',
                        marginBottom: '8px',
                      },
                      '& h1': { fontSize: '1.6rem' },
                      '& h2': { fontSize: '1.4rem' },
                      '& h3': { fontSize: '1.2rem' },
                      '& p': {
                        margin: '8px 0',
                        lineHeight: 1.8,
                      },
                      '& ul, & ol': {
                        margin: '8px 0',
                        paddingLeft: '24px',
                      },
                      '& li': {
                        margin: '4px 0',
                      },
                      '& hr': {
                        border: 'none',
                        borderTop: '1px solid rgba(139, 92, 246, 0.3)',
                        margin: '16px 0',
                      },
                      '& strong': {
                        fontWeight: 'bold',
                      },
                      '& em': {
                        fontStyle: 'italic',
                      }
                    }}
                    dangerouslySetInnerHTML={{
                      __html: renderMarkdownContent(aiGradingResult.content) || '暂无批改结果'
                    }}
                  />
                </Paper>
              </Box>
            </>
          )}
        </DialogContent>
        <DialogActions sx={{ 
          px: 3, 
          py: 2, 
          borderTop: '1px solid rgba(255, 255, 255, 0.1)',
          gap: 1
        }}>
          <Button
            onClick={handleBackToUpload}
            startIcon={<ArrowBack />}
            sx={{
              color: 'rgba(255, 255, 255, 0.7)',
              '&:hover': {
                background: 'rgba(255, 255, 255, 0.1)',
              }
            }}
          >
            返回
          </Button>
          {aiGradingResult && (
            <Button
              variant="contained"
              startIcon={<Download />}
              onClick={() => {
                // 将批改结果导出为文本文件
                const blob = new Blob([aiGradingResult.content], { type: 'text/plain;charset=utf-8' });
                const url = URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.href = url;
                link.download = `AI批改结果_${formatDateTime(aiGradingResult.timestamp).replace(/[: ]/g, '_')}.txt`;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                URL.revokeObjectURL(url);
              }}
              sx={{
                background: 'linear-gradient(45deg, #8B5CF6 30%, #06B6D4 90%)',
                color: 'white',
                '&:hover': {
                  background: 'linear-gradient(45deg, #7C3AED 30%, #0891B2 90%)',
                }
              }}
            >
              导出结果
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default HomeworkAssessmentCenter;
