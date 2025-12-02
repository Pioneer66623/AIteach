import React, { useState } from 'react';
import {
  Box,
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  CardActions,
  Button,
  Fab,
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
  CircularProgress,
  Alert,
  Select,
  FormControl,
  InputLabel,
  OutlinedInput,
} from '@mui/material';
import {
  Create,
  Folder,
  CloudUpload,
  Search,
  MoreVert,
  Add,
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
  Description,
  School,
  Psychology,
  AutoAwesome,
  SmartToy,
  Analytics,
  Assessment,
  Quiz,
  Group,
  History,
  Bookmark,
  Sync,
  ViewList,
  ViewModule,
} from '@mui/icons-material';

import { styled } from '@mui/material/styles';
import { chatWithAI } from '../services/aiChatApi';
import { getCurrentUserId, API_BASE_URL } from '../config/api';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType } from 'docx';

// 样式化组件
const StyledPaper = styled(Paper)(({ theme }) => ({
  background: 'rgba(15, 23, 42, 0.9)',
  backdropFilter: 'blur(20px)',
  border: '1px solid rgba(139, 92, 246, 0.2)',
  borderRadius: '16px',
  padding: '20px',
  margin: '10px 0',
}));

const TechCard = styled(Card)(({ theme }) => ({
  background: 'rgba(15, 23, 42, 0.85)',
  backdropFilter: 'blur(20px)',
  border: '1px solid rgba(139, 92, 246, 0.2)',
  borderRadius: '20px',
  height: '280px',
  display: 'flex',
  flexDirection: 'column',
  transition: 'all 0.3s ease',
  '&:hover': {
    transform: 'translateY(-4px)',
    boxShadow: '0 12px 24px rgba(139, 92, 246, 0.15)',
    border: '1px solid rgba(139, 92, 246, 0.4)',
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

const MenuCard = styled(Card)(({ theme }) => ({
  background: 'rgba(139, 92, 246, 0.1)',
  backdropFilter: 'blur(10px)',
  border: '1px solid rgba(139, 92, 246, 0.3)',
  borderRadius: '12px',
  height: '140px',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
  alignItems: 'center',
  cursor: 'pointer',
  transition: 'all 0.3s ease',
  '&:hover': {
    background: 'rgba(139, 92, 246, 0.2)',
    transform: 'scale(1.05)',
    boxShadow: '0 8px 16px rgba(139, 92, 246, 0.3)',
  },
}));

// 模拟数据
const mockFiles = [
  { id: 1, name: '语文教案_三年级下册_第1课', type: 'doc', size: '2.5MB', date: '2024-01-15', starred: true, category: '教案' },
  { id: 2, name: '数学课件_分数的认识', type: 'ppt', size: '8.2MB', date: '2024-01-14', starred: false, category: '课件' },
  { id: 3, name: '英语听力材料', type: 'audio', size: '15.3MB', date: '2024-01-13', starred: true, category: '多媒体' },
  { id: 4, name: '物理实验视频', type: 'video', size: '125MB', date: '2024-01-12', starred: false, category: '多媒体' },
  { id: 5, name: '化学试题库', type: 'excel', size: '5.7MB', date: '2024-01-11', starred: false, category: '试题' },
];

const menuCategories = [
  {
    title: 'AI智能备课',
    icon: SmartToy,
    color: '#8B5CF6',
    items: [
      { name: 'AI课件生成', icon: Create, description: '智能生成课件' },
      { name: 'AI教案制作', icon: School, description: '自动生成教案' },
      { name: 'AI题目生成', icon: Quiz, description: '智能出题' },
    ]
  },
  {
    title: '教案管理',
    icon: Description,
    color: '#06B6D4',
    items: [
      { name: '创建教案', icon: Add, description: '新建教案' },
      { name: '教案模板', icon: Bookmark, description: '使用模板' },
      { name: '教案历史', icon: History, description: '查看历史' },
    ]
  },
  {
    title: '课件制作',
    icon: PictureAsPdf,
    color: '#10B981',
    items: [
      { name: 'AI PPT制作', icon: InsertDriveFile, description: '制作幻灯片' },
      { name: 'AI多媒体集成', icon: VideoFile, description: '添加媒体' },
      { name: 'AI知识库', icon: Star, description: '选择模板' },
    ]
  },
  {
    title: '资源库',
    icon: CloudUpload,
    color: '#F59E0B',
    items: [
      { name: '我的资源', icon: Folder, description: '个人资源' },
      { name: '共享资源', icon: Share, description: '团队共享' },
      { name: '云端同步', icon: Sync, description: '云端同步' },
    ]
  },
  {
    title: '智能分析',
    icon: Analytics,
    color: '#EF4444',
    items: [
      { name: '教学效果分析', icon: Assessment, description: '效果统计' },
      { name: '学生学习分析', icon: Group, description: '学生情况' },
      { name: 'AI优化建议', icon: Psychology, description: '智能建议' },
    ]
  }
];

const getFileIcon = (type) => {
  const iconMap = {
    doc: InsertDriveFile,
    ppt: PictureAsPdf,
    audio: AudioFile,
    video: VideoFile,
    excel: InsertDriveFile,
    pdf: PictureAsPdf,
    image: Image,
  };
  return iconMap[type] || InsertDriveFile;
};

// 中文数字转换函数
const numberToChinese = (num) => {
  const chineseNumbers = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
  if (num <= 10) {
    return chineseNumbers[num];
  } else if (num < 20) {
    return '十' + chineseNumbers[num - 10];
  } else if (num < 100) {
    const tens = Math.floor(num / 10);
    const ones = num % 10;
    return chineseNumbers[tens] + '十' + (ones > 0 ? chineseNumbers[ones] : '');
  }
  return num.toString();
};

// Markdown 渲染函数
const renderMarkdown = (text) => {
  if (!text) return '';
  
  // 转义 HTML 特殊字符
  let html = text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  
  // 按行处理
  const lines = html.split('\n');
  const result = [];
  let inList = false;
  let listType = '';
  let questionNumber = 0; // 大题序号计数器
  
  for (let i = 0; i < lines.length; i++) {
    let line = lines[i];
    const trimmedLine = line.trim();
    
    // 跳过空行（但保留用于段落分隔）
    if (!trimmedLine) {
      if (inList) {
        result.push(`</${listType}>`);
        inList = false;
      }
      continue;
    }
    
    // 处理标题 ### (必须在处理其他格式之前)
    // 先处理三级标题，避免被二级标题匹配
    // 匹配格式：### 标题 或 ###标题 或 ###标题###
    if (trimmedLine.match(/^###/)) {
      if (inList) {
        result.push(`</${listType}>`);
        inList = false;
      }
      // 提取标题文本：去掉开头的###和可能的空格，以及结尾的#符号（只移除结尾连续的#）
      let titleText = trimmedLine.replace(/^###+\s*/, '').replace(/\s*#+$/, '').trim();
      if (titleText) {
        result.push(`<h3>${titleText}</h3>`);
        continue;
      } else {
        // 如果只有###没有文本，跳过这一行
        continue;
      }
    }
    // 处理二级标题（确保不是三级标题）
    // 匹配格式：## 标题 或 ##标题 或 ##标题##
    if (trimmedLine.match(/^##/) && !trimmedLine.match(/^###/)) {
      if (inList) {
        result.push(`</${listType}>`);
        inList = false;
      }
      // 提取标题文本：去掉开头的##和可能的空格，以及结尾的#符号（只移除结尾连续的#）
      let titleText = trimmedLine.replace(/^##+\s*/, '').replace(/\s*#+$/, '').trim();
      if (titleText) {
        result.push(`<h2>${titleText}</h2>`);
        continue;
      } else {
        // 如果只有##没有文本，跳过这一行
        continue;
      }
    }
    // 处理一级标题（确保不是二级或三级标题）- 大题标题
    // 匹配格式：# 标题 或 #标题 或 #标题#
    if (trimmedLine.match(/^#/) && !trimmedLine.match(/^##/)) {
      if (inList) {
        result.push(`</${listType}>`);
        inList = false;
      }
      // 提取标题文本：去掉开头的#和可能的空格，以及结尾的#符号（只移除结尾连续的#）
      let titleText = trimmedLine.replace(/^#+\s*/, '').replace(/\s*#+$/, '').trim();
      if (titleText) {
        questionNumber++;
        const chineseNum = numberToChinese(questionNumber);
        // 格式化为"一、题型名称"
        const formattedTitle = `${chineseNum}、${titleText}`;
        result.push(`<h1>${formattedTitle}</h1>`);
        continue;
      } else {
        // 如果只有#没有文本，跳过这一行
        continue;
      }
    }
    
    // 处理无序列表 - 或 *
    const listMatch = trimmedLine.match(/^[-*]\s+(.+)$/);
    if (listMatch) {
      if (!inList || listType !== 'ul') {
        if (inList) {
          result.push(`</${listType}>`);
        }
        result.push('<ul>');
        inList = true;
        listType = 'ul';
      }
      result.push(`<li>${listMatch[1]}</li>`);
      continue;
    }
    
    // 处理有序列表
    const numListMatch = trimmedLine.match(/^\d+\.\s+(.+)$/);
    if (numListMatch) {
      if (!inList || listType !== 'ol') {
        if (inList) {
          result.push(`</${listType}>`);
        }
        result.push('<ol>');
        inList = true;
        listType = 'ol';
      }
      result.push(`<li>${numListMatch[1]}</li>`);
      continue;
    }
    
    // 普通文本段落
    if (inList) {
      result.push(`</${listType}>`);
      inList = false;
    }
    // 清理普通文本中的#符号（如果这行没有被识别为标题）
    let cleanLine = trimmedLine;
    // 移除行首的#符号
    cleanLine = cleanLine.replace(/^#+\s*/, '');
    // 移除行尾的#符号
    cleanLine = cleanLine.replace(/\s*#+$/, '');
    result.push(`<p>${cleanLine}</p>`);
  }
  
  // 关闭未关闭的列表
  if (inList) {
    result.push(`</${listType}>`);
  }
  
  html = result.join('\n');
  
  // 处理粗体 ***text*** (三个星号)
  html = html.replace(/\*\*\*([^*]+?)\*\*\*/g, '<strong style="font-weight: bold; color: #FFD700;">$1</strong>');
  
  // 处理粗体 **text** (两个星号)
  html = html.replace(/\*\*([^*]+?)\*\*/g, '<strong style="font-weight: bold;">$1</strong>');
  
  // 处理斜体 *text* (单个星号，但不在粗体标记内)
  html = html.replace(/(?<!\*)\*([^*\n]+?)\*(?!\*)/g, '<em style="font-style: italic;">$1</em>');
  
  // 最后清理：移除所有段落中剩余的#符号（双重保险）
  // 清理 <p> 标签后紧跟的 # 符号
  html = html.replace(/<p>\s*#+\s*/g, '<p>');
  // 清理段落中行尾的#符号
  html = html.replace(/\s+#+\s*<\/p>/g, '</p>');
  // 清理段落中单独的#符号（前后都有空格或文本）
  html = html.replace(/(<p>[^<]*?)\s+#+\s+([^<]*?<\/p>)/g, '$1 $2');
  
  return html;
};

const SmartLessonCenter = () => {
  const [currentView, setCurrentView] = useState('menu'); // 'menu', 'files', 'templates', etc.
  const [files, setFiles] = useState(mockFiles);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('全部');
  const [viewMode, setViewMode] = useState('grid'); // 'grid', 'list'
  const [uploadDialog, setUploadDialog] = useState(false);
  const [newFolderDialog, setNewFolderDialog] = useState(false);
  const [aiSlideDialog, setAiSlideDialog] = useState(false);
  const [aiLessonDialog, setAiLessonDialog] = useState(false);
  const [aiQuestionDialog, setAiQuestionDialog] = useState(false);
  const [pptDialog, setPptDialog] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  
  // AI课件生成表单状态
  const [slideFormData, setSlideFormData] = useState({
    topic: '',
    subject: '',
    grade: '',
    description: '',
  });
  const [isGenerating, setIsGenerating] = useState(false);
  const [generateError, setGenerateError] = useState(null);
  const [generateResult, setGenerateResult] = useState(null);

  // AI教案制作表单状态
  const [lessonFormData, setLessonFormData] = useState({
    topic: '',
    subject: '',
    grade: '',
    description: '',
  });
  const [isGeneratingLesson, setIsGeneratingLesson] = useState(false);
  const [generateLessonError, setGenerateLessonError] = useState(null);
  const [generateLessonResult, setGenerateLessonResult] = useState(null);

  // AI题目生成表单状态
  const [questionFormData, setQuestionFormData] = useState({
    topic: '',
    subject: '',
    grade: '',
    questionType: [],
    difficulty: '',
    count: '',
    description: '',
  });
  const [isGeneratingQuestion, setIsGeneratingQuestion] = useState(false);
  const [generateQuestionError, setGenerateQuestionError] = useState(null);
  const [generateQuestionResult, setGenerateQuestionResult] = useState(null);

  // PPT制作表单状态
  const [pptFormData, setPptFormData] = useState({
    topic: '',
    subject: '',
    grade: '',
    slideCount: '',
    description: '',
  });
  const [isGeneratingPpt, setIsGeneratingPpt] = useState(false);
  const [generatePptError, setGeneratePptError] = useState(null);
  const [generatePptResult, setGeneratePptResult] = useState(null);


  const handleFileAction = (action, fileId) => {
    console.log(`${action} file ${fileId}`);
    // 这里实现具体的文件操作逻辑
  };

  const handleStarToggle = (fileId) => {
    setFiles(files.map(file => 
      file.id === fileId ? { ...file, starred: !file.starred } : file
    ));
  };

  const filteredFiles = files.filter(file => {
    const matchesSearch = file.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === '全部' || file.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  const categories = ['全部', '教案', '课件', '试题', '多媒体'];

  // 处理AI课件生成
  const handleGenerateSlide = async () => {
    // 验证必填字段
    if (!slideFormData.topic.trim()) {
      setGenerateError('请输入课件主题');
      return;
    }

    setIsGenerating(true);
    setGenerateError(null);
    setGenerateResult(null);

    try {
      // 构建AI提示词
      let prompt = `请帮我生成一份教学课件。\n\n`;
      
      if (slideFormData.topic) {
        prompt += `课件主题：${slideFormData.topic}\n`;
      }
      if (slideFormData.subject) {
        prompt += `学科：${slideFormData.subject}\n`;
      }
      if (slideFormData.grade) {
        prompt += `年级：${slideFormData.grade}\n`;
      }
      if (slideFormData.description) {
        prompt += `详细要求：${slideFormData.description}\n`;
      }
      
      prompt += `\n请生成一份完整的课件内容，包括教学目标、教学内容、重点难点、教学步骤、练习题等。格式要求清晰，适合制作PPT课件。`;

      // 调用API
      const userId = getCurrentUserId();
      const response = await chatWithAI(prompt, { userId });

      if (response && response.content) {
        setGenerateResult(response.content);
        // 可以在这里添加保存课件的逻辑
        console.log('课件生成成功:', response.content);
      } else {
        setGenerateError('生成失败，请重试');
      }
    } catch (error) {
      console.error('生成课件失败:', error);
      setGenerateError(error.message || '生成失败，请检查网络连接后重试');
    } finally {
      setIsGenerating(false);
    }
  };

  // 重置表单
  const handleResetForm = () => {
    setSlideFormData({
      topic: '',
      subject: '',
      grade: '',
      description: '',
    });
    setGenerateError(null);
    setGenerateResult(null);
  };

  // 重新生成课件（使用当前表单数据再次调用API）
  const handleRegenerateSlide = async () => {
    // 清空当前结果和错误
    setGenerateError(null);
    setGenerateResult(null);
    // 再次调用生成函数
    await handleGenerateSlide();
  };

  // 关闭弹窗时重置表单
  const handleCloseAiSlideDialog = () => {
    setAiSlideDialog(false);
    setTimeout(() => {
      handleResetForm();
    }, 300);
  };

  // 处理AI教案制作
  const handleGenerateLesson = async () => {
    // 验证必填字段
    if (!lessonFormData.topic.trim()) {
      setGenerateLessonError('请输入教案主题');
      return;
    }

    setIsGeneratingLesson(true);
    setGenerateLessonError(null);
    setGenerateLessonResult(null);

    try {
      // 构建AI提示词
      let prompt = `请帮我生成一份教学教案。\n\n`;
      
      if (lessonFormData.topic) {
        prompt += `教案主题：${lessonFormData.topic}\n`;
      }
      if (lessonFormData.subject) {
        prompt += `学科：${lessonFormData.subject}\n`;
      }
      if (lessonFormData.grade) {
        prompt += `年级：${lessonFormData.grade}\n`;
      }
      if (lessonFormData.description) {
        prompt += `详细要求：${lessonFormData.description}\n`;
      }
      
      prompt += `\n请生成一份完整的教案内容，包括教学目标、教学重点难点、教学准备、教学过程、板书设计、作业布置、教学反思等。格式要求清晰规范。`;

      // 调用API
      const userId = getCurrentUserId();
      const response = await chatWithAI(prompt, { userId });

      if (response && response.content) {
        setGenerateLessonResult(response.content);
        console.log('教案生成成功:', response.content);
      } else {
        setGenerateLessonError('生成失败，请重试');
      }
    } catch (error) {
      console.error('生成教案失败:', error);
      setGenerateLessonError(error.message || '生成失败，请检查网络连接后重试');
    } finally {
      setIsGeneratingLesson(false);
    }
  };

  // 重置教案表单
  const handleResetLessonForm = () => {
    setLessonFormData({
      topic: '',
      subject: '',
      grade: '',
      description: '',
    });
    setGenerateLessonError(null);
    setGenerateLessonResult(null);
  };

  // 重新生成教案（使用当前表单数据再次调用API）
  const handleRegenerateLesson = async () => {
    // 清空当前结果和错误
    setGenerateLessonError(null);
    setGenerateLessonResult(null);
    // 再次调用生成函数
    await handleGenerateLesson();
  };

  // 关闭教案弹窗时重置表单
  const handleCloseAiLessonDialog = () => {
    setAiLessonDialog(false);
    setTimeout(() => {
      handleResetLessonForm();
    }, 300);
  };

  // 处理AI题目生成
  const handleGenerateQuestion = async () => {
    // 验证必填字段
    if (!questionFormData.topic.trim()) {
      setGenerateQuestionError('请输入题目主题');
      return;
    }

    setIsGeneratingQuestion(true);
    setGenerateQuestionError(null);
    setGenerateQuestionResult(null);

    try {
      // 构建AI提示词
      let prompt = `请帮我生成教学题目。\n\n`;
      
      if (questionFormData.topic) {
        prompt += `题目主题：${questionFormData.topic}\n`;
      }
      if (questionFormData.subject) {
        prompt += `学科：${questionFormData.subject}\n`;
      }
      if (questionFormData.grade) {
        prompt += `年级：${questionFormData.grade}\n`;
      }
      if (questionFormData.questionType && questionFormData.questionType.length > 0) {
        prompt += `题型：${questionFormData.questionType.join('、')}\n`;
      }
      if (questionFormData.difficulty) {
        prompt += `难度：${questionFormData.difficulty}\n`;
      }
      if (questionFormData.count) {
        prompt += `题目数量：${questionFormData.count}\n`;
      }
      if (questionFormData.description) {
        prompt += `详细要求：${questionFormData.description}\n`;
      }
      
      prompt += `\n请生成完整的题目内容，包括题目、选项（如果是选择题）、答案和解析。格式要求清晰规范。`;

      // 调用API
      const userId = getCurrentUserId();
      const response = await chatWithAI(prompt, { userId });

      if (response && response.content) {
        setGenerateQuestionResult(response.content);
        console.log('题目生成成功:', response.content);
      } else {
        setGenerateQuestionError('生成失败，请重试');
      }
    } catch (error) {
      console.error('生成题目失败:', error);
      setGenerateQuestionError(error.message || '生成失败，请检查网络连接后重试');
    } finally {
      setIsGeneratingQuestion(false);
    }
  };

  // 重置题目表单
  const handleResetQuestionForm = () => {
    setQuestionFormData({
      topic: '',
      subject: '',
      grade: '',
      questionType: [],
      difficulty: '',
      count: '',
      description: '',
    });
    setGenerateQuestionError(null);
    setGenerateQuestionResult(null);
  };

  // 重新生成题目（使用当前表单数据再次调用API）
  const handleRegenerateQuestion = async () => {
    // 清空当前结果和错误
    setGenerateQuestionError(null);
    setGenerateQuestionResult(null);
    // 再次调用生成函数
    await handleGenerateQuestion();
  };

  // 导出题目为PDF
  const handleExportToPDF = async () => {
    try {
      // 创建一个临时的容器来渲染题目内容
      const tempDiv = document.createElement('div');
      tempDiv.style.position = 'absolute';
      tempDiv.style.left = '-9999px';
      tempDiv.style.width = '800px';
      tempDiv.style.padding = '40px';
      tempDiv.style.background = 'white';
      tempDiv.style.color = 'black';
      tempDiv.style.fontSize = '14px';
      tempDiv.style.lineHeight = '1.6';
      tempDiv.innerHTML = `
        <h1 style="color: #8B5CF6; margin-bottom: 20px;">${questionFormData.topic || '题目'}</h1>
        <div style="margin-bottom: 20px;">
          <p><strong>学科：</strong>${questionFormData.subject || '未指定'}</p>
          <p><strong>年级：</strong>${questionFormData.grade || '未指定'}</p>
          <p><strong>题型：</strong>${questionFormData.questionType.join('、') || '未指定'}</p>
          <p><strong>难度：</strong>${questionFormData.difficulty || '未指定'}</p>
        </div>
        <hr style="margin: 20px 0; border: none; border-top: 1px solid #ddd;">
        <div>${renderMarkdown(generateQuestionResult)}</div>
      `;
      document.body.appendChild(tempDiv);

      // 使用html2canvas将内容转换为canvas
      const canvas = await html2canvas(tempDiv, {
        scale: 2,
        useCORS: true,
        logging: false,
      });

      // 清理临时元素
      document.body.removeChild(tempDiv);

      // 创建PDF
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const imgWidth = canvas.width;
      const imgHeight = canvas.height;
      const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);
      const imgScaledWidth = imgWidth * ratio;
      const imgScaledHeight = imgHeight * ratio;

      // 如果内容超过一页，需要分页
      const pageHeight = pdfHeight;
      let heightLeft = imgScaledHeight;
      let position = 0;

      pdf.addImage(imgData, 'PNG', 0, position, imgScaledWidth, imgScaledHeight);
      heightLeft -= pageHeight;

      while (heightLeft > 0) {
        position = heightLeft - imgScaledHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgScaledWidth, imgScaledHeight);
        heightLeft -= pageHeight;
      }

      // 保存PDF
      const fileName = `${questionFormData.topic || '题目'}_${new Date().getTime()}.pdf`;
      pdf.save(fileName);
    } catch (error) {
      console.error('导出PDF失败:', error);
      setGenerateQuestionError('导出PDF失败，请重试');
    }
  };

  // 导出题目为Word
  const handleExportToWord = async () => {
    try {
      // 将Markdown内容转换为纯文本（去除HTML标签）
      const tempDiv = document.createElement('div');
      tempDiv.innerHTML = renderMarkdown(generateQuestionResult);
      const plainText = tempDiv.textContent || tempDiv.innerText || '';

      // 创建Word文档段落
      const paragraphs = [];
      
      // 添加标题
      paragraphs.push(
        new Paragraph({
          text: questionFormData.topic || '题目',
          heading: HeadingLevel.HEADING_1,
          alignment: AlignmentType.CENTER,
        })
      );

      // 添加题目信息
      paragraphs.push(
        new Paragraph({
          children: [
            new TextRun({ text: '学科：', bold: true }),
            new TextRun({ text: questionFormData.subject || '未指定' }),
          ],
        })
      );
      paragraphs.push(
        new Paragraph({
          children: [
            new TextRun({ text: '年级：', bold: true }),
            new TextRun({ text: questionFormData.grade || '未指定' }),
          ],
        })
      );
      paragraphs.push(
        new Paragraph({
          children: [
            new TextRun({ text: '题型：', bold: true }),
            new TextRun({ text: questionFormData.questionType.join('、') || '未指定' }),
          ],
        })
      );
      paragraphs.push(
        new Paragraph({
          children: [
            new TextRun({ text: '难度：', bold: true }),
            new TextRun({ text: questionFormData.difficulty || '未指定' }),
          ],
        })
      );

      // 添加分隔线
      paragraphs.push(
        new Paragraph({
          text: '',
        })
      );

      // 将题目内容按行分割并添加为段落
      const contentLines = plainText.split('\n').filter(line => line.trim());
      contentLines.forEach(line => {
        paragraphs.push(
          new Paragraph({
            text: line.trim(),
          })
        );
      });

      // 创建Word文档
      const doc = new Document({
        sections: [
          {
            properties: {},
            children: paragraphs,
          },
        ],
      });

      // 生成并下载Word文档
      const blob = await Packer.toBlob(doc);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      const fileName = `${questionFormData.topic || '题目'}_${new Date().getTime()}.docx`;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('导出Word失败:', error);
      setGenerateQuestionError('导出Word失败，请重试');
    }
  };

  // 关闭题目弹窗时重置表单
  const handleCloseAiQuestionDialog = () => {
    setAiQuestionDialog(false);
    setTimeout(() => {
      handleResetQuestionForm();
    }, 300);
  };

  // 处理AI PPT生成
  const handleGeneratePpt = async () => {
    // 验证必填字段
    if (!pptFormData.topic.trim()) {
      setGeneratePptError('请输入PPT主题');
      return;
    }

    setIsGeneratingPpt(true);
    setGeneratePptError(null);
    setGeneratePptResult(null);

    try {
      // 构建AI提示词
      let prompt = `请帮我生成一份教学PPT演示文稿。\n\n`;
      
      if (pptFormData.topic) {
        prompt += `PPT主题：${pptFormData.topic}\n`;
      }
      if (pptFormData.subject) {
        prompt += `学科：${pptFormData.subject}\n`;
      }
      if (pptFormData.grade) {
        prompt += `年级：${pptFormData.grade}\n`;
      }
      if (pptFormData.slideCount) {
        prompt += `幻灯片数量：${pptFormData.slideCount}\n`;
      }
      if (pptFormData.description) {
        prompt += `详细要求：${pptFormData.description}\n`;
      }
      
      prompt += `\n请生成一份完整的PPT内容大纲，包括每张幻灯片的标题、内容要点、建议的图片或图表说明等。格式要求清晰，适合制作PPT演示文稿。每张幻灯片的内容要简洁明了，突出重点。`;

      // 直接调用API接口
      const userId = getCurrentUserId();
      const url = `${API_BASE_URL}/api/qianwen-chat/${userId}/chat`;
      
      console.log('发送PPT生成请求:', {
        url,
        userId,
        content: prompt.substring(0, 100),
      });

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          user_id: userId,
          content: prompt,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('PPT生成请求失败:', response.status, errorText);
        throw new Error(`PPT生成请求失败: ${response.status} - ${errorText}`);
      }

      const contentType = response.headers.get('content-type');
      let result;
      
      if (contentType && contentType.includes('application/json')) {
        result = await response.json();
      } else {
        const text = await response.text();
        try {
          result = JSON.parse(text);
        } catch (e) {
          // 如果不是JSON，返回包含文本的对象
          setGeneratePptResult(text);
          console.log('PPT生成成功:', text);
          return;
        }
      }

      console.log('PPT生成响应原始数据:', result);

      // 提取AI回复内容
      let aiContent = '';
      if (result.ai_message?.content) {
        aiContent = result.ai_message.content;
      } else if (result.data?.ai_message?.content) {
        aiContent = result.data.ai_message.content;
      } else if (result.data?.content) {
        aiContent = result.data.content;
      } else if (result.content) {
        aiContent = result.content;
      } else {
        aiContent = JSON.stringify(result);
      }

      // 第一个接口调用成功，继续调用 generate-ppt 接口
      if (aiContent) {
        console.log('Chat接口调用成功，开始调用generate-ppt接口');
        
        const generatePptUrl = `${API_BASE_URL}/api/qianwen-chat/${userId}/generate-ppt`;
        
        console.log('发送generate-ppt请求:', {
          url: generatePptUrl,
          userId,
        });

        const generatePptResponse = await fetch(generatePptUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
          },
          body: JSON.stringify({
            user_id: userId,
            content: aiContent, // 使用第一个接口返回的内容
          }),
        });

        if (!generatePptResponse.ok) {
          const errorText = await generatePptResponse.text();
          console.error('generate-ppt请求失败:', generatePptResponse.status, errorText);
          throw new Error(`PPT生成请求失败: ${generatePptResponse.status} - ${errorText}`);
        }

        const generatePptContentType = generatePptResponse.headers.get('content-type');
        let generatePptResult;
        
        if (generatePptContentType && generatePptContentType.includes('application/json')) {
          generatePptResult = await generatePptResponse.json();
        } else {
          const text = await generatePptResponse.text();
          try {
            generatePptResult = JSON.parse(text);
          } catch (e) {
            // 如果不是JSON，直接使用文本
            setGeneratePptResult(text);
            console.log('PPT生成成功:', text);
            return;
          }
        }

        console.log('generate-ppt响应原始数据:', generatePptResult);

        // 提取generate-ppt接口返回的内容
        let finalContent = '';
        if (generatePptResult.ai_message?.content) {
          finalContent = generatePptResult.ai_message.content;
        } else if (generatePptResult.data?.ai_message?.content) {
          finalContent = generatePptResult.data.ai_message.content;
        } else if (generatePptResult.data?.content) {
          finalContent = generatePptResult.data.content;
        } else if (generatePptResult.content) {
          finalContent = generatePptResult.content;
        } else {
          finalContent = aiContent; // 如果第二个接口没有返回内容，使用第一个接口的内容
        }

        if (finalContent) {
          setGeneratePptResult(finalContent);
          console.log('PPT生成成功:', finalContent);
        } else {
          setGeneratePptError('生成失败，请重试');
        }
      } else {
        setGeneratePptError('生成失败，请重试');
      }
    } catch (error) {
      console.error('生成PPT失败:', error);
      setGeneratePptError(error.message || '生成失败，请检查网络连接后重试');
    } finally {
      setIsGeneratingPpt(false);
    }
  };

  // 重置PPT表单
  const handleResetPptForm = () => {
    setPptFormData({
      topic: '',
      subject: '',
      grade: '',
      slideCount: '',
      description: '',
    });
    setGeneratePptError(null);
    setGeneratePptResult(null);
  };

  // 重新生成PPT（使用当前表单数据再次调用API）
  const handleRegeneratePpt = async () => {
    // 清空当前结果和错误
    setGeneratePptError(null);
    setGeneratePptResult(null);
    // 再次调用生成函数
    await handleGeneratePpt();
  };

  // 关闭PPT弹窗时重置表单
  const handleClosePptDialog = () => {
    setPptDialog(false);
    setTimeout(() => {
      handleResetPptForm();
    }, 300);
  };

  const renderMenuView = () => (
    <Box>
      <Typography variant="h4" gutterBottom sx={{ 
        fontWeight: 'bold',
        background: 'linear-gradient(45deg, #8B5CF6 30%, #06B6D4 90%)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        textAlign: 'center',
        mb: 4
      }}>
        <AutoAwesome sx={{ mr: 1, verticalAlign: 'middle' }} />
        智能备课中心
      </Typography>

      <Grid container spacing={3}>
        {menuCategories.map((category, categoryIndex) => (
          <Grid item xs={12} md={6} lg={4} key={categoryIndex}>
            <StyledPaper>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <category.icon sx={{ color: category.color, mr: 1, fontSize: 28 }} />
                <Typography variant="h6" sx={{ color: category.color, fontWeight: 'bold' }}>
                  {category.title}
                </Typography>
              </Box>
              
              <Grid container spacing={2}>
                {category.items.map((item, itemIndex) => (
                  <Grid item xs={12} key={itemIndex}>
                    <MenuCard onClick={() => {
                      console.log(`Click ${item.name}`);
                      // 根据点击的项目设置当前视图
                      if (item.name === 'AI课件生成') {
                        setAiSlideDialog(true);
                      } else if (item.name === 'AI教案制作') {
                        setAiLessonDialog(true);
                      } else if (item.name === 'AI题目生成') {
                        setAiQuestionDialog(true);
                      } else if (item.name === 'PPT制作') {
                        setPptDialog(true);
                      }
                    }}>
                      <item.icon sx={{ color: category.color, fontSize: 32, mb: 1 }} />
                      <Typography variant="subtitle2" sx={{ fontWeight: 'bold', color: 'white', textAlign: 'center' }}>
                        {item.name}
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'text.secondary', textAlign: 'center' }}>
                        {item.description}
                      </Typography>
                    </MenuCard>
                  </Grid>
                ))}
              </Grid>
            </StyledPaper>
          </Grid>
        ))}
      </Grid>
    </Box>
  );

  const renderFilesView = () => (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" sx={{ fontWeight: 'bold', color: 'white' }}>
          文件管理
        </Typography>
        
        <Box sx={{ display: 'flex', gap: 1 }}>
          <IconButton onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')} sx={{ color: 'white' }}>
            {viewMode === 'grid' ? <ViewList /> : <ViewModule />}
          </IconButton>
          <GlowButton onClick={() => setNewFolderDialog(true)}>
            <Add sx={{ mr: 1 }} />
            新建文件夹
          </GlowButton>
          <GlowButton onClick={() => setUploadDialog(true)}>
            <CloudUpload sx={{ mr: 1 }} />
            上传文件
          </GlowButton>
        </Box>
      </Box>

      {/* 搜索和过滤 */}
      <StyledPaper sx={{ mb: 3 }}>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
          <TextField
            placeholder="搜索文件..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            size="small"
            sx={{ minWidth: 200, flex: 1 }}
            InputProps={{
              startAdornment: <Search sx={{ mr: 1, color: 'text.secondary' }} />,
            }}
          />
          
          <Box sx={{ display: 'flex', gap: 1 }}>
            {categories.map((category) => (
              <Chip
                key={category}
                label={category}
                onClick={() => setFilterCategory(category)}
                variant={filterCategory === category ? "filled" : "outlined"}
                color={filterCategory === category ? "primary" : "default"}
                sx={{ 
                  color: filterCategory === category ? 'white' : 'text.secondary',
                  borderColor: 'rgba(139, 92, 246, 0.3)'
                }}
              />
            ))}
          </Box>
        </Box>
      </StyledPaper>

      {/* 文件列表 */}
      {viewMode === 'grid' ? (
        <Grid container spacing={2}>
          {filteredFiles.map((file) => {
            const FileIcon = getFileIcon(file.type);
            return (
              <Grid item xs={12} sm={6} md={4} lg={3} key={file.id}>
                <TechCard>
                  <CardContent sx={{ flex: 1 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                      <FileIcon sx={{ fontSize: 40, color: '#8B5CF6' }} />
                      <IconButton 
                        size="small" 
                        onClick={() => handleStarToggle(file.id)}
                        sx={{ color: file.starred ? '#FFD700' : 'text.secondary' }}
                      >
                        {file.starred ? <Star /> : <StarBorder />}
                      </IconButton>
                    </Box>
                    
                    <Typography variant="subtitle1" sx={{ fontWeight: 'bold', color: 'white', mb: 1 }}>
                      {file.name}
                    </Typography>
                    
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="caption" color="text.secondary">
                        {file.size}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {file.date}
                      </Typography>
                    </Box>
                    
                    <Chip 
                      label={file.category} 
                      size="small" 
                      sx={{ 
                        background: 'rgba(139, 92, 246, 0.2)', 
                        color: '#8B5CF6',
                        fontSize: '10px'
                      }} 
                    />
                  </CardContent>
                  
                  <CardActions>
                    <IconButton 
                      size="small" 
                      onClick={(e) => {
                        setAnchorEl(e.currentTarget);
                        // 保存当前文件ID用于操作
                      }}
                    >
                      <MoreVert />
                    </IconButton>
                  </CardActions>
                </TechCard>
              </Grid>
            );
          })}
        </Grid>
      ) : (
        <StyledPaper>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ color: 'white' }}>文件名</TableCell>
                  <TableCell sx={{ color: 'white' }}>大小</TableCell>
                  <TableCell sx={{ color: 'white' }}>修改日期</TableCell>
                  <TableCell sx={{ color: 'white' }}>分类</TableCell>
                  <TableCell sx={{ color: 'white' }}>操作</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredFiles.map((file) => {
                  const FileIcon = getFileIcon(file.type);
                  return (
                    <TableRow key={file.id} sx={{ '&:hover': { background: 'rgba(255, 255, 255, 0.05)' } }}>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <FileIcon sx={{ color: '#8B5CF6' }} />
                          <Typography sx={{ color: 'white' }}>{file.name}</Typography>
                          <IconButton 
                            size="small" 
                            onClick={() => handleStarToggle(file.id)}
                            sx={{ color: file.starred ? '#FFD700' : 'text.secondary' }}
                          >
                            {file.starred ? <Star /> : <StarBorder />}
                          </IconButton>
                        </Box>
                      </TableCell>
                      <TableCell sx={{ color: 'text.secondary' }}>{file.size}</TableCell>
                      <TableCell sx={{ color: 'text.secondary' }}>{file.date}</TableCell>
                      <TableCell>
                        <Chip 
                          label={file.category} 
                          size="small" 
                          sx={{ 
                            background: 'rgba(139, 92, 246, 0.2)', 
                            color: '#8B5CF6',
                            fontSize: '10px'
                          }} 
                        />
                      </TableCell>
                      <TableCell>
                        <IconButton size="small" onClick={() => handleFileAction('edit', file.id)}>
                          <Edit />
                        </IconButton>
                        <IconButton size="small" onClick={() => handleFileAction('delete', file.id)}>
                          <Delete />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        </StyledPaper>
      )}
    </Box>
  );

  const renderTemplateView = () => (
    <Box>
      <Typography variant="h5" gutterBottom sx={{ fontWeight: 'bold', color: 'white' }}>
        模板库
      </Typography>
      
      <StyledPaper>
        <Typography sx={{ color: 'text.secondary', textAlign: 'center', py: 4 }}>
          模板功能开发中...
        </Typography>
      </StyledPaper>
    </Box>
  );

  return (
    <Container maxWidth="xl" sx={{ py: 3 }}>
      {/* 面包屑导航 */}
      <Breadcrumbs sx={{ mb: 3 }}>
        <Link color="inherit" href="#" sx={{ textDecoration: 'none' }}>
          首页
        </Link>
        <Typography color="text.primary">智能备课中心</Typography>
      </Breadcrumbs>

      {/* 主内容区域 */}
      {currentView === 'menu' && renderMenuView()}
      {currentView === 'files' && renderFilesView()}
      {currentView === 'templates' && renderTemplateView()}

      {/* 操作菜单 */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={() => setAnchorEl(null)}
      >
        <MenuItem onClick={() => handleFileAction('download')}>
          <Download sx={{ mr: 1 }} />
          下载
        </MenuItem>
        <MenuItem onClick={() => handleFileAction('share')}>
          <Share sx={{ mr: 1 }} />
          分享
        </MenuItem>
        <MenuItem onClick={() => handleFileAction('rename')}>
          <Edit sx={{ mr: 1 }} />
          重命名
        </MenuItem>
        <Divider />
        <MenuItem onClick={() => handleFileAction('delete')}>
          <Delete sx={{ mr: 1 }} />
          删除
        </MenuItem>
      </Menu>

      {/* 上传对话框 */}
      <Dialog open={uploadDialog} onClose={() => setUploadDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>上传文件</DialogTitle>
        <DialogContent>
          <Box sx={{ 
            border: '2px dashed rgba(139, 92, 246, 0.3)', 
            borderRadius: 2, 
            p: 4, 
            textAlign: 'center',
            cursor: 'pointer',
            '&:hover': {
              borderColor: '#8B5CF6',
              background: 'rgba(139, 92, 246, 0.05)'
            }
          }}>
            <CloudUpload sx={{ fontSize: 48, color: '#8B5CF6', mb: 2 }} />
            <Typography variant="h6" sx={{ mb: 1 }}>拖拽文件到此处或点击上传</Typography>
            <Typography variant="body2" color="text.secondary">
              支持格式：PPT, DOC, PDF, MP4, MP3, JPG, PNG (最大100MB)
            </Typography>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setUploadDialog(false)}>取消</Button>
          <GlowButton onClick={() => setUploadDialog(false)}>上传</GlowButton>
        </DialogActions>
      </Dialog>

      {/* 新建文件夹对话框 */}
      <Dialog open={newFolderDialog} onClose={() => setNewFolderDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>新建文件夹</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="文件夹名称"
            fullWidth
            variant="outlined"
            placeholder="请输入文件夹名称"
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setNewFolderDialog(false)}>取消</Button>
          <GlowButton onClick={() => setNewFolderDialog(false)}>创建</GlowButton>
        </DialogActions>
      </Dialog>

      {/* AI课件生成对话框 */}
      <Dialog 
        open={aiSlideDialog} 
        onClose={handleCloseAiSlideDialog}
        maxWidth="md" 
        fullWidth
        PaperProps={{
          sx: {
            background: 'rgba(15, 23, 42, 0.95)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(139, 92, 246, 0.3)',
          }
        }}
      >
        <DialogTitle sx={{ 
          color: 'white', 
          fontWeight: 'bold',
          background: 'linear-gradient(45deg, #8B5CF6 30%, #06B6D4 90%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
        }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Create sx={{ color: '#8B5CF6' }} />
            AI课件生成
          </Box>
        </DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2 }}>
            {generateError && (
              <Alert severity="error" sx={{ mb: 2 }} onClose={() => setGenerateError(null)}>
                {generateError}
              </Alert>
            )}
            
            {generateResult ? (
              <Box>
                <Alert severity="success" sx={{ mb: 2 }}>
                  课件生成成功！
                </Alert>
                <Paper 
                  sx={{ 
                    p: 2, 
                    background: 'rgba(139, 92, 246, 0.1)',
                    border: '1px solid rgba(139, 92, 246, 0.3)',
                    maxHeight: '400px',
                    overflowY: 'scroll',
                    '&::-webkit-scrollbar': {
                      display: 'none', // 隐藏滚动条（Chrome, Safari, Edge）
                    },
                    scrollbarWidth: 'none', // 隐藏滚动条（Firefox）
                    msOverflowStyle: 'none', // 隐藏滚动条（IE 和 Edge）
                  }}
                >
                  <Box
                    sx={{ 
                      color: 'white', 
                      fontSize: '0.9rem',
                      lineHeight: 1.6,
                      '& h1, & h2, & h3': {
                        color: '#8B5CF6',
                        fontWeight: 'bold',
                        marginTop: '1em',
                        marginBottom: '0.5em',
                      },
                      '& p': {
                        marginBottom: '0.8em',
                      },
                      '& ul, & ol': {
                        margin: '0.5em 0',
                        paddingLeft: '1.5em',
                      },
                      '& li': {
                        marginBottom: '0.3em',
                      },
                      '& strong': {
                        fontWeight: 'bold',
                      },
                      '& em': {
                        fontStyle: 'italic',
                      }
                    }}
                    dangerouslySetInnerHTML={{ __html: renderMarkdown(generateResult) }}
                  />
                </Paper>
              </Box>
            ) : (
              <>
                <TextField
                  autoFocus
                  margin="dense"
                  label="课件主题"
                  fullWidth
                  variant="outlined"
                  placeholder="请输入课件主题，例如：三年级数学-分数的认识"
                  value={slideFormData.topic}
                  onChange={(e) => setSlideFormData({ ...slideFormData, topic: e.target.value })}
                  disabled={isGenerating}
                  sx={{ mb: 2 }}
                  InputProps={{
                    sx: { color: 'white' }
                  }}
                  InputLabelProps={{
                    sx: { color: 'rgba(255, 255, 255, 0.7)' }
                  }}
                />
                <TextField
                  margin="dense"
                  label="学科"
                  fullWidth
                  variant="outlined"
                  placeholder="例如：数学、语文、英语"
                  value={slideFormData.subject}
                  onChange={(e) => setSlideFormData({ ...slideFormData, subject: e.target.value })}
                  disabled={isGenerating}
                  sx={{ mb: 2 }}
                  InputProps={{
                    sx: { color: 'white' }
                  }}
                  InputLabelProps={{
                    sx: { color: 'rgba(255, 255, 255, 0.7)' }
                  }}
                />
                <TextField
                  margin="dense"
                  label="年级"
                  fullWidth
                  variant="outlined"
                  placeholder="例如：三年级、五年级"
                  value={slideFormData.grade}
                  onChange={(e) => setSlideFormData({ ...slideFormData, grade: e.target.value })}
                  disabled={isGenerating}
                  sx={{ mb: 2 }}
                  InputProps={{
                    sx: { color: 'white' }
                  }}
                  InputLabelProps={{
                    sx: { color: 'rgba(255, 255, 255, 0.7)' }
                  }}
                />
                <TextField
                  margin="dense"
                  label="课件描述"
                  fullWidth
                  multiline
                  rows={4}
                  variant="outlined"
                  placeholder="请详细描述课件的内容要求、教学重点等..."
                  value={slideFormData.description}
                  onChange={(e) => setSlideFormData({ ...slideFormData, description: e.target.value })}
                  disabled={isGenerating}
                  sx={{ mb: 2 }}
                  InputProps={{
                    sx: { color: 'white' }
                  }}
                  InputLabelProps={{
                    sx: { color: 'rgba(255, 255, 255, 0.7)' }
                  }}
                />
                {isGenerating ? (
                  <Box sx={{ 
                    border: '2px dashed rgba(139, 92, 246, 0.3)', 
                    borderRadius: 2, 
                    p: 4, 
                    textAlign: 'center',
                    background: 'rgba(139, 92, 246, 0.05)',
                  }}>
                    <CircularProgress sx={{ color: '#8B5CF6', mb: 2 }} />
                    <Typography variant="body1" sx={{ color: 'white', mb: 1 }}>
                      AI正在生成课件内容，请稍候...
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                      这可能需要几秒钟时间
                    </Typography>
                  </Box>
                ) : (
                  <Box sx={{ 
                    border: '2px dashed rgba(139, 92, 246, 0.3)', 
                    borderRadius: 2, 
                    p: 3, 
                    textAlign: 'center',
                    background: 'rgba(139, 92, 246, 0.05)',
                  }}>
                    <AutoAwesome sx={{ fontSize: 48, color: '#8B5CF6', mb: 1 }} />
                    <Typography variant="body1" sx={{ color: 'white', mb: 1 }}>
                      AI将根据您的输入智能生成课件内容
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                      支持自动生成PPT、教案、练习题等教学资源
                    </Typography>
                  </Box>
                )}
              </>
            )}
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          {generateResult ? (
            <>
              <Button 
                onClick={handleRegenerateSlide} 
                disabled={isGenerating}
                sx={{ color: 'text.secondary' }}
                startIcon={isGenerating && <CircularProgress size={16} color="inherit" />}
              >
                {isGenerating ? '重新生成中...' : '重新生成'}
              </Button>
              <Button onClick={handleCloseAiSlideDialog} sx={{ color: 'text.secondary' }}>
                关闭
              </Button>
            </>
          ) : (
            <>
              <Button 
                onClick={handleCloseAiSlideDialog} 
                disabled={isGenerating}
                sx={{ color: 'text.secondary' }}
              >
                取消
              </Button>
              <GlowButton 
                onClick={handleGenerateSlide}
                disabled={isGenerating}
                startIcon={isGenerating && <CircularProgress size={16} color="inherit" />}
              >
                {isGenerating ? '生成中...' : '开始生成'}
              </GlowButton>
            </>
          )}
        </DialogActions>
      </Dialog>

      {/* AI教案制作对话框 */}
      <Dialog 
        open={aiLessonDialog} 
        onClose={handleCloseAiLessonDialog}
        maxWidth="md" 
        fullWidth
        PaperProps={{
          sx: {
            background: 'rgba(15, 23, 42, 0.95)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(139, 92, 246, 0.3)',
          }
        }}
      >
        <DialogTitle sx={{ 
          color: 'white', 
          fontWeight: 'bold',
          background: 'linear-gradient(45deg, #8B5CF6 30%, #06B6D4 90%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
        }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <School sx={{ color: '#8B5CF6' }} />
            AI教案制作
          </Box>
        </DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2 }}>
            {generateLessonError && (
              <Alert severity="error" sx={{ mb: 2 }} onClose={() => setGenerateLessonError(null)}>
                {generateLessonError}
              </Alert>
            )}
            
            {generateLessonResult ? (
              <Box>
                <Alert severity="success" sx={{ mb: 2 }}>
                  教案生成成功！
                </Alert>
                <Paper 
                  sx={{ 
                    p: 2, 
                    background: 'rgba(139, 92, 246, 0.1)',
                    border: '1px solid rgba(139, 92, 246, 0.3)',
                    maxHeight: '400px',
                    overflowY: 'scroll',
                    '&::-webkit-scrollbar': {
                      display: 'none', // 隐藏滚动条（Chrome, Safari, Edge）
                    },
                    scrollbarWidth: 'none', // 隐藏滚动条（Firefox）
                    msOverflowStyle: 'none', // 隐藏滚动条（IE 和 Edge）
                  }}
                >
                  <Box
                    sx={{ 
                      color: 'white', 
                      fontSize: '0.9rem',
                      lineHeight: 1.6,
                      '& h1, & h2, & h3': {
                        color: '#8B5CF6',
                        fontWeight: 'bold',
                        marginTop: '1em',
                        marginBottom: '0.5em',
                      },
                      '& p': {
                        marginBottom: '0.8em',
                      },
                      '& ul, & ol': {
                        margin: '0.5em 0',
                        paddingLeft: '1.5em',
                      },
                      '& li': {
                        marginBottom: '0.3em',
                      },
                      '& strong': {
                        fontWeight: 'bold',
                      },
                      '& em': {
                        fontStyle: 'italic',
                      }
                    }}
                    dangerouslySetInnerHTML={{ __html: renderMarkdown(generateLessonResult) }}
                  />
                </Paper>
              </Box>
            ) : (
              <>
                <TextField
                  autoFocus
                  margin="dense"
                  label="教案主题"
                  fullWidth
                  variant="outlined"
                  placeholder="请输入教案主题，例如：三年级数学-分数的认识"
                  value={lessonFormData.topic}
                  onChange={(e) => setLessonFormData({ ...lessonFormData, topic: e.target.value })}
                  disabled={isGeneratingLesson}
                  sx={{ mb: 2 }}
                  InputProps={{
                    sx: { color: 'white' }
                  }}
                  InputLabelProps={{
                    sx: { color: 'rgba(255, 255, 255, 0.7)' }
                  }}
                />
                <TextField
                  margin="dense"
                  label="学科"
                  fullWidth
                  variant="outlined"
                  placeholder="例如：数学、语文、英语"
                  value={lessonFormData.subject}
                  onChange={(e) => setLessonFormData({ ...lessonFormData, subject: e.target.value })}
                  disabled={isGeneratingLesson}
                  sx={{ mb: 2 }}
                  InputProps={{
                    sx: { color: 'white' }
                  }}
                  InputLabelProps={{
                    sx: { color: 'rgba(255, 255, 255, 0.7)' }
                  }}
                />
                <TextField
                  margin="dense"
                  label="年级"
                  fullWidth
                  variant="outlined"
                  placeholder="例如：三年级、五年级"
                  value={lessonFormData.grade}
                  onChange={(e) => setLessonFormData({ ...lessonFormData, grade: e.target.value })}
                  disabled={isGeneratingLesson}
                  sx={{ mb: 2 }}
                  InputProps={{
                    sx: { color: 'white' }
                  }}
                  InputLabelProps={{
                    sx: { color: 'rgba(255, 255, 255, 0.7)' }
                  }}
                />
                <TextField
                  margin="dense"
                  label="教案描述"
                  fullWidth
                  multiline
                  rows={4}
                  variant="outlined"
                  placeholder="请详细描述教案的内容要求、教学重点、课时安排等..."
                  value={lessonFormData.description}
                  onChange={(e) => setLessonFormData({ ...lessonFormData, description: e.target.value })}
                  disabled={isGeneratingLesson}
                  sx={{ mb: 2 }}
                  InputProps={{
                    sx: { color: 'white' }
                  }}
                  InputLabelProps={{
                    sx: { color: 'rgba(255, 255, 255, 0.7)' }
                  }}
                />
                {isGeneratingLesson ? (
                  <Box sx={{ 
                    border: '2px dashed rgba(139, 92, 246, 0.3)', 
                    borderRadius: 2, 
                    p: 4, 
                    textAlign: 'center',
                    background: 'rgba(139, 92, 246, 0.05)',
                  }}>
                    <CircularProgress sx={{ color: '#8B5CF6', mb: 2 }} />
                    <Typography variant="body1" sx={{ color: 'white', mb: 1 }}>
                      AI正在生成教案内容，请稍候...
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                      这可能需要几秒钟时间
                    </Typography>
                  </Box>
                ) : (
                  <Box sx={{ 
                    border: '2px dashed rgba(139, 92, 246, 0.3)', 
                    borderRadius: 2, 
                    p: 3, 
                    textAlign: 'center',
                    background: 'rgba(139, 92, 246, 0.05)',
                  }}>
                    <School sx={{ fontSize: 48, color: '#8B5CF6', mb: 1 }} />
                    <Typography variant="body1" sx={{ color: 'white', mb: 1 }}>
                      AI将根据您的输入智能生成教案内容
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                      支持自动生成完整的教学教案，包括教学目标、教学过程等
                    </Typography>
                  </Box>
                )}
              </>
            )}
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          {generateLessonResult ? (
            <>
              <Button 
                onClick={handleRegenerateLesson} 
                disabled={isGeneratingLesson}
                sx={{ color: 'text.secondary' }}
                startIcon={isGeneratingLesson && <CircularProgress size={16} color="inherit" />}
              >
                {isGeneratingLesson ? '重新生成中...' : '重新生成'}
              </Button>
              <Button onClick={handleCloseAiLessonDialog} sx={{ color: 'text.secondary' }}>
                关闭
              </Button>
            </>
          ) : (
            <>
              <Button 
                onClick={handleCloseAiLessonDialog} 
                disabled={isGeneratingLesson}
                sx={{ color: 'text.secondary' }}
              >
                取消
              </Button>
              <GlowButton 
                onClick={handleGenerateLesson}
                disabled={isGeneratingLesson}
                startIcon={isGeneratingLesson && <CircularProgress size={16} color="inherit" />}
              >
                {isGeneratingLesson ? '生成中...' : '开始生成'}
              </GlowButton>
            </>
          )}
        </DialogActions>
      </Dialog>

      {/* AI题目生成对话框 */}
      <Dialog 
        open={aiQuestionDialog} 
        onClose={handleCloseAiQuestionDialog}
        maxWidth="md" 
        fullWidth
        PaperProps={{
          sx: {
            background: 'rgba(15, 23, 42, 0.95)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(139, 92, 246, 0.3)',
          }
        }}
      >
        <DialogTitle sx={{ 
          color: 'white', 
          fontWeight: 'bold',
          background: 'linear-gradient(45deg, #8B5CF6 30%, #06B6D4 90%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
        }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Quiz sx={{ color: '#8B5CF6' }} />
            AI题目生成
          </Box>
        </DialogTitle>
        <DialogContent
          sx={{
            overflowY: 'auto',
            overflowX: 'hidden',
            '&::-webkit-scrollbar': {
              display: 'none', // 隐藏滚动条（Chrome, Safari, Edge）
            },
            scrollbarWidth: 'none', // 隐藏滚动条（Firefox）
            msOverflowStyle: 'none', // 隐藏滚动条（IE 和 Edge）
          }}
        >
          <Box sx={{ mt: 2 }}>
            {generateQuestionError && (
              <Alert severity="error" sx={{ mb: 2 }} onClose={() => setGenerateQuestionError(null)}>
                {generateQuestionError}
              </Alert>
            )}
            
            {generateQuestionResult ? (
              <Box>
                <Alert severity="success" sx={{ mb: 2 }}>
                  题目生成成功！
                </Alert>
                <Paper 
                  sx={{ 
                    p: 2, 
                    background: 'rgba(139, 92, 246, 0.1)',
                    border: '1px solid rgba(139, 92, 246, 0.3)',
                    maxHeight: '400px',
                    overflowY: 'scroll',
                    '&::-webkit-scrollbar': {
                      display: 'none', // 隐藏滚动条（Chrome, Safari, Edge）
                    },
                    scrollbarWidth: 'none', // 隐藏滚动条（Firefox）
                    msOverflowStyle: 'none', // 隐藏滚动条（IE 和 Edge）
                  }}
                >
                  <Box
                    sx={{ 
                      color: 'white', 
                      fontSize: '0.9rem',
                      lineHeight: 1.6,
                      '& h1, & h2, & h3': {
                        color: '#8B5CF6',
                        fontWeight: 'bold',
                        marginTop: '1em',
                        marginBottom: '0.5em',
                      },
                      '& p': {
                        marginBottom: '0.8em',
                      },
                      '& ul, & ol': {
                        margin: '0.5em 0',
                        paddingLeft: '1.5em',
                      },
                      '& li': {
                        marginBottom: '0.3em',
                      },
                      '& strong': {
                        fontWeight: 'bold',
                      },
                      '& em': {
                        fontStyle: 'italic',
                      }
                    }}
                    dangerouslySetInnerHTML={{ __html: renderMarkdown(generateQuestionResult) }}
                  />
                </Paper>
              </Box>
            ) : (
              <>
                <TextField
                  autoFocus
                  margin="dense"
                  label="题目主题"
                  fullWidth
                  variant="outlined"
                  placeholder="请输入题目主题，例如：分数的加减法"
                  value={questionFormData.topic}
                  onChange={(e) => setQuestionFormData({ ...questionFormData, topic: e.target.value })}
                  disabled={isGeneratingQuestion}
                  sx={{ mb: 2 }}
                  InputProps={{
                    sx: { color: 'white' }
                  }}
                  InputLabelProps={{
                    sx: { color: 'rgba(255, 255, 255, 0.7)' }
                  }}
                />
                <TextField
                  margin="dense"
                  label="学科"
                  fullWidth
                  variant="outlined"
                  placeholder="例如：数学、语文、英语"
                  value={questionFormData.subject}
                  onChange={(e) => setQuestionFormData({ ...questionFormData, subject: e.target.value })}
                  disabled={isGeneratingQuestion}
                  sx={{ mb: 2 }}
                  InputProps={{
                    sx: { color: 'white' }
                  }}
                  InputLabelProps={{
                    sx: { color: 'rgba(255, 255, 255, 0.7)' }
                  }}
                />
                <TextField
                  margin="dense"
                  label="年级"
                  fullWidth
                  variant="outlined"
                  placeholder="例如：三年级、五年级"
                  value={questionFormData.grade}
                  onChange={(e) => setQuestionFormData({ ...questionFormData, grade: e.target.value })}
                  disabled={isGeneratingQuestion}
                  sx={{ mb: 2 }}
                  InputProps={{
                    sx: { color: 'white' }
                  }}
                  InputLabelProps={{
                    sx: { color: 'rgba(255, 255, 255, 0.7)' }
                  }}
                />
                <FormControl fullWidth margin="dense" sx={{ mb: 2 }}>
                  <InputLabel 
                    sx={{ color: 'rgba(255, 255, 255, 0.7)' }}
                  >
                    题型
                  </InputLabel>
                  <Select
                    multiple
                    value={questionFormData.questionType}
                    onChange={(e) => setQuestionFormData({ ...questionFormData, questionType: e.target.value })}
                    disabled={isGeneratingQuestion}
                    input={<OutlinedInput label="题型" />}
                    renderValue={(selected) => (
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                        {selected.map((value) => (
                          <Chip 
                            key={value} 
                            label={value} 
                            size="small"
                            sx={{ 
                              background: 'rgba(139, 92, 246, 0.3)',
                              color: '#8B5CF6',
                              border: '1px solid rgba(139, 92, 246, 0.5)'
                            }}
                          />
                        ))}
                      </Box>
                    )}
                    sx={{
                      color: 'white',
                      '& .MuiOutlinedInput-notchedOutline': {
                        borderColor: 'rgba(255, 255, 255, 0.23)',
                      },
                      '&:hover .MuiOutlinedInput-notchedOutline': {
                        borderColor: 'rgba(255, 255, 255, 0.5)',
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
                          background: 'rgba(15, 23, 42, 0.95)',
                          backdropFilter: 'blur(20px)',
                          border: '1px solid rgba(139, 92, 246, 0.3)',
                          '& .MuiMenuItem-root': {
                            color: 'white',
                            '&:hover': {
                              background: 'rgba(139, 92, 246, 0.2)',
                            },
                            '&.Mui-selected': {
                              background: 'rgba(139, 92, 246, 0.3)',
                              '&:hover': {
                                background: 'rgba(139, 92, 246, 0.4)',
                              },
                            },
                          },
                        },
                      },
                    }}
                  >
                    <MenuItem value="选择题">选择题</MenuItem>
                    <MenuItem value="填空题">填空题</MenuItem>
                    <MenuItem value="解答题">解答题</MenuItem>
                    <MenuItem value="判断题">判断题</MenuItem>
                    <MenuItem value="简答题">简答题</MenuItem>
                    <MenuItem value="计算题">计算题</MenuItem>
                    <MenuItem value="应用题">应用题</MenuItem>
                    <MenuItem value="论述题">论述题</MenuItem>
                  </Select>
                </FormControl>
                <TextField
                  margin="dense"
                  label="难度"
                  fullWidth
                  variant="outlined"
                  placeholder="例如：简单、中等、困难"
                  value={questionFormData.difficulty}
                  onChange={(e) => setQuestionFormData({ ...questionFormData, difficulty: e.target.value })}
                  disabled={isGeneratingQuestion}
                  sx={{ mb: 2 }}
                  InputProps={{
                    sx: { color: 'white' }
                  }}
                  InputLabelProps={{
                    sx: { color: 'rgba(255, 255, 255, 0.7)' }
                  }}
                />
                <TextField
                  margin="dense"
                  label="题目数量"
                  fullWidth
                  variant="outlined"
                  placeholder="例如：5、10、20"
                  value={questionFormData.count}
                  onChange={(e) => setQuestionFormData({ ...questionFormData, count: e.target.value })}
                  disabled={isGeneratingQuestion}
                  sx={{ mb: 2 }}
                  InputProps={{
                    sx: { color: 'white' }
                  }}
                  InputLabelProps={{
                    sx: { color: 'rgba(255, 255, 255, 0.7)' }
                  }}
                />
                <TextField
                  margin="dense"
                  label="题目描述"
                  fullWidth
                  multiline
                  rows={3}
                  variant="outlined"
                  placeholder="请详细描述题目的内容要求、知识点范围等..."
                  value={questionFormData.description}
                  onChange={(e) => setQuestionFormData({ ...questionFormData, description: e.target.value })}
                  disabled={isGeneratingQuestion}
                  sx={{ mb: 2 }}
                  InputProps={{
                    sx: { color: 'white' }
                  }}
                  InputLabelProps={{
                    sx: { color: 'rgba(255, 255, 255, 0.7)' }
                  }}
                />
                {isGeneratingQuestion ? (
                  <Box sx={{ 
                    border: '2px dashed rgba(139, 92, 246, 0.3)', 
                    borderRadius: 2, 
                    p: 4, 
                    textAlign: 'center',
                    background: 'rgba(139, 92, 246, 0.05)',
                  }}>
                    <CircularProgress sx={{ color: '#8B5CF6', mb: 2 }} />
                    <Typography variant="body1" sx={{ color: 'white', mb: 1 }}>
                      AI正在生成题目内容，请稍候...
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                      这可能需要几秒钟时间
                    </Typography>
                  </Box>
                ) : (
                  <Box sx={{ 
                    border: '2px dashed rgba(139, 92, 246, 0.3)', 
                    borderRadius: 2, 
                    p: 3, 
                    textAlign: 'center',
                    background: 'rgba(139, 92, 246, 0.05)',
                  }}>
                    <Quiz sx={{ fontSize: 48, color: '#8B5CF6', mb: 1 }} />
                    <Typography variant="body1" sx={{ color: 'white', mb: 1 }}>
                      AI将根据您的输入智能生成题目内容
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                      支持自动生成选择题、填空题、解答题等多种题型
                    </Typography>
                  </Box>
                )}
              </>
            )}
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          {generateQuestionResult ? (
            <>
              <Button 
                onClick={handleRegenerateQuestion} 
                disabled={isGeneratingQuestion}
                sx={{ color: 'text.secondary' }}
                startIcon={isGeneratingQuestion && <CircularProgress size={16} color="inherit" />}
              >
                {isGeneratingQuestion ? '重新生成中...' : '重新生成'}
              </Button>
              <Button 
                onClick={handleExportToPDF}
                sx={{ 
                  color: '#EF4444',
                  '&:hover': {
                    background: 'rgba(239, 68, 68, 0.1)',
                  }
                }}
                startIcon={<PictureAsPdf />}
              >
                导出PDF
              </Button>
              <Button 
                onClick={handleExportToWord}
                sx={{ 
                  color: '#3B82F6',
                  '&:hover': {
                    background: 'rgba(59, 130, 246, 0.1)',
                  }
                }}
                startIcon={<Description />}
              >
                导出Word
              </Button>
              <Button onClick={handleCloseAiQuestionDialog} sx={{ color: 'text.secondary' }}>
                关闭
              </Button>
            </>
          ) : (
            <>
              <Button 
                onClick={handleCloseAiQuestionDialog} 
                disabled={isGeneratingQuestion}
                sx={{ color: 'text.secondary' }}
              >
                取消
              </Button>
              <GlowButton 
                onClick={handleGenerateQuestion}
                disabled={isGeneratingQuestion}
                startIcon={isGeneratingQuestion && <CircularProgress size={16} color="inherit" />}
              >
                {isGeneratingQuestion ? '生成中...' : '开始生成'}
              </GlowButton>
            </>
          )}
        </DialogActions>
      </Dialog>

      {/* PPT制作对话框 */}
      <Dialog 
        open={pptDialog} 
        onClose={handleClosePptDialog}
        maxWidth="md" 
        fullWidth
        PaperProps={{
          sx: {
            background: 'rgba(15, 23, 42, 0.95)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(139, 92, 246, 0.3)',
          }
        }}
      >
        <DialogTitle sx={{ 
          color: 'white', 
          fontWeight: 'bold',
          background: 'linear-gradient(45deg, #8B5CF6 30%, #06B6D4 90%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
        }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <InsertDriveFile sx={{ color: '#8B5CF6' }} />
            AI PPT制作
          </Box>
        </DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2 }}>
            {generatePptError && (
              <Alert severity="error" sx={{ mb: 2 }} onClose={() => setGeneratePptError(null)}>
                {generatePptError}
              </Alert>
            )}
            
            {generatePptResult ? (
              <Box>
                <Alert severity="success" sx={{ mb: 2 }}>
                  PPT内容生成成功！
                </Alert>
                <Paper 
                  sx={{ 
                    p: 2, 
                    background: 'rgba(139, 92, 246, 0.1)',
                    border: '1px solid rgba(139, 92, 246, 0.3)',
                    maxHeight: '400px',
                    overflowY: 'scroll',
                    '&::-webkit-scrollbar': {
                      display: 'none',
                    },
                    scrollbarWidth: 'none',
                    msOverflowStyle: 'none',
                  }}
                >
                  <Box
                    sx={{ 
                      color: 'white', 
                      fontSize: '0.9rem',
                      lineHeight: 1.6,
                      '& h1, & h2, & h3': {
                        color: '#8B5CF6',
                        fontWeight: 'bold',
                        marginTop: '1em',
                        marginBottom: '0.5em',
                      },
                      '& p': {
                        marginBottom: '0.8em',
                      },
                      '& ul, & ol': {
                        margin: '0.5em 0',
                        paddingLeft: '1.5em',
                      },
                      '& li': {
                        marginBottom: '0.3em',
                      },
                      '& strong': {
                        fontWeight: 'bold',
                      },
                      '& em': {
                        fontStyle: 'italic',
                      }
                    }}
                    dangerouslySetInnerHTML={{ __html: renderMarkdown(generatePptResult) }}
                  />
                </Paper>
              </Box>
            ) : (
              <>
                <TextField
                  autoFocus
                  margin="dense"
                  label="PPT主题"
                  fullWidth
                  variant="outlined"
                  placeholder="请输入PPT主题，例如：三年级数学-分数的认识"
                  value={pptFormData.topic}
                  onChange={(e) => setPptFormData({ ...pptFormData, topic: e.target.value })}
                  disabled={isGeneratingPpt}
                  sx={{ mb: 2 }}
                  InputProps={{
                    sx: { color: 'white' }
                  }}
                  InputLabelProps={{
                    sx: { color: 'rgba(255, 255, 255, 0.7)' }
                  }}
                />
                <TextField
                  margin="dense"
                  label="学科"
                  fullWidth
                  variant="outlined"
                  placeholder="例如：数学、语文、英语"
                  value={pptFormData.subject}
                  onChange={(e) => setPptFormData({ ...pptFormData, subject: e.target.value })}
                  disabled={isGeneratingPpt}
                  sx={{ mb: 2 }}
                  InputProps={{
                    sx: { color: 'white' }
                  }}
                  InputLabelProps={{
                    sx: { color: 'rgba(255, 255, 255, 0.7)' }
                  }}
                />
                <TextField
                  margin="dense"
                  label="年级"
                  fullWidth
                  variant="outlined"
                  placeholder="例如：三年级、五年级"
                  value={pptFormData.grade}
                  onChange={(e) => setPptFormData({ ...pptFormData, grade: e.target.value })}
                  disabled={isGeneratingPpt}
                  sx={{ mb: 2 }}
                  InputProps={{
                    sx: { color: 'white' }
                  }}
                  InputLabelProps={{
                    sx: { color: 'rgba(255, 255, 255, 0.7)' }
                  }}
                />
                <TextField
                  margin="dense"
                  label="幻灯片数量"
                  fullWidth
                  variant="outlined"
                  placeholder="例如：10、15、20（建议10-30张）"
                  value={pptFormData.slideCount}
                  onChange={(e) => setPptFormData({ ...pptFormData, slideCount: e.target.value })}
                  disabled={isGeneratingPpt}
                  sx={{ mb: 2 }}
                  InputProps={{
                    sx: { color: 'white' }
                  }}
                  InputLabelProps={{
                    sx: { color: 'rgba(255, 255, 255, 0.7)' }
                  }}
                />
                <TextField
                  margin="dense"
                  label="PPT内容描述"
                  fullWidth
                  multiline
                  rows={4}
                  variant="outlined"
                  placeholder="请详细描述PPT的内容要求、教学重点、需要包含的知识点、教学环节等..."
                  value={pptFormData.description}
                  onChange={(e) => setPptFormData({ ...pptFormData, description: e.target.value })}
                  disabled={isGeneratingPpt}
                  sx={{ mb: 2 }}
                  InputProps={{
                    sx: { color: 'white' }
                  }}
                  InputLabelProps={{
                    sx: { color: 'rgba(255, 255, 255, 0.7)' }
                  }}
                />
                {isGeneratingPpt ? (
                  <Box sx={{ 
                    border: '2px dashed rgba(139, 92, 246, 0.3)', 
                    borderRadius: 2, 
                    p: 4, 
                    textAlign: 'center',
                    background: 'rgba(139, 92, 246, 0.05)',
                  }}>
                    <CircularProgress sx={{ color: '#8B5CF6', mb: 2 }} />
                    <Typography variant="body1" sx={{ color: 'white', mb: 1 }}>
                      AI正在生成PPT内容，请稍候...
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                      这可能需要几秒钟时间
                    </Typography>
                  </Box>
                ) : (
                  <Box sx={{ 
                    border: '2px dashed rgba(139, 92, 246, 0.3)', 
                    borderRadius: 2, 
                    p: 3, 
                    textAlign: 'center',
                    background: 'rgba(139, 92, 246, 0.05)',
                  }}>
                    <InsertDriveFile sx={{ fontSize: 48, color: '#8B5CF6', mb: 1 }} />
                    <Typography variant="body1" sx={{ color: 'white', mb: 1 }}>
                      AI将根据您的输入智能生成PPT内容大纲
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                      支持自动生成PPT结构、每张幻灯片的内容要点和设计建议
                    </Typography>
                  </Box>
                )}
              </>
            )}
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          {generatePptResult ? (
            <>
              <Button 
                onClick={handleRegeneratePpt} 
                disabled={isGeneratingPpt}
                sx={{ color: 'text.secondary' }}
                startIcon={isGeneratingPpt && <CircularProgress size={16} color="inherit" />}
              >
                {isGeneratingPpt ? '重新生成中...' : '重新生成'}
              </Button>
              <Button onClick={handleClosePptDialog} sx={{ color: 'text.secondary' }}>
                关闭
              </Button>
            </>
          ) : (
            <>
              <Button 
                onClick={handleClosePptDialog} 
                disabled={isGeneratingPpt}
                sx={{ color: 'text.secondary' }}
              >
                取消
              </Button>
              <GlowButton 
                onClick={handleGeneratePpt}
                disabled={isGeneratingPpt}
                startIcon={isGeneratingPpt && <CircularProgress size={16} color="inherit" />}
              >
                {isGeneratingPpt ? '生成中...' : '开始生成'}
              </GlowButton>
            </>
          )}
        </DialogActions>
      </Dialog>

      {/* 快速操作悬浮按钮 */}
      {/* <Box sx={{ position: 'fixed', bottom: 20, right: 20, display: 'flex', flexDirection: 'column', gap: 1 }}>
        <Fab 
          color="primary" 
          onClick={() => setCurrentView(currentView === 'files' ? 'menu' : 'files')}
          sx={{ 
            background: 'linear-gradient(45deg, #8B5CF6 30%, #06B6D4 90%)',
          }}
        >
          {currentView === 'files' ? <Menu /> : <Folder />}
        </Fab>
      </Box> */}
    </Container>
  );
};

export default SmartLessonCenter;