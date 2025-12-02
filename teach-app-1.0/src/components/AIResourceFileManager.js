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
  Tabs,
  Tab,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Badge,
  Tooltip,
  Fade,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Avatar,
  Stack,
  Drawer,
  useTheme,
  alpha,
} from '@mui/material';
import {
  // 基础文件操作图标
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
  Settings,
  Clear,
  ExpandMore,
  History,
  FilterList,
  Sort,
  GridView,
  Dashboard,
  
  // 文件类型图标
  Description,
  VideoLibrary,
  Library,
  Collections,
  Category,
  Assignment,
  Quiz,
  Article,
  PictureAsPdf as PdfIcon,
  TableChart,
  AudioFile as AudioIcon,
  InsertDriveFile as FileIcon,
  
  // AI相关图标
  Psychology,
  AutoAwesome,
  SmartToy,
  Lightbulb,
  Memory,
  Cached,
  Science,
  People,
  
  // 操作图标
  ContentCut,
  Visibility,
  FileUpload,
  CloudDownload,
  Refresh,
  Close,
  ArrowBack,
  ChevronRight,
  Info,
  ContactMail,
  GroupWork,
  Share as ShareIcon,
} from '@mui/icons-material';

import { styled } from '@mui/material/styles';

const StyledPaper = styled(Paper)(({ theme }) => ({
  background: 'rgba(15, 23, 42, 0.9)',
  backdropFilter: 'blur(20px)',
  border: '1px solid rgba(139, 92, 246, 0.2)',
  borderRadius: '16px',
  padding: '20px',
  margin: '10px 0',
}));

const FileCard = styled(Card)(({ theme }) => ({
  background: 'rgba(15, 23, 42, 0.95)',
  backdropFilter: 'blur(20px)',
  border: '1px solid rgba(139, 92, 246, 0.2)',
  borderRadius: '16px',
  height: '320px',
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

const FolderCard = styled(Card)(({ theme }) => ({
  background: 'rgba(15, 23, 42, 0.95)',
  backdropFilter: 'blur(20px)',
  border: '1px solid rgba(139, 92, 246, 0.2)',
  borderRadius: '16px',
  height: '320px',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
  alignItems: 'center',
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

const GradientText = styled(Typography)(({ theme }) => ({
  background: 'linear-gradient(45deg, #8B5CF6 30%, #06B6D4 90%)',
  WebkitBackgroundClip: 'text',
  WebkitTextFillColor: 'transparent',
  fontWeight: 'bold',
}));

// 获取文件类型图标
const getFileIcon = (type) => {
  const iconMap = {
    pdf: PdfIcon,
    doc: Description,
    docx: Description,
    xls: TableChart,
    xlsx: TableChart,
    ppt: PictureAsPdf,
    pptx: PictureAsPdf,
    jpg: Image,
    jpeg: Image,
    png: Image,
    gif: Image,
    mp4: VideoLibrary,
    avi: VideoLibrary,
    mov: VideoLibrary,
    mp3: AudioIcon,
    wav: AudioIcon,
    zip: Archive,
    rar: Archive,
    default: FileIcon,
  };
  
  return iconMap[type.toLowerCase()] || iconMap.default;
};

// 获取文件类型颜色
const getFileColor = (type) => {
  const colorMap = {
    pdf: '#EF4444',
    doc: '#06B6D4',
    docx: '#06B6D4',
    xls: '#10B981',
    xlsx: '#10B981',
    ppt: '#F59E0B',
    pptx: '#F59E0B',
    jpg: '#8B5CF6',
    jpeg: '#8B5CF6',
    png: '#8B5CF6',
    gif: '#8B5CF6',
    mp4: '#EC4899',
    avi: '#EC4899',
    mov: '#EC4899',
    mp3: '#14B8A6',
    wav: '#14B8A6',
    zip: '#6B7280',
    rar: '#6B7280',
    default: '#6B7280',
  };
  
  return colorMap[type.toLowerCase()] || colorMap.default;
};

// 模拟文件数据
const mockFileData = {
  folders: [
    {
      id: 'folder1',
      name: 'AI教案库',
      path: '/AI教案库',
      type: 'folder',
      itemCount: 45,
      lastModified: '2024-01-15',
      size: '0 B',
      starred: false,
      description: '包含各类AI生成的教案文件',
      icon: School,
      color: '#8B5CF6',
    },
    {
      id: 'folder2',
      name: '智能题库',
      path: '/智能题库',
      type: 'folder',
      itemCount: 128,
      lastModified: '2024-01-14',
      size: '0 B',
      starred: true,
      description: 'AI标注和分类的题目集合',
      icon: Psychology,
      color: '#06B6D4',
    },
    {
      id: 'folder3',
      name: '多媒体资源',
      path: '/多媒体资源',
      type: 'folder',
      itemCount: 67,
      lastModified: '2024-01-13',
      size: '0 B',
      starred: false,
      description: '教学视频、音频等媒体文件',
      icon: VideoLibrary,
      color: '#10B981',
    },
    {
      id: 'folder4',
      name: '学习分析报告',
      path: '/学习分析报告',
      type: 'folder',
      itemCount: 23,
      lastModified: '2024-01-12',
      size: '0 B',
      starred: false,
      description: 'AI生成的学习数据分析报告',
      icon: Analytics,
      color: '#F59E0B',
    },
  ],
  files: [
    {
      id: 'file1',
      name: '高中数学教案_函数专题.pdf',
      path: '/AI教案库/高中数学教案_函数专题.pdf',
      type: 'pdf',
      size: '2.3 MB',
      lastModified: '2024-01-15',
      uploadedBy: '张老师',
      starred: true,
      description: 'AI生成的函数专题教案，包含详细教学设计和练习题',
      icon: PdfIcon,
      color: '#EF4444',
      tags: ['教案', '数学', '函数', 'AI生成'],
      downloadCount: 89,
      preview: true,
    },
    {
      id: 'file2',
      name: '智能题库_英语阅读理解.xlsx',
      path: '/智能题库/智能题库_英语阅读理解.xlsx',
      type: 'xlsx',
      size: '5.7 MB',
      lastModified: '2024-01-14',
      uploadedBy: '李老师',
      starred: false,
      description: 'AI自动分类标注的英语阅读理解题目库',
      icon: TableChart,
      color: '#10B981',
      tags: ['题库', '英语', '阅读理解', '智能标注'],
      downloadCount: 156,
      preview: true,
    },
    {
      id: 'file3',
      name: 'AI辅助教学视频_化学实验.mp4',
      path: '/多媒体资源/AI辅助教学视频_化学实验.mp4',
      type: 'mp4',
      size: '125.6 MB',
      lastModified: '2024-01-13',
      uploadedBy: '王老师',
      starred: true,
      description: 'AI生成的化学实验教学视频，包含虚拟实验演示',
      icon: VideoLibrary,
      color: '#EC4899',
      tags: ['视频', '化学', '实验', 'AI生成'],
      downloadCount: 67,
      preview: false,
    },
    {
      id: 'file4',
      name: '学习行为分析报告_2024年1月.pdf',
      path: '/学习分析报告/学习行为分析报告_2024年1月.pdf',
      type: 'pdf',
      size: '8.2 MB',
      lastModified: '2024-01-12',
      uploadedBy: '系统自动',
      starred: false,
      description: 'AI分析的学生学习行为报告，包含详细数据可视化',
      icon: Analytics,
      color: '#F59E0B',
      tags: ['分析报告', '学习行为', '数据可视化', 'AI分析'],
      downloadCount: 234,
      preview: true,
    },
    {
      id: 'file5',
      name: '智能作文评分系统.docx',
      path: '/AI教案库/智能作文评分系统.docx',
      type: 'docx',
      size: '1.8 MB',
      lastModified: '2024-01-11',
      uploadedBy: '赵老师',
      starred: true,
      description: '基于AI的作文自动评分系统设计方案',
      icon: Description,
      color: '#06B6D4',
      tags: ['AI系统', '作文评分', '自动化', '设计方案'],
      downloadCount: 145,
      preview: false,
    },
  ],
};

const AIResourceFileManager = () => {
  const theme = useTheme();
  const fileInputRef = useRef(null);
  
  // 视图状态
  const [viewMode, setViewMode] = useState('grid'); // grid or list
  const [currentPath, setCurrentPath] = useState(['AI资源库']);
  const [selectedItems, setSelectedItems] = useState([]);
  const [activeContextMenu, setActiveContextMenu] = useState(null);
  const [selectedItemForMenu, setSelectedItemForMenu] = useState(null);
  
  // 搜索和筛选
  const [searchQuery, setSearchQuery] = useState('');
  const [fileTypeFilter, setFileTypeFilter] = useState('all');
  const [sortBy, setSortBy] = useState('name'); // name, size, date, type
  const [sortOrder, setSortOrder] = useState('asc'); // asc or desc
  const [showStarredOnly, setShowStarredOnly] = useState(false);
  
  // 对话框状态
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [newFolderDialogOpen, setNewFolderDialogOpen] = useState(false);
  const [renameDialogOpen, setRenameDialogOpen] = useState(false);
  const [propertiesDialogOpen, setPropertiesDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [shareDialogOpen, setShareDialogOpen] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [itemToRename, setItemToRename] = useState('');
  const [itemToDelete, setItemToDelete] = useState(null);
  const [itemToProperties, setItemToProperties] = useState(null);

  // 面包屑导航处理
  const handleBreadcrumbClick = (index) => {
    const newPath = currentPath.slice(0, index + 1);
    setCurrentPath(newPath);
  };

  // 文件选择处理
  const handleItemSelect = (item, event) => {
    if (event.ctrlKey || event.metaKey) {
      // 多选
      setSelectedItems(prev => 
        prev.includes(item.id) 
          ? prev.filter(id => id !== item.id)
          : [...prev, item.id]
      );
    } else if (event.shiftKey && selectedItems.length > 0) {
      // 范围选择（简化处理）
      const lastSelectedIndex = [...mockFileData.files, ...mockFileData.folders]
        .findIndex(f => f.id === selectedItems[selectedItems.length - 1]);
      const currentIndex = [...mockFileData.files, ...mockFileData.folders]
        .findIndex(f => f.id === item.id);
      const start = Math.min(lastSelectedIndex, currentIndex);
      const end = Math.max(lastSelectedIndex, currentIndex);
      const rangeItems = [...mockFileData.files, ...mockFileData.folders]
        .slice(start, end + 1)
        .map(f => f.id);
      setSelectedItems(rangeItems);
    } else {
      // 单选
      setSelectedItems([item.id]);
    }
  };

  // 右键菜单处理
  const handleContextMenu = (event, item) => {
    event.preventDefault();
    setActiveContextMenu(event.currentTarget);
    setSelectedItemForMenu(item);
    if (!selectedItems.includes(item.id)) {
      setSelectedItems([item.id]);
    }
  };

  // 文件操作处理
  const handleDownload = (item) => {
    console.log('Downloading:', item.name);
    setActiveContextMenu(null);
  };

  const handleShare = (item) => {
    setShareDialogOpen(true);
    setActiveContextMenu(null);
  };

  const handleStar = (item) => {
    console.log('Toggling star for:', item.name);
    setActiveContextMenu(null);
  };

  const handleDelete = (item) => {
    setItemToDelete(item);
    setDeleteDialogOpen(true);
    setActiveContextMenu(null);
  };

  const handleRename = (item) => {
    setItemToRename(item.name);
    setSelectedItemForMenu(item);
    setRenameDialogOpen(true);
    setActiveContextMenu(null);
  };

  const handleProperties = (item) => {
    setItemToProperties(item);
    setPropertiesDialogOpen(true);
    setActiveContextMenu(null);
  };

  // 文件夹双击处理
  const handleFolderDoubleClick = (folder) => {
    setCurrentPath([...currentPath, folder.name]);
  };

  // 上传处理
  const handleUpload = () => {
    setIsUploading(true);
    setUploadProgress(0);
    
    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsUploading(false);
          setUploadDialogOpen(false);
          return 100;
        }
        return prev + 15;
      });
    }, 300);
  };

  // 创建文件夹
  const handleCreateFolder = () => {
    console.log('Creating folder:', newFolderName);
    setNewFolderName('');
    setNewFolderDialogOpen(false);
  };

  // 重命名
  const handleRenameConfirm = () => {
    console.log('Renaming to:', itemToRename);
    setRenameDialogOpen(false);
  };

  // 确认删除
  const handleDeleteConfirm = () => {
    console.log('Deleting:', itemToDelete?.name);
    setDeleteDialogOpen(false);
    setItemToDelete(null);
  };

  // 筛选和排序文件
  const getFilteredAndSortedItems = () => {
    let allItems = [...mockFileData.folders, ...mockFileData.files];
    
    // 搜索筛选
    if (searchQuery) {
      allItems = allItems.filter(item =>
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (item.description && item.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (item.tags && item.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase())))
      );
    }
    
    // 文件类型筛选
    if (fileTypeFilter !== 'all') {
      allItems = allItems.filter(item => 
        item.type === fileTypeFilter || 
        (item.type === 'folder' && fileTypeFilter === 'folder')
      );
    }
    
    // 收藏筛选
    if (showStarredOnly) {
      allItems = allItems.filter(item => item.starred);
    }
    
    // 排序
    allItems.sort((a, b) => {
      let aValue, bValue;
      
      switch (sortBy) {
        case 'name':
          aValue = a.name.toLowerCase();
          bValue = b.name.toLowerCase();
          break;
        case 'size':
          aValue = parseFloat(a.size.replace(/[^\d.]/g, '')) || 0;
          bValue = parseFloat(b.size.replace(/[^\d.]/g, '')) || 0;
          break;
        case 'date':
          aValue = new Date(a.lastModified);
          bValue = new Date(b.lastModified);
          break;
        case 'type':
          aValue = a.type;
          bValue = b.type;
          break;
        default:
          aValue = a.name.toLowerCase();
          bValue = b.name.toLowerCase();
      }
      
      if (sortOrder === 'asc') {
        return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
      } else {
        return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
      }
    });
    
    return allItems;
  };

  const filteredItems = getFilteredAndSortedItems();

  const TabPanel = ({ children, value, index }) => (
    <div role="tabpanel" hidden={value !== index}>
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      {/* 页面标题栏 */}
      <StyledPaper>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
          <Typography variant="h4">
            <GradientText>AI资源文件管理</GradientText>
          </Typography>
          <Box sx={{ display: 'flex', gap: 2 }}>
            <GlowButton 
              startIcon={<CreateNewFolder />} 
              onClick={() => setNewFolderDialogOpen(true)}
            >
              新建文件夹
            </GlowButton>
            <GlowButton 
              startIcon={<CloudUpload />} 
              onClick={() => setUploadDialogOpen(true)}
            >
              上传文件
            </GlowButton>
          </Box>
        </Box>
        
        {/* 面包屑导航 */}
        <Breadcrumbs sx={{ mb: 2 }} separator={<NavigateNext fontSize="small" />}>
          {currentPath.map((path, index) => (
            <Link
              key={index}
              color={index === currentPath.length - 1 ? 'primary' : 'inherit'}
              onClick={() => handleBreadcrumbClick(index)}
              sx={{ 
                cursor: 'pointer',
                textDecoration: index === currentPath.length - 1 ? 'none' : 'underline'
              }}
            >
              {path}
            </Link>
          ))}
        </Breadcrumbs>

        {/* 工具栏 */}
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
          {/* 搜索框 */}
          <TextField
            size="small"
            placeholder="搜索文件..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            InputProps={{
              startAdornment: <Search sx={{ mr: 1, color: '#8B5CF6' }} />,
              endAdornment: searchQuery && (
                <Clear 
                  sx={{ cursor: 'pointer', color: '#6B7280' }} 
                  onClick={() => setSearchQuery('')}
                />
              ),
            }}
            sx={{ minWidth: 250 }}
          />
          
          {/* 文件类型筛选 */}
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>文件类型</InputLabel>
            <Select
              value={fileTypeFilter}
              onChange={(e) => setFileTypeFilter(e.target.value)}
              label="文件类型"
            >
              <MenuItem value="all">全部</MenuItem>
              <MenuItem value="folder">文件夹</MenuItem>
              <MenuItem value="pdf">PDF</MenuItem>
              <MenuItem value="docx">文档</MenuItem>
              <MenuItem value="xlsx">表格</MenuItem>
              <MenuItem value="pptx">演示文稿</MenuItem>
              <MenuItem value="mp4">视频</MenuItem>
              <MenuItem value="mp3">音频</MenuItem>
              <MenuItem value="zip">压缩包</MenuItem>
            </Select>
          </FormControl>
          
          {/* 排序 */}
          <FormControl size="small" sx={{ minWidth: 100 }}>
            <InputLabel>排序方式</InputLabel>
            <Select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              label="排序方式"
            >
              <MenuItem value="name">名称</MenuItem>
              <MenuItem value="size">大小</MenuItem>
              <MenuItem value="date">日期</MenuItem>
              <MenuItem value="type">类型</MenuItem>
            </Select>
          </FormControl>
          
          {/* 排序顺序 */}
          <FormControl size="small" sx={{ minWidth: 80 }}>
            <Select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
            >
              <MenuItem value="asc">升序</MenuItem>
              <MenuItem value="desc">降序</MenuItem>
            </Select>
          </FormControl>
          
          {/* 收藏筛选 */}
          <FormControlLabel
            control={
              <Switch 
                size="small"
                checked={showStarredOnly}
                onChange={(e) => setShowStarredOnly(e.target.checked)}
                color="primary"
              />
            }
            label="仅显示收藏"
          />
          
          {/* 视图切换 */}
          <Box sx={{ display: 'flex', gap: 1, ml: 'auto' }}>
            <ActionButton 
              onClick={() => setViewMode('grid')}
              sx={{ 
                background: viewMode === 'grid' ? 'rgba(139, 92, 246, 0.2)' : 'rgba(139, 92, 246, 0.1)'
              }}
            >
              <GridView />
            </ActionButton>
            <ActionButton 
              onClick={() => setViewMode('list')}
              sx={{ 
                background: viewMode === 'list' ? 'rgba(139, 92, 246, 0.2)' : 'rgba(139, 92, 246, 0.1)'
              }}
            >
              <ViewList />
            </ActionButton>
          </Box>
        </Box>
      </StyledPaper>

      {/* 文件/文件夹显示区域 */}
      <StyledPaper>
        <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <FolderOpen sx={{ color: '#8B5CF6' }} />
          当前目录 ({filteredItems.length} 个项目)
        </Typography>
        
        {viewMode === 'grid' ? (
          // 网格视图
          <Grid container spacing={3}>
            {filteredItems.map((item) => (
              <Grid item xs={12} sm={6} md={4} lg={3} key={item.id}>
                {item.type === 'folder' ? (
                  <FolderCard 
                    onClick={() => handleFolderDoubleClick(item)}
                    onContextMenu={(e) => handleContextMenu(e, item)}
                    onClick={(e) => handleItemSelect(item, e)}
                    sx={{ 
                      border: selectedItems.includes(item.id) ? '2px solid #8B5CF6' : '1px solid rgba(139, 92, 246, 0.2)',
                      background: selectedItems.includes(item.id) ? 'rgba(139, 92, 246, 0.1)' : 'rgba(15, 23, 42, 0.95)'
                    }}
                  >
                    <CardContent sx={{ textAlign: 'center', flexGrow: 1 }}>
                      <item.icon sx={{ fontSize: 64, color: item.color, mb: 2 }} />
                      <Typography variant="subtitle1" fontWeight="bold" noWrap>
                        {item.name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" sx={{ mt: 1 }}>
                        {item.itemCount} 个项目
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        修改于 {item.lastModified}
                      </Typography>
                    </CardContent>
                  </FolderCard>
                ) : (
                  <FileCard 
                    onContextMenu={(e) => handleContextMenu(e, item)}
                    onClick={(e) => handleItemSelect(item, e)}
                    sx={{ 
                      border: selectedItems.includes(item.id) ? '2px solid #8B5CF6' : '1px solid rgba(139, 92, 246, 0.2)',
                      background: selectedItems.includes(item.id) ? 'rgba(139, 92, 246, 0.1)' : 'rgba(15, 23, 42, 0.95)'
                    }}
                  >
                    <CardContent sx={{ flexGrow: 1 }}>
                      <Box sx={{ display: 'flex', alignItems: 'flex-start', mb: 2 }}>
                        {React.createElement(getFileIcon(item.type), { sx: { fontSize: 48, color: getFileColor(item.type), mr: 2 } })}
                        <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                          <Typography variant="subtitle1" fontWeight="bold" noWrap>
                            {item.name}
                          </Typography>
                          <Box sx={{ display: 'flex', gap: 0.5, mt: 0.5 }}>
                            {item.starred && <Star sx={{ fontSize: 16, color: '#F59E0B' }} />}
                            {item.tags && item.tags.slice(0, 2).map((tag, index) => (
                              <Chip key={index} label={tag} size="small" variant="outlined" />
                            ))}
                          </Box>
                        </Box>
                      </Box>
                      
                      <Typography variant="body2" color="text.secondary" sx={{ 
                        height: 60, 
                        overflow: 'hidden',
                        display: '-webkit-box',
                        WebkitLineClamp: 3,
                        WebkitBoxOrient: 'vertical',
                        mb: 2
                      }}>
                        {item.description}
                      </Typography>
                      
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography variant="caption" color="text.secondary">
                          {item.size}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {item.downloadCount} 下载
                        </Typography>
                      </Box>
                    </CardContent>
                  </FileCard>
                )}
              </Grid>
            ))}
          </Grid>
        ) : (
          // 列表视图
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>名称</TableCell>
                  <TableCell>大小</TableCell>
                  <TableCell>修改日期</TableCell>
                  <TableCell>上传者</TableCell>
                  <TableCell>操作</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredItems.map((item) => (
                  <TableRow 
                    key={item.id}
                    hover
                    selected={selectedItems.includes(item.id)}
                    onContextMenu={(e) => handleContextMenu(e, item)}
                    onClick={(e) => handleItemSelect(item, e)}
                    sx={{ cursor: 'pointer' }}
                  >
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        {item.type === 'folder' ? (
                          <item.icon sx={{ mr: 2, color: item.color }} />
                        ) : (
                          React.createElement(getFileIcon(item.type), { sx: { mr: 2, color: getFileColor(item.type) } })
                        )}
                        <Box>
                          <Typography variant="subtitle2" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            {item.name}
                            {item.starred && <Star sx={{ fontSize: 16, color: '#F59E0B' }} />}
                          </Typography>
                          {item.description && (
                            <Typography variant="caption" color="text.secondary">
                              {item.description}
                            </Typography>
                          )}
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell>{item.size}</TableCell>
                    <TableCell>{item.lastModified}</TableCell>
                    <TableCell>{item.uploadedBy || '系统'}</TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', gap: 1 }}>
                        <ActionButton size="small" onClick={() => handleDownload(item)}>
                          <Download />
                        </ActionButton>
                        <ActionButton size="small" onClick={() => handleStar(item)}>
                          {item.starred ? <Star /> : <StarBorder />}
                        </ActionButton>
                        <ActionButton size="small">
                          <MoreVert />
                        </ActionButton>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </StyledPaper>

      {/* 右键菜单 */}
      <Menu
        anchorEl={activeContextMenu}
        open={Boolean(activeContextMenu)}
        onClose={() => setActiveContextMenu(null)}
        PaperProps={{
          sx: {
            background: 'rgba(15, 23, 42, 0.95)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(139, 92, 246, 0.3)',
          }
        }}
      >
        {selectedItemForMenu?.type === 'folder' ? (
          <>
            <MenuItem onClick={() => handleFolderDoubleClick(selectedItemForMenu)}>
              <FolderOpen sx={{ mr: 2 }} />
              打开
            </MenuItem>
            <MenuItem onClick={() => handleRename(selectedItemForMenu)}>
              <Edit sx={{ mr: 2 }} />
              重命名
            </MenuItem>
            <MenuItem onClick={() => handleDelete(selectedItemForMenu)}>
              <Delete sx={{ mr: 2 }} />
              删除
            </MenuItem>
          </>
        ) : (
          <>
            <MenuItem onClick={() => handleDownload(selectedItemForMenu)}>
              <Download sx={{ mr: 2 }} />
              下载
            </MenuItem>
            <MenuItem onClick={() => handleShare(selectedItemForMenu)}>
              <Share sx={{ mr: 2 }} />
              分享
            </MenuItem>
            <MenuItem onClick={() => handleStar(selectedItemForMenu)}>
              <Star sx={{ mr: 2 }} />
              {selectedItemForMenu?.starred ? '取消收藏' : '收藏'}
            </MenuItem>
            <MenuItem onClick={() => handleRename(selectedItemForMenu)}>
              <Edit sx={{ mr: 2 }} />
              重命名
            </MenuItem>
            <MenuItem onClick={() => handleProperties(selectedItemForMenu)}>
              <Info sx={{ mr: 2 }} />
              属性
            </MenuItem>
            <MenuItem onClick={() => handleDelete(selectedItemForMenu)}>
              <Delete sx={{ mr: 2 }} />
              删除
            </MenuItem>
          </>
        )}
      </Menu>

      {/* 上传对话框 */}
      <Dialog open={uploadDialogOpen} onClose={() => setUploadDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>上传文件</DialogTitle>
        <DialogContent>
          <Box sx={{ textAlign: 'center', py: 3 }}>
            <CloudUpload sx={{ fontSize: 64, color: '#8B5CF6', mb: 2 }} />
            <Typography variant="h6" gutterBottom>拖拽文件到此处或点击上传</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              支持文件类型: PDF, DOC, PPT, MP4, MP3, ZIP 等
            </Typography>
            
            <input
              type="file"
              multiple
              style={{ display: 'none' }}
              ref={fileInputRef}
            />
            <GlowButton 
              component="span" 
              startIcon={<CloudUpload />}
              onClick={() => fileInputRef.current?.click()}
            >
              选择文件
            </GlowButton>
          </Box>
          
          {isUploading && (
            <Box sx={{ mt: 2 }}>
              <Typography variant="body2" gutterBottom>上传进度</Typography>
              <LinearProgress variant="determinate" value={uploadProgress} />
              <Typography variant="caption" color="text.secondary">
                {uploadProgress}%
              </Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setUploadDialogOpen(false)}>取消</Button>
          <Button onClick={handleUpload} variant="contained" disabled={isUploading}>
            {isUploading ? '上传中...' : '开始上传'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* 新建文件夹对话框 */}
      <Dialog open={newFolderDialogOpen} onClose={() => setNewFolderDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>新建文件夹</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            fullWidth
            label="文件夹名称"
            value={newFolderName}
            onChange={(e) => setNewFolderName(e.target.value)}
            placeholder="请输入文件夹名称"
            sx={{ mt: 1 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setNewFolderDialogOpen(false)}>取消</Button>
          <Button 
            onClick={handleCreateFolder} 
            variant="contained" 
            disabled={!newFolderName.trim()}
          >
            创建
          </Button>
        </DialogActions>
      </Dialog>

      {/* 重命名对话框 */}
      <Dialog open={renameDialogOpen} onClose={() => setRenameDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>重命名</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            fullWidth
            label="新名称"
            value={itemToRename}
            onChange={(e) => setItemToRename(e.target.value)}
            sx={{ mt: 1 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setRenameDialogOpen(false)}>取消</Button>
          <Button 
            onClick={handleRenameConfirm} 
            variant="contained" 
            disabled={!itemToRename.trim()}
          >
            确定
          </Button>
        </DialogActions>
      </Dialog>

      {/* 删除确认对话框 */}
      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>确认删除</DialogTitle>
        <DialogContent>
          <Typography>
            确定要删除 "{itemToDelete?.name}" 吗？此操作无法撤销。
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>取消</Button>
          <Button onClick={handleDeleteConfirm} color="error" variant="contained">
            删除
          </Button>
        </DialogActions>
      </Dialog>

      {/* 属性对话框 */}
      <Dialog open={propertiesDialogOpen} onClose={() => setPropertiesDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>文件属性</DialogTitle>
        <DialogContent>
          {itemToProperties && (
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <Typography variant="h6" gutterBottom>
                  {itemToProperties.name}
                </Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="subtitle2" color="text.secondary">类型</Typography>
                <Typography variant="body1">{itemToProperties.type}</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="subtitle2" color="text.secondary">大小</Typography>
                <Typography variant="body1">{itemToProperties.size}</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="subtitle2" color="text.secondary">修改日期</Typography>
                <Typography variant="body1">{itemToProperties.lastModified}</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="subtitle2" color="text.secondary">上传者</Typography>
                <Typography variant="body1">{itemToProperties.uploadedBy || '系统'}</Typography>
              </Grid>
              {itemToProperties.description && (
                <Grid item xs={12}>
                  <Typography variant="subtitle2" color="text.secondary">描述</Typography>
                  <Typography variant="body1">{itemToProperties.description}</Typography>
                </Grid>
              )}
              {itemToProperties.tags && (
                <Grid item xs={12}>
                  <Typography variant="subtitle2" color="text.secondary">标签</Typography>
                  <Box sx={{ mt: 1 }}>
                    {itemToProperties.tags.map((tag, index) => (
                      <Chip key={index} label={tag} sx={{ mr: 1, mb: 1 }} />
                    ))}
                  </Box>
                </Grid>
              )}
            </Grid>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPropertiesDialogOpen(false)}>关闭</Button>
        </DialogActions>
      </Dialog>

      {/* 分享对话框 */}
      <Dialog open={shareDialogOpen} onClose={() => setShareDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>分享文件</DialogTitle>
        <DialogContent>
          <Typography gutterBottom>选择分享方式:</Typography>
          <List>
            <ListItem button>
              <ListItemIcon><Link /></ListItemIcon>
              <ListItemText primary="生成分享链接" />
            </ListItem>
            <ListItem button>
              <ListItemIcon><ContactMail /></ListItemIcon>
              <ListItemText primary="通过邮件分享" />
            </ListItem>
            <ListItem button>
              <ListItemIcon><GroupWork /></ListItemIcon>
              <ListItemText primary="分享给团队成员" />
            </ListItem>
          </List>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShareDialogOpen(false)}>取消</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default AIResourceFileManager;