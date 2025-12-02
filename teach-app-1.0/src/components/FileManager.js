import React, { useState, useRef, useEffect } from 'react';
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
} from '@mui/icons-material';

import { styled } from '@mui/material/styles';
import { API_ENDPOINTS, getApiUrl, getCurrentUserId } from '../config/api';

// 样式化组件
const StyledPaper = styled(Paper)(({ theme }) => ({
  background: 'rgba(15, 23, 42, 0.9)',
  backdropFilter: 'blur(20px)',
  border: '1px solid rgba(139, 92, 246, 0.2)',
  borderRadius: '16px',
  padding: '20px',
  margin: '10px 0',
}));

/**
 * 文件卡片组件
 * 用于在网格视图中展示单个文件或文件夹
 * 包含悬停动画、边框高亮、文件图标、名称、大小、日期等信息的展示
 * 支持收藏、更多操作等交互按钮
 */
const FileCard = styled(Card)(({ theme }) => ({
  background: 'rgba(15, 23, 42, 0.95)',
  backdropFilter: 'blur(20px)',
  border: '1px solid rgba(139, 92, 246, 0.2)',
  borderRadius: '16px',
  height: '360px',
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

/**
 * 快速访问卡片组件
 * 用于在“快速访问”区域展示文件夹入口
 * 高度为 180px，仅为普通文件卡片的一半，适合横向排布
 * 保留与普通卡片一致的悬停动画、边框高亮及顶部渐变条效果
 * 点击后可快速进入对应文件夹
 */
const QuickAccessCard = styled(Card)(({ theme }) => ({
  background: 'rgba(15, 23, 42, 0.95)',
  backdropFilter: 'blur(20px)',
  border: '1px solid rgba(139, 92, 246, 0.2)',
  borderRadius: '16px',
  height: '180px', // 原360px的一半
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
// 模拟数据
const mockFiles = [
  {
    id: 1,
    name: '语文教案_三年级下册_第1课',
    type: 'doc',
    size: '2.5MB',
    date: '2024-01-15',
    starred: true,
    categories: ['教案'],
    path: '/教案/语文',
    author: '张老师',
    shared: false,
    locked: false,
    downloads: 15,
    tags: ['语文', '三年级', '下册'],
  },
  {
    id: 2,
    name: '数学课件_分数的认识',
    type: 'ppt',
    size: '8.2MB',
    date: '2024-01-14',
    starred: false,
    categories: ['课件', '教案','共享'],
    path: '/课件/数学',
    author: '李老师',
    shared: true,
    locked: false,
    downloads: 23,
    tags: ['数学', '分数', '三年级'],
  },
  {
    id: 3,
    name: '英语听力材料',
    type: 'audio',
    size: '15.3MB',
    date: '2024-01-13',
    starred: true,
    categories: ['多媒体', '素材'],
    path: '/多媒体/英语',
    author: '王老师',
    shared: false,
    locked: true,
    downloads: 8,
    tags: ['英语', '听力', '四年级'],
  },
  {
    id: 4,
    name: '物理实验视频',
    type: 'video',
    size: '125MB',
    date: '2024-01-12',
    starred: false,
    categories: ['多媒体', '实验'],
    path: '/多媒体/物理',
    author: '陈老师',
    shared: true,
    locked: false,
    downloads: 45,
    tags: ['物理', '实验', '五年级'],
  },
  {
    id: 5,
    name: '化学试题库',
    type: 'excel',
    size: '5.7MB',
    date: '2024-01-11',
    starred: false,
    categories: ['试题', '试卷'],
    path: '/试题/化学',
    author: '刘老师',
    shared: false,
    locked: false,
    downloads: 32,
    tags: ['化学', '试题', '六年级'],
  },
  {
    id: 6,
    name: '历史课件素材',
    type: 'image',
    size: '45.2MB',
    date: '2024-01-10',
    starred: false,
    categories: ['素材', '图片'],
    path: '/素材/历史',
    author: '赵老师',
    shared: false,
    locked: false,
    downloads: 12,
    tags: ['历史', '素材', '图片'],
  },
];

const folders = [
  { id: 1, name: '教案', path: '/教案', count: 12, color: '#8B5CF6' },
  { id: 2, name: '课件', path: '/课件', count: 8, color: '#06B6D4' },
  { id: 3, name: '试题', path: '/试题', count: 15, color: '#10B981' },
  { id: 4, name: '多媒体', path: '/多媒体', count: 20, color: '#F59E0B' },
  { id: 5, name: '素材', path: '/素材', count: 6, color: '#EF4444' },
];

const fileCategories = [
  { value: 'all', label: '全部文件' },
  { value: '教案', label: '教案' },
  { value: '课件', label: '课件' },
  { value: '试题', label: '试题' },
  { value: '试卷', label: '试卷' },
  { value: '多媒体', label: '多媒体' },
  { value: '素材', label: '素材' },
  { value: '图片', label: '图片' },
  { value: '实验', label: '实验' },
];

const sortOptions = [
  { value: 'name', label: '按名称排序' },
  { value: 'date', label: '按日期排序' },
  { value: 'size', label: '按大小排序' },
  { value: 'type', label: '按类型排序' },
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
    folder: Folder,
  };
  return iconMap[type] || InsertDriveFile;
};

const getFileColor = (type) => {
  const colorMap = {
    doc: '#8B5CF6',
    ppt: '#06B6D4',
    audio: '#10B981',
    video: '#EF4444',
    excel: '#F59E0B',
    pdf: '#EF4444',
    image: '#8B5CF6',
    folder: '#8B5CF6',
  };
  return colorMap[type] || '#8B5CF6';
};

function FileManager() {
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPath, setCurrentPath] = useState('/');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('date');
  const [showStarred, setShowStarred] = useState(false);
  const [showShared, setShowShared] = useState(false);
  
  // API数据状态
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Dialog states
  const [uploadDialog, setUploadDialog] = useState(false);
  const [newFolderDialog, setNewFolderDialog] = useState(false);
  const [renameDialog, setRenameDialog] = useState(false);
  const [shareDialog, setShareDialog] = useState(false);
  const [propertiesDialog, setPropertiesDialog] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [renameFileName, setRenameFileName] = useState('');
  const [selectedFileForAction, setSelectedFileForAction] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  
  // Menu states
  const [fileMenuAnchor, setFileMenuAnchor] = useState(null);
  const [folderMenuAnchor, setFolderMenuAnchor] = useState(null);
  const [bulkActionMenuAnchor, setBulkActionMenuAnchor] = useState(null);
  const fileInputRef = useRef(null);
  
  // Snackbar states
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');

  // 格式化文件大小
  const formatFileSize = (bytes) => {
    if (!bytes || bytes === 0) return '0 B';
    if (typeof bytes === 'string') {
      // 如果已经是格式化后的字符串（如 "2.5MB"），直接返回
      if (bytes.match(/^\d+\.?\d*\s*(B|KB|MB|GB)$/i)) {
        return bytes;
      }
      // 尝试解析字符串数字
      bytes = parseInt(bytes, 10);
      if (isNaN(bytes)) return '0 B';
    }
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  // 格式化日期时间
  const formatDateTime = (dateString) => {
    if (!dateString || dateString === '未知日期') return '未知日期';
    
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return dateString; // 如果日期无效，返回原字符串
      
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      
      return `${year}-${month}-${day}`;
    } catch (e) {
      return dateString;
    }
  };

  // 从API获取文件列表
  const fetchFiles = async () => {
    setLoading(true);
    setError(null);

    try {
      const userId = getCurrentUserId();
      const response = await fetch(getApiUrl(API_ENDPOINTS.GET_FILE(userId)), {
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
      let fileList = [];
      
      if (result.success && result.data && result.data.files) {
        // 格式1: { success: true, data: { files: [...] } }
        fileList = Array.isArray(result.data.files) ? result.data.files : [];
      } else if (result.data && Array.isArray(result.data)) {
        // 格式2: { data: [...] }
        fileList = result.data;
      } else if (Array.isArray(result)) {
        // 格式3: 直接是数组
        fileList = result;
      } else if (result.files && Array.isArray(result.files)) {
        // 格式4: { files: [...] }
        fileList = result.files;
      }
      
      // 将API返回的数据映射到文件对象格式
      const formattedFiles = fileList.map((file, index) => {
        const rawDate = file.date || file.created_at || file.upload_date || file.updated_at || new Date().toISOString();
        
        // 根据文件名推断文件类型
        const fileName = file.original_name || file.file_name || file.filename || file.name || '未命名文件';
        const fileExtension = fileName.split('.').pop()?.toLowerCase() || '';
        let fileType = file.type || 'doc';
        
        if (file.is_folder) {
          fileType = 'folder';
        } else if (!file.type) {
          // 根据扩展名推断类型
          const extensionMap = {
            'doc': ['doc', 'docx'],
            'ppt': ['ppt', 'pptx'],
            'pdf': ['pdf'],
            'excel': ['xls', 'xlsx'],
            'image': ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp'],
            'video': ['mp4', 'avi', 'mov', 'wmv', 'flv'],
            'audio': ['mp3', 'wav', 'wma', 'flac'],
          };
          
          for (const [type, extensions] of Object.entries(extensionMap)) {
            if (extensions.includes(fileExtension)) {
              fileType = type;
              break;
            }
          }
        }
        
        return {
          id: file.id || file.file_id || Date.now() + index,
          name: fileName,
          type: fileType,
          size: file.size ? formatFileSize(file.size) : (file.file_size ? formatFileSize(file.file_size) : '0 B'),
          date: formatDateTime(rawDate),
          starred: file.starred || file.is_starred || false,
          categories: file.categories || file.tags || (file.category ? [file.category] : ['文件']),
          path: file.path || `${currentPath}/${fileName}`,
          author: file.author || file.uploader || file.user_name || '未知',
          shared: file.shared || file.is_shared || false,
          locked: file.locked || file.is_locked || false,
          downloads: parseInt(file.load_count || file.downloads || file.download_count || 0, 10),
          tags: file.tags || (file.tag ? [file.tag] : []),
          url: file.url || file.file_url || file.download_url || '',
        };
      });
      
      setFiles(formattedFiles);
    } catch (err) {
      console.error('获取文件列表失败:', err);
      setError(err.message || '获取文件列表失败，请稍后重试');
      // 如果API调用失败，使用空数组而不是mock数据
      setFiles([]);
    } finally {
      setLoading(false);
    }
  };

  // 组件加载时获取文件列表
  useEffect(() => {
    fetchFiles();
  }, []);

  // 筛选和搜索文件
  const filteredFiles = files.filter(file => {
    const matchesSearch = file.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         file.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCategory = selectedCategory === 'all' || file.categories.includes(selectedCategory);
    const matchesStarred = !showStarred || file.starred;
    const matchesShared = !showShared || file.shared;
    
    return matchesSearch && matchesCategory && matchesStarred && matchesShared;
  });

  // 排序文件
  const sortedFiles = [...filteredFiles].sort((a, b) => {
    switch (sortBy) {
      case 'name':
        return a.name.localeCompare(b.name);
      case 'date':
        return new Date(b.date) - new Date(a.date);
      case 'size':
        return parseFloat(b.size) - parseFloat(a.size);
      case 'type':
        return a.type.localeCompare(b.type);
      default:
        return 0;
    }
  });

  // 文件选择处理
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

  // 开始上传
  const handleUpload = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event) => {
    const files = event.target.files;
    if (files.length > 0) {
      setUploadDialog(true);
      setIsUploading(true);
      
      // 模拟上传进度
      let progress = 0;
      const interval = setInterval(() => {
        progress += Math.random() * 15;
        if (progress >= 100) {
          progress = 100;
          clearInterval(interval);
          setIsUploading(false);
          setTimeout(() => {
            setUploadDialog(false);
            setUploadProgress(0);
          }, 500);
        }
        setUploadProgress(progress);
      }, 200);
    }
  };

  // 创建新文件夹
  const handleCreateFolder = () => {
    if (newFolderName.trim()) {
      // 这里可以添加创建文件夹的逻辑
      setNewFolderDialog(false);
      setNewFolderName('');
    }
  };

  // 重命名文件
  const handleRenameFile = () => {
    if (renameFileName.trim()) {
      // 这里可以添加重命名文件的逻辑
      setRenameDialog(false);
      setRenameFileName('');
      setSelectedFileForAction(null);
    }
  };

  // 删除文件
  const handleDeleteFiles = () => {
    // 这里可以添加删除文件的逻辑
    setSelectedFiles([]);
    setBulkActionMenuAnchor(null);
  };

  // 切换收藏状态
  const toggleStar = (fileId) => {
    // 这里可以添加切换收藏状态的逻辑
  };

  // 下载文件
  const handleDownload = async (fileId) => {
    if (!fileId) {
      console.error('文件ID不存在');
      return;
    }

    try {
      const downloadUrl = `http://www.test.com/api/download/${fileId}/downloadFile`;
      
      // 使用 fetch 获取文件
      const response = await fetch(downloadUrl, {
        method: 'GET',
      });

      if (!response.ok) {
        throw new Error(`下载失败: ${response.status}`);
      }

      // 获取文件名（从响应头或使用默认名称）
      const contentDisposition = response.headers.get('content-disposition');
      let fileName = 'download';
      if (contentDisposition) {
        const fileNameMatch = contentDisposition.match(/filename="?(.+)"?/i);
        if (fileNameMatch) {
          fileName = fileNameMatch[1];
        }
      } else if (selectedFileForAction?.name) {
        fileName = selectedFileForAction.name;
      }

      // 将响应转换为 blob
      const blob = await response.blob();
      
      // 创建下载链接并触发下载
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      
      // 清理
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      // 更新下载次数
      setFiles(prevFiles => 
        prevFiles.map(file => 
          file.id === fileId 
            ? { ...file, downloads: (file.downloads || 0) + 1 }
            : file
        )
      );
      
      setFileMenuAnchor(null);
      
      // 显示成功提示
      setSnackbarMessage('下载文件成功！请查看浏览器右上角下载内容');
      setSnackbarOpen(true);
    } catch (error) {
      console.error('下载文件失败:', error);
      setSnackbarMessage(`下载失败: ${error.message}`);
      setSnackbarOpen(true);
    }
  };

  // 打开文件菜单
  const openFileMenu = (event, file) => {
    setFileMenuAnchor(event.currentTarget);
    setSelectedFileForAction(file);
  };

  // 打开文件夹菜单
  const openFolderMenu = (event, folder) => {
    setFolderMenuAnchor(event.currentTarget);
  };

  return (
    <Container maxWidth="xl" sx={{ py: 3 }}>
      {/* 页面标题 */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ 
          fontWeight: 'bold',
          background: 'linear-gradient(45deg, #8B5CF6 30%, #06B6D4 90%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          mb: 2
        }}>
          <Folder sx={{ mr: 2, verticalAlign: 'middle' }} />
          文件管理中心
        </Typography>
        <Typography variant="subtitle1" sx={{ color: 'rgba(248, 250, 252, 0.7)' }}>
          统一管理教学资源，提高工作效率
        </Typography>
      </Box>

      {/* 面包屑导航 */}
      <StyledPaper sx={{ mb: 3 }}>
        <Breadcrumbs sx={{ color: 'rgba(248, 250, 252, 0.7)' }}>
          <Link href="#" sx={{ display: 'flex', alignItems: 'center', color: '#8B5CF6' }}>
            <Home sx={{ mr: 0.5 }} fontSize="small" />
            根目录
          </Link>
          <Typography sx={{ display: 'flex', alignItems: 'center' }}>
            <NavigateNext sx={{ mx: 0.5 }} fontSize="small" />
            当前目录
          </Typography>
        </Breadcrumbs>
      </StyledPaper>

      {/* 快速操作栏 */}
      <StyledPaper sx={{ mb: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6" sx={{ color: '#8B5CF6', fontWeight: 'bold' }}>
            快速操作
          </Typography>
          <Box sx={{ display: 'flex', gap: 2 }}>
            <Button
              variant="outlined"
              startIcon={<CloudUpload />}
              onClick={handleUpload}
              sx={{ borderColor: '#06B6D4', color: '#06B6D4' }}
            >
              上传文件
            </Button>
            <Button
              variant="outlined"
              startIcon={<CreateNewFolder />}
              onClick={() => setNewFolderDialog(true)}
              sx={{ borderColor: '#10B981', color: '#10B981' }}
            >
              新建文件夹
            </Button>
            <Button
              variant="outlined"
              startIcon={<Sync />}
              onClick={fetchFiles}
              disabled={loading}
              sx={{ borderColor: '#F59E0B', color: '#F59E0B' }}
            >
              同步云端
            </Button>
          </Box>
        </Box>
        
        {/* 批量操作 */}
        {selectedFiles.length > 0 && (
          <Alert severity="info" sx={{ mb: 2 }}>
            已选择 {selectedFiles.length} 个文件
            <Button
              size="small"
              sx={{ ml: 2 }}
              onClick={(event) => setBulkActionMenuAnchor(event.currentTarget)}
            >
              批量操作
            </Button>
          </Alert>
        )}
      </StyledPaper>

      {/* 搜索和筛选栏 */}
      <StyledPaper sx={{ mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              placeholder="搜索文件..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              InputProps={{
                startAdornment: <Search sx={{ mr: 1, color: 'rgba(248, 250, 252, 0.5)' }} />,
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  background: 'rgba(15, 23, 42, 0.5)',
                }
              }}
            />
          </Grid>
          <Grid item xs={12} md={2}>
            <FormControl fullWidth size="small">
              <InputLabel>分类</InputLabel>
              <Select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                label="分类"
              >
                {fileCategories.map((category) => (
                  <MenuItem key={category.value} value={category.value}>
                    {category.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={2}>
            <FormControl fullWidth size="small">
              <InputLabel>排序</InputLabel>
              <Select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                label="排序"
              >
                {sortOptions.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={4}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Box sx={{ display: 'flex', gap: 2 }}>
                <FormControlLabel
                  control={<Switch checked={showStarred} onChange={(e) => setShowStarred(e.target.checked)} />}
                  label="仅显示收藏"
                />
                <FormControlLabel
                  control={<Switch checked={showShared} onChange={(e) => setShowShared(e.target.checked)} />}
                  label="仅显示共享"
                />
              </Box>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <ActionButton onClick={() => setViewMode('grid')} sx={{ color: viewMode === 'grid' ? '#8B5CF6' : 'rgba(248, 250, 252, 0.5)' }}>
                  <ViewModule />
                </ActionButton>
                <ActionButton onClick={() => setViewMode('list')} sx={{ color: viewMode === 'list' ? '#8B5CF6' : 'rgba(248, 250, 252, 0.5)' }}>
                  <ViewList />
                </ActionButton>
              </Box>
            </Box>
          </Grid>
        </Grid>
      </StyledPaper>

      {/* 文件夹快捷访问 */}
      <Typography variant="h6" sx={{ color: '#8B5CF6', mb: 2, fontWeight: 'bold' }}>
        快速访问
      </Typography>
      <Grid container spacing={3} sx={{ mb: 3 }}>
        {folders.map((folder) => (
          <Grid item xs={6} sm={4} md={2.4} key={folder.id}>
            <QuickAccessCard onClick={(event) => openFolderMenu(event, folder)}>
              <CardContent sx={{ textAlign: 'center', flexGrow: 1, p: 2 }}>
                <FolderOpen sx={{ 
                  fontSize: 32, 
                  color: folder.color,
                  mb: 1.5,
                  filter: `drop-shadow(0 0 8px ${folder.color}40)`
                }} />
                <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 0.5, color: '#F1F5F9', fontSize: '1rem' }}>
                  {folder.name}
                </Typography>
                <Typography variant="body2" sx={{ color: 'rgba(248, 250, 252, 0.7)', fontSize: '0.875rem' }}>
                  {folder.count} 个文件
                </Typography>
                <Typography variant="caption" sx={{ color: 'rgba(248, 250, 252, 0.5)', fontSize: '0.75rem' }}>
                  点击查看详情
                </Typography>
              </CardContent>
            </QuickAccessCard>
          </Grid>
        ))}
      </Grid>

      {/* 文件列表 */}
      <Typography variant="h6" sx={{ color: '#8B5CF6', mb: 2, fontWeight: 'bold' }}>
        文件列表
      </Typography>
      <StyledPaper>
        {loading ? (
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', py: 8 }}>
            <LinearProgress sx={{ width: '100%', mb: 2 }} />
            <Typography variant="body1" sx={{ color: 'rgba(248, 250, 252, 0.7)' }}>
              正在加载文件列表...
            </Typography>
          </Box>
        ) : error ? (
          <Alert 
            severity="error" 
            sx={{ mb: 2 }}
            action={
              <Button color="inherit" size="small" onClick={fetchFiles}>
                重试
              </Button>
            }
          >
            {error}
          </Alert>
        ) : sortedFiles.length === 0 ? (
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', py: 8 }}>
            <Folder sx={{ fontSize: 64, color: 'rgba(248, 250, 252, 0.3)', mb: 2 }} />
            <Typography variant="h6" sx={{ color: 'rgba(248, 250, 252, 0.7)', mb: 1 }}>
              暂无文件
            </Typography>
            <Typography variant="body2" sx={{ color: 'rgba(248, 250, 252, 0.5)' }}>
              点击"上传文件"按钮开始上传您的第一个文件
            </Typography>
          </Box>
        ) : viewMode === 'grid' ? (
          <Grid container spacing={3}>
            {sortedFiles.map((file) => {
              const FileIcon = getFileIcon(file.type);
              const iconColor = getFileColor(file.type);
              
              return (
                <Grid item xs={12} sm={6} md={4} lg={3} key={file.id}>
                  <FileCard 
                    onClick={() => handleFileSelect(file.id)}
                    sx={{
                      border: selectedFiles.includes(file.id) ? '2px solid #8B5CF6' : undefined,
                    }}
                  >
                    <CardContent sx={{ 
                      flexGrow: 1, 
                      p: 3,
                      height: '100%',
                      display: 'flex',
                      flexDirection: 'column'
                    }}>
                      {/* 顶部图标和操作区 */}
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                        <Box sx={{ 
                          p: 2, 
                          borderRadius: '12px',
                          background: `linear-gradient(135deg, ${iconColor}15, ${iconColor}25)`,
                          border: `1px solid ${iconColor}30`
                        }}>
                          <FileIcon sx={{ 
                            fontSize: 32, 
                            color: iconColor,
                            filter: `drop-shadow(0 0 12px ${iconColor}60)`
                          }} />
                        </Box>
                        <Box sx={{ display: 'flex', gap: 1 }}>
                          <ActionButton size="small" onClick={(e) => { e.stopPropagation(); toggleStar(file.id); }}>
                            {file.starred ? <Star sx={{ color: '#F59E0B' }} /> : <StarBorder />}
                          </ActionButton>
                          <ActionButton 
                            size="small" 
                            onClick={(e) => { e.stopPropagation(); openFileMenu(e, file); }}
                          >
                            <MoreVert />
                          </ActionButton>
                        </Box>
                      </Box>
                      
                      {/* 文件名 */}
                      <Typography variant="h6" sx={{ 
                        fontWeight: 'bold', 
                        mb: 1.5, 
                        color: '#F1F5F9',
                        fontSize: '1rem',
                        lineHeight: 1.3,
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                        minHeight: '2.6em'
                      }}>
                        {file.name}
                      </Typography>
                      
                      {/* 文件信息 */}
                      <Box sx={{ mb: 2 }}>
                        <Typography variant="body2" sx={{ color: 'rgba(248, 250, 252, 0.6)', mb: 0.5, fontSize: '0.875rem' }}>
                          {file.size}
                        </Typography>
                        <Typography variant="body2" sx={{ color: 'rgba(248, 250, 252, 0.6)', fontSize: '0.875rem' }}>
                          {file.date}
                        </Typography>
                      </Box>
                      
                      {/* 分类标签 */}
                      <Box sx={{ mb: 2, display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                        {file.categories.map((category, index) => (
                          <Chip 
                            key={index}
                            size="small" 
                            label={category} 
                            sx={{ 
                              background: `linear-gradient(135deg, ${iconColor}20, ${iconColor}30)`, 
                              color: iconColor,
                              fontWeight: 'bold',
                              fontSize: '0.75rem',
                              height: '24px',
                              '& .MuiChip-label': {
                                padding: '0 8px',
                                fontWeight: 600
                              }
                            }} 
                          />
                        ))}
                      </Box>
                      
                      {/* 状态图标 */}
                      <Box sx={{ 
                        display: 'flex', 
                        gap: 1, 
                        mb: 2,
                        minHeight: '24px',
                        alignItems: 'center'
                      }}>
                        {file.shared && (
                          <Box sx={{ 
                            display: 'flex', 
                            alignItems: 'center',
                            gap: 0.5,
                            px: 1,
                            py: 0.5,
                            borderRadius: '6px',
                            background: '#10B98120'
                          }}>
                            <Share sx={{ color: '#10B981', fontSize: 14 }} />
                            <Typography variant="caption" sx={{ color: '#10B981', fontSize: '0.7rem', fontWeight: 'bold' }}>
                              共享
                            </Typography>
                          </Box>
                        )}
                        {file.locked && (
                          <Box sx={{ 
                            display: 'flex', 
                            alignItems: 'center',
                            gap: 0.5,
                            px: 1,
                            py: 0.5,
                            borderRadius: '6px',
                            background: '#EF444420'
                          }}>
                            <Lock sx={{ color: '#EF4444', fontSize: 14 }} />
                            <Typography variant="caption" sx={{ color: '#EF4444', fontSize: '0.7rem', fontWeight: 'bold' }}>
                              已锁定
                            </Typography>
                          </Box>
                        )}
                      </Box>
                      
                      {/* 底部统计和标签 */}
                      <Box sx={{ mt: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        {/* 下载次数 */}
                        <Typography variant="caption" sx={{ color: 'rgba(248, 250, 252, 0.5)', fontSize: '0.75rem' }}>
                          📥 {file.downloads}
                        </Typography>
                        {/* 标签展示区域 */}
                        <Box sx={{ display: 'flex', gap: 0.5 }}>
                          {file.tags.slice(0, 2).map((tag, index) => (
                            <Chip 
                              key={index} 
                              size="small" 
                              variant="outlined" 
                              label={tag} 
                              sx={{ 
                                fontSize: '10px',
                                height: '20px',
                                color: 'rgba(248, 250, 252, 0.6)',
                                borderColor: 'rgba(248, 250, 252, 0.3)',
                                '& .MuiChip-label': {
                                  padding: '0 6px'
                                }
                              }} 
                            />
                          ))}
                        </Box>
                      </Box>
                    </CardContent>
                  </FileCard>
                </Grid>
              );
            })}
          </Grid>
        ) : (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell padding="checkbox">
                    <ActionButton onClick={handleSelectAll}>
                      {selectedFiles.length === sortedFiles.length ? (
                        <CheckCircle sx={{ color: '#8B5CF6' }} />
                      ) : (
                        <Box sx={{ width: 20, height: 20, border: '2px solid rgba(248, 250, 252, 0.3)', borderRadius: '2px' }} />
                      )}
                    </ActionButton>
                  </TableCell>
                  <TableCell sx={{ color: '#8B5CF6', fontWeight: 'bold' }}>名称</TableCell>
                  <TableCell sx={{ color: '#8B5CF6', fontWeight: 'bold' }}>大小</TableCell>
                  <TableCell sx={{ color: '#8B5CF6', fontWeight: 'bold' }}>修改日期</TableCell>
                  <TableCell sx={{ color: '#8B5CF6', fontWeight: 'bold' }}>分类</TableCell>
                  <TableCell sx={{ color: '#8B5CF6', fontWeight: 'bold' }}>作者</TableCell>
                  <TableCell sx={{ color: '#8B5CF6', fontWeight: 'bold' }}>状态</TableCell>
                  <TableCell sx={{ color: '#8B5CF6', fontWeight: 'bold' }}>操作</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {sortedFiles.map((file) => {
                  const FileIcon = getFileIcon(file.type);
                  const iconColor = getFileColor(file.type);
                  
                  return (
                    <TableRow 
                      key={file.id}
                      sx={{ 
                        cursor: 'pointer',
                        '&:hover': { backgroundColor: 'rgba(139, 92, 246, 0.1)' },
                        backgroundColor: selectedFiles.includes(file.id) ? 'rgba(139, 92, 246, 0.1)' : 'transparent'
                      }}
                      onClick={() => handleFileSelect(file.id)}
                    >
                      <TableCell padding="checkbox">
                        <ActionButton size="small">
                          {selectedFiles.includes(file.id) ? (
                            <CheckCircle sx={{ color: '#8B5CF6' }} />
                          ) : (
                            <Box sx={{ width: 16, height: 16, border: '1px solid rgba(248, 250, 252, 0.3)', borderRadius: '1px' }} />
                          )}
                        </ActionButton>
                      </TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                          <FileIcon sx={{ color: iconColor }} />
                          <Box>
                            <Typography variant="body2" sx={{ fontWeight: 'bold', color: '#F1F5F9' }}>
                              {file.name}
                            </Typography>
                            <Typography variant="caption" sx={{ color: 'rgba(248, 250, 252, 0.5)' }}>
                              {file.path}
                            </Typography>
                          </Box>
                        </Box>
                      </TableCell>
                      <TableCell sx={{ color: 'rgba(248, 250, 252, 0.7)' }}>{file.size}</TableCell>
                      <TableCell sx={{ color: 'rgba(248, 250, 252, 0.7)' }}>{file.date}</TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                          {file.categories.map((category, index) => (
                            <Chip 
                              key={index}
                              size="small" 
                              label={category} 
                              sx={{ 
                                backgroundColor: `${iconColor}20`, 
                                color: iconColor,
                                maxWidth: '80px',
                                minWidth: '40px',
                                '& .MuiChip-label': {
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                  whiteSpace: 'nowrap'
                                }
                              }} 
                            />
                          ))}
                        </Box>
                      </TableCell>
                      <TableCell sx={{ color: 'rgba(248, 250, 252, 0.7)' }}>{file.author}</TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', gap: 0.5 }}>
                          {file.starred && <Star sx={{ color: '#F59E0B', fontSize: 16 }} />}
                          {file.shared && <Share sx={{ color: '#10B981', fontSize: 16 }} />}
                          {file.locked && <Lock sx={{ color: '#EF4444', fontSize: 16 }} />}
                        </Box>
                      </TableCell>
                      <TableCell>
                        <ActionButton size="small" onClick={(e) => { e.stopPropagation(); openFileMenu(e, file); }}>
                          <MoreVert />
                        </ActionButton>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </StyledPaper>

      {/* 上传对话框 */}
      <Dialog 
        open={uploadDialog} 
        onClose={() => !isUploading && setUploadDialog(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            background: 'rgba(15, 23, 42, 0.95)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(6, 182, 212, 0.2)',
          }
        }}
      >
        <DialogTitle sx={{ color: '#06B6D4', fontWeight: 'bold' }}>
          <CloudUpload sx={{ mr: 1, verticalAlign: 'middle' }} />
          文件上传
        </DialogTitle>
        <DialogContent>
          {isUploading ? (
            <Box sx={{ textAlign: 'center', py: 3 }}>
              <Typography variant="h6" sx={{ mb: 2 }}>正在上传...</Typography>
              <LinearProgress variant="determinate" value={uploadProgress} sx={{ mb: 2 }} />
              <Typography variant="body2">{Math.round(uploadProgress)}%</Typography>
            </Box>
          ) : (
            <Alert severity="success">文件上传完成！</Alert>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setUploadDialog(false)} disabled={isUploading}>
            关闭
          </Button>
        </DialogActions>
      </Dialog>

      {/* 新建文件夹对话框 */}
      <Dialog 
        open={newFolderDialog} 
        onClose={() => setNewFolderDialog(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            background: 'rgba(15, 23, 42, 0.95)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(16, 185, 129, 0.2)',
          }
        }}
      >
        <DialogTitle sx={{ color: '#10B981', fontWeight: 'bold' }}>
          <CreateNewFolder sx={{ mr: 1, verticalAlign: 'middle' }} />
          新建文件夹
        </DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="文件夹名称"
            value={newFolderName}
            onChange={(e) => setNewFolderName(e.target.value)}
            placeholder="请输入文件夹名称"
            autoFocus
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setNewFolderDialog(false)}>取消</Button>
          <Button onClick={handleCreateFolder} variant="contained" disabled={!newFolderName.trim()}>
            创建
          </Button>
        </DialogActions>
      </Dialog>

      {/* 重命名对话框 */}
      <Dialog 
        open={renameDialog} 
        onClose={() => setRenameDialog(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            background: 'rgba(15, 23, 42, 0.95)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(139, 92, 246, 0.2)',
            borderRadius: '16px',
            position: 'fixed',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            maxHeight: '80vh',
            zIndex: 9999
          }
        }}
        sx={{
          '& .MuiDialog-paper': {
            margin: 0,
            position: 'fixed',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)'
          }
        }}
      >
        <DialogTitle sx={{ 
          color: '#8B5CF6', 
          fontWeight: 'bold',
          background: 'rgba(139, 92, 246, 0.05)',
          borderBottom: '1px solid rgba(139, 92, 246, 0.2)',
          m: 0,
          p: 3
        }}>
          <Edit sx={{ mr: 1, verticalAlign: 'middle' }} />
          重命名文件
        </DialogTitle>
        <DialogContent sx={{ p: 3 }}>
          <TextField
            fullWidth
            label="新名称"
            value={renameFileName}
            onChange={(e) => setRenameFileName(e.target.value)}
            placeholder="请输入新名称"
            autoFocus
            margin="normal"
            InputProps={{
              sx: {
                background: 'rgba(139, 92, 246, 0.05)',
                '& .MuiOutlinedInput-root': {
                  '& fieldset': { borderColor: 'rgba(139, 92, 246, 0.3)' },
                  '&:hover fieldset': { borderColor: '#8B5CF6' },
                  '&.Mui-focused fieldset': { borderColor: '#8B5CF6' }
                }
              }
            }}
            sx={{
              '& .MuiInputLabel-root.Mui-focused': {
                color: '#8B5CF6'
              }
            }}
          />
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 1 }}>
          <Button 
            onClick={() => setRenameDialog(false)}
            sx={{ 
              color: 'text.secondary',
              '&:hover': { background: 'rgba(139, 92, 246, 0.1)' }
            }}
          >
            取消
          </Button>
          <Button 
            onClick={handleRenameFile} 
            variant="contained" 
            disabled={!renameFileName.trim()}
            sx={{ 
              background: 'linear-gradient(45deg, #8B5CF6 30%, #06B6D4 90%)',
              '&:hover': {
                background: 'linear-gradient(45deg, #7C3AED 30%, #0891B2 90%)',
              }
            }}
          >
            重命名
          </Button>
        </DialogActions>
      </Dialog>

      {/* 文件操作菜单 */}
      <Menu
        anchorEl={fileMenuAnchor}
        open={Boolean(fileMenuAnchor)}
        onClose={() => setFileMenuAnchor(null)}
        PaperProps={{
          sx: {
            background: 'rgba(15, 23, 42, 0.95)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(139, 92, 246, 0.2)',
            minWidth: '160px',
            maxWidth: '200px',
            padding: '4px 0',
            borderRadius: '8px'
          }
        }}
      >
        <MenuItem 
          onClick={() => { setRenameDialog(true); setFileMenuAnchor(null); }}
          sx={{ 
            display: 'flex',
            alignItems: 'center',
            padding: '6px 12px',
            minWidth: 'auto',
            flexShrink: 0,
            margin: '0 6px',
            borderRadius: '6px',
            '&:hover': {
              backgroundColor: 'rgba(139, 92, 246, 0.1)'
            }
          }}
        >
          <Edit sx={{ mr: 2, flexShrink: 0, color: '#8B5CF6' }} />
          重命名
        </MenuItem>
        <MenuItem 
          onClick={() => { toggleStar(selectedFileForAction.id); setFileMenuAnchor(null); }}
          sx={{ 
            display: 'flex',
            alignItems: 'center',
            padding: '6px 12px',
            minWidth: 'auto',
            flexShrink: 0,
            margin: '0 6px',
            borderRadius: '6px',
            '&:hover': {
              backgroundColor: 'rgba(139, 92, 246, 0.1)'
            }
          }}
        >
          {selectedFileForAction?.starred ? 
            <StarBorder sx={{ mr: 2, flexShrink: 0, color: '#F59E0B' }} /> : 
            <Star sx={{ mr: 2, flexShrink: 0, color: '#F59E0B' }} />
          }
          {selectedFileForAction?.starred ? '取消收藏' : '收藏'}
        </MenuItem>
        <MenuItem 
          onClick={() => { setShareDialog(true); setFileMenuAnchor(null); }}
          sx={{ 
            display: 'flex',
            alignItems: 'center',
            padding: '6px 12px',
            minWidth: 'auto',
            flexShrink: 0,
            margin: '0 6px',
            borderRadius: '6px',
            '&:hover': {
              backgroundColor: 'rgba(139, 92, 246, 0.1)'
            }
          }}
        >
          <Share sx={{ mr: 2, flexShrink: 0, color: '#06B6D4' }} />
          分享
        </MenuItem>
        <MenuItem 
          onClick={() => { 
            if (selectedFileForAction?.id) {
              handleDownload(selectedFileForAction.id);
            }
          }}
          sx={{ 
            display: 'flex',
            alignItems: 'center',
            padding: '6px 12px',
            minWidth: 'auto',
            flexShrink: 0,
            margin: '0 6px',
            borderRadius: '6px',
            '&:hover': {
              backgroundColor: 'rgba(139, 92, 246, 0.1)'
            }
          }}
        >
          <Download sx={{ mr: 2, flexShrink: 0, color: '#10B981' }} />
          下载
        </MenuItem>
        <MenuItem 
          onClick={() => { setPropertiesDialog(true); setFileMenuAnchor(null); }}
          sx={{ 
            display: 'flex',
            alignItems: 'center',
            padding: '6px 12px',
            minWidth: 'auto',
            flexShrink: 0,
            margin: '0 6px',
            borderRadius: '6px',
            '&:hover': {
              backgroundColor: 'rgba(139, 92, 246, 0.1)'
            }
          }}
        >
          <Analytics sx={{ mr: 2, flexShrink: 0, color: '#8B5CF6' }} />
          属性
        </MenuItem>
        <Divider sx={{ 
          margin: '8px 12px', 
          height: '1px',
          backgroundColor: 'rgba(139, 92, 246, 0.2)' 
        }} />
        <MenuItem 
          onClick={() => { /* 删除逻辑 */ setFileMenuAnchor(null); }} 
          sx={{ 
            color: '#EF4444',
            display: 'flex',
            alignItems: 'center',
            padding: '6px 12px',
            minWidth: 'auto',
            flexShrink: 0,
            margin: '0 6px',
            borderRadius: '6px',
            '&:hover': {
              backgroundColor: 'rgba(239, 68, 68, 0.1)'
            }
          }}
        >
          <Delete sx={{ mr: 2, flexShrink: 0, color: '#EF4444' }} />
          删除
        </MenuItem>
      </Menu>

      {/* 文件夹操作菜单 */}
      <Menu
        anchorEl={folderMenuAnchor}
        open={Boolean(folderMenuAnchor)}
        onClose={() => setFolderMenuAnchor(null)}
        PaperProps={{
          sx: {
            background: 'rgba(15, 23, 42, 0.95)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(139, 92, 246, 0.2)',
          }
        }}
      >
        <MenuItem onClick={() => setFolderMenuAnchor(null)}>
          <FolderOpen sx={{ mr: 1 }} />
          打开
        </MenuItem>
        <MenuItem onClick={() => setFolderMenuAnchor(null)}>
          <Edit sx={{ mr: 1 }} />
          重命名
        </MenuItem>
        <MenuItem onClick={() => setFolderMenuAnchor(null)}>
          <DriveFileMove sx={{ mr: 1 }} />
          移动
        </MenuItem>
        <MenuItem onClick={() => setFolderMenuAnchor(null)}>
          <ContentCopy sx={{ mr: 1 }} />
          复制
        </MenuItem>
        <Divider />
        <MenuItem onClick={() => setFolderMenuAnchor(null)} sx={{ color: '#EF4444' }}>
          <Delete sx={{ mr: 1 }} />
          删除
        </MenuItem>
      </Menu>

      {/* 批量操作菜单 */}
      <Menu
        anchorEl={bulkActionMenuAnchor}
        open={Boolean(bulkActionMenuAnchor)}
        onClose={() => setBulkActionMenuAnchor(null)}
        PaperProps={{
          sx: {
            background: 'rgba(15, 23, 42, 0.95)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(139, 92, 246, 0.2)',
          }
        }}
      >
        <MenuItem onClick={() => setBulkActionMenuAnchor(null)}>
          <Download sx={{ mr: 1 }} />
          批量下载
        </MenuItem>
        <MenuItem onClick={() => setBulkActionMenuAnchor(null)}>
          <Share sx={{ mr: 1 }} />
          批量分享
        </MenuItem>
        <MenuItem onClick={() => setBulkActionMenuAnchor(null)}>
          <Archive sx={{ mr: 1 }} />
          批量压缩
        </MenuItem>
        <Divider />
        <MenuItem onClick={handleDeleteFiles} sx={{ color: '#EF4444' }}>
          <Delete sx={{ mr: 1 }} />
          批量删除
        </MenuItem>
      </Menu>

      {/* 隐藏的文件输入 */}
      <input
        type="file"
        ref={fileInputRef}
        style={{ display: 'none' }}
        multiple
        onChange={handleFileChange}
        accept=".doc,.docx,.ppt,.pptx,.pdf,.txt,.jpg,.jpeg,.png,.gif,.mp4,.avi,.mp3,.wav,.xlsx,.xls"
      />

      {/* 下载成功提示 */}
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={4000}
        onClose={() => setSnackbarOpen(false)}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
        sx={{
          '& .MuiSnackbarContent-root': {
            background: 'linear-gradient(45deg, #10B981 30%, #059669 90%)',
            color: '#fff',
            fontWeight: 'bold',
          }
        }}
      >
        <Alert 
          onClose={() => setSnackbarOpen(false)} 
          severity="success" 
          sx={{ width: '100%' }}
        >
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </Container>
  );
}

export default FileManager;