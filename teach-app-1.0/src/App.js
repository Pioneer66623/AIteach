import React from 'react';
import { 
  AppBar, 
  Avatar, 
  Badge, 
  Box, 
  Button,
  Container, 
  CssBaseline, 
  Divider, 
  Drawer, 
  Fab, 
  FormControlLabel,
  IconButton, 
  List, 
  ListItem, 
  ListItemButton, 
  ListItemIcon, 
  ListItemText, 
  Menu, 
  MenuItem, 
  Slider,
  Switch,
  TextField,
  Toolbar, 
  Typography, 
  createTheme, 
  ThemeProvider,
  Dialog,
  CircularProgress,
  Alert,
  Paper,
  InputBase,
  Tooltip,
} from '@mui/material';
import {
  Menu as MenuIcon,
  Search,
  Notifications,
  Home,
  School,
  Create,
  Group,
  Assignment,
  Assessment,
  LibraryBooks,
  Psychology,
  AccountCircle,
  Settings,
  SmartToy,
  AutoAwesome,
  Close,
  Person,
  Folder,
  People,
  Send,
  Chat,
} from '@mui/icons-material';
import HomePage from './HomePage';
import ProfilePage from './ProfilePage';
import { getUserProfile, updateUserProfile } from './services/userProfileApi';
import { chatWithAI, chatWithAIStream } from './services/aiChatApi';
import { DEFAULT_USER_ID, getCurrentUserId } from './config/api';
import SmartLessonCenter from './components/SmartLessonCenter';
import InteractiveClassroomMenu from './components/InteractiveClassroomMenu';
import FileManager from './components/FileManager';
import HomeworkAssessmentCenter from './components/HomeworkAssessmentCenter';
import ExamAssessmentCenter from './components/ExamAssessmentCenter';
import ExamFileManager from './components/ExamFileManager';
import IndividualStudentAnalysis from './components/IndividualStudentAnalysis';
import StudentFileManager from './components/StudentFileManager';
import AIResourceLibrary from './components/AIResourceLibrary';
import AIResourceFileManager from './components/AIResourceFileManager';
import CreativeToolsMenu from './components/CreativeToolsMenu';
import CreativeToolsFileManager from './components/CreativeToolsFileManager';
import StudentManagementList from './components/StudentManagementList';
import LoginPage from './components/LoginPage';


const drawerWidth = 280;

function App() {
  const theme = createTheme({
    palette: {
      mode: 'dark',
      primary: {
        main: '#8B5CF6',
        light: '#A78BFA',
        dark: '#7C3AED',
      },
      secondary: {
        main: '#06B6D4',
        light: '#22D3EE',
        dark: '#0891B2',
      },
      success: {
        main: '#10B981',
        light: '#34D399',
        dark: '#059669',
      },
      background: {
        default: '#0F172A',
        paper: 'rgba(15, 23, 42, 0.85)',
      },
      text: {
        primary: '#F1F5F9',
        secondary: 'rgba(248, 250, 252, 0.7)',
      },
    },
    typography: {
      fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
      h1: {
        fontWeight: 700,
        letterSpacing: '-0.025em',
        background: 'linear-gradient(45deg, #8B5CF6 30%, #06B6D4 90%)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
      },
      h2: {
        fontWeight: 600,
        letterSpacing: '-0.02em',
        background: 'linear-gradient(45deg, #8B5CF6 30%, #06B6D4 90%)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
      },
      h5: {
        background: 'linear-gradient(45deg, #8B5CF6 30%, #06B6D4 90%)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        fontWeight: 'bold',
      },
    },
    shape: {
      borderRadius: 12,
    },
    components: {
      MuiCard: {
        styleOverrides: {
          root: {
            background: 'rgba(15, 23, 42, 0.9)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(139, 92, 246, 0.2)',
            borderRadius: '20px',
          },
        },
      },
      MuiAppBar: {
        styleOverrides: {
          root: {
            background: 'rgba(15, 23, 42, 0.95)',
            backdropFilter: 'blur(20px)',
            borderBottom: '1px solid rgba(139, 92, 246, 0.2)',
          },
        },
      },
      MuiDrawer: {
        styleOverrides: {
          paper: {
            background: 'rgba(15, 23, 42, 0.98)',
            backdropFilter: 'blur(20px)',
            borderRight: '1px solid rgba(139, 92, 246, 0.2)',
          },
        },
      },
    },
  });

  // 登录状态管理
  const [isLoggedIn, setIsLoggedIn] = React.useState(() => {
    // 从 localStorage 读取登录状态，如果不存在则默认为未登录（必须登录才能进入系统）
    const savedLoginState = localStorage.getItem('isLoggedIn');
    return savedLoginState === 'true';
  });
  // 移动端侧边栏开关状态
  const [mobileOpen, setMobileOpen] = React.useState(false);
  // 当前激活的页面标识 - 从 localStorage 读取保存的页面，如果没有则默认为 'home'
  const [currentPage, setCurrentPageState] = React.useState(() => {
    const savedPage = localStorage.getItem('currentPage');
    return savedPage || 'home';
  });
  
  // 包装的 setCurrentPage 函数，在设置页面时同时保存到 localStorage
  const setCurrentPage = (page) => {
    setCurrentPageState(page);
    localStorage.setItem('currentPage', page);
  };
  // 用户头像菜单的锚点元素
  const [anchorEl, setAnchorEl] = React.useState(null);
  // 通知弹窗的显示状态
  const [notificationOpen, setNotificationOpen] = React.useState(false);
  // 个人资料弹窗的显示状态
  const [profileOpen, setProfileOpen] = React.useState(false);
  // AI设置弹窗的显示状态
  const [settingsOpen, setSettingsOpen] = React.useState(false);
  // 搜索弹窗的显示状态
  const [searchOpen, setSearchOpen] = React.useState(false);
  // AI对话弹窗的显示状态
  const [aiChatOpen, setAiChatOpen] = React.useState(false);
  // AI对话消息列表
  const [chatMessages, setChatMessages] = React.useState([
    {
      id: 1,
      role: 'assistant',
      content: '您好！我是AI教学助手，有什么可以帮助您的吗？',
      timestamp: new Date()
    }
  ]);
  // AI对话输入内容
  const [chatInput, setChatInput] = React.useState('');
  // AI对话加载状态
  const [chatLoading, setChatLoading] = React.useState(false);
  // 会话ID（用于保持对话上下文）
  const [sessionId, setSessionId] = React.useState(null);
  // 消息列表滚动引用
  const messagesEndRef = React.useRef(null);

  // 自动滚动到底部
  React.useEffect(() => {
    // 流式输出时也自动滚动，使用smooth保持平滑体验
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [chatMessages]);

  // 页面加载时自动加载用户资料（用于显示头像）
  React.useEffect(() => {
    if (isLoggedIn) {
      // 如果用户已登录，自动加载用户资料
      loadUserProfile().catch(err => {
        console.error('页面加载时加载用户资料失败:', err);
      });
    }
  }, [isLoggedIn]);

  // 发送消息的函数（流式输出）
  const handleSendMessage = async () => {
    const inputText = chatInput.trim();
    if (!inputText || chatLoading) return;
    
    const currentInput = inputText;
    setChatInput(''); // 先清空输入框，提升响应速度
    setChatLoading(true);
    
    // 添加用户消息
    const userMessage = {
      id: Date.now(),
      role: 'user',
      content: currentInput,
      timestamp: new Date()
    };
    
    setChatMessages(prev => [...prev, userMessage]);
    
    // 添加一个占位的AI消息（显示加载状态）
    const loadingMessageId = Date.now() + 1;
    const loadingMessage = {
      id: loadingMessageId,
      role: 'assistant',
      content: '',
      timestamp: new Date(),
      isLoading: true
    };
    setChatMessages(prev => [...prev, loadingMessage]);
    
    try {
      // 使用流式输出API
      await chatWithAIStream(currentInput, {
        onChunk: (chunk) => {
          // 每次收到数据块时，更新消息内容
          setChatMessages(prev => prev.map(msg => 
            msg.id === loadingMessageId 
              ? {
                  ...msg,
                  content: msg.content + chunk,
                  isLoading: true
                }
              : msg
          ));
        },
        onComplete: (fullContent, sessionId) => {
          // 流式输出完成
          if (sessionId) {
            setSessionId(sessionId);
          }
          
          setChatMessages(prev => prev.map(msg => 
            msg.id === loadingMessageId 
              ? {
                  ...msg,
                  content: fullContent || '抱歉，我没有理解您的问题，请重新提问。',
                  isLoading: false
                }
              : msg
          ));
          setChatLoading(false);
        },
        onError: (error) => {
          console.error('AI对话失败:', error);
          
          // 更新错误消息
          setChatMessages(prev => prev.map(msg => 
            msg.id === loadingMessageId 
              ? {
                  ...msg,
                  content: `抱歉，AI服务暂时不可用。错误信息：${error.message || '未知错误'}`,
                  isLoading: false,
                  isError: true
                }
              : msg
          ));
          setChatLoading(false);
        }
      });
      
    } catch (error) {
      console.error('AI对话失败:', error);
      
      // 更新错误消息
      setChatMessages(prev => prev.map(msg => 
        msg.id === loadingMessageId 
          ? {
              ...msg,
              content: `抱歉，AI服务暂时不可用。错误信息：${error.message || '未知错误'}`,
              isLoading: false,
              isError: true
            }
          : msg
      ));
      setChatLoading(false);
    }
  };

  // 处理键盘事件：Enter发送，Shift+Enter换行
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };
  // 个人资料是否处于编辑模式
  const [profileEditMode, setProfileEditMode] = React.useState(false);
  // 个人资料数据状态
  const [profileData, setProfileData] = React.useState(null);
  const [profileUpdateTrigger, setProfileUpdateTrigger] = React.useState(0);
  const [profileLoading, setProfileLoading] = React.useState(false);
  const [profileError, setProfileError] = React.useState(null);
  const [profileSaving, setProfileSaving] = React.useState(false);
  const [settingsData, setSettingsData] = React.useState({
    aiAssistantEnabled: true,
    autoGradingEnabled: true,
    smartRecommendationsEnabled: true,
    voiceInputEnabled: false,
    responseSpeed: 70,
    aiModel: 'gpt-4',
    language: 'zh-CN',
    notificationsEnabled: true,
    darkModeEnabled: true
  });

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleProfileMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  // 加载用户资料数据
  const loadUserProfile = async () => {
    try {
      setProfileLoading(true);
      setProfileError(null);
      console.log('开始加载用户资料...');
      const currentUserId = getCurrentUserId();
      console.log('当前登录用户ID:', currentUserId);
      const profile = await getUserProfile(currentUserId);
      console.log('API返回的原始数据:', profile);
      
      // 确保数据格式正确
      const userName = profile.username || '未设置姓名';
      const profileDataNew = {
        name: userName,
        email: profile.email || '',
        subject: profile.subject || '',
        phone: profile.phone || '',
        department: profile.department || '',
        bio: profile.bio || '',
        avatar: profile.avatar || '',
        // first_name: profile.first_name || '',
        // last_name: profile.last_name || '',
        username: profile.username || ''
      };
      
      console.log('处理后的用户数据:', profileDataNew);
      setProfileData(profileDataNew);
      
    } catch (error) {
      console.error('加载用户资料失败:', error);
      setProfileError('加载用户资料失败，请刷新页面重试');
      
      // 设置默认数据
      const defaultProfileData = {
        name: 'zhang_teacher',
        email: 'zhang.teacher@school.edu.cn',
        subject: '数学',
        phone: '138-0000-0000',
        department: '数学系',
        bio: '从事数学教育15年，专注于AI辅助教学研究。',
        avatar: '',
        // first_name: '张',
        // last_name: '老师',
        username: 'zhang_teacher'
      };
      console.log('设置默认数据:', defaultProfileData);
      setProfileData(defaultProfileData);
    } finally {
      setProfileLoading(false);
    }
  };

  // 静默刷新用户资料（无感刷新，不显示加载状态）
  const refreshUserProfileSilently = async () => {
    try {
      const currentUserId = getCurrentUserId();
      const profile = await getUserProfile(currentUserId);
      console.log('静默刷新获取的用户数据:', profile);
      
      // 确保数据格式正确
      const userName = profile.username || '未设置姓名';
      const profileDataNew = {
        name: userName,
        email: profile.email || '',
        subject: profile.subject || '',
        phone: profile.phone || '',
        department: profile.department || '',
        bio: profile.bio || '',
        avatar: profile.avatar || '',
        username: profile.username || ''
      };
      
      setProfileData(profileDataNew);
    } catch (error) {
      console.error('静默刷新用户资料失败:', error);
      // 静默失败，不显示错误提示
    }
  };

  // 打开个人资料弹窗时加载数据
  const handleProfileOpen = async () => {
    console.log('准备打开个人资料弹窗...');
    setProfileEditMode(false);
    setProfileLoading(true); // 先显示加载状态
    
    try {
      // 先加载数据，再打开弹窗，避免弹窗被撑大的观感
      await loadUserProfile();
      console.log('数据加载完成，打开弹窗');
      setProfileOpen(true); // 数据加载完成后再打开弹窗
    } catch (error) {
      console.error('加载个人资料失败:', error);
      // 即使加载失败也打开弹窗，让用户可以看到错误信息
      setProfileOpen(true);
    } finally {
      // 数据加载完成或失败后，都关闭加载状态
      setProfileLoading(false);
    }
  };

  // 保存用户资料
  const handleSaveProfile = async () => {
    if (!profileData) return;

    try {
      setProfileSaving(true);
      setProfileError(null);

      const profileDataForApi = {
        username: profileData.username || '',
        // last_name: profileData.last_name || '',
        email: profileData.email || '',
        phone: profileData.phone || '',
        subject: profileData.subject || '',
        department: profileData.department || '',
        bio: profileData.bio || ''
      };

      const currentUserId = getCurrentUserId();
      await updateUserProfile(currentUserId, profileDataForApi);
      
      // 保存成功后，先更新本地状态以确保用户信息卡片实时更新
      setProfileEditMode(false);
      setProfileData(prev => ({
        ...prev,
        name: `${profileDataForApi.username || ''}`.trim(),
        username: profileDataForApi.username || prev.username,
        email: profileDataForApi.email || prev.email,
        phone: profileDataForApi.phone || prev.phone,
        subject: profileDataForApi.subject || prev.subject,
        department: profileDataForApi.department || prev.department,
        bio: profileDataForApi.bio || prev.bio
      }));
      
      // 后台静默刷新用户资料，从服务器获取最新数据以确保数据同步（无感刷新）
      refreshUserProfileSilently().catch(err => {
        console.error('静默刷新用户资料失败:', err);
        // 静默失败不影响用户体验，本地数据已经更新
      });
      
      // 触发 ProfilePage 组件刷新用户资料（如果当前页面是 ProfilePage）
      setProfileUpdateTrigger(prev => prev + 1);
      
    } catch (error) {
      console.error('保存用户资料失败:', error);
      setProfileError('保存失败，请检查网络连接后重试');
    } finally {
      setProfileSaving(false);
    }
  };

  const drawer = (
    <Box>
      <Box sx={{ p: 3, textAlign: 'center' }}>
        <Typography variant="h5" sx={{ 
          fontWeight: 'bold',
          background: 'linear-gradient(45deg, #8B5CF6 30%, #06B6D4 90%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
        }}>
          <AutoAwesome sx={{ 
            mr: 1, 
            verticalAlign: 'middle', 
            color: '#8B5CF6',
            filter: 'drop-shadow(0 0 10px rgba(139, 92, 246, 0.5))'
          }} />
          AI教师工作台
        </Typography>
      </Box>
      <Divider sx={{ borderColor: 'rgba(139, 92, 246, 0.2)' }} />
      
      <List sx={{ px: 2, py: 1 }}>
        {/* 快捷导航 */}
        <ListItem sx={{ py: 0.5 }}>
          <ListItemText 
            primary="快捷导航" 
            primaryTypographyProps={{ 
              fontWeight: 'bold', 
              color: '#8B5CF6', 
              fontSize: '14px',
              letterSpacing: '0.5px'
            }}
          />
        </ListItem>
        {[
          { icon: Home, text: '工作台首页', page: 'home' },
          { icon: School, text: '个人中心', page: 'profile' },
        ].map((item, index) => (
          <ListItem key={index} disablePadding sx={{ mb: 0.5 }}>
            <ListItemButton 
              onClick={() => {
                setCurrentPage(item.page);
                setMobileOpen(false);
              }}
              sx={{ 
                borderRadius: '12px',
                transition: 'all 0.3s ease',
                background: currentPage === (item.text === '工作台首页' ? 'home' : 'profile') 
                  ? 'rgba(139, 92, 246, 0.15)' 
                  : 'transparent',
                '&:hover': {
                  background: 'rgba(139, 92, 246, 0.1)',
                  transform: 'translateX(4px)',
                  '& .MuiListItemIcon-root': {
                    color: '#8B5CF6',
                    filter: 'drop-shadow(0 0 5px rgba(139, 92, 246, 0.5))'
                  }
                }
              }}
            >
              <ListItemIcon sx={{ minWidth: 32, mr: 1, transition: 'all 0.3s ease' }}>
                <item.icon fontSize="medium" sx={{ color: 'inherit' }} />
              </ListItemIcon>
              <ListItemText 
                primary={item.text} 
                primaryTypographyProps={{ 
                  fontSize: '14px',
                  fontWeight: 500,
                  color: 'rgba(248, 250, 252, 0.9)'
                }} 
              />
            </ListItemButton>
          </ListItem>
        ))}
      </List>

      <Divider sx={{ borderColor: 'rgba(139, 92, 246, 0.2)', mx: 2 }} />
      
      {/* 核心工作区 */}
      <List sx={{ px: 2, py: 1 }}>
        <ListItem sx={{ py: 0.5 }}>
          <ListItemText 
            primary="核心工作区" 
            primaryTypographyProps={{ 
              fontWeight: 'bold', 
              color: '#10B981', 
              fontSize: '14px',
              letterSpacing: '0.5px'
            }}
          />
        </ListItem>
        {[
          { icon: Create, text: '智能备课中心', page: 'preparation' },
          { icon: Group, text: '互动课堂助手', page: 'classroom' },
          { icon: Assignment, text: '作业与测评中心', page: 'homework' },
          { icon: Assessment, text: '课程与评估管理', page: 'exam' },
          { icon: Person, text: '个体学生分析', page: 'student' },
          { icon: People, text: '学生管理列表', page: 'studentmanagement' },
          { icon: Folder, text: '学生文件管理', page: 'studentfiles' },
          { icon: LibraryBooks, text: '文件管理中心', page: 'filemanager' },
        ].map((item, index) => (
          <ListItem key={index} disablePadding sx={{ mb: 0.5 }}>
            <ListItemButton 
              onClick={() => {
                setCurrentPage(item.page);
                setMobileOpen(false);
              }}
              sx={{ 
                borderRadius: '12px',
                transition: 'all 0.3s ease',
                background: currentPage === item.page 
                  ? 'rgba(139, 92, 246, 0.15)' 
                  : 'transparent',
                '&:hover': {
                  background: 'rgba(16, 185, 129, 0.1)',
                  transform: 'translateX(4px)',
                  '& .MuiListItemIcon-root': {
                    color: '#10B981',
                    filter: 'drop-shadow(0 0 5px rgba(16, 185, 129, 0.5))'
                  }
                }
              }}
            >
              <ListItemIcon sx={{ minWidth: 32, mr: 1, transition: 'all 0.3s ease' }}>
                <item.icon fontSize="medium" sx={{ color: 'inherit' }} />
              </ListItemIcon>
              <ListItemText 
                primary={item.text} 
                primaryTypographyProps={{ 
                  fontSize: '14px',
                  fontWeight: 500,
                  color: 'rgba(248, 250, 252, 0.9)'
                }} 
              />
            </ListItemButton>
          </ListItem>
        ))}
      </List>

      <Divider sx={{ borderColor: 'rgba(139, 92, 246, 0.2)', mx: 2 }} />
      
      {/* 资源与工具区 */}
      <List sx={{ px: 2, py: 1 }}>
        <ListItem sx={{ py: 0.5 }}>
          <ListItemText 
            primary="资源与工具区" 
            primaryTypographyProps={{ 
              fontWeight: 'bold', 
              color: '#06B981', 
              fontSize: '14px',
              letterSpacing: '0.5px'
            }}
          />
        </ListItem>
        {[
          { icon: SmartToy, text: 'AI资源库', page: 'airesource' },
          { icon: Psychology, text: '创意工具集', page: 'creativetools' },
          { icon: Folder, text: '资源文件管理', page: 'resourcefiles' },
          { icon: Create, text: '创意工具文件', page: 'creativefiles' },
        ].map((item, index) => (
          <ListItem key={index} disablePadding sx={{ mb: 0.5 }}>
            <ListItemButton 
              onClick={() => {
                if (item.page) {
                  setCurrentPage(item.page);
                  setMobileOpen(false);
                }
              }}
              sx={{ 
                borderRadius: '12px',
                transition: 'all 0.3s ease',
                background: item.page && currentPage === item.page 
                  ? 'rgba(139, 92, 246, 0.15)' 
                  : 'transparent',
                '&:hover': {
                  background: 'rgba(6, 182, 212, 0.1)',
                  transform: 'translateX(4px)',
                  '& .MuiListItemIcon-root': {
                    color: '#06B6D4',
                    filter: 'drop-shadow(0 0 5px rgba(6, 182, 212, 0.5))'
                  }
                }
              }}
            >
              <ListItemIcon sx={{ minWidth: 32, mr: 1, transition: 'all 0.3s ease' }}>
                <item.icon fontSize="medium" sx={{ color: 'inherit' }} />
              </ListItemIcon>
              <ListItemText 
                primary={item.text} 
                primaryTypographyProps={{ 
                  fontSize: '14px',
                  fontWeight: 500,
                  color: 'rgba(248, 250, 252, 0.9)'
                }} 
              />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
    </Box>
  );

  // 处理登录成功
  const handleLogin = (userId, userData) => {
    setIsLoggedIn(true);
    localStorage.setItem('isLoggedIn', 'true');
    
    // 如果传入了用户信息，保存到localStorage（LoginPage已经保存了，这里确保同步）
    if (userId) {
      localStorage.setItem('currentUserId', userId.toString());
    }
    if (userData) {
      localStorage.setItem('userData', JSON.stringify(userData));
    }
    
    // 登录成功后，加载当前用户的资料
    loadUserProfile().catch(err => {
      console.error('登录后加载用户资料失败:', err);
    });
  };

  // 如果未登录，显示登录页面
  if (!isLoggedIn) {
    return (
      <ThemeProvider theme={theme}>
        <LoginPage onLogin={handleLogin} />
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider theme={theme}>
      <Box sx={{ display: 'flex' }}>
        <CssBaseline />
        
        {/* 应用栏 */}
        <AppBar
          position="fixed"
          sx={{
            width: { md: `calc(100% - ${drawerWidth}px)` },
            ml: { md: `${drawerWidth}px` },
            background: 'rgba(15, 23, 42, 0.95)',
            backdropFilter: 'blur(20px)',
            borderBottom: '1px solid rgba(139, 92, 246, 0.2)',
          }}
        >
          <Toolbar>
            <IconButton
              color="inherit"
              aria-label="open drawer"
              edge="start"
              onClick={handleDrawerToggle}
              sx={{ mr: 2, display: { md: 'none' } }}
            >
              <MenuIcon />
            </IconButton>
            
            <Typography variant="h6" noWrap component="div" sx={{ 
              fontWeight: 'bold',
              background: 'linear-gradient(45deg, #8B5CF6 30%, #06B6D4 90%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              flexGrow: 1
            }}>
              AI教师工作台
            </Typography>
            
            {/* 顶部工具栏右侧：通知、搜索、用户头像 */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              {/* 通知图标：带未读数提示 */}
              <IconButton size="large" color="inherit" onClick={() => setNotificationOpen(true)}>
                <Badge badgeContent={3} color="error">
                  <Notifications />
                </Badge>
              </IconButton>
              
              {/* 全局搜索图标 */}
              <IconButton 
                size="large" 
                color="inherit"
                onClick={() => setSearchOpen(true)}
              >
                <Search />
              </IconButton>
              
              {/* 用户头像：点击展开个人菜单 */}
              <IconButton
                size="large"
                edge="end"
                aria-label="account of current user"
                aria-controls="primary-search-account-menu"
                aria-haspopup="true"
                onClick={handleProfileMenuOpen}
                color="inherit"
              >
                <Avatar sx={{ 
                  width: 32, 
                  height: 32, 
                  bgcolor: profileData?.avatar ? 'transparent' : 'primary.main',
                  background: profileData?.avatar ? 'transparent' : 'linear-gradient(45deg, #8B5CF6 30%, #06B6D4 90%)',
                  fontSize: '14px',
                  fontWeight: 'bold'
                }}
                src={profileData?.avatar || undefined}
                >
                  {!profileData?.avatar && (profileData?.name?.charAt(0) || profileData?.username?.charAt(0) || 'U')}
                </Avatar>
              </IconButton>
            </Box>
          </Toolbar>
        </AppBar>

        {/* 侧边栏 */}
        <Box
          component="nav"
          sx={{ width: { md: drawerWidth }, flexShrink: { md: 0 } }}
          aria-label="mailbox folders"
        >
          <Drawer
            variant="temporary"
            open={mobileOpen}
            onClose={handleDrawerToggle}
            ModalProps={{
              keepMounted: true,
            }}
            sx={{
              display: { xs: 'block', md: 'none' },
              '& .MuiDrawer-paper': { 
                boxSizing: 'border-box', 
                width: drawerWidth,
                background: 'rgba(15, 23, 42, 0.95)',
                backdropFilter: 'blur(20px)',
                borderRight: '1px solid rgba(139, 92, 246, 0.2)',
                '&::-webkit-scrollbar': {
                  display: 'none', // 隐藏 WebKit 浏览器的滚动条
                },
                scrollbarWidth: 'none', // 隐藏 Firefox 的滚动条
                msOverflowStyle: 'none', // 隐藏 IE/Edge 的滚动条
              },
            }}
          >
            {drawer}
          </Drawer>
          <Drawer
            variant="permanent"
            sx={{
              display: { xs: 'none', md: 'block' },
              '& .MuiDrawer-paper': { 
                boxSizing: 'border-box', 
                width: drawerWidth,
                background: 'rgba(15, 23, 42, 0.95)',
                backdropFilter: 'blur(20px)',
                borderRight: '1px solid rgba(139, 92, 246, 0.2)',
                '&::-webkit-scrollbar': {
                  display: 'none', // 隐藏 WebKit 浏览器的滚动条
                },
                scrollbarWidth: 'none', // 隐藏 Firefox 的滚动条
                msOverflowStyle: 'none', // 隐藏 IE/Edge 的滚动条
              },
            }}
            open
          >
            {drawer}
          </Drawer>
        </Box>

        {/* 主内容区域 */}
        <Box
          component="main"
          sx={{
            flexGrow: 1,
            p: 3,
            width: { md: `calc(100% - ${drawerWidth}px)` },
            minHeight: '100vh',
            background: 'linear-gradient(135deg, #0F172A 0%, #1E293B 50%, #334155 100%)',
            position: 'relative',
          }}
        >
          <Toolbar />
          
          {/* 主内容区域：根据 currentPage 动态渲染对应的功能模块 */}
          <Container maxWidth="xl" sx={{ py: 2 }}>
            {/* 工作台首页：展示教学概览、快捷入口与 AI 助手 */}
            {currentPage === 'home' && <HomePage onNavigate={setCurrentPage} />}

            {/* 个人中心：教师个人信息、教学统计、荣誉展示 */}
            {currentPage === 'profile' && <ProfilePage onBack={() => setCurrentPage('home')} onNavigate={setCurrentPage} onProfileUpdate={refreshUserProfileSilently} profileUpdateTrigger={profileUpdateTrigger} />}

            {/* 智能备课中心：AI 一键生成教案、课件、习题与板书模板 */}
            {currentPage === 'preparation' && <SmartLessonCenter />}

            {/* 互动课堂助手：实时点名、抢答、分组讨论、课堂表现记录 */}
            {currentPage === 'classroom' && <InteractiveClassroomMenu />}

            {/* 作业与测评中心：在线布置、自动批改、学情分析、错题归因 */}
            {currentPage === 'homework' && <HomeworkAssessmentCenter onNavigate={setCurrentPage} />}

            {/* 学生课程学习管理：课程学习跟踪、学习进度管理、学习资源管理 */}
            {currentPage === 'exam' && <ExamAssessmentCenter onNavigateToFileManager={() => setCurrentPage('examfiles')} onNavigate={setCurrentPage} />}

            {/* 个体学生分析：学习轨迹、知识图谱、个性预警、成长建议 */}
            {currentPage === 'student' && <IndividualStudentAnalysis />}

            {/* 学生管理列表：学生信息管理、查看学习进度、编辑学生资料 */}
            {currentPage === 'studentmanagement' && <StudentManagementList />}

            {/* 学生文件管理：作业归档、错题本、成长档案、家长共享 */}
            {currentPage === 'studentfiles' && <StudentFileManager />}

            {/* 文件管理中心：教学资源统一存储、标签检索、版本追溯 */}
            {currentPage === 'filemanager' && <FileManager />}

            {/* 考试文件管理：试卷、答题卡、评分标准、扫描件集中管理 */}
            {currentPage === 'examfiles' && <ExamFileManager />}

            {/* AI 资源库：全国优质教案、微课、习题、视频一键搜索 */}
            {currentPage === 'airesource' && <AIResourceLibrary />}

            {/* 资源文件管理：对 AI 资源库下载的资源进行本地分类与管理 */}
            {currentPage === 'resourcefiles' && <AIResourceFileManager />}

            {/* 创意工具集：AI 绘图、语音合成、视频剪辑、H5 课件制作 */}
            {currentPage === 'creativetools' && <CreativeToolsMenu />}

            {/* 创意工具文件：保存并管理用创意工具生成的多媒体作品 */}
            {currentPage === 'creativefiles' && <CreativeToolsFileManager />}

            {/* 兜底提示：当路由未匹配到任何已知模块时显示 */}
            {currentPage !== 'home' && currentPage !== 'profile' && 
             currentPage !== 'preparation' && currentPage !== 'classroom' && 
             currentPage !== 'homework' && currentPage !== 'exam' && 
             currentPage !== 'student' && currentPage !== 'studentmanagement' && currentPage !== 'studentfiles' &&
             currentPage !== 'filemanager' && currentPage !== 'examfiles' &&
             currentPage !== 'airesource' && currentPage !== 'resourcefiles' &&
             currentPage !== 'creativetools' && currentPage !== 'creativefiles' && (
              <Box sx={{ textAlign: 'center', py: 8 }}>
                <Typography variant="h4" sx={{ mb: 2, color: 'text.secondary' }}>
                  功能开发中
                </Typography>
                <Typography variant="body1" color="text.secondary">
                  该功能模块正在开发中，敬请期待...
                </Typography>
              </Box>
            )}
          </Container>
        </Box>

        {/* 通知弹窗 */}
        <Dialog
          open={notificationOpen}
          onClose={() => setNotificationOpen(false)}
          PaperProps={{
            sx: {
              background: 'rgba(15, 23, 42, 0.95)',
              backdropFilter: 'blur(20px)',
              border: '1px solid rgba(139, 92, 246, 0.2)',
              borderRadius: '16px',
              maxWidth: 600,
              width: '80%',
              maxHeight: '80vh',
            }
          }}
        >
          <Box sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6" sx={{ 
                fontWeight: 'bold',
                background: 'linear-gradient(45deg, #8B5CF6 30%, #06B6D4 90%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}>
                通知中心
              </Typography>
              <IconButton 
                onClick={() => setNotificationOpen(false)}
                sx={{ 
                  color: 'text.secondary',
                  '&:hover': { 
                    background: 'rgba(139, 92, 246, 0.1)',
                    color: '#8B5CF6' 
                  }
                }}
              >
                <Close />
              </IconButton>
            </Box>
            
            <Divider sx={{ borderColor: 'rgba(139, 92, 246, 0.2)', mb: 2 }} />
            
            <Box sx={{ 
              maxHeight: 500, 
              overflowY: 'auto',
              '&::-webkit-scrollbar': {
                display: 'none'
              },
              msOverflowStyle: 'none',
              scrollbarWidth: 'none'
            }}>
              <MenuItem onClick={() => setNotificationOpen(false)} sx={{ 
                borderRadius: '12px', 
                mb: 1,
                p: 2,
                '&:hover': { background: 'rgba(139, 92, 246, 0.1)' }
              }}>
                <ListItemIcon>
                  <Assignment fontSize="small" sx={{ color: '#F59E0B' }} />
                </ListItemIcon>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="body2" sx={{ fontWeight: 'bold', mb: 0.5 }}>
                    新作业待批改
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    数学作业已完成提交，共23份作业等待批改
                  </Typography>
                  <Typography variant="caption" sx={{ color: '#8B5CF6', display: 'block', mt: 0.5 }}>
                    3分钟前
                  </Typography>
                </Box>
              </MenuItem>

              <MenuItem onClick={() => setNotificationOpen(false)} sx={{ 
                borderRadius: '12px', 
                mb: 1,
                p: 2,
                '&:hover': { background: 'rgba(139, 92, 246, 0.1)' }
              }}>
                <ListItemIcon>
                  <Group fontSize="small" sx={{ color: '#10B981' }} />
                </ListItemIcon>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="body2" sx={{ fontWeight: 'bold', mb: 0.5 }}>
                    学生提问
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    张小明在数学课程中提出了关于二次函数的问题
                  </Typography>
                  <Typography variant="caption" sx={{ color: '#8B5CF6', display: 'block', mt: 0.5 }}>
                    15分钟前
                  </Typography>
                </Box>
              </MenuItem>

              <MenuItem onClick={() => setNotificationOpen(false)} sx={{ 
                borderRadius: '12px', 
                mb: 1,
                p: 2,
                '&:hover': { background: 'rgba(139, 92, 246, 0.1)' }
              }}>
                <ListItemIcon>
                  <Assessment fontSize="small" sx={{ color: '#8B5CF6' }} />
                </ListItemIcon>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="body2" sx={{ fontWeight: 'bold', mb: 0.5 }}>
                    考试结果已生成
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    期中考试分析报告已完成，可查看详细统计数据
                  </Typography>
                  <Typography variant="caption" sx={{ color: '#8B5CF6', display: 'block', mt: 0.5 }}>
                    1小时前
                  </Typography>
                </Box>
              </MenuItem>

              <MenuItem onClick={() => setNotificationOpen(false)} sx={{ 
                borderRadius: '12px', 
                mb: 1,
                p: 2,
                '&:hover': { background: 'rgba(139, 92, 246, 0.1)' }
              }}>
                <ListItemIcon>
                  <Create fontSize="small" sx={{ color: '#06B6D4' }} />
                </ListItemIcon>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="body2" sx={{ fontWeight: 'bold', mb: 0.5 }}>
                    智能备课完成
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    明天课程的AI辅助备课已完成，请查看建议内容
                  </Typography>
                  <Typography variant="caption" sx={{ color: '#8B5CF6', display: 'block', mt: 0.5 }}>
                    2小时前
                  </Typography>
                </Box>
              </MenuItem>

              <Divider sx={{ borderColor: 'rgba(139, 92, 246, 0.2)', my: 2 }} />
              
              <MenuItem onClick={() => setNotificationOpen(false)} sx={{ 
                borderRadius: '12px',
                p: 2,
                background: 'rgba(139, 92, 246, 0.1)',
                '&:hover': { background: 'rgba(139, 92, 246, 0.2)' }
              }}>
                <Typography variant="body2" sx={{ 
                  color: '#8B5CF6', 
                  textAlign: 'center', 
                  width: '100%',
                  fontWeight: 'bold'
                }}>
                  查看全部通知
                </Typography>
              </MenuItem>
            </Box>
          </Box>
        </Dialog>

        {/* 用户菜单 */}
        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleMenuClose}
          PaperProps={{
            sx: {
              background: 'rgba(15, 23, 42, 0.95)',
              backdropFilter: 'blur(20px)',
              border: '1px solid rgba(139, 92, 246, 0.2)',
              borderRadius: '12px',
              mt: 1,
              '& .MuiMenuItem-root': {
                color: 'text.primary',
                '&:hover': {
                  background: 'rgba(139, 92, 246, 0.1)',
                }
              }
            }
          }}
        >
          <MenuItem onClick={() => {
            setAnchorEl(null);
            handleProfileOpen();
          }}>
            <ListItemIcon>
              <AccountCircle fontSize="small" sx={{ color: '#8B5CF6' }} />
            </ListItemIcon>
            <Typography variant="body1">个人资料</Typography>
          </MenuItem>
          <MenuItem onClick={() => {
            setAnchorEl(null);
            setSettingsOpen(true);
          }}>
            <ListItemIcon>
              <Settings fontSize="small" sx={{ color: '#06B6D4' }} />
            </ListItemIcon>
            <Typography variant="body1">AI 设置</Typography>
          </MenuItem>
          <Divider sx={{ borderColor: 'rgba(139, 92, 246, 0.2)' }} />
          <MenuItem onClick={() => {
            handleMenuClose();
            // 退出登录：清除登录状态和用户信息，并跳转到登录页面
            setIsLoggedIn(false);
            localStorage.setItem('isLoggedIn', 'false');
            // 清除用户相关信息
            localStorage.removeItem('currentUserId');
            localStorage.removeItem('authToken');
            localStorage.removeItem('userData');
          }}>
            <ListItemIcon>
              <SmartToy fontSize="small" sx={{ color: '#8B5CF6' }} />
            </ListItemIcon>
            <Typography variant="body1">退出登录</Typography>
          </MenuItem>
        </Menu>

        {/* 个人资料弹窗 */}
        <Dialog
          open={profileOpen}
          onClose={() => {
            setProfileOpen(false);
            setProfileEditMode(false);
          }}
          maxWidth="sm"
          fullWidth
          PaperProps={{
            sx: {
              background: 'rgba(15, 23, 42, 0.98)',
              backdropFilter: 'blur(20px)',
              border: '1px solid rgba(139, 92, 246, 0.2)',
              borderRadius: '16px',
              color: 'text.primary',
              maxWidth: '600px',
              width: '80%',
              minHeight: '600px', // 设置最小高度，避免弹窗被撑大的观感
              maxHeight: '90vh',
              overflow: 'hidden'
            }
          }}
        >
          <Box sx={{ 
            p: 3,
            position: 'relative',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden'
          }}>
            {/* 标题栏 */}
            <Box sx={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center', 
              mb: 3,
              pb: 2,
              borderBottom: '1px solid rgba(139, 92, 246, 0.2)',
              flexShrink: 0
            }}>
              <Typography variant="h5" sx={{ 
                fontWeight: 'bold',
                background: 'linear-gradient(45deg, #8B5CF6 30%, #06B6D4 90%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent'
              }}>
                个人资料
              </Typography>
              <IconButton 
                onClick={() => {
                  setProfileOpen(false);
                  setProfileEditMode(false);
                }}
                sx={{ 
                  color: 'text.secondary',
                  '&:hover': { 
                    background: 'rgba(139, 92, 246, 0.1)',
                    color: '#8B5CF6'
                  }
                }}
              >
                <Close />
              </IconButton>
            </Box>

            {/* 头像和基本信息 */}
            <Box sx={{ 
              display: 'flex', 
              flexDirection: 'column', 
              alignItems: 'center', 
              mb: 3,
              p: 3,
              border: '1px solid rgba(139, 92, 246, 0.2)',
              borderRadius: '12px',
              background: 'rgba(139, 92, 246, 0.05)',
              flexShrink: 0
            }}>
              {profileLoading ? (
                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <CircularProgress sx={{ mb: 2 }} />
                  <Typography variant="body2">正在加载用户资料...</Typography>
                </Box>
              ) : (
                <>
                  {/* 
                    教师头像组件：用于在“个人资料”弹窗顶部展示教师头像或姓名首字母
                    - 若 profileData.avatar 存在，则直接显示头像图片
                    - 若无头像，则显示姓名首字母作为占位，背景为渐变紫色
                    - 尺寸 80×80，字体 2rem，加粗，底部留 2 间距
                  */}
                  <Avatar 
                    sx={{ 
                      width: 80, 
                      height: 80, 
                      mb: 2,
                      fontSize: '2rem',
                      fontWeight: 'bold',
                      background: profileData?.avatar ? 'transparent' : 'linear-gradient(45deg, #8B5CF6 30%, #06B6D4 90%)'
                    }}
                    src={profileData?.avatar || undefined}
                  >
                    {/* 无头像时，优先取 name 首字母，其次 username，最后兜底显示 "U" */}
                    {!profileData?.avatar && (profileData?.name?.charAt(0) || profileData?.username?.charAt(0) || 'U')}
                  </Avatar>
                  <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 1 }}>
                    {profileData?.name || profileData?.username || '未设置姓名'}
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    {profileData?.subject || '未设置科目'}教师 • {profileData?.department || '未设置部门'}
                  </Typography>
                  {/* <Typography variant="caption" sx={{ color: 'text.secondary', mt: 1 }}>
                    {profileData ? '资料已加载' : '暂无数据'}
                  </Typography> */}
                </>
              )}
            </Box>

            {/* 错误信息显示 */}
            {profileError && (
              <Alert severity="error" sx={{ mb: 2, flexShrink: 0 }}>
                {profileError}
              </Alert>
            )}

            {/* 详细信息 */}
            <Box sx={{ 
              flex: 1,
              overflow: 'auto',
              px: 1,
              maxHeight: 'calc(90vh - 400px)',
              '&::-webkit-scrollbar': {
                display: 'none'
              },
              msOverflowStyle: 'none',
              scrollbarWidth: 'none'
            }}>
              <Box sx={{ mb: 3 }}>
                <Typography variant="subtitle2" sx={{ color: '#8B5CF6', mb: 1, fontWeight: 'bold' }}>
                  基本信息
                </Typography>
                
                {profileEditMode ? (
                  // 编辑模式
                  <Box sx={{ space: 2 }}>
                    <TextField
                      fullWidth
                      label="姓名"
                      value={profileData?.username || ''}
                      onChange={(e) => setProfileData({...profileData, username: e.target.value})}
                      sx={{ mb: 2 }}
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
                    />
                    <TextField
                      fullWidth
                      label="邮箱"
                      value={profileData?.email || ''}
                      onChange={(e) => setProfileData({...profileData, email: e.target.value})}
                      sx={{ mb: 2 }}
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
                    />
                    <TextField
                      fullWidth
                      label="科目"
                      value={profileData?.subject || ''}
                      onChange={(e) => setProfileData({...profileData, subject: e.target.value})}
                      sx={{ mb: 2 }}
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
                    />
                    <TextField
                      fullWidth
                      label="电话"
                      value={profileData?.phone || ''}
                      onChange={(e) => setProfileData({...profileData, phone: e.target.value})}
                      sx={{ mb: 2 }}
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
                    />
                    <TextField
                      fullWidth
                      label="部门"
                      value={profileData?.department || ''}
                      onChange={(e) => setProfileData({...profileData, department: e.target.value})}
                      sx={{ mb: 2 }}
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
                    />
                    <TextField
                      fullWidth
                      multiline
                      rows={3}
                      label="个人简介"
                      value={profileData?.bio || ''}
                      onChange={(e) => setProfileData({...profileData, bio: e.target.value})}
                      sx={{ mb: 2 }}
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
                    />
                  </Box>
                ) : (
                  // 查看模式
                  <Box sx={{ 
                    p: 2,
                    background: 'rgba(139, 92, 246, 0.05)',
                    borderRadius: '8px',
                    border: '1px solid rgba(139, 92, 246, 0.1)'
                  }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2" sx={{ color: 'text.secondary' }}>邮箱:</Typography>
                      <Typography variant="body2">{profileData?.email || '未设置'}</Typography>
                    </Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2" sx={{ color: 'text.secondary' }}>科目:</Typography>
                      <Typography variant="body2">{profileData?.subject || '未设置'}</Typography>
                    </Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2" sx={{ color: 'text.secondary' }}>电话:</Typography>
                      <Typography variant="body2">{profileData?.phone || '未设置'}</Typography>
                    </Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2" sx={{ color: 'text.secondary' }}>部门:</Typography>
                      <Typography variant="body2">{profileData?.department || '未设置'}</Typography>
                    </Box>
                    <Box sx={{ mt: 2 }}>
                      <Typography variant="body2" sx={{ color: 'text.secondary', mb: 1 }}>个人简介:</Typography>
                      <Typography variant="body2">{profileData?.bio || '暂无个人简介'}</Typography>
                    </Box>
                  </Box>
                )}
              </Box>
            </Box>

            {/* 底部按钮 */}
            <Box sx={{ 
              display: 'flex', 
              justifyContent: 'flex-end', 
              gap: 2,
              mt: 3,
              pt: 2,
              borderTop: '1px solid rgba(139, 92, 246, 0.2)',
              flexShrink: 0
            }}>
              {profileEditMode ? (
                <>
                  <Button 
                    onClick={() => setProfileEditMode(false)}
                    sx={{ 
                      color: 'text.secondary',
                      '&:hover': { background: 'rgba(139, 92, 246, 0.1)' }
                    }}
                  >
                    取消
                  </Button>
                  <Button 
                    onClick={handleSaveProfile}
                    variant="contained"
                    disabled={profileSaving}
                    startIcon={profileSaving && <CircularProgress size={16} />}
                    sx={{ 
                      background: 'linear-gradient(45deg, #8B5CF6 30%, #06B6D4 90%)',
                      '&:hover': {
                        background: 'linear-gradient(45deg, #7C3AED 30%, #0891B2 90%)',
                        transform: 'scale(1.05)',
                        boxShadow: '0 0 20px rgba(139, 92, 246, 0.3)'
                      },
                      '&:disabled': {
                        background: 'rgba(139, 92, 246, 0.5)',
                        color: 'white'
                      }
                    }}
                  >
                    {profileSaving ? '保存中...' : '保存修改'}
                  </Button>
                </>
              ) : (
                <Button 
                  onClick={() => setProfileEditMode(true)}
                  variant="contained"
                  sx={{ 
                    background: 'linear-gradient(45deg, #8B5CF6 30%, #06B6D4 90%)',
                    '&:hover': {
                      background: 'linear-gradient(45deg, #7C3AED 30%, #0891B2 90%)',
                      transform: 'scale(1.05)',
                      boxShadow: '0 0 20px rgba(139, 92, 246, 0.3)'
                    }
                  }}
                >
                  编辑资料
                </Button>
              )}
            </Box>
          </Box>
        </Dialog>

        {/* AI设置弹窗 */}
        <Dialog
          open={settingsOpen}
          onClose={() => setSettingsOpen(false)}
          maxWidth="md"
          fullWidth
          PaperProps={{
            sx: {
              background: 'rgba(15, 23, 42, 0.98)',
              backdropFilter: 'blur(20px)',
              border: '1px solid rgba(139, 92, 246, 0.2)',
              borderRadius: '16px',
              color: 'text.primary',
              maxWidth: '700px',
              width: '85%',
              maxHeight: '80vh'
            }
          }}
        >
          <Box sx={{ 
            p: 3,
            position: 'relative',
            height: '100%',
            display: 'flex',
            flexDirection: 'column'
          }}>
            {/* 标题栏 */}
            <Box sx={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center', 
              mb: 3,
              pb: 2,
              borderBottom: '1px solid rgba(139, 92, 246, 0.2)'
            }}>
              <Typography variant="h5" sx={{ 
                fontWeight: 'bold',
                background: 'linear-gradient(45deg, #8B5CF6 30%, #06B6D4 90%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent'
              }}>
                AI设置
              </Typography>
              <IconButton 
                onClick={() => setSettingsOpen(false)}
                sx={{ 
                  color: 'text.secondary',
                  '&:hover': { 
                    background: 'rgba(139, 92, 246, 0.1)',
                    color: '#8B5CF6'
                  }
                }}
              >
                <Close />
              </IconButton>
            </Box>

            {/* 设置内容 */}
            <Box sx={{ 
              flex: 1,
              overflow: 'auto',
              maxHeight: '500px',
              px: 1,
              '&::-webkit-scrollbar': {
                display: 'none'
              },
              msOverflowStyle: 'none',
              scrollbarWidth: 'none'
            }}>
              {/* AI助手设置 */}
              <Box sx={{ mb: 4 }}>
                <Typography variant="h6" sx={{ color: '#8B5CF6', mb: 2, fontWeight: 'bold' }}>
                  智能助手
                </Typography>
                
                <Box sx={{ 
                  p: 3,
                  background: 'rgba(139, 92, 246, 0.05)',
                  borderRadius: '12px',
                  border: '1px solid rgba(139, 92, 246, 0.1)'
                }}>
                  <FormControlLabel
                    control={
                      <Switch 
                        checked={settingsData.aiAssistantEnabled}
                        onChange={(e) => setSettingsData({...settingsData, aiAssistantEnabled: e.target.checked})}
                        sx={{
                          '& .MuiSwitch-switchBase.Mui-checked': {
                            color: '#8B5CF6',
                          },
                          '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                            backgroundColor: '#8B5CF6',
                          },
                        }}
                      />
                    }
                    label="启用AI智能助手"
                    sx={{ 
                      color: 'text.primary',
                      mb: 2,
                      '& .MuiFormControlLabel-label': {
                        fontSize: '16px',
                        fontWeight: '500'
                      }
                    }}
                  />

                  <Box sx={{ mt: 3 }}>
                    <Typography variant="body2" sx={{ color: 'text.secondary', mb: 1 }}>
                      响应速度: {settingsData.responseSpeed}%
                    </Typography>
                    <Slider
                      value={settingsData.responseSpeed}
                      onChange={(e, value) => setSettingsData({...settingsData, responseSpeed: value})}
                      min={10}
                      max={100}
                      step={10}
                      marks={[
                        { value: 10, label: '慢' },
                        { value: 50, label: '中' },
                        { value: 100, label: '快' }
                      ]}
                      sx={{
                        color: '#8B5CF6',
                        '& .MuiSlider-thumb': {
                          backgroundColor: '#8B5CF6',
                        },
                        '& .MuiSlider-track': {
                          backgroundColor: '#8B5CF6',
                        },
                        '& .MuiSlider-rail': {
                          backgroundColor: 'rgba(139, 92, 246, 0.3)',
                        }
                      }}
                    />
                  </Box>
                </Box>
              </Box>

              {/* 教学功能设置 */}
              <Box sx={{ mb: 4 }}>
                <Typography variant="h6" sx={{ color: '#06B6D4', mb: 2, fontWeight: 'bold' }}>
                  教学功能
                </Typography>
                
                <Box sx={{ 
                  p: 3,
                  background: 'rgba(6, 182, 212, 0.05)',
                  borderRadius: '12px',
                  border: '1px solid rgba(6, 182, 212, 0.1)'
                }}>
                  <FormControlLabel
                    control={
                      <Switch 
                        checked={settingsData.autoGradingEnabled}
                        onChange={(e) => setSettingsData({...settingsData, autoGradingEnabled: e.target.checked})}
                        sx={{
                          '& .MuiSwitch-switchBase.Mui-checked': {
                            color: '#06B6D4',
                          },
                          '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                            backgroundColor: '#06B6D4',
                          },
                        }}
                      />
                    }
                    label="自动批改功能"
                    sx={{ 
                      color: 'text.primary',
                      mb: 2,
                      '& .MuiFormControlLabel-label': {
                        fontSize: '16px',
                        fontWeight: '500'
                      }
                    }}
                  />

                  <FormControlLabel
                    control={
                      <Switch 
                        checked={settingsData.smartRecommendationsEnabled}
                        onChange={(e) => setSettingsData({...settingsData, smartRecommendationsEnabled: e.target.checked})}
                        sx={{
                          '& .MuiSwitch-switchBase.Mui-checked': {
                            color: '#10B981',
                          },
                          '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                            backgroundColor: '#10B981',
                          },
                        }}
                      />
                    }
                    label="智能推荐功能"
                    sx={{ 
                      color: 'text.primary',
                      mb: 2,
                      '& .MuiFormControlLabel-label': {
                        fontSize: '16px',
                        fontWeight: '500'
                      }
                    }}
                  />
                </Box>
              </Box>

              {/* 界面设置 */}
              <Box sx={{ mb: 4 }}>
                <Typography variant="h6" sx={{ color: '#F59E0B', mb: 2, fontWeight: 'bold' }}>
                  界面设置
                </Typography>
                
                <Box sx={{ 
                  p: 3,
                  background: 'rgba(245, 158, 11, 0.05)',
                  borderRadius: '12px',
                  border: '1px solid rgba(245, 158, 11, 0.1)'
                }}>
                  <FormControlLabel
                    control={
                      <Switch 
                        checked={settingsData.notificationsEnabled}
                        onChange={(e) => setSettingsData({...settingsData, notificationsEnabled: e.target.checked})}
                        sx={{
                          '& .MuiSwitch-switchBase.Mui-checked': {
                            color: '#F59E0B',
                          },
                          '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                            backgroundColor: '#F59E0B',
                          },
                        }}
                      />
                    }
                    label="通知提醒"
                    sx={{ 
                      color: 'text.primary',
                      mb: 2,
                      '& .MuiFormControlLabel-label': {
                        fontSize: '16px',
                        fontWeight: '500'
                      }
                    }}
                  />

                  <FormControlLabel
                    control={
                      <Switch 
                        checked={settingsData.voiceInputEnabled}
                        onChange={(e) => setSettingsData({...settingsData, voiceInputEnabled: e.target.checked})}
                        sx={{
                          '& .MuiSwitch-switchBase.Mui-checked': {
                            color: '#EF4444',
                          },
                          '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                            backgroundColor: '#EF4444',
                          },
                        }}
                      />
                    }
                    label="语音输入"
                    sx={{ 
                      color: 'text.primary',
                      mb: 2,
                      '& .MuiFormControlLabel-label': {
                        fontSize: '16px',
                        fontWeight: '500'
                      }
                    }}
                  />
                </Box>
              </Box>

              {/* 高级设置 */}
              <Box sx={{ mb: 3 }}>
                <Typography variant="h6" sx={{ color: '#8B5CF6', mb: 2, fontWeight: 'bold' }}>
                  高级设置
                </Typography>
                
                <Box sx={{ 
                  p: 3,
                  background: 'rgba(139, 92, 246, 0.05)',
                  borderRadius: '12px',
                  border: '1px solid rgba(139, 92, 246, 0.1)'
                }}>
                  <TextField
                    fullWidth
                    select
                    label="AI模型"
                    value={settingsData.aiModel}
                    onChange={(e) => setSettingsData({...settingsData, aiModel: e.target.value})}
                    SelectProps={{
                      native: true,
                    }}
                    sx={{ mb: 2 }}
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
                  >
                    <option value="gpt-4">GPT-4 (推荐)</option>
                    <option value="gpt-3.5">GPT-3.5</option>
                    <option value="claude">Claude</option>
                    <option value="gemini">Gemini</option>
                  </TextField>

                  <TextField
                    fullWidth
                    select
                    label="语言设置"
                    value={settingsData.language}
                    onChange={(e) => setSettingsData({...settingsData, language: e.target.value})}
                    SelectProps={{
                      native: true,
                    }}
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
                  >
                    <option value="zh-CN">简体中文</option>
                    <option value="zh-TW">繁體中文</option>
                    <option value="en-US">English</option>
                  </TextField>
                </Box>
              </Box>
            </Box>

            {/* 底部按钮 */}
            <Box sx={{ 
              display: 'flex', 
              justifyContent: 'flex-end', 
              gap: 2,
              mt: 3,
              pt: 2,
              borderTop: '1px solid rgba(139, 92, 246, 0.2)'
            }}>
              <Button 
                onClick={() => setSettingsOpen(false)}
                sx={{ 
                  color: 'text.secondary',
                  '&:hover': { background: 'rgba(139, 92, 246, 0.1)' }
                }}
              >
                取消
              </Button>
              <Button 
                onClick={() => {
                  // 这里可以添加保存设置的逻辑
                  console.log('保存设置:', settingsData);
                  setSettingsOpen(false);
                }}
                variant="contained"
                sx={{ 
                  background: 'linear-gradient(45deg, #8B5CF6 30%, #06B6D4 90%)',
                  '&:hover': {
                    background: 'linear-gradient(45deg, #7C3AED 30%, #0891B2 90%)',
                    transform: 'scale(1.05)',
                    boxShadow: '0 0 20px rgba(139, 92, 246, 0.3)'
                  }
                }}
              >
                保存设置
              </Button>
            </Box>
          </Box>
        </Dialog>

        {/* 全局搜索弹窗 */}
        <Dialog
          open={searchOpen}
          onClose={() => setSearchOpen(false)}
          PaperProps={{
            sx: {
              background: 'rgba(15, 23, 42, 0.98)',
              backdropFilter: 'blur(20px)',
              border: '1px solid rgba(139, 92, 246, 0.2)',
              borderRadius: '16px',
              maxWidth: '600px',
              width: '90%',
              maxHeight: '80vh'
            }
          }}
        >
          <Box sx={{ 
            p: 3,
            position: 'relative'
          }}>
            {/* 标题栏 */}
            <Box sx={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center', 
              mb: 3,
              pb: 2,
              borderBottom: '1px solid rgba(139, 92, 246, 0.2)'
            }}>
              <Typography variant="h5" sx={{ 
                fontWeight: 'bold',
                background: 'linear-gradient(45deg, #8B5CF6 30%, #06B6D4 90%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent'
              }}>
                全局搜索
              </Typography>
              <IconButton 
                onClick={() => setSearchOpen(false)}
                sx={{ 
                  color: 'text.secondary',
                  '&:hover': { 
                    background: 'rgba(139, 92, 246, 0.1)',
                    color: '#8B5CF6'
                  }
                }}
              >
                <Close />
              </IconButton>
            </Box>

            {/* 搜索输入框 */}
            <Box sx={{ position: 'relative', mb: 3 }}>
              <TextField
                fullWidth
                variant="outlined"
                placeholder="搜索学生、课程、作业、资料..."
                InputProps={{
                  startAdornment: <Search sx={{ color: '#8B5CF6', mr: 2 }} />,
                  sx: {
                    background: 'rgba(139, 92, 246, 0.05)',
                    '& .MuiOutlinedInput-root': {
                      '& fieldset': { borderColor: 'rgba(139, 92, 246, 0.3)' },
                      '&:hover fieldset': { borderColor: '#8B5CF6' },
                      '&.Mui-focused fieldset': { borderColor: '#8B5CF6' }
                    }
                  }
                }}
                autoFocus
              />
            </Box>

            {/* 搜索结果 */}
            <Box sx={{ 
              maxHeight: '400px',
              overflow: 'auto',
              '&::-webkit-scrollbar': {
                display: 'none'
              },
              msOverflowStyle: 'none',
              scrollbarWidth: 'none'
            }}>
              <Typography variant="h6" sx={{ color: '#8B5CF6', mb: 2, fontWeight: 'bold' }}>
                最近搜索
              </Typography>
              
              {/* 学生搜索结果 */}
              <MenuItem sx={{ 
                borderRadius: '12px', 
                mb: 1,
                p: 2,
                '&:hover': { background: 'rgba(139, 92, 246, 0.1)' }
              }}>
                <ListItemIcon>
                  <AccountCircle fontSize="small" sx={{ color: '#8B5CF6' }} />
                </ListItemIcon>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="body2" sx={{ fontWeight: 'bold', mb: 0.5 }}>
                    张小明
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    数学成绩：85分 | 上次登录：2小时前
                  </Typography>
                </Box>
              </MenuItem>

              <MenuItem sx={{ 
                borderRadius: '12px', 
                mb: 1,
                p: 2,
                '&:hover': { background: 'rgba(139, 92, 246, 0.1)' }
              }}>
                <ListItemIcon>
                  <AccountCircle fontSize="small" sx={{ color: '#8B5CF6' }} />
                </ListItemIcon>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="body2" sx={{ fontWeight: 'bold', mb: 0.5 }}>
                    李小红
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    物理成绩：92分 | 上次登录：1天前
                  </Typography>
                </Box>
              </MenuItem>

              {/* 课程搜索结果 */}
              <Typography variant="h6" sx={{ color: '#06B6D4', mb: 2, fontWeight: 'bold', mt: 3 }}>
                课程相关
              </Typography>

              <MenuItem sx={{ 
                borderRadius: '12px', 
                mb: 1,
                p: 2,
                '&:hover': { background: 'rgba(6, 182, 212, 0.1)' }
              }}>
                <ListItemIcon>
                  <School fontSize="small" sx={{ color: '#06B6D4' }} />
                </ListItemIcon>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="body2" sx={{ fontWeight: 'bold', mb: 0.5 }}>
                    高等数学 - 函数与极限
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    已发布作业3份 | 待批改作业12份
                  </Typography>
                </Box>
              </MenuItem>

              <MenuItem sx={{ 
                borderRadius: '12px', 
                mb: 1,
                p: 2,
                '&:hover': { background: 'rgba(6, 182, 212, 0.1)' }
              }}>
                <ListItemIcon>
                  <School fontSize="small" sx={{ color: '#06B6D4' }} />
                </ListItemIcon>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="body2" sx={{ fontWeight: 'bold', mb: 0.5 }}>
                    线性代数 - 矩阵运算
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    智能备课材料已准备 | 互动课件3个
                  </Typography>
                </Box>
              </MenuItem>

              {/* 作业搜索结果 */}
              <Typography variant="h6" sx={{ color: '#10B981', mb: 2, fontWeight: 'bold', mt: 3 }}>
                作业管理
              </Typography>

              <MenuItem sx={{ 
                borderRadius: '12px', 
                mb: 1,
                p: 2,
                '&:hover': { background: 'rgba(16, 185, 129, 0.1)' }
              }}>
                <ListItemIcon>
                  <Assignment fontSize="small" sx={{ color: '#10B981' }} />
                </ListItemIcon>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="body2" sx={{ fontWeight: 'bold', mb: 0.5 }}>
                    数学作业：二次函数专项练习
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    提交率：23/30 | 平均分：78.5分
                  </Typography>
                </Box>
              </MenuItem>

              <MenuItem sx={{ 
                borderRadius: '12px', 
                mb: 1,
                p: 2,
                '&:hover': { background: 'rgba(16, 185, 129, 0.1)' }
              }}>
                <ListItemIcon>
                  <Assignment fontSize="small" sx={{ color: '#10B981' }} />
                </ListItemIcon>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="body2" sx={{ fontWeight: 'bold', mb: 0.5 }}>
                    物理作业：牛顿运动定律应用
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    提交率：28/30 | 待批改：5份
                  </Typography>
                </Box>
              </MenuItem>

              {/* 快捷搜索标签 */}
              <Typography variant="h6" sx={{ color: '#F59E0B', mb: 2, fontWeight: 'bold', mt: 3 }}>
                快捷搜索
              </Typography>
              
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {['待批改作业', '学生成绩', '课程资料', '智能备课', '今日课堂', '班级统计'].map((tag) => (
                  <Box
                    key={tag}
                    sx={{
                      px: 2,
                      py: 1,
                      background: 'rgba(245, 158, 11, 0.1)',
                      border: '1px solid rgba(245, 158, 11, 0.3)',
                      borderRadius: '20px',
                      color: '#F59E0B',
                      fontSize: '14px',
                      cursor: 'pointer',
                      '&:hover': {
                        background: 'rgba(245, 158, 11, 0.2)',
                        transform: 'scale(1.05)'
                      }
                    }}
                  >
                    {tag}
                  </Box>
                ))}
              </Box>
            </Box>
          </Box>
        </Dialog>

        {/* AI助手浮动按钮 */}
        <Tooltip 
          title={
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                fontSize: '15px',
                fontWeight: 500,
                letterSpacing: '0.3px',
                background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.95) 0%, rgba(6, 182, 212, 0.95) 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                textShadow: '0 0 20px rgba(139, 92, 246, 0.5)',
                py: 0.5,
              }}
            >
              <AutoAwesome sx={{ fontSize: 18, color: '#A78BFA' }} />
              Hi，有疑问call me！
            </Box>
          }
          arrow
          placement="left"
          componentsProps={{
            tooltip: {
              sx: {
                bgcolor: 'rgba(15, 23, 42, 0.95)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(139, 92, 246, 0.3)',
                borderRadius: '16px',
                boxShadow: '0 8px 32px rgba(139, 92, 246, 0.4), 0 0 0 1px rgba(6, 182, 212, 0.1)',
                px: 2,
                py: 1.5,
                fontSize: '15px',
                fontWeight: 500,
                animation: 'fadeInScale 0.3s ease-out',
                '@keyframes fadeInScale': {
                  '0%': {
                    opacity: 0,
                    transform: 'scale(0.9) translateX(10px)',
                  },
                  '100%': {
                    opacity: 1,
                    transform: 'scale(1) translateX(0)',
                  },
                },
              },
            },
            arrow: {
              sx: {
                color: 'rgba(139, 92, 246, 0.3)',
                '&::before': {
                  border: '1px solid rgba(139, 92, 246, 0.3)',
                  backdropFilter: 'blur(20px)',
                },
              },
            },
          }}
        >
          <Box
            component="button"
            aria-label="ai-assistant"
            onClick={() => setAiChatOpen(true)}
            sx={{
              position: 'fixed',
              bottom: 44,
              right: 34,
              width: 64,
              height: 64,
              zIndex: 1000,
              border: 'none',
              background: 'transparent',
              cursor: 'pointer',
              padding: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              '&:hover': {
                transform: 'scale(1.1)',
              },
              animation: 'pulse 6s ease-in-out infinite',
            }}
          >
            <img 
              src="/assets/images/ABC.png" 
              alt="AI助手" 
              style={{
                width: '130px',
                height: '260px',
                objectFit: 'contain',
                animation: 'float 2.5s ease-in-out infinite'
              }}
            />
          </Box>
        </Tooltip>

        {/* AI对话弹窗 */}
        <Dialog
          open={aiChatOpen}
          onClose={() => setAiChatOpen(false)}
          PaperProps={{
            sx: {
              background: 'rgba(15, 23, 42, 0.98)',
              backdropFilter: 'blur(20px)',
              border: '1px solid rgba(139, 92, 246, 0.2)',
              borderRadius: '15px',
              maxWidth: '900px',
              width: '90%',
              maxHeight: '80vh',
              position: 'fixed',
              bottom: 100,
              right: 24,
              margin: 0,
              display: 'flex',
              flexDirection: 'column',
              '@media (max-width: 600px)': {
                width: 'calc(100% - 48px)',
                right: 24,
                left: 24,
                bottom: 100,
              }
            }
          }}
          sx={{
            '& .MuiBackdrop-root': {
              backgroundColor: 'rgba(0, 0, 0, 0.3)',
            }
          }}
        >
          {/* 标题栏 */}
          <Box sx={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center', 
            p: 2,
            borderBottom: '1px solid rgba(139, 92, 246, 0.2)',
            background: 'linear-gradient(45deg, rgba(139, 92, 246, 0.1) 30%, rgba(6, 182, 212, 0.1) 90%)',
          }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <img 
                src="/assets/images/ABC.png" 
                alt="AI助手" 
                style={{
                  width: '46px',
                  height: '46px',
                  objectFit: 'contain'
                }}
              />
              <Typography variant="h6" sx={{ 
                fontWeight: 'bold',
                background: 'linear-gradient(45deg, #8B5CF6 30%, #06B6D4 90%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}>
                AI教学助手
              </Typography>
            </Box>
            <IconButton 
              onClick={() => setAiChatOpen(false)}
              sx={{ 
                color: 'text.secondary',
                '&:hover': { 
                  background: 'rgba(139, 92, 246, 0.1)',
                  color: '#8B5CF6' 
                }
              }}
            >
              <Close />
            </IconButton>
          </Box>

          {/* 消息列表 */}
          <Box sx={{ 
            flex: 1,
            overflow: 'auto',
            p: 2,
            minHeight: '400px',
            maxHeight: '500px',
            '&::-webkit-scrollbar': {
              display: 'none'
            },
            msOverflowStyle: 'none',
            scrollbarWidth: 'none'
          }}>
            {chatMessages.map((message) => (
              <Box
                key={message.id}
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: message.role === 'user' ? 'flex-end' : 'flex-start',
                  mb: 2,
                }}
              >
                <Box sx={{ 
                  display: 'flex', 
                  alignItems: 'flex-start', 
                  gap: 1,
                  maxWidth: '75%',
                  flexDirection: message.role === 'user' ? 'row-reverse' : 'row'
                }}>
                  {message.role === 'assistant' && (
                    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.5, pt: 0.5 }}>
                      <img 
                        src="/assets/images/ABC.png" 
                        alt="AI助手" 
                        style={{
                          width: '46px',
                          height: '46px',
                          objectFit: 'contain'
                        }}
                      />
                      {message.isLoading && (
                        <CircularProgress size={12} />
                      )}
                    </Box>
                  )}
                  <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                    <Paper
                      sx={{
                        p: 2,
                        background: message.role === 'user' 
                          ? 'linear-gradient(45deg, rgba(139, 92, 246, 0.2) 30%, rgba(6, 182, 212, 0.2) 90%)'
                          : 'rgba(139, 92, 246, 0.1)',
                        border: `1px solid ${message.role === 'user' ? 'rgba(139, 92, 246, 0.3)' : 'rgba(139, 92, 246, 0.2)'}`,
                        borderRadius: '12px',
                      }}
                    >
                      {message.role === 'assistant' && (
                        <Typography variant="caption" sx={{ color: '#8B5CF6', fontWeight: 'bold', display: 'block', mb: 0.5 }}>
                          AI助手
                        </Typography>
                      )}
                      <Typography 
                        variant="body1" 
                        sx={{ 
                          color: message.isError ? 'error.main' : 'text.primary', 
                          whiteSpace: 'pre-wrap' 
                        }}
                      >
                        {message.content}
                      </Typography>
                    </Paper>
                    <Typography 
                      variant="caption" 
                      sx={{ 
                        color: 'text.secondary', 
                        display: 'block', 
                        mt: 0.5,
                        px: 1,
                        fontSize: '0.7rem',
                        alignSelf: message.role === 'user' ? 'flex-end' : 'flex-start'
                      }}
                    >
                      {message.timestamp.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                    </Typography>
                  </Box>
                </Box>
              </Box>
            ))}
            <div ref={messagesEndRef} />
          </Box>

          {/* 输入框 */}
          <Box sx={{ 
            p: 2,
            borderTop: '1px solid rgba(139, 92, 246, 0.2)',
            background: 'rgba(15, 23, 42, 0.95)',
          }}>
            <Paper
              component="form"
              sx={{
                p: '4px 8px',
                display: 'flex',
                alignItems: 'center',
                background: 'rgba(139, 92, 246, 0.05)',
                border: '1px solid rgba(139, 92, 246, 0.2)',
                borderRadius: '12px',
              }}
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
            >
              <InputBase
                sx={{ 
                  ml: 1, 
                  flex: 1,
                  color: 'text.primary',
                  '& .MuiInputBase-input': {
                    color: 'text.primary',
                  }
                }}
                placeholder="输入您的问题... (按Enter发送，Shift+Enter换行)"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={handleKeyDown}
                multiline
                maxRows={3}
                disabled={chatLoading}
              />
              <IconButton 
                type="submit"
                color="primary" 
                sx={{ 
                  p: '10px',
                  color: '#8B5CF6',
                  '&:hover': {
                    background: 'rgba(139, 92, 246, 0.1)',
                  },
                  '&:disabled': {
                    color: 'rgba(139, 92, 246, 0.3)',
                  }
                }}
                disabled={!chatInput.trim() || chatLoading}
              >
                {chatLoading ? <CircularProgress size={20} /> : <Send />}
              </IconButton>
            </Paper>
          </Box>
        </Dialog>
      </Box>
      
      {/* 全局动画样式 */}
      <style>{`
        @keyframes pulse {
          0% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.8; transform: scale(1.05); }
          100% { opacity: 1; transform: scale(1); }
        }
        
        @keyframes glow {
          0%, 100% { box-shadow: 0 0 20px rgba(139, 92, 246, 0.3); }
          50% { box-shadow: 0 0 30px rgba(139, 92, 246, 0.5); }
        }
        
        @keyframes slideInUp {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
        
        .tech-glow {
          animation: glow 3s ease-in-out infinite;
        }
        
        .slide-in {
          animation: slideInUp 0.6s ease-out;
        }
        
        .floating {
          animation: float 3s ease-in-out infinite;
        }
      `}</style>
    </ThemeProvider>
  );
}

export default App;