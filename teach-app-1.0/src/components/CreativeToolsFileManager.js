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
  Fab,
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
  
  // 创意相关图标
  Palette,
  Brush,
  CameraAlt,
  MusicNote,
  Code,
  DesignServices,
  Wallpaper,
  Crop,
  FilterVintage,
  GraphicEq,
  Mic,
  Keyboard,
  Movie,
  PhotoCamera,
  VideoCall,
  Create,
  AutoAwesome,
  Sparkles,
  SmartToy,
  Psychology,
  Lightbulb,
  Memory,
  Animation,
  Layers,
  
  // 操作图标
   ContentCut,
   Visibility,
   FileUpload,
   Upload,
   CloudDownload,
   Refresh,
   Close,
   ArrowBack,
   ChevronRight,
   Info,
   ContactMail,
   GroupWork,
   Share as ShareIcon,
  
  // 状态图标
  CheckCircle as SuccessIcon,
  Warning as WarningIcon,
  Error as ErrorIcon,
} from '@mui/icons-material';

import { styled } from '@mui/material/styles';

// 样式化组件
const CreativeFileCard = styled(Card)(({ theme }) => ({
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

const CreativeFolderCard = styled(Card)(({ theme }) => ({
  background: 'rgba(15, 23, 42, 0.95)',
  backdropFilter: 'blur(20px)',
  border: '1px solid rgba(139, 92, 246, 0.2)',
  borderRadius: '16px',
  height: '300px',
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

const CreativeQuickAccessCard = styled(Card)(({ theme }) => ({
  background: 'rgba(15, 23, 42, 0.95)',
  backdropFilter: 'blur(20px)',
  border: '1px solid rgba(139, 92, 246, 0.2)',
  borderRadius: '16px',
  height: '180px',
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

const CreativeGlowButton = styled(Button)(({ theme }) => ({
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

const CreativeActionButton = styled(IconButton)(({ theme }) => ({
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

// 创意项目状态指示器
const CreativeStatusIndicator = ({ status, size = 'medium' }) => {
  const statusConfig = {
    completed: { color: '#10B981', text: '已完成', icon: SuccessIcon },
    inProgress: { color: '#F59E0B', text: '进行中', icon: Sync },
    pending: { color: '#6B7280', text: '待开始', icon: WarningIcon },
    failed: { color: '#EF4444', text: '失败', icon: ErrorIcon },
  };

  const config = statusConfig[status] || statusConfig.pending;
  const IconComponent = config.icon;

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 0.5,
        px: 1,
        py: 0.5,
        borderRadius: '12px',
        background: 'rgba(0, 0, 0, 0.3)',
        border: `1px solid ${config.color}40`,
      }}
    >
      <IconComponent sx={{ color: config.color, fontSize: size === 'small' ? 14 : 16 }} />
      <Typography variant="caption" sx={{ color: config.color, fontWeight: 500 }}>
        {config.text}
      </Typography>
    </Box>
  );
};

// 创意工具文件管理组件
function CreativeToolsFileManager() {
  const [files, setFiles] = useState([]);
  const [folders, setFolders] = useState([]);
  const [currentPath, setCurrentPath] = useState('/创意项目');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'
  const [selectedItems, setSelectedItems] = useState([]);
  const [sortBy, setSortBy] = useState('date');
  const [filterBy, setFilterBy] = useState('all');
  const [menuAnchor, setMenuAnchor] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);

  // 快速访问数据
  const quickAccessFolders = [
    { name: '最近项目', icon: History, color: '#8B5CF6' },
    { name: 'AI作品', icon: AutoAwesome, color: '#06B6D4' },
    { name: '草稿箱', icon: Edit, color: '#10B981' },
    { name: '已完成', icon: CheckCircle, color: '#F59E0B' },
  ];

  // 获取文件类型图标
  const getFileIcon = (fileType) => {
    const iconMap = {
      presentation: VideoLibrary,
      video: VideoFile,
      audio: AudioFile,
      design: Palette,
      document: Description,
      image: Image,
      code: Code,
    };
    return iconMap[fileType] || InsertDriveFile;
  };

  // 渲染文件卡片
  const renderFileCard = (file) => {
    const IconComponent = getFileIcon(file.type);
    
    return (
      <Grid item xs={12} sm={6} md={4} lg={3} key={file.id}>
        <CreativeFileCard>
          <CardContent sx={{ flexGrow: 1 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
              <Typography variant="h4">{file.thumbnail}</Typography>
              <CreativeStatusIndicator status={file.status} size="small" />
            </Box>
            
            <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold', fontSize: '1rem' }}>
              {file.name}
            </Typography>
            
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
              <IconComponent sx={{ color: '#8B5CF6', fontSize: 20 }} />
              <Typography variant="caption" color="text.secondary">
                {file.size}
              </Typography>
            </Box>
            
            <Typography variant="caption" color="text.secondary" sx={{ mb: 2 }}>
              {file.date}
            </Typography>
            
            {file.tool && (
              <Box sx={{ mb: 2 }}>
                <Chip
                  label={`工具: ${file.tool}`}
                  size="small"
                  sx={{
                    background: 'linear-gradient(45deg, rgba(139, 92, 246, 0.1), rgba(6, 182, 212, 0.1))',
                    color: '#8B5CF6',
                    border: '1px solid rgba(139, 92, 246, 0.3)',
                    fontSize: '0.7rem',
                  }}
                />
              </Box>
            )}
            
            {file.progress > 0 && (
              <Box sx={{ mb: 2 }}>
                <Typography variant="caption" color="text.secondary">
                  进度 {file.progress}%
                </Typography>
                <LinearProgress
                  variant="determinate"
                  value={file.progress}
                  sx={{
                    mt: 0.5,
                    '& .MuiLinearProgress-bar': {
                      background: 'linear-gradient(45deg, #8B5CF6, #06B6D4)',
                    },
                  }}
                />
              </Box>
            )}
            
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
              {file.tags.slice(0, 2).map((tag, index) => (
                <Chip
                  key={index}
                  label={tag}
                  size="small"
                  variant="outlined"
                  sx={{ fontSize: '0.7rem', height: '24px' }}
                />
              ))}
              {file.tags.length > 2 && (
                <Chip
                  label={`+${file.tags.length - 2}`}
                  size="small"
                  variant="outlined"
                  sx={{ fontSize: '0.7rem', height: '24px' }}
                />
              )}
            </Box>
          </CardContent>
          
          <CardActions sx={{ justifyContent: 'space-between', px: 2, pb: 2 }}>
            <Box sx={{ display: 'flex', gap: 1 }}>
              <CreativeActionButton size="small">
                {file.starred ? <Star sx={{ color: '#FFD700' }} /> : <StarBorder />}
              </CreativeActionButton>
              <CreativeActionButton 
                size="small"
                onClick={(e) => {
                  setSelectedFile(file);
                  setMenuAnchor(e.currentTarget);
                }}
              >
                <MoreVert />
              </CreativeActionButton>
            </Box>
            
            <CreativeGlowButton size="small">
              打开
            </CreativeGlowButton>
          </CardActions>
        </CreativeFileCard>
      </Grid>
    );
  };

  // 渲染文件夹卡片
  const renderFolderCard = (folder) => {
    const IconComponent = folder.icon;
    
    return (
      <Grid item xs={12} sm={6} md={4} lg={3} key={folder.id}>
        <CreativeFolderCard onClick={() => setCurrentPath(folder.path)}>
          <CardContent sx={{ textAlign: 'center' }}>
            <IconComponent sx={{ fontSize: '3rem', color: folder.color, mb: 2 }} />
            <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
              {folder.name}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ mb: 1 }}>
              {folder.count} 个文件
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {folder.date}
            </Typography>
          </CardContent>
        </CreativeFolderCard>
      </Grid>
    );
  };

  // 渲染快速访问
  const renderQuickAccess = () => (
    <Box sx={{ mb: 4 }}>
      <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
        快速访问
      </Typography>
      <Grid container spacing={2}>
        {quickAccessFolders.map((item, index) => {
          const IconComponent = item.icon;
          return (
            <Grid item xs={6} sm={3} key={index}>
              <CreativeQuickAccessCard>
                <CardContent sx={{ textAlign: 'center' }}>
                  <IconComponent sx={{ fontSize: '2rem', color: item.color, mb: 1 }} />
                  <Typography variant="caption">{item.name}</Typography>
                </CardContent>
              </CreativeQuickAccessCard>
            </Grid>
          );
        })}
      </Grid>
    </Box>
  );

  return (
    <Container maxWidth="xl" sx={{ py: 3 }}>
      {/* 页面标题 */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
          创意工具文件管理
        </Typography>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button
            variant="outlined"
            startIcon={<CreateNewFolder />}
            onClick={() => setCreateDialogOpen(true)}
          >
            新建文件夹
          </Button>
          <CreativeGlowButton startIcon={<CloudUpload />}>
            上传文件
          </CreativeGlowButton>
        </Box>
      </Box>

      {/* 搜索和视图控制 */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Box sx={{ display: 'flex', gap: 2, flexGrow: 1 }}>
          <TextField
            placeholder="搜索创意文件..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            sx={{
              flexGrow: 1,
              '& .MuiOutlinedInput-root': {
                background: 'rgba(15, 23, 42, 0.9)',
                '& fieldset': {
                  borderColor: 'rgba(139, 92, 246, 0.3)',
                },
              },
            }}
            InputProps={{
              startAdornment: <Search sx={{ mr: 1, color: '#8B5CF6' }} />,
            }}
          />
          
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>排序方式</InputLabel>
            <Select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              label="排序方式"
            >
              <MenuItem value="date">按日期</MenuItem>
              <MenuItem value="name">按名称</MenuItem>
              <MenuItem value="size">按大小</MenuItem>
            </Select>
          </FormControl>
          
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>筛选</InputLabel>
            <Select
              value={filterBy}
              onChange={(e) => setFilterBy(e.target.value)}
              label="筛选"
            >
              <MenuItem value="all">全部</MenuItem>
              <MenuItem value="presentation">演示文稿</MenuItem>
              <MenuItem value="video">视频</MenuItem>
              <MenuItem value="audio">音频</MenuItem>
              <MenuItem value="design">设计</MenuItem>
              <MenuItem value="document">文档</MenuItem>
            </Select>
          </FormControl>
        </Box>
        
        <Box sx={{ display: 'flex', gap: 1 }}>
          <CreativeActionButton
            onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
          >
            {viewMode === 'grid' ? <ViewList /> : <ViewModule />}
          </CreativeActionButton>
          <CreativeActionButton>
            <Settings />
          </CreativeActionButton>
        </Box>
      </Box>

      {/* 快速访问 */}
      {renderQuickAccess()}

      {/* 面包屑导航 */}
      <Box sx={{ mb: 3 }}>
        <Breadcrumbs
          sx={{
            '& .MuiBreadcrumbs-separator': {
              color: '#8B5CF6',
            },
          }}
        >
          <Link
            color="inherit"
            onClick={() => setCurrentPath('/创意项目')}
            sx={{ cursor: 'pointer', '&:hover': { color: '#8B5CF6' } }}
          >
            创意项目
          </Link>
          {currentPath !== '/创意项目' && (
            <Typography color="#8B5CF6">{currentPath.split('/').pop()}</Typography>
          )}
        </Breadcrumbs>
      </Box>

      {/* 文件和文件夹展示 */}
      <Box>
        <Grid container spacing={3}>
          {/* 文件夹 */}
          {folders.map(renderFolderCard)}
          {/* 文件 */}
          {files.map(renderFileCard)}
        </Grid>
        
        {/* 空状态提示 */}
        {files.length === 0 && folders.length === 0 && (
          <Grid container spacing={3} justifyContent="center" alignItems="center">
            <Grid item xs={12}>
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  minHeight: '300px',
                  p: 4,
                  border: '2px dashed rgba(139, 92, 246, 0.3)',
                  borderRadius: '16px',
                  background: 'rgba(139, 92, 246, 0.05)',
                }}
              >
                <FolderOpen sx={{ fontSize: '4rem', color: '#8B5CF6', mb: 2 }} />
                <Typography
                  variant="h6"
                  gutterBottom
                  sx={{
                    color: '#8B5CF6',
                    fontWeight: 'bold',
                    mb: 1,
                  }}
                >
                  暂无文件内容
                </Typography>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ mb: 3, textAlign: 'center', maxWidth: '300px' }}
                >
                  当前路径「{currentPath}」中没有文件和文件夹，开始创建您的第一个创意作品吧！
                </Typography>
                <Box sx={{ display: 'flex', gap: 2 }}>
                  <Button
                    variant="outlined"
                    startIcon={<Upload />}
                    sx={{
                      borderColor: '#8B5CF6',
                      color: '#8B5CF6',
                      '&:hover': {
                        background: 'rgba(139, 92, 246, 0.1)',
                        borderColor: '#7C3AED',
                      },
                    }}
                  >
                    上传文件
                  </Button>
                  <CreativeGlowButton
                    startIcon={<CreateNewFolder />}
                    onClick={() => setCreateDialogOpen(true)}
                  >
                    新建文件夹
                  </CreativeGlowButton>
                </Box>
              </Box>
            </Grid>
          </Grid>
        )}
      </Box>

      {/* 上传进度 */}
      {isUploading && (
        <Box sx={{ position: 'fixed', bottom: 24, right: 24, minWidth: 300 }}>
          <Alert
            severity="info"
            action={
              <IconButton
                aria-label="close"
                size="small"
                onClick={() => setIsUploading(false)}
              >
                <Close fontSize="inherit" />
              </IconButton>
            }
          >
            上传进度: {uploadProgress}%
            <LinearProgress
              variant="determinate"
              value={uploadProgress}
              sx={{ mt: 1 }}
            />
          </Alert>
        </Box>
      )}

      {/* 新建文件夹对话框 */}
      <Dialog
        open={createDialogOpen}
        onClose={() => setCreateDialogOpen(false)}
        PaperProps={{
          sx: {
            background: 'rgba(15, 23, 42, 0.95)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(139, 92, 246, 0.2)',
          },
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
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCreateDialogOpen(false)}>取消</Button>
          <CreativeGlowButton onClick={() => {
            // 创建文件夹逻辑
            setCreateDialogOpen(false);
            setNewFolderName('');
          }}>
            创建
          </CreativeGlowButton>
        </DialogActions>
      </Dialog>

      {/* 文件操作菜单 */}
      <Menu
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={() => setMenuAnchor(null)}
        PaperProps={{
          sx: {
            background: 'rgba(15, 23, 42, 0.95)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(139, 92, 246, 0.2)',
          },
        }}
      >
        <MenuItem onClick={() => setMenuAnchor(null)}>
          <Visibility sx={{ mr: 1 }} />
          查看
        </MenuItem>
        <MenuItem onClick={() => setMenuAnchor(null)}>
          <Edit sx={{ mr: 1 }} />
          编辑
        </MenuItem>
        <MenuItem onClick={() => setMenuAnchor(null)}>
          <Download sx={{ mr: 1 }} />
          下载
        </MenuItem>
        <MenuItem onClick={() => setMenuAnchor(null)}>
          <Share sx={{ mr: 1 }} />
          分享
        </MenuItem>
        <Divider />
        <MenuItem onClick={() => setMenuAnchor(null)}>
          <DriveFileMove sx={{ mr: 1 }} />
          移动
        </MenuItem>
        <MenuItem onClick={() => setMenuAnchor(null)}>
          <ContentCopy sx={{ mr: 1 }} />
          复制
        </MenuItem>
        <Divider />
        <MenuItem onClick={() => setMenuAnchor(null)}>
          <Delete sx={{ mr: 1 }} />
          删除
        </MenuItem>
      </Menu>
    </Container>
  );
}

export default CreativeToolsFileManager;