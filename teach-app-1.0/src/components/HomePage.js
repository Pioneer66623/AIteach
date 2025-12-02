import React from 'react';
import {
  Box,
  Container,
  Typography,
  Grid,
  CardContent,
  CardActions,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Chip,
} from '@mui/material';
import {
  Assignment,
  Create,
  Quiz,
  Analytics,
  Assessment,
  VideoCall,
  Chat,
  Bolt,
  Person,
  Folder,
} from '@mui/icons-material';
import { useTheme } from '@mui/material/styles';
import { styled } from '@mui/material/styles';

const StyledPaper = styled(Box)(({ theme }) => ({
  background: 'rgba(255, 255, 255, 0.05)',
  backdropFilter: 'blur(20px)',
  borderRadius: '16px',
  border: '1px solid rgba(255, 255, 255, 0.1)',
  padding: '24px',
  height: '100%',
  transition: 'all 0.3s ease',
  '&:hover': {
    background: 'rgba(255, 255, 255, 0.08)',
    transform: 'translateY(-2px)',
    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
  },
}));

const TechChip = styled(Chip)(({ theme }) => ({
  background: 'linear-gradient(45deg, rgba(139, 92, 246, 0.2), rgba(6, 182, 212, 0.2))',
  color: '#F8FAFC',
  border: '1px solid rgba(139, 92, 246, 0.3)',
  '&:hover': {
    background: 'linear-gradient(45deg, rgba(139, 92, 246, 0.3), rgba(6, 182, 212, 0.3))',
  },
}));

const GlowButton = styled(Box)(({ theme }) => ({
  background: 'linear-gradient(45deg, #8B5CF6 30%, #06B6D4 90%)',
  color: 'white',
  padding: '12px 24px',
  borderRadius: '12px',
  textAlign: 'center',
  cursor: 'pointer',
  fontWeight: 'bold',
  transition: 'all 0.3s ease',
  '&:hover': {
    transform: 'translateY(-2px)',
    boxShadow: '0 8px 32px rgba(139, 92, 246, 0.4)',
  },
}));

const mainFeatures = [
  {
    title: 'AI备课助手',
    description: '智能生成课件和教案，提供个性化教学方案',
    icon: Create,
    color: 'primary',
    modules: ['课件生成', '教案制作', '教学设计']
  },
  {
    title: '作业管理',
    description: '自动化作业分发、收集和智能批改系统',
    icon: Assignment,
    color: 'secondary',
    modules: ['作业发布', '智能批改', '成绩统计']
  },
  {
    title: '学情分析',
    description: '深度学习数据分析，生成个性化学习报告',
    icon: Analytics,
    color: 'info',
    modules: ['学习进度', '知识图谱', '能力评估']
  },
  {
    title: '智能出题',
    description: '基于AI算法的试题生成与质量评估',
    icon: Quiz,
    color: 'success',
    modules: ['题目生成', '难度调节', '题型多样']
  },
  {
    title: '个体学生分析',
    description: '深度分析每个学生的学习状态和进步轨迹',
    icon: Person,
    color: 'warning',
    modules: ['学生画像', '成绩分析', '行为分析', 'AI洞察']
  },
  {
    title: '学生文件管理',
    description: '统一管理学生作业、资料和学习资源',
    icon: Folder,
    color: 'error',
    modules: ['文件上传', '分类管理', '版本控制', '共享协作']
  },
];

const HomePage = ({ onNavigate }) => {
  const theme = useTheme();

  // 功能模块导航处理
  const handleFeatureClick = (featureTitle) => {
    switch(featureTitle) {
      case '个体学生分析':
        onNavigate?.('student');
        break;
      case '学生文件管理':
        onNavigate?.('studentfiles');
        break;
      case 'AI备课助手':
        onNavigate?.('preparation');
        break;
      case '作业管理':
        onNavigate?.('homework');
        break;
      case '学情分析':
        onNavigate?.('exam');
        break;
      case '智能出题':
        onNavigate?.('exam');
        break;
      default:
        console.log('导航到:', featureTitle);
    }
  };

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      {/* 欢迎区域 */}
      <StyledPaper sx={{ mb: 4, textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
        <Box sx={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, 
          background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.1) 0%, rgba(6, 182, 212, 0.1) 100%)',
          zIndex: 1 
        }} />
        <Box sx={{ position: 'relative', zIndex: 2 }}>
          <Typography variant="h3" gutterBottom sx={{ 
            fontWeight: 'bold',
            background: 'linear-gradient(45deg, #8B5CF6 30%, #06B6D4 90%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            mb: 2
          }}>
            🎯 欢迎使用AI教学助手
          </Typography>
          <Typography variant="h6" sx={{ 
            color: 'text.secondary', 
            mb: 3,
            maxWidth: '600px',
            margin: '0 auto'
          }}>
            智能化教学解决方案，让教育更高效、更智能、更个性化
          </Typography>
          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
            <TechChip label="AI驱动" />
            <TechChip label="智能分析" />
            <TechChip label="个性化" />
            <TechChip label="高效便捷" />
          </Box>
        </Box>
      </StyledPaper>

      {/* 今日概览 */}
      <Typography variant="h5" gutterBottom sx={{ 
        fontWeight: 'bold',
        background: 'linear-gradient(45deg, #8B5CF6 30%, #06B6D4 90%)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        mb: 3,
        position: 'relative',
        '&::after': {
          content: '""',
          position: 'absolute',
          bottom: '-8px',
          left: 0,
          width: '100px',
          height: '2px',
          background: 'linear-gradient(90deg, #8B5CF6, #06B6D4)',
          borderRadius: '1px'
        }
      }}>
        📊 今日概览
      </Typography>
      
      <Grid container spacing={3} sx={{ mb: 6 }}>
        {[
          { 
            title: 'AI任务处理', 
            value: '24', 
            unit: '个', 
            change: '+12%',
            color: 'linear-gradient(45deg, #8B5CF6, #A78BFA)'
          },
          { 
            title: '学生学习进度', 
            value: '87', 
            unit: '%', 
            change: '+5%',
            color: 'linear-gradient(45deg, #06B6D4, #22D3EE)'
          },
          { 
            title: '作业完成率', 
            value: '92', 
            unit: '%', 
            change: '+8%',
            color: 'linear-gradient(45deg, #10B981, #34D399)'
          },
          { 
            title: 'AI分析报告', 
            value: '6', 
            unit: '份', 
            change: '+15%',
            color: 'linear-gradient(45deg, #F59E0B, #FBBF24)'
          }
        ].map((stat, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <StyledPaper sx={{ textAlign: 'center' }}>
              <Typography variant="h4" sx={{ 
                fontWeight: 'bold',
                background: stat.color,
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                mb: 1
              }}>
                {stat.value}{stat.unit}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                {stat.title}
              </Typography>
              <Typography variant="caption" sx={{ 
                color: '#10B981',
                fontWeight: 'bold'
              }}>
                {stat.change} 较昨日
              </Typography>
            </StyledPaper>
          </Grid>
        ))}
      </Grid>

      {/* 主要功能模块 */}
      <Typography variant="h5" gutterBottom sx={{ 
        fontWeight: 'bold',
        background: 'linear-gradient(45deg, #8B5CF6 30%, #06B6D4 90%)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        mb: 3,
        position: 'relative',
        '&::after': {
          content: '""',
          position: 'absolute',
          bottom: '-8px',
          left: 0,
          width: '100px',
          height: '2px',
          background: 'linear-gradient(90deg, #8B5CF6, #06B6D4)',
          borderRadius: '1px'
        }
      }}>
        🎯 核心功能模块
      </Typography>
      
      <Grid container spacing={3} sx={{ mb: 6 }}>
        {mainFeatures.map((feature, index) => (
          <Grid item xs={12} sm={6} md={4} lg={3} xl={2} key={index}>
            <StyledPaper sx={{ p: 0 }}>
              <CardContent sx={{ p: 0 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, p: 3 }}>
                  <Box sx={{ 
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: '48px',
                    height: '48px',
                    borderRadius: '12px',
                    background: `linear-gradient(45deg, ${theme.palette[feature.color].main}, ${theme.palette[feature.color].main}80)`,
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      opacity: 1,
                      transform: 'scale(1.05)',
                    }
                  }}>
                    <feature.icon fontSize="medium" sx={{ color: '#F8FAFC' }} />
                  </Box>
                  <Typography variant="h6" sx={{ 
                    ml: 2, 
                    fontWeight: 'bold',
                    background: `linear-gradient(45deg, ${theme.palette[feature.color].main}, ${theme.palette[feature.color].light})`,
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent'
                  }}>
                    {feature.title}
                  </Typography>
                </Box>
                <Box sx={{ px: 3 }}>
                  <Typography variant="body2" sx={{ 
                    color: 'text.secondary', 
                    mb: 2,
                    lineHeight: 1.6
                  }}>
                    {feature.description}
                  </Typography>
                  <Box sx={{ mt: 1, mb: 3 }}>
                    {feature.modules.map((module, moduleIndex) => (
                      <TechChip
                        key={moduleIndex}
                        label={module}
                        size="small"
                        sx={{ mr: 0.5, mb: 0.5 }}
                      />
                    ))}
                  </Box>
                </Box>
              </CardContent>
              <CardActions sx={{ px: 3, pb: 3 }}>
                <GlowButton 
                  sx={{ width: '100%' }}
                  onClick={() => handleFeatureClick(feature.title)}
                >
                  进入模块
                </GlowButton>
              </CardActions>
            </StyledPaper>
          </Grid>
        ))}
      </Grid>

      {/* 快捷操作 */}
      <Typography variant="h5" gutterBottom sx={{ 
        fontWeight: 'bold',
        background: 'linear-gradient(45deg, #8B5CF6 30%, #06B6D4 90%)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        mb: 3,
        position: 'relative',
        '&::after': {
          content: '""',
          position: 'absolute',
          bottom: '-8px',
          left: 0,
          width: '100px',
          height: '2px',
          background: 'linear-gradient(90deg, #8B5CF6, #06B6D4)',
          borderRadius: '1px'
        }
      }}>
        ⚡ 智能快捷操作
      </Typography>
      
      <Grid container spacing={3} sx={{ mb: 6 }}>
        {[
          { 
            title: 'AI备课助手', 
            description: '智能生成课件和教案', 
            icon: Create, 
            color: 'linear-gradient(45deg, #8B5CF6, #A78BFA)'
          },
          { 
            title: '智能习题生成', 
            description: 'AI自动生成测试题目', 
            icon: Quiz, 
            color: 'linear-gradient(45deg, #06B6D4, #22D3EE)'
          },
          { 
            title: '作业智能批改', 
            description: '自动化作业评估反馈', 
            icon: Assignment, 
            color: 'linear-gradient(45deg, #10B981, #34D399)'
          },
          { 
            title: '学情数据分析', 
            description: '深度学习数据分析', 
            icon: Analytics, 
            color: 'linear-gradient(45deg, #F59E0B, #FBBF24)'
          }
        ].map((action, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <StyledPaper sx={{ 
              p: 3, 
              textAlign: 'center',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              '&:hover': {
                transform: 'translateY(-4px)',
                boxShadow: '0 12px 40px rgba(139, 92, 246, 0.2)'
              }
            }}>
              <Box sx={{ 
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                width: '60px',
                height: '60px',
                borderRadius: '50%',
                background: action.color,
                margin: '0 auto 16px',
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'scale(1.1)',
                  boxShadow: '0 0 20px rgba(139, 92, 246, 0.4)'
                }
              }}>
                <action.icon fontSize="large" sx={{ color: 'white' }} />
              </Box>
              <Typography variant="h6" sx={{ 
                fontWeight: 'bold',
                color: '#F8FAFC',
                mb: 1
              }}>
                {action.title}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {action.description}
              </Typography>
            </StyledPaper>
          </Grid>
        ))}
      </Grid>

      {/* 最近活动 */}
      <Typography variant="h5" gutterBottom sx={{ 
        fontWeight: 'bold',
        background: 'linear-gradient(45deg, #8B5CF6 30%, #06B6D4 90%)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        mb: 3,
        position: 'relative',
        '&::after': {
          content: '""',
          position: 'absolute',
          bottom: '-8px',
          left: 0,
          width: '100px',
          height: '2px',
          background: 'linear-gradient(90deg, #8B5CF6, #06B6D4)',
          borderRadius: '1px'
        }
      }}>
        📊 AI学习活动
      </Typography>
      
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <StyledPaper sx={{ p: 0 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ 
                fontWeight: 'bold',
                color: '#8B5CF6',
                mb: 2
              }}>
                🤖 AI完成任务记录
              </Typography>
              <List>
                {[
                  {
                    icon: Assignment,
                    title: '语文作业智能批改',
                    description: '今天 14:30 - 43份作业已完成AI批改',
                    time: '2小时前'
                  },
                  {
                    icon: Create,
                    title: '数学课件AI生成',
                    description: '今天 10:15 - 第三章二次函数课件已生成',
                    time: '6小时前'
                  },
                  {
                    icon: Quiz,
                    title: '英语测验智能创建',
                    description: '昨天 16:20 - Unit 5测试卷已完成',
                    time: '昨天'
                  },
                  {
                    icon: Analytics,
                    title: '班级学情分析报告',
                    description: '昨天 09:45 - 本周学情分析完成',
                    time: '昨天'
                  }
                ].map((item, index) => (
                  <ListItem key={index} sx={{ 
                    px: 0,
                    borderRadius: '8px',
                    mb: 1,
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      background: 'rgba(139, 92, 246, 0.05)',
                      transform: 'translateX(4px)'
                    }
                  }}>
                    <ListItemIcon sx={{ 
                      minWidth: 40,
                      '& .MuiSvgIcon-root': {
                        filter: 'drop-shadow(0 0 5px currentColor)'
                      }
                    }}>
                      <item.icon fontSize="medium" sx={{ color: 'inherit' }} />
                    </ListItemIcon>
                    <ListItemText 
                      primary={item.title}
                      secondary={item.description}
                      primaryTypographyProps={{ 
                        fontWeight: '500',
                        color: 'text.primary'
                      }}
                      secondaryTypographyProps={{ 
                        color: 'text.secondary',
                        fontSize: '0.875rem'
                      }}
                    />
                    <Typography variant="caption" color="text.secondary">
                      {item.time}
                    </Typography>
                  </ListItem>
                ))}
              </List>
            </CardContent>
          </StyledPaper>
        </Grid>
        <Grid item xs={12} md={6}>
          <StyledPaper sx={{ p: 0 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ 
                fontWeight: 'bold',
                color: '#06B6D4',
                mb: 2
              }}>
                ⚡ 待处理AI任务
              </Typography>
              <List>
                {[
                  {
                    icon: Assessment,
                    title: '月考成绩AI分析',
                    description: '截止时间：明天 18:00',
                    priority: '高'
                  },
                  {
                    icon: VideoCall,
                    title: '教学视频录制安排',
                    description: '计划时间：后天 14:00',
                    priority: '中'
                  },
                  {
                    icon: Chat,
                    title: '家长AI咨询回复',
                    description: '3条智能咨询等待处理',
                    priority: '高'
                  },
                  {
                    icon: Bolt,
                    title: 'AI模型性能优化',
                    description: '建议本周完成系统优化',
                    priority: '中'
                  }
                ].map((item, index) => (
                  <ListItem key={index} sx={{ 
                    px: 0,
                    borderRadius: '8px',
                    mb: 1,
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      background: 'rgba(6, 182, 212, 0.05)',
                      transform: 'translateX(4px)'
                    }
                  }}>
                    <ListItemIcon sx={{ 
                      minWidth: 40,
                      '& .MuiSvgIcon-root': {
                        filter: 'drop-shadow(0 0 5px currentColor)'
                      }
                    }}>
                      <item.icon fontSize="medium" sx={{ color: 'inherit' }} />
                    </ListItemIcon>
                    <ListItemText 
                      primary={item.title}
                      secondary={item.description}
                      primaryTypographyProps={{ 
                        fontWeight: '500',
                        color: 'text.primary'
                      }}
                      secondaryTypographyProps={{ 
                        color: 'text.secondary',
                        fontSize: '0.875rem'
                      }}
                    />
                    <Chip 
                      label={item.priority} 
                      size="small" 
                      color={
                        item.priority === '高' ? 'error' : 
                        item.priority === '中' ? 'warning' : 'default'
                      }
                      sx={{ ml: 1 }}
                    />
                  </ListItem>
                ))}
              </List>
            </CardContent>
          </StyledPaper>
        </Grid>
      </Grid>
    </Container>
  );
};

export default HomePage;