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
} from '@mui/material';
import {
  Dashboard,
  Group,
  VideoCall,
  Assignment,
  Poll,
  Quiz,
  ScreenShare,
  People,
  Schedule,
  Analytics,
  Settings,
  CloudUpload,
  Create,
  PlayArrow,
  Pause,
  Stop,
  Mic,
  MicOff,
  Videocam,
  VideocamOff,
  ScreenShare as ShareScreen,
  StopScreenShare,
  Add,
  Edit,
  Delete,
  Download,
  Share,
  MoreVert,
  School,
  Book,
  Timeline,
  ContactSupport,
  EmojiEvents,
} from '@mui/icons-material';

import { styled } from '@mui/material/styles';
import { TechCard, GlowButton, StyledPaper } from '../styles';

// 科技感样式组件
const MenuCard = styled(TechCard)(({ theme }) => ({
  height: '320px',
}));

const ActionCard = styled(Card)(({ theme }) => ({
  background: 'rgba(15, 23, 42, 0.85)',
  backdropFilter: 'blur(20px)',
  border: '1px solid rgba(139, 92, 246, 0.2)',
  borderRadius: '12px',
  padding: '16px',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  transition: 'all 0.3s ease',
  cursor: 'pointer',
  '&:hover': {
    transform: 'translateY(-4px)',
    boxShadow: '0 12px 24px rgba(139, 92, 246, 0.2)',
    border: '1px solid rgba(139, 92, 246, 0.4)',
  },
}));

const StatusIndicator = ({ status, size = 'medium' }) => {
  const statusColors = {
    online: '#10B981',
    offline: '#6B7280',
    busy: '#EF4444',
    away: '#F59E0B',
  };

  return (
    <Box
      sx={{
        width: size === 'small' ? 8 : 12,
        height: size === 'small' ? 8 : 12,
        borderRadius: '50%',
        backgroundColor: statusColors[status] || '#6B7280',
        border: '2px solid rgba(15, 23, 42, 0.9)',
        boxShadow: `0 0 8px ${statusColors[status] || '#6B7280'}40`,
      }}
    />
  );
};

// 模拟数据
const classroomFeatures = [
  {
    id: 1,
    title: '实时互动',
    description: '支持文字、语音、视频实时互动',
    icon: People,
    color: '#8B5CF6',
    available: true,
    usage: '85%',
  },
  {
    id: 2,
    title: '屏幕共享',
    description: '高清屏幕共享，支持多屏幕',
    icon: ScreenShare,
    color: '#06B6D4',
    available: true,
    usage: '92%',
  },
  {
    id: 3,
    title: '在线白板',
    description: '多人协作白板，实时同步',
    icon: Create,
    color: '#10B981',
    available: true,
    usage: '78%',
  },
  {
    id: 4,
    title: '课程录制',
    description: '自动录制课程，支持回放',
    icon: VideoCall,
    color: '#EF4444',
    available: true,
    usage: '65%',
  },
  {
    id: 5,
    title: '智能点名',
    description: 'AI辅助随机点名，公平公正',
    icon: Group,
    color: '#F59E0B',
    available: false,
    usage: '0%',
  },
  {
    id: 6,
    title: '在线测试',
    description: '实时测验，即时反馈',
    icon: Quiz,
    color: '#8B5CF6',
    available: true,
    usage: '88%',
  },
];

const recentClasses = [
  {
    id: 1,
    name: '高等数学基础',
    time: '14:00-15:30',
    students: 45,
    status: '进行中',
    subject: '数学',
    avatar: '📚',
  },
  {
    id: 2,
    name: 'Python编程入门',
    time: '16:00-17:30',
    students: 32,
    status: '已结束',
    subject: '计算机',
    avatar: '💻',
  },
  {
    id: 3,
    name: '大学英语',
    time: '19:00-20:30',
    students: 28,
    status: '未开始',
    subject: '英语',
    avatar: '🌍',
  },
];



const quickActions = [
  { title: '开始授课', icon: PlayArrow, color: '#10B981' },
  { title: '创建课程', icon: Add, color: '#8B5CF6' },
  { title: '查看统计', icon: Analytics, color: '#06B6D4' },
  { title: '学生管理', icon: Group, color: '#F59E0B' },
];

function InteractiveClassroomMenu() {
  const [currentView, setCurrentView] = useState('overview');
  const [selectedClass, setSelectedClass] = useState(null);
  const [actionMenuAnchor, setActionMenuAnchor] = useState(null);
  const [classroomSettings, setClassroomSettings] = useState({
    allowChat: true,
    allowVideo: true,
    allowScreenShare: true,
    autoRecord: false,
  });
  
  // Dialog states
  const [createClassDialog, setCreateClassDialog] = useState(false);
  const [classSettingsDialog, setClassSettingsDialog] = useState(false);

  const [newClassData, setNewClassData] = useState({
    name: '',
    subject: '',
    duration: '',
    description: '',
  });



  const handleQuickAction = (action) => {
    switch (action.title) {
      case '开始授课':
        setSelectedClass(recentClasses.find(c => c.status === '未开始'));
        setCurrentView('live');
        break;
      case '创建课程':
        setCreateClassDialog(true);
        break;
      case '查看统计':
        setCurrentView('analytics');
        break;
      case '学生管理':
        setCurrentView('students');
        break;
      default:
        break;
    }
  };

  const handleCreateClass = () => {
    // 这里添加创建课程的逻辑
    setCreateClassDialog(false);
    setNewClassData({ name: '', subject: '', duration: '', description: '' });
  };

  const toggleClassroomSetting = (setting) => {
    setClassroomSettings(prev => ({
      ...prev,
      [setting]: !prev[setting]
    }));
  };

  const renderOverview = () => (
    <Box>
      {/* 快速操作栏 */}
      <Typography variant="h6" sx={{ color: '#8B5CF6', mb: 3, fontWeight: 'bold' }}>
        快速操作
      </Typography>
      <Grid container spacing={2} sx={{ mb: 4 }}>
        {quickActions.map((action, index) => (
          <Grid item xs={6} sm={3} key={index}>
            <ActionCard onClick={() => handleQuickAction(action)}>
              <action.icon sx={{ fontSize: 40, color: action.color, mb: 2 }} />
              <Typography variant="body2" sx={{ textAlign: 'center', color: '#F1F5F9', fontWeight: '500' }}>
                {action.title}
              </Typography>
            </ActionCard>
          </Grid>
        ))}
      </Grid>

      {/* 功能模块 */}
      <Typography variant="h6" sx={{ color: '#8B5CF6', mb: 3, fontWeight: 'bold' }}>
        课堂功能
      </Typography>
      <Grid container spacing={3}>
        {classroomFeatures.map((feature) => (
          <Grid item xs={12} sm={6} md={4} key={feature.id}>
            <MenuCard>
              <Box sx={{ position: 'absolute', top: 16, right: 16 }}>
                <Badge
                  color={feature.available ? 'success' : 'error'}
                  variant="dot"
                >
                  <feature.icon sx={{ fontSize: 32, color: feature.color }} />
                </Badge>
              </Box>
              
              <CardContent sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                <Box sx={{ flexGrow: 1 }}>
                  <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 2, color: '#F1F5F9' }}>
                    {feature.title}
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'rgba(248, 250, 252, 0.7)', mb: 3 }}>
                    {feature.description}
                  </Typography>
                </Box>
                
                <Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                    <Typography variant="caption" sx={{ color: 'rgba(248, 250, 252, 0.6)' }}>
                      使用率
                    </Typography>
                    <Typography variant="caption" sx={{ color: feature.color }}>
                      {feature.usage}
                    </Typography>
                  </Box>
                  <LinearProgress
                    variant="determinate"
                    value={parseInt(feature.usage)}
                    sx={{
                      height: 6,
                      borderRadius: 3,
                      backgroundColor: 'rgba(248, 250, 252, 0.1)',
                      '& .MuiLinearProgress-bar': {
                        backgroundColor: feature.color,
                        borderRadius: 3,
                      },
                    }}
                  />
                </Box>
              </CardContent>
            </MenuCard>
          </Grid>
        ))}
      </Grid>

      {/* 最近课程 */}
      <Typography variant="h6" sx={{ color: '#8B5CF6', mb: 3, mt: 4, fontWeight: 'bold' }}>
        最近课程
      </Typography>
      <StyledPaper>
        <Grid container spacing={2}>
          {recentClasses.map((classItem) => (
            <Grid item xs={12} md={4} key={classItem.id}>
              <Card
                sx={{
                  background: 'rgba(15, 23, 42, 0.6)',
                  border: '1px solid rgba(139, 92, 246, 0.2)',
                  borderRadius: '12px',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    transform: 'translateY(-2px)',
                    boxShadow: '0 8px 16px rgba(139, 92, 246, 0.2)',
                  },
                }}
                onClick={() => setSelectedClass(classItem)}
              >
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Typography variant="h6" sx={{ fontSize: '24px', mr: 2 }}>
                      {classItem.avatar}
                    </Typography>
                    <Box sx={{ flexGrow: 1 }}>
                      <Typography variant="h6" sx={{ color: '#F1F5F9', fontWeight: 'bold' }}>
                        {classItem.name}
                      </Typography>
                      <Typography variant="body2" sx={{ color: 'rgba(248, 250, 252, 0.7)' }}>
                        {classItem.subject}
                      </Typography>
                    </Box>
                    <StatusIndicator status={classItem.status === '进行中' ? 'online' : 'offline'} />
                  </Box>
                  
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="body2" sx={{ color: 'rgba(248, 250, 252, 0.6)' }}>
                      {classItem.time}
                    </Typography>
                    <Chip
                      size="small"
                      label={classItem.status}
                      color={
                        classItem.status === '进行中' ? 'success' :
                        classItem.status === '已结束' ? 'default' : 'primary'
                      }
                      variant="outlined"
                    />
                  </Box>
                  
                  <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                    <People sx={{ fontSize: 16, color: 'rgba(248, 250, 252, 0.6)', mr: 1 }} />
                    <Typography variant="caption" sx={{ color: 'rgba(248, 250, 252, 0.6)' }}>
                      {classItem.students} 名学生
                    </Typography>
                  </Box>
                </CardContent>
                
                <CardActions sx={{ justifyContent: 'space-between', px: 2, pb: 2 }}>
                  <Button size="small" sx={{ color: '#8B5CF6' }}>
                    查看详情
                  </Button>
                  {classItem.status === '未开始' && (
                    <Button size="small" sx={{ color: '#10B981' }}>
                      开始上课
                    </Button>
                  )}
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      </StyledPaper>
    </Box>
  );

  const renderLiveClassroom = () => (
    <Box>
      <Typography variant="h6" sx={{ color: '#8B5CF6', mb: 3, fontWeight: 'bold' }}>
        直播课堂 - {selectedClass?.name}
      </Typography>
      
      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <StyledPaper sx={{ height: '400px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Box sx={{ textAlign: 'center' }}>
              <VideoCall sx={{ fontSize: 80, color: '#8B5CF6', mb: 2 }} />
              <Typography variant="h6" sx={{ color: '#F1F5F9', mb: 2 }}>
                正在进行课程直播
              </Typography>
              <Typography variant="body2" sx={{ color: 'rgba(248, 250, 252, 0.7)' }}>
                当前在线学生：{selectedClass?.students} 人
              </Typography>
            </Box>
          </StyledPaper>
        </Grid>
        
        <Grid item xs={12} md={4}>
          <StyledPaper>
            <Typography variant="h6" sx={{ color: '#8B5CF6', mb: 2, fontWeight: 'bold' }}>
              课堂控制
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <ActionCard>
                  <Mic sx={{ color: '#10B981', mb: 1 }} />
                  <Typography variant="caption" sx={{ color: '#F1F5F9' }}>
                    麦克风
                  </Typography>
                </ActionCard>
              </Grid>
              <Grid item xs={6}>
                <ActionCard>
                  <Videocam sx={{ color: '#8B5CF6', mb: 1 }} />
                  <Typography variant="caption" sx={{ color: '#F1F5F9' }}>
                    摄像头
                  </Typography>
                </ActionCard>
              </Grid>
              <Grid item xs={6}>
                <ActionCard>
                  <ShareScreen sx={{ color: '#06B6D4', mb: 1 }} />
                  <Typography variant="caption" sx={{ color: '#F1F5F9' }}>
                    屏幕共享
                  </Typography>
                </ActionCard>
              </Grid>
              <Grid item xs={6}>
                <ActionCard>
                  <Stop sx={{ color: '#EF4444', mb: 1 }} />
                  <Typography variant="caption" sx={{ color: '#F1F5F9' }}>
                    结束课程
                  </Typography>
                </ActionCard>
              </Grid>
            </Grid>
          </StyledPaper>
        </Grid>
      </Grid>
    </Box>
  );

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
          <Dashboard sx={{ mr: 2, verticalAlign: 'middle' }} />
          互动课堂助手
        </Typography>
        <Typography variant="subtitle1" sx={{ color: 'rgba(248, 250, 252, 0.7)' }}>
          高效管理您的在线课堂，提供完整的教学体验
        </Typography>
      </Box>

      {/* 导航栏 */}
      <StyledPaper sx={{ mb: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box sx={{ display: 'flex', gap: 2 }}>
            {[
              { key: 'overview', label: '概览', icon: Dashboard },
              { key: 'live', label: '直播课堂', icon: VideoCall },
              { key: 'students', label: '学生管理', icon: Group },
              { key: 'analytics', label: '数据分析', icon: Analytics },
            ].map((tab) => (
              <Button
                key={tab.key}
                startIcon={<tab.icon />}
                onClick={() => setCurrentView(tab.key)}
                sx={{
                  color: currentView === tab.key ? '#8B5CF6' : 'rgba(248, 250, 252, 0.7)',
                  borderBottom: currentView === tab.key ? '2px solid #8B5CF6' : 'none',
                  borderRadius: 0,
                  '&:hover': {
                    backgroundColor: 'rgba(139, 92, 246, 0.1)',
                  }
                }}
              >
                {tab.label}
              </Button>
            ))}
          </Box>
          
          <Box sx={{ display: 'flex', gap: 2 }}>
            <IconButton 
              sx={{ color: 'rgba(248, 250, 252, 0.7)' }}
              onClick={() => setClassSettingsDialog(true)}
            >
              <Settings />
            </IconButton>
          </Box>
        </Box>
      </StyledPaper>

      {/* 主内容区域 */}
      {currentView === 'overview' && renderOverview()}
      {currentView === 'live' && selectedClass && renderLiveClassroom()}
      {currentView === 'students' && (
        <Alert severity="info">
          学生管理功能正在开发中，敬请期待...
        </Alert>
      )}
      {currentView === 'analytics' && (
        <Alert severity="info">
          数据分析功能正在开发中，敬请期待...
        </Alert>
      )}

      {/* 创建课程对话框 */}
      <Dialog open={createClassDialog} onClose={() => setCreateClassDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ background: 'linear-gradient(45deg, #8B5CF6 30%, #06B6D4 90%)', color: 'white' }}>
          创建新课程
        </DialogTitle>
        <DialogContent sx={{ mt: 2 }}>
          <TextField
            fullWidth
            label="课程名称"
            value={newClassData.name}
            onChange={(e) => setNewClassData(prev => ({ ...prev, name: e.target.value }))}
            sx={{ mb: 2 }}
          />
          <TextField
            fullWidth
            label="科目"
            value={newClassData.subject}
            onChange={(e) => setNewClassData(prev => ({ ...prev, subject: e.target.value }))}
            sx={{ mb: 2 }}
          />
          <TextField
            fullWidth
            label="课程时长（分钟）"
            type="number"
            value={newClassData.duration}
            onChange={(e) => setNewClassData(prev => ({ ...prev, duration: e.target.value }))}
            sx={{ mb: 2 }}
          />
          <TextField
            fullWidth
            label="课程描述"
            multiline
            rows={3}
            value={newClassData.description}
            onChange={(e) => setNewClassData(prev => ({ ...prev, description: e.target.value }))}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCreateClassDialog(false)}>取消</Button>
          <GlowButton onClick={handleCreateClass}>创建课程</GlowButton>
        </DialogActions>
      </Dialog>

      {/* 课堂设置对话框 */}
      <Dialog open={classSettingsDialog} onClose={() => setClassSettingsDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ background: 'linear-gradient(45deg, #8B5CF6 30%, #06B6D4 90%)', color: 'white' }}>
          课堂设置
        </DialogTitle>
        <DialogContent sx={{ mt: 2 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <FormControlLabel
              control={
                <Switch 
                  checked={classroomSettings.allowChat}
                  onChange={() => toggleClassroomSetting('allowChat')}
                />
              }
              label="允许学生聊天"
            />
            <FormControlLabel
              control={
                <Switch 
                  checked={classroomSettings.allowVideo}
                  onChange={() => toggleClassroomSetting('allowVideo')}
                />
              }
              label="允许学生开启视频"
            />
            <FormControlLabel
              control={
                <Switch 
                  checked={classroomSettings.allowScreenShare}
                  onChange={() => toggleClassroomSetting('allowScreenShare')}
                />
              }
              label="允许屏幕共享"
            />
            <FormControlLabel
              control={
                <Switch 
                  checked={classroomSettings.autoRecord}
                  onChange={() => toggleClassroomSetting('autoRecord')}
                />
              }
              label="自动录制课程"
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setClassSettingsDialog(false)}>取消</Button>
          <GlowButton onClick={() => setClassSettingsDialog(false)}>保存设置</GlowButton>
        </DialogActions>
      </Dialog>



      {/* 浮动操作按钮 */}
      {/* <Fab
        color="primary"
        aria-label="add"
        sx={{
          position: 'fixed',
          bottom: 24,
          right: 24,
          background: 'linear-gradient(45deg, #8B5CF6 30%, #06B6D4 90%)',
        }}
        onClick={() => setCreateClassDialog(true)}
      >
        <Add />
      </Fab> */}
    </Container>
  );
}

export default InteractiveClassroomMenu;