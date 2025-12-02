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
  Badge,
  Avatar,
  LinearProgress,
  Switch,
  FormControlLabel,
  Alert,
  Fab,
  Tabs,
  Tab,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
} from '@mui/material';
import {
  Palette,
  Brush,
  CameraAlt,
  VideoLibrary,
  MusicNote,
  Book,
  Code,
  DesignServices,
  Wallpaper,
  Crop,
  FilterVintage,
  Image,
  GraphicEq,
  Mic,
  Keyboard,
  Movie,
  PhotoCamera,
  VideoCall,
  Create,
  AutoAwesome,
  Sparkles,
  Timeline,
  Psychology,
  Lightbulb,
  SmartToy,
  Collections,
  Slideshow,
  AudioFile,
  PictureAsPdf,
  Animation,
  Layers,
  GridView,
  ViewModule,
  ViewList,
  Search,
  CloudUpload,
  Download,
  Share,
  Star,
  StarBorder,
  Favorite,
  FavoriteBorder,
  MoreVert,
  Settings,
  Help,
  Info,
  StarHalf,
  TrendingUp,
  WorkspacePremium,
  Memory,
  Speed,
  Security,
  Cloud,
  Sync,
  CheckCircle,
  Warning,
  Error,
} from '@mui/icons-material';

import { styled } from '@mui/material/styles';
import { TechCard, GlowButton, StyledPaper, TechChip } from '../styles';

// 创意工具卡片组件
const ToolCard = styled(TechCard)(({ theme }) => ({
  height: '380px',
  position: 'relative',
  overflow: 'hidden',
  display: 'flex',
  flexDirection: 'column',
  '& .tool-icon': {
    fontSize: '3rem',
    background: 'linear-gradient(45deg, #8B5CF6, #06B6D4)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    marginBottom: '16px',
  },
  '& .tool-status': {
    position: 'absolute',
    top: '16px',
    right: '16px',
    zIndex: 2,
  },
  '& .card-content': {
    flexGrow: 1,
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
  }
}));

const ToolCategoryCard = styled(Card)(({ theme, size }) => ({
  background: 'rgba(15, 23, 42, 0.9)',
  backdropFilter: 'blur(20px)',
  border: '1px solid rgba(139, 92, 246, 0.3)',
  borderRadius: '20px',
  padding: '24px',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  transition: 'all 0.3s ease',
  cursor: 'pointer',
  height: size ? `${size.height}px` : '200px',
  width: size ? `${size.width}px` : 'auto',
  maxWidth: size ? `${size.width}px` : 'none',
  '&:hover': {
    transform: 'translateY(-4px)',
    boxShadow: '0 12px 24px rgba(139, 92, 246, 0.2)',
    border: '1px solid rgba(139, 92, 246, 0.5)',
  },
}));

const QuickActionButton = styled(IconButton)(({ theme }) => ({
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

// 工具状态指示器
const ToolStatusIndicator = ({ status, size = 'small' }) => {
  const statusConfig = {
    online: { color: '#10B981', text: '在线', icon: CheckCircle },
    offline: { color: '#6B7280', text: '离线', icon: Warning },
    busy: { color: '#EF4444', text: '繁忙', icon: Error },
    maintenance: { color: '#F59E0B', text: '维护', icon: Sync },
  };

  const config = statusConfig[status] || statusConfig.offline;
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

// 模拟数据
// 卡片大小常量
/**
 * 工具卡片尺寸常量配置
 * 用于统一管理不同场景下工具卡片的宽高，确保视觉一致性
 * 新增尺寸时，请遵循命名规范：场景化语义（如 visualDesign）或通用尺寸（small / medium / large）
 * 所有尺寸单位均为 px，基于 16px 基准字号设计
 */
const CARD_SIZES = {
  small: { width: 180, height: 160 },   // 小尺寸：适合工具列表、弹窗内嵌卡片，一屏可展示更多
  medium: { width: 220, height: 200 }, // 中尺寸：默认推荐，平衡信息量与密度，适配 1440+ 分辨率
  large: { width: 280, height: 240 }, // 大尺寸：重点推荐、首页头图区，突出视觉冲击力
  visualDesign: { width: 460, height: 230 } // 视觉设计专用：大尺寸，突出视觉设计功能
};

const creativeToolCategories = [
  {
    id: 1,
    title: '视觉设计',
    description: '图像处理、设计创作工具',
    icon: Palette,
    color: '#8B5CF6',
    tools: ['图像编辑器', 'Logo设计', '海报制作', 'UI设计'],
    count: 24,
    size: CARD_SIZES.visualDesign, // 控制视觉设计卡片大小
  },
  {
    id: 2,
    title: '视频制作',
    description: '视频编辑、动画制作工具',
    icon: VideoLibrary,
    color: '#06B6D4',
    tools: ['视频剪辑', '动画制作', '字幕生成', '特效处理'],
    count: 18,
    size: CARD_SIZES.visualDesign,
  },
  {
    id: 3,
    title: '音频处理',
    description: '音频编辑、声音处理工具',
    icon: MusicNote,
    color: '#10B981',
    tools: ['音频编辑', '语音合成', '音效库', '音乐创作'],
    count: 15,
    size: CARD_SIZES.visualDesign,
  },
  {
    id: 4,
    title: '文档创作',
    description: '文档、演示文稿制作工具',
    icon: Book,
    color: '#F59E0B',
    tools: ['文档编写', '幻灯片', '思维导图', '电子书'],
    count: 32,
    size: CARD_SIZES.visualDesign,
  },
  {
    id: 5,
    title: '代码开发',
    description: '编程开发、代码生成工具',
    icon: Code,
    color: '#EF4444',
    tools: ['代码生成', '调试工具', 'API设计', '文档生成'],
    count: 12,
    size: CARD_SIZES.visualDesign,
  },
  {
    id: 6,
    title: 'AI 辅助',
    description: '人工智能创作辅助工具',
    icon: SmartToy,
    color: '#8B5CF6',
    tools: ['智能写作', '图像生成', '语音助手', '翻译工具'],
    count: 28,
    size: CARD_SIZES.visualDesign,
  },
];

const featuredTools = [
  {
    id: 1,
    name: 'AI 图像生成器',
    description: '基于AI的智能图像生成工具',
    icon: AutoAwesome,
    category: '视觉设计',
    status: 'online',
    rating: 4.8,
    usage: 156,
    isPro: true,
    color: '#8B5CF6',
  },
  {
    id: 2,
    name: '智能视频剪辑',
    description: 'AI辅助的视频自动剪辑工具',
    icon: VideoCall,
    category: '视频制作',
    status: 'online',
    rating: 4.6,
    usage: 89,
    isPro: false,
    color: '#06B6D4',
  },
  {
    id: 3,
    name: '语音合成器',
    description: '多语言语音合成工具',
    icon: Mic,
    category: '音频处理',
    status: 'online',
    rating: 4.7,
    usage: 203,
    isPro: false,
    color: '#10B981',
  },
  {
    id: 4,
    name: '智能写作助手',
    description: 'AI驱动的文档创作工具',
    icon: Create,
    category: 'AI 辅助',
    status: 'online',
    rating: 4.9,
    usage: 342,
    isPro: true,
    color: '#F59E0B',
  },
  {
    id: 5,
    name: 'Logo设计器',
    description: '专业Logo设计制作工具',
    icon: DesignServices,
    category: '视觉设计',
    status: 'maintenance',
    rating: 4.5,
    usage: 67,
    isPro: false,
    color: '#EF4444',
  },
  {
    id: 6,
    name: '代码生成器',
    description: '智能代码生成和优化工具',
    icon: Code,
    category: '代码开发',
    status: 'online',
    rating: 4.4,
    usage: 128,
    isPro: true,
    color: '#8B5CF6',
  },
];

const recentProjects = [
  {
    id: 1,
    name: '数学课件设计',
    type: 'PPT',
    lastModified: '2小时前',
    thumbnail: '📊',
    progress: 85,
  },
  {
    id: 2,
    name: '物理实验动画',
    type: '视频',
    lastModified: '1天前',
    thumbnail: '🎬',
    progress: 60,
  },
  {
    id: 3,
    name: '化学分子图解',
    type: '图像',
    lastModified: '2天前',
    thumbnail: '🧪',
    progress: 100,
  },
];

function CreativeToolsMenu() {
  const [activeTab, setActiveTab] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedTool, setSelectedTool] = useState(null);
  const [toolDetailOpen, setToolDetailOpen] = useState(false);
  const [favoritesOpen, setFavoritesOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'

  // 处理工具点击
  const handleToolClick = (tool) => {
    setSelectedTool(tool);
    setToolDetailOpen(true);
  };

  // 处理分类选择
  const handleCategorySelect = (category) => {
    setSelectedCategory(category);
  };

  // 处理收藏
  const handleFavorite = (toolId, isFavorite) => {
    // 这里实现收藏逻辑
    console.log(`${isFavorite ? '取消收藏' : '收藏'}工具 ${toolId}`);
  };

  // 渲染工具卡片
  const renderToolCard = (tool) => {
    const IconComponent = tool.icon;
    return (
      <ToolCard key={tool.id} onClick={() => handleToolClick(tool)}>
        <Box className="tool-status">
          <ToolStatusIndicator status={tool.status} />
        </Box>
        
        <CardContent className="card-content" sx={{ textAlign: 'center', p: 2 }}>
          <Box className="tool-icon" sx={{ mb: 2 }}>
            <IconComponent fontSize="large" />
          </Box>
          
          <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold', mb: 1 }}>
            {tool.name}
          </Typography>
          
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2, lineHeight: 1.4 }}>
            {tool.description}
          </Typography>
          
          <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1, mb: 2, flexWrap: 'wrap' }}>
            <Chip
              label={tool.category}
              size="small"
              sx={{
                background: `linear-gradient(45deg, ${tool.color}20, ${tool.color}10)`,
                color: tool.color,
                border: `1px solid ${tool.color}40`,
              }}
            />
            {tool.isPro && (
              <Chip
                label="Pro"
                size="small"
                sx={{
                  background: 'linear-gradient(45deg, #FFD700, #FFA500)',
                  color: '#000',
                  fontWeight: 'bold',
                }}
              />
            )}
          </Box>
          
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mt: 'auto', pt: 1 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <Star sx={{ color: '#FFD700', fontSize: 16 }} />
              <Typography variant="caption">{tool.rating}</Typography>
            </Box>
            
            <Typography variant="caption" color="text.secondary">
              {tool.usage} 次使用
            </Typography>
          </Box>
        </CardContent>
        
        <CardActions sx={{ justifyContent: 'space-between', px: 2, pb: 2 }}>
          <QuickActionButton size="small" onClick={(e) => {
            e.stopPropagation();
            handleFavorite(tool.id, true);
          }}>
            <Favorite />
          </QuickActionButton>
          
          <GlowButton size="small" onClick={(e) => {
            e.stopPropagation();
            handleToolClick(tool);
          }}>
            使用工具
          </GlowButton>
        </CardActions>
      </ToolCard>
    );
  };

  return (
    <Container maxWidth="xl" sx={{ py: 3 }}>
      {/* 页面标题 */}
      <Box sx={{ textAlign: 'center', mb: 4 }}>
        <Typography variant="h3" gutterBottom sx={{ fontWeight: 'bold' }}>
          创意工具集
        </Typography>
        <Typography variant="h6" color="text.secondary" sx={{ mb: 3 }}>
          释放创意潜能，用AI工具让教学更精彩
        </Typography>
        
        {/* 搜索栏 */}
        <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2, mb: 4 }}>
          <TextField
            placeholder="搜索创意工具..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            sx={{
              width: '400px',
              '& .MuiOutlinedInput-root': {
                background: 'rgba(15, 23, 42, 0.9)',
                backdropFilter: 'blur(20px)',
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
            InputProps={{
              startAdornment: <Search sx={{ mr: 1, color: '#8B5CF6' }} />,
            }}
          />
          
          <QuickActionButton onClick={() => setFavoritesOpen(true)}>
            <Badge badgeContent={3} color="error">
              <Favorite />
            </Badge>
          </QuickActionButton>
          
          <QuickActionButton onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}>
            {viewMode === 'grid' ? <ViewList /> : <ViewModule />}
          </QuickActionButton>
        </Box>
      </Box>

      {/* 工具分类 */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h5" gutterBottom sx={{ fontWeight: 'bold', mb: 2 }}>
          工具分类
        </Typography>
        <Grid container spacing={3}>
          {creativeToolCategories.map((category) => {
            const IconComponent = category.icon;
            return (
              <Grid item xs={12} sm={6} md={4} key={category.id}>
                 <ToolCategoryCard 
                   size={category.size} 
                   onClick={() => handleCategorySelect(category)}
                 >
                  <CardContent sx={{ textAlign: 'center', flexGrow: 1 }}>
                    <IconComponent
                      sx={{
                        fontSize: '3rem',
                        color: category.color,
                        mb: 2,
                      }}
                    />
                    <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
                      {category.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      {category.description}
                    </Typography>
                    <TechChip label={`${category.count} 个工具`} size="small" />
                  </CardContent>
                </ToolCategoryCard>
              </Grid>
            );
          })}
        </Grid>
      </Box>

      {/* 标签页 */}
      <Box sx={{ mb: 4 }}>
        <Tabs
          value={activeTab}
          onChange={(e, newValue) => setActiveTab(newValue)}
          sx={{
            '& .MuiTab-root': {
              color: 'text.secondary',
              '&.Mui-selected': {
                color: '#8B5CF6',
              },
            },
            '& .MuiTabs-indicator': {
              backgroundColor: '#8B5CF6',
            },
          }}
        >
          <Tab label="精选工具" />
          <Tab label="最近使用" />
          <Tab label="热门工具" />
          <Tab label="我的收藏" />
        </Tabs>
      </Box>

      {/* 工具展示区域 */}
      <Box>
        <Grid container spacing={3}>
          {featuredTools.map((tool) => renderToolCard(tool))}
        </Grid>
      </Box>

      {/* 最近项目 */}
      {recentProjects.length > 0 && (
        <Box sx={{ mt: 6 }}>
          <Typography variant="h5" gutterBottom sx={{ fontWeight: 'bold', mb: 3 }}>
            最近项目
          </Typography>
          <Grid container spacing={3}>
            {recentProjects.map((project) => (
              <Grid item xs={12} sm={6} md={4} key={project.id}>
                <StyledPaper>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                      <Typography variant="h4">{project.thumbnail}</Typography>
                      <Box sx={{ flexGrow: 1 }}>
                        <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                          {project.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {project.type} • {project.lastModified}
                        </Typography>
                      </Box>
                    </Box>
                    
                    <Box sx={{ mb: 2 }}>
                      <Typography variant="caption" color="text.secondary">
                        进度 {project.progress}%
                      </Typography>
                      <LinearProgress
                        variant="determinate"
                        value={project.progress}
                        sx={{
                          mt: 0.5,
                          '& .MuiLinearProgress-bar': {
                            background: 'linear-gradient(45deg, #8B5CF6, #06B6D4)',
                          },
                        }}
                      />
                    </Box>
                    
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <GlowButton size="small">继续编辑</GlowButton>
                      <Button variant="outlined" size="small">
                        导出
                      </Button>
                    </Box>
                  </CardContent>
                </StyledPaper>
              </Grid>
            ))}
          </Grid>
        </Box>
      )}

      {/* 工具详情对话框 */}
      <Dialog
        open={toolDetailOpen}
        onClose={() => setToolDetailOpen(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            background: 'rgba(15, 23, 42, 0.95)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(139, 92, 246, 0.2)',
          },
        }}
      >
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            {selectedTool && (
              <>
                <selectedTool.icon sx={{ fontSize: '2rem', color: selectedTool.color }} />
                <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
                  {selectedTool.name}
                </Typography>
                <ToolStatusIndicator status={selectedTool.status} />
              </>
            )}
          </Box>
        </DialogTitle>
        
        <DialogContent>
          {selectedTool && (
            <Box>
              <Typography variant="body1" sx={{ mb: 3 }}>
                {selectedTool.description}
              </Typography>
              
              <Grid container spacing={3}>
                <Grid item xs={12} sm={6}>
                  <Typography variant="h6" gutterBottom>功能特性</Typography>
                  <List>
                    <ListItem>
                      <ListItemIcon>
                        <CheckCircle color="success" />
                      </ListItemIcon>
                      <ListItemText primary="AI 智能辅助" />
                    </ListItem>
                    <ListItem>
                      <ListItemIcon>
                        <CheckCircle color="success" />
                      </ListItemIcon>
                      <ListItemText primary="实时协作编辑" />
                    </ListItem>
                    <ListItem>
                      <ListItemIcon>
                        <CheckCircle color="success" />
                      </ListItemIcon>
                      <ListItemText primary="云端同步存储" />
                    </ListItem>
                  </List>
                </Grid>
                
                <Grid item xs={12} sm={6}>
                  <Typography variant="h6" gutterBottom>使用统计</Typography>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <Box>
                      <Typography variant="caption">用户评分</Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Star sx={{ color: '#FFD700' }} />
                        <Typography variant="h6">{selectedTool.rating}</Typography>
                      </Box>
                    </Box>
                    
                    <Box>
                      <Typography variant="caption">使用次数</Typography>
                      <Typography variant="h6">{selectedTool.usage} 次</Typography>
                    </Box>
                  </Box>
                </Grid>
              </Grid>
            </Box>
          )}
        </DialogContent>
        
        <DialogActions sx={{ p: 3 }}>
          <Button onClick={() => setToolDetailOpen(false)}>取消</Button>
          <GlowButton onClick={() => {
            // 打开对应的文件管理器
            setToolDetailOpen(false);
            // 这里可以添加跳转到对应文件管理器的逻辑
          }}>
            开始使用
          </GlowButton>
        </DialogActions>
      </Dialog>

      {/* 收藏夹抽屉 */}
      <Drawer
        anchor="right"
        open={favoritesOpen}
        onClose={() => setFavoritesOpen(false)}
        PaperProps={{
          sx: {
            background: 'rgba(15, 23, 42, 0.95)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(139, 92, 246, 0.2)',
            width: '400px',
          },
        }}
      >
        <Box sx={{ p: 3 }}>
          <Typography variant="h5" gutterBottom sx={{ fontWeight: 'bold' }}>
            我的收藏
          </Typography>
          <Typography variant="body2" color="text.secondary">
            您收藏的创意工具将在此显示
          </Typography>
        </Box>
        
        <Divider />
        
        <List>
          {/* 这里显示收藏的工具 */}
          <ListItem>
            <ListItemIcon>
              <AutoAwesome sx={{ color: '#8B5CF6' }} />
            </ListItemIcon>
            <ListItemText primary="AI 图像生成器" secondary="视觉设计工具" />
            <IconButton>
              <Favorite />
            </IconButton>
          </ListItem>
          <ListItem>
            <ListItemIcon>
              <Create sx={{ color: '#F59E0B' }} />
            </ListItemIcon>
            <ListItemText primary="智能写作助手" secondary="AI 辅助工具" />
            <IconButton>
              <Favorite />
            </IconButton>
          </ListItem>
        </List>
      </Drawer>
    </Container>
  );
}

export default CreativeToolsMenu;