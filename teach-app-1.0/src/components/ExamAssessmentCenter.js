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
  Chip,
  IconButton,
  Paper,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Badge,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  LinearProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Divider,
  Stack,
} from '@mui/material';
import {
  Assignment,
  Quiz,
  Assessment,
  AutoAwesome,
  Psychology,
  Timeline,
  Description,
  Visibility,
  TrendingUp,
  ExpandMore,
  Settings,
  School,
  Book,
  Analytics,
  CheckCircle,
  Grade,
  LibraryBooks,
  BarChart,
  Timeline as TimelineIcon,
  EmojiEvents,
  People,
  Close,
  PlayArrow,
  ArrowForward,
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

// 课程与评估管理模块数据（AI个性化教学）
const examModules = [
  {
    id: 1,
    title: 'AI个性化教学推荐',
    description: '基于学生学习数据，AI智能分析学习特点，为不同学生推荐最适合的教学方式',
    icon: AutoAwesome,
    color: 'primary',
    badge: 15,
    modules: ['学习风格分析', '教学方式匹配', '个性化推荐', '效果评估', '持续优化'],
    stats: {
      students: 1234,
      analyzed: 892,
      recommendations: 2340,
      effectiveness: '94%'
    },
    progress: 88
  },
  {
    id: 2,
    title: 'AI学习路径规划',
    description: '根据学生能力水平和学习目标，AI自动规划个性化学习路径和课程安排',
    icon: TimelineIcon,
    color: 'secondary',
    badge: 8,
    modules: ['能力评估', '路径规划', '进度跟踪', '动态调整', '目标达成'],
    stats: {
      paths: 234,
      students: 892,
      completed: 156,
      improvements: '87%'
    },
    progress: 92
  },
  {
    id: 3,
    title: 'AI智能评估系统',
    description: '多维度AI智能评估，自动分析学生学习效果和能力发展，生成评估报告',
    icon: Analytics,
    color: 'success',
    badge: 12,
    modules: ['能力画像', '学习效果评估', '薄弱点分析', 'AI报告生成', '改进建议'],
    stats: {
      assessments: 567,
      students: 1234,
      reports: 2340,
      accuracy: '96%'
    },
    progress: 85
  },
  {
    id: 4,
    title: 'AI教学方式适配',
    description: 'AI分析学生特点，自动适配最佳教学方式（视觉型、听觉型、实践型等）',
    icon: Psychology,
    color: 'warning',
    badge: 5,
    modules: ['学习类型识别', '教学方式匹配', '资源推荐', '效果监控', '方式优化'],
    stats: {
      students: 1234,
      types: 8,
      matched: 892,
      satisfaction: '91%'
    },
    progress: 90
  },
  {
    id: 5,
    title: 'AI学习行为分析',
    description: '深度分析学生学习行为模式，识别学习习惯和偏好，优化教学策略',
    icon: BarChart,
    color: 'info',
    badge: 7,
    modules: ['行为数据采集', '模式识别', '习惯分析', '偏好挖掘', '策略优化'],
    stats: {
      students: 1234,
      behaviors: 45678,
      patterns: 234,
      insights: 156
    },
    progress: 87
  },
  {
    id: 6,
    title: 'AI课程内容推荐',
    description: '基于学生当前水平和学习目标，AI智能推荐最适合的课程内容和学习资源',
    icon: LibraryBooks,
    color: 'error',
    badge: 3,
    modules: ['内容分析', '匹配算法', '个性化推荐', '学习反馈', '内容优化'],
    stats: {
      courses: 234,
      students: 892,
      recommendations: 3456,
      completion: '82%'
    },
    progress: 83
  },
  {
    id: 7,
    title: 'AI学习效果预测',
    description: '基于历史数据和学习轨迹，AI预测学生学习效果，提前预警学习风险',
    icon: TrendingUp,
    color: 'primary',
    badge: 6,
    modules: ['数据建模', '效果预测', '风险预警', '干预建议', '预测优化'],
    stats: {
      predictions: 2340,
      accuracy: '89%',
      warnings: 156,
      interventions: 89
    },
    progress: 86
  },
  {
    id: 8,
    title: 'AI智能组卷',
    description: '基于学生能力水平和知识点掌握情况，AI智能生成个性化试卷',
    icon: Quiz,
    color: 'secondary',
    badge: 10,
    modules: ['能力评估', '知识点分析', '难度适配', '智能组卷', '效果评估'],
    stats: {
      papers: 456,
      students: 1234,
      personalized: 2340,
      effectiveness: '92%'
    },
    progress: 91
  },
  {
    id: 9,
    title: 'AI教学策略优化',
    description: '持续学习教学效果数据，AI自动优化教学策略，提升教学质量和效率',
    icon: AutoAwesome,
    color: 'success',
    badge: 4,
    modules: ['效果数据采集', '策略分析', '优化建议', 'A/B测试', '策略迭代'],
    stats: {
      strategies: 78,
      optimized: 45,
      improvements: '15%',
      satisfaction: '93%'
    },
    progress: 89
  }
];

// 课程与评估管理中心主组件（AI个性化教学）
const ExamAssessmentCenter = ({ onNavigateToFileManager, onNavigate }) => {
  const [expandedModule, setExpandedModule] = useState(null);
  const [selectedModule, setSelectedModule] = useState(null);
  const [moduleDialogOpen, setModuleDialogOpen] = useState(false);
  const [featureDialogOpen, setFeatureDialogOpen] = useState(false);
  const [featureMessage, setFeatureMessage] = useState('');

  const handleModuleExpand = (moduleId) => {
    setExpandedModule(expandedModule === moduleId ? null : moduleId);
  };

  const handleModuleEnter = (module) => {
    setSelectedModule(module);
    setModuleDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setModuleDialogOpen(false);
    setSelectedModule(null);
  };

  // 处理模块功能使用
  const handleUseModule = (module) => {
    handleCloseDialog();
    
    // 根据模块ID执行相应的操作
    switch(module.id) {
      case 1: // AI个性化教学推荐
        if (onNavigate) {
          // 可以跳转到个性化推荐页面
          setFeatureMessage('正在打开AI个性化教学推荐功能...');
          setFeatureDialogOpen(true);
          // 或者跳转到具体页面：onNavigate('personalized-teaching');
        } else {
          setFeatureMessage('AI个性化教学推荐功能正在开发中，敬请期待！');
          setFeatureDialogOpen(true);
        }
        break;
      case 2: // AI学习路径规划
        setFeatureMessage('正在打开AI学习路径规划功能...');
        setFeatureDialogOpen(true);
        break;
      case 3: // AI智能评估系统
        if (onNavigate) {
          onNavigate('student'); // 跳转到个体学生分析页面
        } else {
          setFeatureMessage('AI智能评估系统功能正在开发中，敬请期待！');
          setFeatureDialogOpen(true);
        }
        break;
      case 4: // AI教学方式适配
        setFeatureMessage('正在打开AI教学方式适配功能...');
        setFeatureDialogOpen(true);
        break;
      case 5: // AI学习行为分析
        if (onNavigate) {
          onNavigate('student'); // 跳转到个体学生分析页面
        } else {
          setFeatureMessage('AI学习行为分析功能正在开发中，敬请期待！');
          setFeatureDialogOpen(true);
        }
        break;
      case 6: // AI课程内容推荐
        if (onNavigateToFileManager) {
          onNavigateToFileManager(); // 跳转到文件管理页面
        } else {
          setFeatureMessage('AI课程内容推荐功能正在开发中，敬请期待！');
          setFeatureDialogOpen(true);
        }
        break;
      case 7: // AI学习效果预测
        if (onNavigate) {
          onNavigate('student'); // 跳转到个体学生分析页面
        } else {
          setFeatureMessage('AI学习效果预测功能正在开发中，敬请期待！');
          setFeatureDialogOpen(true);
        }
        break;
      case 8: // AI智能组卷
        if (onNavigate) {
          onNavigate('homework'); // 跳转到作业与测评中心
        } else {
          setFeatureMessage('AI智能组卷功能正在开发中，敬请期待！');
          setFeatureDialogOpen(true);
        }
        break;
      case 9: // AI教学策略优化
        setFeatureMessage('正在打开AI教学策略优化功能...');
        setFeatureDialogOpen(true);
        break;
      default:
        setFeatureMessage('功能正在开发中，敬请期待！');
        setFeatureDialogOpen(true);
    }
  };

  const getStatColor = (key) => {
    const colorMap = {
      students: 'primary',
      analyzed: 'info',
      recommendations: 'secondary',
      effectiveness: 'success',
      paths: 'primary',
      completed: 'success',
      improvements: 'success',
      assessments: 'primary',
      reports: 'secondary',
      accuracy: 'success',
      types: 'info',
      matched: 'success',
      satisfaction: 'success',
      behaviors: 'secondary',
      patterns: 'info',
      insights: 'info',
      courses: 'primary',
      completion: 'success',
      predictions: 'primary',
      warnings: 'error',
      interventions: 'success',
      papers: 'primary',
      personalized: 'secondary',
      strategies: 'primary',
      optimized: 'success'
    };
    return colorMap[key] || 'default';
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
            📊
          </Typography>
          <Typography variant="h4" sx={{ 
            fontWeight: 'bold',
            background: 'linear-gradient(45deg, #8B5CF6 30%, #06B6D4 90%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}>
            课程与评估管理中心
          </Typography>
        </Box>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
          AI驱动的个性化教学系统，基于学生学习数据智能推荐最适合的教学方式，实现因材施教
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
          {examModules.map((module, index) => (
            <Grid item xs={12} sm={6} md={4} key={index}>
              <ModuleCard>
                <CardContent sx={{ flex: 1 }}>
                  {/* 模块标题区 */}
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Badge badgeContent={module.badge} color="error" sx={{ mr: 2 }}>
                      <module.icon sx={{ fontSize: 32, color: `${module.color}.main` }} />
                    </Badge>
                    <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                      {module.title}
                    </Typography>
                  </Box>
                  
                  {/* 模块简介 */}
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    {module.description}
                  </Typography>
                  
                  {/* 核心子功能标签 */}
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

                  {/* 进度条 */}
                  <Box sx={{ mb: 2 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                      <Typography variant="caption" color="text.secondary">
                        完成度
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {module.progress}%
                      </Typography>
                    </Box>
                    <LinearProgress 
                      variant="determinate" 
                      value={module.progress} 
                      sx={{ 
                        height: 6, 
                        borderRadius: 3,
                        backgroundColor: 'rgba(139, 92, 246, 0.1)',
                        '& .MuiLinearProgress-bar': {
                          background: 'linear-gradient(45deg, #8B5CF6 30%, #06B6D4 90%)',
                          borderRadius: 3,
                        }
                      }}
                    />
                  </Box>
                  
                  {/* 统计数据展示区 */}
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                      {Object.entries(module.stats).slice(0, 3).map(([key, value], idx) => {
                        const statLabels = {
                          students: '学生',
                          analyzed: '已分析',
                          recommendations: '推荐',
                          effectiveness: '有效性',
                          paths: '路径',
                          completed: '已完成',
                          improvements: '提升率',
                          assessments: '评估',
                          reports: '报告',
                          accuracy: '准确率',
                          types: '类型',
                          matched: '已匹配',
                          satisfaction: '满意度',
                          behaviors: '行为',
                          patterns: '模式',
                          insights: '洞察',
                          courses: '课程',
                          completion: '完成率',
                          predictions: '预测',
                          warnings: '预警',
                          interventions: '干预',
                          papers: '试卷',
                          personalized: '个性化',
                          strategies: '策略',
                          optimized: '已优化'
                        };
                        return (
                          <Chip 
                            key={idx}
                            label={`${statLabels[key] || key}: ${value}`}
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
                      onClick={() => handleModuleEnter(module)}
                      sx={{ 
                        minWidth: '60px',
                        flexShrink: 0,
                        width: 'auto',
                        alignSelf: 'flex-start'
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

      {/* 详细功能展开区 */}
      <Box sx={{ mb: 6 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
          <Typography sx={{ 
            mr: 1,
            fontSize: '1.5rem'
          }}>
            🔍
          </Typography>
          <Typography variant="h5" sx={{ 
            fontWeight: 'bold',
            background: 'linear-gradient(45deg, #8B5CF6 30%, #06B6D4 90%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}>
            功能详情
          </Typography>
        </Box>

        <StyledPaper>
          {examModules.map((module, index) => (
            <Accordion 
              key={module.id}
              expanded={expandedModule === module.id}
              onChange={() => handleModuleExpand(module.id)}
              sx={{ 
                mb: 2,
                background: 'rgba(15, 23, 42, 0.5)',
                '&:before': {
                  display: 'none',
                },
              }}
            >
              <AccordionSummary expandIcon={<ExpandMore />}>
                <Box sx={{ display: 'flex', alignItems: 'center', width: '100%', mr: 2 }}>
                  <module.icon sx={{ mr: 2, color: `${module.color}.main`, fontSize: 28 }} />
                  <Typography variant="h6" sx={{ fontWeight: 'bold', flex: 1 }}>
                    {module.title}
                  </Typography>
                  <Chip 
                    label={`${module.stats.students || module.stats.recommendations || module.stats.assessments || Object.values(module.stats)[0]} 项`}
                    size="small"
                    color={module.color}
                    variant="outlined"
                  />
                </Box>
              </AccordionSummary>
              <AccordionDetails>
                <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
                  {module.description}
                </Typography>
                
                <Grid container spacing={2}>
                  <Grid item xs={12} md={8}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mb: 2 }}>
                      主要功能
                    </Typography>
                    <List dense>
                      {module.modules.map((item, idx) => (
                        <ListItem key={idx} sx={{ px: 0 }}>
                          <ListItemIcon>
                            <CheckCircle sx={{ color: 'success.main', fontSize: 20 }} />
                          </ListItemIcon>
                          <ListItemText 
                            primary={item}
                            primaryTypographyProps={{ fontSize: '0.9rem' }}
                          />
                        </ListItem>
                      ))}
                    </List>
                  </Grid>
                  
                  <Grid item xs={12} md={4}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mb: 2 }}>
                      统计信息
                    </Typography>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                      {Object.entries(module.stats).map(([key, value], idx) => {
                        const statLabels = {
                          students: '学生总数',
                          analyzed: '已分析',
                          recommendations: '推荐数',
                          effectiveness: '有效性',
                          paths: '路径数',
                          completed: '已完成',
                          improvements: '提升率',
                          assessments: '评估数',
                          reports: '报告数',
                          accuracy: '准确率',
                          types: '类型数',
                          matched: '已匹配',
                          satisfaction: '满意度',
                          behaviors: '行为数',
                          patterns: '模式数',
                          insights: '洞察数',
                          courses: '课程数',
                          completion: '完成率',
                          predictions: '预测数',
                          warnings: '预警数',
                          interventions: '干预数',
                          papers: '试卷数',
                          personalized: '个性化',
                          strategies: '策略数',
                          optimized: '已优化'
                        };
                        return (
                          <Box key={idx} sx={{ display: 'flex', justifyContent: 'space-between' }}>
                            <Typography variant="body2" color="text.secondary">
                              {statLabels[key] || key}:
                            </Typography>
                            <Typography variant="body2" sx={{ fontWeight: 'bold', color: `${getStatColor(key)}.main` }}>
                              {value}
                            </Typography>
                          </Box>
                        );
                      })}
                    </Box>
                  </Grid>
                </Grid>
                
                <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
                  <Button variant="outlined" size="small">
                    配置设置
                  </Button>
                  <GlowButton size="small" onClick={() => handleUseModule(module)}>
                    立即使用
                  </GlowButton>
                </Box>
              </AccordionDetails>
            </Accordion>
          ))}
        </StyledPaper>
      </Box>

      {/* 快捷操作区 */}
      <Box>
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
            快捷操作
          </Typography>
        </Box>

        <StyledPaper>
          <Grid container spacing={3}>
            <Grid item xs={12} sm={6} md={3}>
              <Card sx={{ 
                background: 'rgba(139, 92, 246, 0.1)', 
                border: '1px solid rgba(139, 92, 246, 0.3)',
                textAlign: 'center',
                p: 3,
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                '&:hover': {
                  background: 'rgba(139, 92, 246, 0.2)',
                  transform: 'translateY(-4px)'
                }
              }}>
                <AutoAwesome sx={{ fontSize: 48, color: 'primary.main', mb: 2 }} />
                <Typography variant="h6" sx={{ mb: 1 }}>
                  AI个性化推荐
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  为不同学生推荐教学方式
                </Typography>
              </Card>
            </Grid>
            
            <Grid item xs={12} sm={6} md={3}>
              <Card sx={{ 
                background: 'rgba(6, 182, 212, 0.1)', 
                border: '1px solid rgba(6, 182, 212, 0.3)',
                textAlign: 'center',
                p: 3,
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                '&:hover': {
                  background: 'rgba(6, 182, 212, 0.2)',
                  transform: 'translateY(-4px)'
                }
              }}>
                <TimelineIcon sx={{ fontSize: 48, color: 'secondary.main', mb: 2 }} />
                <Typography variant="h6" sx={{ mb: 1 }}>
                  学习路径规划
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  AI规划个性化学习路径
                </Typography>
              </Card>
            </Grid>
            
            <Grid item xs={12} sm={6} md={3}>
              <Card sx={{ 
                background: 'rgba(16, 185, 129, 0.1)', 
                border: '1px solid rgba(16, 185, 129, 0.3)',
                textAlign: 'center',
                p: 3,
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                '&:hover': {
                  background: 'rgba(16, 185, 129, 0.2)',
                  transform: 'translateY(-4px)'
                }
              }}>
                <Analytics sx={{ fontSize: 48, color: 'success.main', mb: 2 }} />
                <Typography variant="h6" sx={{ mb: 1 }}>
                  AI智能评估
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  智能评估学习效果
                </Typography>
              </Card>
            </Grid>
            
            <Grid item xs={12} sm={6} md={3}>
              <Card 
                onClick={onNavigateToFileManager}
                sx={{ 
                  background: 'rgba(6, 182, 212, 0.1)', 
                  border: '1px solid rgba(6, 182, 212, 0.3)',
                  textAlign: 'center',
                  p: 3,
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    background: 'rgba(6, 182, 212, 0.2)',
                    transform: 'translateY(-4px)'
                  }
                }}
              >
                <LibraryBooks sx={{ fontSize: 48, color: 'secondary.main', mb: 2 }} />
                <Typography variant="h6" sx={{ mb: 1 }}>
                  课程资源管理
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  管理课程学习资源
                </Typography>
              </Card>
            </Grid>
            
            <Grid item xs={12} sm={6} md={3}>
              <Card sx={{ 
                background: 'rgba(245, 158, 11, 0.1)', 
                border: '1px solid rgba(245, 158, 11, 0.3)',
                textAlign: 'center',
                p: 3,
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                '&:hover': {
                  background: 'rgba(245, 158, 11, 0.2)',
                  transform: 'translateY(-4px)'
                }
              }}>
                <Settings sx={{ fontSize: 48, color: 'warning.main', mb: 2 }} />
                <Typography variant="h6" sx={{ mb: 1 }}>
                  系统设置
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  配置系统参数
                </Typography>
              </Card>
            </Grid>
          </Grid>
        </StyledPaper>
      </Box>

      {/* 模块详情弹窗 */}
      <Dialog
        open={moduleDialogOpen}
        onClose={handleCloseDialog}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            background: 'rgba(15, 23, 42, 0.95)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(139, 92, 246, 0.2)',
            borderRadius: '16px',
          }
        }}
      >
        {selectedModule && (
          <>
            <DialogTitle sx={{ 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'space-between',
              pb: 2,
              borderBottom: '1px solid rgba(139, 92, 246, 0.2)'
            }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Badge badgeContent={selectedModule.badge} color="error">
                  <selectedModule.icon sx={{ fontSize: 32, color: `${selectedModule.color}.main` }} />
                </Badge>
                <Typography variant="h5" sx={{ 
                  fontWeight: 'bold',
                  background: 'linear-gradient(45deg, #8B5CF6 30%, #06B6D4 90%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent'
                }}>
                  {selectedModule.title}
                </Typography>
              </Box>
              <IconButton onClick={handleCloseDialog} sx={{ color: 'text.secondary' }}>
                <Close />
              </IconButton>
            </DialogTitle>
            
            <DialogContent sx={{ pt: 3 }}>
              <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
                {selectedModule.description}
              </Typography>

              <Divider sx={{ my: 3, borderColor: 'rgba(139, 92, 246, 0.2)' }} />

              <Grid container spacing={3}>
                <Grid item xs={12} md={8}>
                  <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 2 }}>
                    主要功能
                  </Typography>
                  <List dense>
                    {selectedModule.modules.map((item, idx) => (
                      <ListItem key={idx} sx={{ px: 0 }}>
                        <ListItemIcon>
                          <CheckCircle sx={{ color: 'success.main', fontSize: 20 }} />
                        </ListItemIcon>
                        <ListItemText 
                          primary={item}
                          primaryTypographyProps={{ fontSize: '0.95rem' }}
                        />
                      </ListItem>
                    ))}
                  </List>
                </Grid>
                
                <Grid item xs={12} md={4}>
                  <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 2 }}>
                    统计信息
                  </Typography>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                    {Object.entries(selectedModule.stats).map(([key, value], idx) => {
                      const statLabels = {
                        students: '学生总数',
                        analyzed: '已分析',
                        recommendations: '推荐数',
                        effectiveness: '有效性',
                        paths: '路径数',
                        completed: '已完成',
                        improvements: '提升率',
                        assessments: '评估数',
                        reports: '报告数',
                        accuracy: '准确率',
                        types: '类型数',
                        matched: '已匹配',
                        satisfaction: '满意度',
                        behaviors: '行为数',
                        patterns: '模式数',
                        insights: '洞察数',
                        courses: '课程数',
                        completion: '完成率',
                        predictions: '预测数',
                        warnings: '预警数',
                        interventions: '干预数',
                        papers: '试卷数',
                        personalized: '个性化',
                        strategies: '策略数',
                        optimized: '已优化'
                      };
                      return (
                        <Box key={idx} sx={{ 
                          display: 'flex', 
                          justifyContent: 'space-between',
                          p: 1,
                          borderRadius: '8px',
                          background: 'rgba(139, 92, 246, 0.05)'
                        }}>
                          <Typography variant="body2" color="text.secondary">
                            {statLabels[key] || key}:
                          </Typography>
                          <Typography variant="body2" sx={{ fontWeight: 'bold', color: `${getStatColor(key)}.main` }}>
                            {value}
                          </Typography>
                        </Box>
                      );
                    })}
                  </Box>

                  <Box sx={{ mt: 3 }}>
                    <Typography variant="caption" color="text.secondary" sx={{ mb: 1, display: 'block' }}>
                      完成度
                    </Typography>
                    <LinearProgress 
                      variant="determinate" 
                      value={selectedModule.progress} 
                      sx={{ 
                        height: 8, 
                        borderRadius: 4,
                        backgroundColor: 'rgba(139, 92, 246, 0.1)',
                        '& .MuiLinearProgress-bar': {
                          background: 'linear-gradient(45deg, #8B5CF6 30%, #06B6D4 90%)',
                          borderRadius: 4,
                        }
                      }}
                    />
                    <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block', textAlign: 'right' }}>
                      {selectedModule.progress}%
                    </Typography>
                  </Box>
                </Grid>
              </Grid>
            </DialogContent>
            
            <DialogActions sx={{ px: 3, pb: 3, pt: 2 }}>
              <Button onClick={handleCloseDialog} variant="outlined">
                关闭
              </Button>
              <GlowButton 
                startIcon={<PlayArrow />}
                onClick={() => handleUseModule(selectedModule)}
              >
                立即使用
              </GlowButton>
            </DialogActions>
          </>
        )}
      </Dialog>

      {/* 功能提示弹窗 */}
      <Dialog
        open={featureDialogOpen}
        onClose={() => setFeatureDialogOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            background: 'rgba(15, 23, 42, 0.95)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(139, 92, 246, 0.2)',
            borderRadius: '16px',
          }
        }}
      >
        <DialogTitle sx={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'space-between',
          pb: 2,
          borderBottom: '1px solid rgba(139, 92, 246, 0.2)'
        }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <AutoAwesome sx={{ fontSize: 28, color: 'primary.main' }} />
            <Typography variant="h6" sx={{ 
              fontWeight: 'bold',
              background: 'linear-gradient(45deg, #8B5CF6 30%, #06B6D4 90%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}>
              功能提示
            </Typography>
          </Box>
          <IconButton onClick={() => setFeatureDialogOpen(false)} sx={{ color: 'text.secondary' }}>
            <Close />
          </IconButton>
        </DialogTitle>
        
        <DialogContent sx={{ pt: 3 }}>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
            {featureMessage}
          </Typography>
          <Box sx={{ 
            mt: 3, 
            p: 2, 
            borderRadius: '12px',
            background: 'rgba(139, 92, 246, 0.1)',
            border: '1px solid rgba(139, 92, 246, 0.2)'
          }}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
              💡 提示：
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {selectedModule && selectedModule.id === 8 
                ? '您可以在"作业与测评中心"中使用AI智能组卷功能，快速生成个性化试卷。'
                : selectedModule && selectedModule.id === 3
                ? '您可以在"个体学生分析"页面查看详细的学生评估报告和学习分析。'
                : selectedModule && selectedModule.id === 6
                ? '您可以在"课程资源管理"中查看和下载AI推荐的课程内容。'
                : '该功能正在持续优化中，我们将为您提供更好的使用体验。'}
            </Typography>
          </Box>
        </DialogContent>
        
        <DialogActions sx={{ px: 3, pb: 3, pt: 2 }}>
          <Button onClick={() => setFeatureDialogOpen(false)} variant="outlined">
            知道了
          </Button>
          {selectedModule && (selectedModule.id === 3 || selectedModule.id === 5 || selectedModule.id === 7) && onNavigate && (
            <GlowButton 
              startIcon={<ArrowForward />}
              onClick={() => {
                setFeatureDialogOpen(false);
                onNavigate('student');
              }}
            >
              前往学生分析
            </GlowButton>
          )}
          {selectedModule && selectedModule.id === 8 && onNavigate && (
            <GlowButton 
              startIcon={<ArrowForward />}
              onClick={() => {
                setFeatureDialogOpen(false);
                onNavigate('homework');
              }}
            >
              前往作业中心
            </GlowButton>
          )}
          {selectedModule && selectedModule.id === 6 && onNavigateToFileManager && (
            <GlowButton 
              startIcon={<ArrowForward />}
              onClick={() => {
                setFeatureDialogOpen(false);
                onNavigateToFileManager();
              }}
            >
              前往资源管理
            </GlowButton>
          )}
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default ExamAssessmentCenter;
