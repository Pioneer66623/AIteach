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
} from '@mui/material';
import {
  // 基础图标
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
  
  // AI相关图标
  AutoAwesome,
  SmartToy,
  Lightbulb,
  Psychology,
  Memory,
  Cached,
  Science,
  People,
  
  // 资源类型图标
  Assignment,
  Quiz,
  Article,
  VideoLibrary,
  Library,
  Collections,
  Category,
  FilterList,
  Sort,
  GridView,
  History,
  Share as ShareIcon,
  Settings,
  Clear,
  ExpandMore,
  Dashboard,
  Apps,
  Dashboard as DashboardIcon,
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

const ResourceCard = styled(Card)(({ theme }) => ({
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

const CategoryCard = styled(Card)(({ theme }) => ({
  background: 'rgba(15, 23, 42, 0.95)',
  backdropFilter: 'blur(20px)',
  border: '1px solid rgba(139, 92, 246, 0.2)',
  borderRadius: '16px',
  height: '160px',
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
    background: 'linear-gradient(90deg, #8B5CF6, #06B6D4)',
    opacity: 0,
    transition: 'opacity 0.3s ease',
  },
  '&:hover': {
    transform: 'translateY(-4px) scale(1.05)',
    boxShadow: '0 12px 24px rgba(139, 92, 246, 0.25)',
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

// 模拟AI资源数据
const mockResources = [
  {
    id: 1,
    title: 'AI智能教案生成器',
    description: '基于深度学习的个性化教案自动生成系统',
    category: '智能工具',
    type: 'tool',
    aiLevel: 'advanced',
    rating: 4.9,
    downloads: 1250,
    tags: ['教案', 'AI生成', '个性化', '智能'],
    preview: true,
    icon: Psychology,
    color: '#8B5CF6',
  },
  {
    id: 2,
    title: '智能题库管理系统',
    description: '支持智能分类、自动标注的题库资源平台',
    category: '资源管理',
    type: 'platform',
    aiLevel: 'intermediate',
    rating: 4.7,
    downloads: 890,
    tags: ['题库', '智能分类', '自动标注'],
    preview: true,
    icon: SmartToy,
    color: '#06B6D4',
  },
  {
    id: 3,
    title: 'AI学习分析引擎',
    description: '实时分析学生学习行为，提供个性化建议',
    category: '数据分析',
    type: 'analytics',
    aiLevel: 'advanced',
    rating: 4.8,
    downloads: 654,
    tags: ['学习分析', '行为识别', '个性化建议'],
    preview: false,
    icon: Memory,
    color: '#10B981',
  },
  {
    id: 4,
    title: '智能语音识别助手',
    description: '支持多语言语音转文字，智能课堂互动',
    category: '交互工具',
    type: 'speech',
    aiLevel: 'intermediate',
    rating: 4.6,
    downloads: 432,
    tags: ['语音识别', '多语言', '课堂互动'],
    preview: true,
    icon: People,
    color: '#F59E0B',
  },
  {
    id: 5,
    title: 'AI视频内容生成',
    description: '自动生成教学视频，智能剪辑和配音',
    category: '多媒体',
    type: 'video',
    aiLevel: 'basic',
    rating: 4.5,
    downloads: 321,
    tags: ['视频生成', '智能剪辑', '自动配音'],
    preview: false,
    icon: VideoLibrary,
    color: '#EF4444',
  },
];

// 模拟资源分类数据
const resourceCategories = [
  { 
    id: 1, 
    name: '智能工具', 
    icon: SmartToy, 
    count: 156, 
    color: '#8B5CF6',
    description: 'AI驱动的教学工具和应用'
  },
  { 
    id: 2, 
    name: '资源管理', 
    icon: Archive, 
    count: 89, 
    color: '#06B6D4',
    description: '智能资源分类和存储系统'
  },
  { 
    id: 3, 
    name: '数据分析', 
    icon: Analytics, 
    count: 67, 
    color: '#10B981',
    description: '学习数据分析和可视化'
  },
  { 
    id: 4, 
    name: '交互工具', 
    icon: People, 
    count: 134, 
    color: '#F59E0B',
    description: '增强师生互动的AI工具'
  },
  { 
    id: 5, 
    name: '多媒体', 
    icon: VideoLibrary, 
    count: 98, 
    color: '#EF4444',
    description: '智能媒体内容生成和管理'
  },
  { 
    id: 6, 
    name: '自动化工具', 
    icon: Cached, 
    count: 76, 
    color: '#8B5CF6',
    description: '教学流程自动化解决方案'
  },
];

const AIResourceLibrary = () => {
  const [viewMode, setViewMode] = useState('grid'); // grid or list
  const [activeTab, setActiveTab] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [aiLevelFilter, setAiLevelFilter] = useState('all');
  const [starredOnly, setStarredOnly] = useState(false);
  const [selectedResource, setSelectedResource] = useState(null);
  const [resourceDialogOpen, setResourceDialogOpen] = useState(false);
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);

  const handleCategorySelect = (categoryId) => {
    setSelectedCategory(categoryId === 'all' ? 'all' : categoryId.toString());
  };

  const handleResourceClick = (resource) => {
    setSelectedResource(resource);
    setResourceDialogOpen(true);
  };

  const handleUpload = () => {
    setIsUploading(true);
    setUploadProgress(0);
    
    // 模拟上传进度
    const interval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsUploading(false);
          setUploadDialogOpen(false);
          return 100;
        }
        return prev + 10;
      });
    }, 200);
  };

  const filteredResources = mockResources.filter(resource => {
    const matchesSearch = resource.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         resource.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         resource.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesCategory = selectedCategory === 'all' || 
                           resource.category === resourceCategories.find(c => c.id.toString() === selectedCategory)?.name;
    
    const matchesAiLevel = aiLevelFilter === 'all' || resource.aiLevel === aiLevelFilter;
    
    return matchesSearch && matchesCategory && matchesAiLevel;
  });

  const TabPanel = ({ children, value, index }) => (
    <div role="tabpanel" hidden={value !== index}>
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      {/* 页面标题和统计 */}
      <StyledPaper>
        <Grid container spacing={3} alignItems="center">
          <Grid item xs={12} md={8}>
            <Typography variant="h3" gutterBottom>
              <GradientText>AI资源库</GradientText>
            </Typography>
            <Typography variant="h6" color="text.secondary" sx={{ mb: 2 }}>
              发现和使用最前沿的AI教学工具和资源
            </Typography>
            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
              <Chip label={`${mockResources.length} 个资源`} color="primary" variant="outlined" />
              <Chip label={`${resourceCategories.length} 个分类`} color="secondary" variant="outlined" />
              <Chip label="智能推荐" color="success" variant="outlined" />
            </Box>
          </Grid>
          <Grid item xs={12} md={4}>
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
              <GlowButton 
                startIcon={<CloudUpload />} 
                onClick={() => setUploadDialogOpen(true)}
              >
                上传资源
              </GlowButton>
              <ActionButton>
                <Settings />
              </ActionButton>
            </Box>
          </Grid>
        </Grid>
      </StyledPaper>

      {/* 分类导航 */}
      <StyledPaper>
        <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Category sx={{ color: '#8B5CF6' }} />
          资源分类
        </Typography>
        <Grid container spacing={2} sx={{ mt: 1 }}>
          <Grid item xs={6} sm={4} md={2}>
            <CategoryCard 
              onClick={() => handleCategorySelect('all')}
              sx={{ 
                border: selectedCategory === 'all' ? '2px solid #8B5CF6' : '1px solid rgba(139, 92, 246, 0.2)',
                background: selectedCategory === 'all' ? 'rgba(139, 92, 246, 0.1)' : 'rgba(15, 23, 42, 0.95)'
              }}
            >
              <DashboardIcon sx={{ fontSize: 40, color: '#8B5CF6', mb: 1 }} />
              <Typography variant="subtitle1" fontWeight="bold">全部</Typography>
              <Typography variant="caption" color="text.secondary">
                {mockResources.length} 个资源
              </Typography>
            </CategoryCard>
          </Grid>
          {resourceCategories.map((category) => (
            <Grid item xs={6} sm={4} md={2} key={category.id}>
              <CategoryCard 
                onClick={() => handleCategorySelect(category.id)}
                sx={{ 
                  border: selectedCategory === category.id.toString() ? '2px solid #8B5CF6' : '1px solid rgba(139, 92, 246, 0.2)',
                  background: selectedCategory === category.id.toString() ? 'rgba(139, 92, 246, 0.1)' : 'rgba(15, 23, 42, 0.95)'
                }}
              >
                <category.icon sx={{ fontSize: 40, color: category.color, mb: 1 }} />
                <Typography variant="subtitle1" fontWeight="bold" sx={{ textAlign: 'center' }}>
                  {category.name}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {category.count} 个资源
                </Typography>
              </CategoryCard>
            </Grid>
          ))}
        </Grid>
      </StyledPaper>

      {/* 搜索和筛选栏 */}
      <StyledPaper>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              placeholder="搜索AI资源..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              InputProps={{
                startAdornment: <Search sx={{ mr: 1, color: '#8B5CF6' }} />,
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  background: 'rgba(255, 255, 255, 0.05)',
                  '& fieldset': {
                    borderColor: 'rgba(139, 92, 246, 0.3)',
                  },
                  '&:hover fieldset': {
                    borderColor: 'rgba(139, 92, 246, 0.5)',
                  },
                },
              }}
            />
          </Grid>
          <Grid item xs={12} md={3}>
            <FormControl fullWidth>
              <InputLabel>AI智能等级</InputLabel>
              <Select
                value={aiLevelFilter}
                onChange={(e) => setAiLevelFilter(e.target.value)}
                label="AI智能等级"
              >
                <MenuItem value="all">全部等级</MenuItem>
                <MenuItem value="basic">基础AI</MenuItem>
                <MenuItem value="intermediate">中级AI</MenuItem>
                <MenuItem value="advanced">高级AI</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={3}>
            <FormControlLabel
              control={
                <Switch 
                  checked={starredOnly}
                  onChange={(e) => setStarredOnly(e.target.checked)}
                  color="primary"
                />
              }
              label="仅显示收藏"
            />
          </Grid>
          <Grid item xs={12} md={2}>
            <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
              <ActionButton 
                onClick={() => setViewMode('grid')}
                sx={{ 
                  background: viewMode === 'grid' ? 'rgba(139, 92, 246, 0.2)' : 'rgba(139, 92, 246, 0.1)'
                }}
              >
                <ViewModule />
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
          </Grid>
        </Grid>
      </StyledPaper>

      {/* 资源网格/列表 */}
      <StyledPaper>
        <Typography variant="h6" gutterBottom>
          资源列表 ({filteredResources.length})
        </Typography>
        {viewMode === 'grid' ? (
          <Grid container spacing={3}>
            {filteredResources.map((resource) => (
              <Grid item xs={12} sm={6} md={4} lg={3} key={resource.id}>
                <ResourceCard onClick={() => handleResourceClick(resource)}>
                  <CardContent sx={{ flexGrow: 1, pb: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      <resource.icon sx={{ fontSize: 40, color: resource.color, mr: 2 }} />
                      <Box sx={{ flexGrow: 1 }}>
                        <Typography variant="subtitle1" fontWeight="bold" noWrap>
                          {resource.title}
                        </Typography>
                        <Chip 
                          label={resource.aiLevel} 
                          size="small" 
                          color="primary" 
                          variant="outlined"
                          sx={{ mt: 0.5 }}
                        />
                      </Box>
                    </Box>
                    
                    <Typography variant="body2" color="text.secondary" sx={{ 
                      height: 60, 
                      overflow: 'hidden',
                      display: '-webkit-box',
                      WebkitLineClamp: 3,
                      WebkitBoxOrient: 'vertical'
                    }}>
                      {resource.description}
                    </Typography>
                    
                    <Box sx={{ mt: 2 }}>
                      <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', mb: 1 }}>
                        {resource.tags.slice(0, 2).map((tag, index) => (
                          <Chip key={index} label={tag} size="small" variant="outlined" />
                        ))}
                        {resource.tags.length > 2 && (
                          <Chip label={`+${resource.tags.length - 2}`} size="small" variant="outlined" />
                        )}
                      </Box>
                    </Box>
                  </CardContent>
                  
                  <CardActions sx={{ justifyContent: 'space-between', px: 2, pb: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Star sx={{ fontSize: 16, color: '#F59E0B' }} />
                      <Typography variant="caption">{resource.rating}</Typography>
                      <Download sx={{ fontSize: 16, color: '#6B7280' }} />
                      <Typography variant="caption">{resource.downloads}</Typography>
                    </Box>
                    <Box>
                      <ActionButton size="small">
                        <MoreVert />
                      </ActionButton>
                    </Box>
                  </CardActions>
                </ResourceCard>
              </Grid>
            ))}
          </Grid>
        ) : (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>资源名称</TableCell>
                  <TableCell>分类</TableCell>
                  <TableCell>AI等级</TableCell>
                  <TableCell>评分</TableCell>
                  <TableCell>下载量</TableCell>
                  <TableCell>操作</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredResources.map((resource) => (
                  <TableRow key={resource.id} hover>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <resource.icon sx={{ mr: 2, color: resource.color }} />
                        <Box>
                          <Typography variant="subtitle2">{resource.title}</Typography>
                          <Typography variant="caption" color="text.secondary">
                            {resource.description.substring(0, 50)}...
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell>{resource.category}</TableCell>
                    <TableCell>
                      <Chip 
                        label={resource.aiLevel} 
                        size="small" 
                        color="primary" 
                        variant="outlined"
                      />
                    </TableCell>
                    <TableCell>{resource.rating}</TableCell>
                    <TableCell>{resource.downloads}</TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', gap: 1 }}>
                        <ActionButton size="small">
                          <Download />
                        </ActionButton>
                        <ActionButton size="small">
                          <Share />
                        </ActionButton>
                        <ActionButton size="small">
                          <StarBorder />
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

      {/* 资源详情对话框 */}
      <Dialog 
        open={resourceDialogOpen} 
        onClose={() => setResourceDialogOpen(false)}
        maxWidth="md"
        fullWidth
      >
        {selectedResource && (
          <>
            <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <selectedResource.icon sx={{ fontSize: 32, color: selectedResource.color }} />
              {selectedResource.title}
              <Chip label={selectedResource.aiLevel} color="primary" variant="outlined" />
            </DialogTitle>
            <DialogContent>
              <Typography variant="body1" paragraph>
                {selectedResource.description}
              </Typography>
              
              <Box sx={{ mb: 3 }}>
                <Typography variant="h6" gutterBottom>功能特性</Typography>
                <Stack direction="row" spacing={1} flexWrap="wrap">
                  {selectedResource.tags.map((tag, index) => (
                    <Chip key={index} label={tag} variant="outlined" />
                  ))}
                </Stack>
              </Box>
              
              <Grid container spacing={3}>
                <Grid item xs={6}>
                  <Typography variant="subtitle2" color="text.secondary">评分</Typography>
                  <Typography variant="h6">{selectedResource.rating}/5.0</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="subtitle2" color="text.secondary">下载量</Typography>
                  <Typography variant="h6">{selectedResource.downloads}</Typography>
                </Grid>
              </Grid>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setResourceDialogOpen(false)}>取消</Button>
              <GlowButton startIcon={<Download />}>立即下载</GlowButton>
            </DialogActions>
          </>
        )}
      </Dialog>

      {/* 资源上传对话框 */}
      <Dialog open={uploadDialogOpen} onClose={() => setUploadDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>上传AI资源</DialogTitle>
        <DialogContent>
          <Box sx={{ textAlign: 'center', py: 3 }}>
            <CloudUpload sx={{ fontSize: 64, color: '#8B5CF6', mb: 2 }} />
            <Typography variant="h6" gutterBottom>拖拽文件到此处或点击上传</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              支持文件类型: PDF, DOC, PPT, MP4, ZIP
            </Typography>
            
            <input
              type="file"
              multiple
              style={{ display: 'none' }}
              ref={() => {}}
            />
            <GlowButton component="span" startIcon={<CloudUpload />}>
              选择文件
            </GlowButton>
          </Box>
          
          {isUploading && (
            <Box sx={{ mt: 2 }}>
              <Typography variant="body2" gutterBottom>上传进度</Typography>
              <LinearProgress variant="determinate" value={uploadProgress} />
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
    </Container>
  );
};

export default AIResourceLibrary;