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
  Avatar,
  Chip,
  Button,
} from '@mui/material';
import {
  AccountCircle,
  Settings,
  Notifications,
  Security,
  Language,
  Palette,
  Storage,
  Help,
  ContactSupport,
  Logout,
  Edit,
  School,
  Badge,
  Timeline,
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

const ProfileButton = styled(Button)(({ theme }) => ({
  background: 'linear-gradient(45deg, #8B5CF6 30%, #06B6D4 90%)',
  color: 'white',
  padding: '12px 24px',
  borderRadius: '12px',
  textTransform: 'none',
  fontWeight: 'bold',
  transition: 'all 0.3s ease',
  '&:hover': {
    transform: 'translateY(-2px)',
    boxShadow: '0 8px 32px rgba(139, 92, 246, 0.4)',
    background: 'linear-gradient(45deg, #7C3AED 30%, #0891B2 90%)',
  },
}));

const ProfilePage = () => {
  const theme = useTheme();

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      {/* 个人中心标题 */}
      <Box sx={{ textAlign: 'center', mb: 4 }}>
        <Typography variant="h3" gutterBottom sx={{ 
          fontWeight: 'bold',
          background: 'linear-gradient(45deg, #8B5CF6 30%, #06B6D4 90%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          mb: 2
        }}>
          👤 个人中心
        </Typography>
        <Typography variant="h6" sx={{ 
          color: 'text.secondary', 
          mb: 3
        }}>
          管理您的个人信息和系统设置
        </Typography>
      </Box>

      {/* 用户基本信息 */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={4}>
          <StyledPaper sx={{ textAlign: 'center', py: 4 }}>
            <Avatar
              sx={{ 
                width: 120, 
                height: 120, 
                mx: 'auto', 
                mb: 3,
                background: 'linear-gradient(45deg, #8B5CF6 30%, #06B6D4 90%)',
                fontSize: '3rem'
              }}
            >
              张
            </Avatar>
            <Typography variant="h5" sx={{ 
              fontWeight: 'bold',
              color: '#F8FAFC',
              mb: 1
            }}>
              张老师
            </Typography>
            <Typography variant="body2" sx={{ 
              color: 'text.secondary',
              mb: 2
            }}>
              数学教师 | 高二年级组
            </Typography>
            <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center', flexWrap: 'wrap' }}>
              <TechChip label="高级教师" />
              <TechChip label="AI助手用户" />
            </Box>
            <ProfileButton 
              variant="contained" 
              startIcon={<Edit />}
              sx={{ mt: 3, width: '80%' }}
            >
              编辑资料
            </ProfileButton>
          </StyledPaper>
        </Grid>
        <Grid item xs={12} md={8}>
          <StyledPaper>
            <Typography variant="h6" gutterBottom sx={{ 
              fontWeight: 'bold',
              color: '#8B5CF6',
              mb: 3
            }}>
              📊 教学统计
            </Typography>
            <Grid container spacing={2}>
              {[
                { label: '总学生数', value: '156', color: 'linear-gradient(45deg, #8B5CF6, #A78BFA)' },
                { label: '本月课程', value: '48', color: 'linear-gradient(45deg, #06B6D4, #22D3EE)' },
                { label: 'AI任务', value: '320', color: 'linear-gradient(45deg, #10B981, #34D399)' },
                { label: '完成率', value: '94%', color: 'linear-gradient(45deg, #F59E0B, #FBBF24)' },
              ].map((stat, index) => (
                <Grid item xs={6} sm={3} key={index}>
                  <Box sx={{ textAlign: 'center', p: 2 }}>
                    <Typography variant="h4" sx={{ 
                      fontWeight: 'bold',
                      background: stat.color,
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                      mb: 1
                    }}>
                      {stat.value}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {stat.label}
                    </Typography>
                  </Box>
                </Grid>
              ))}
            </Grid>
          </StyledPaper>
        </Grid>
      </Grid>

      {/* 功能设置 */}
      <Grid container spacing={3}>
        {/* 个人信息 */}
        <Grid item xs={12} md={6}>
          <StyledPaper sx={{ p: 0 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ 
                fontWeight: 'bold',
                color: '#8B5CF6',
                mb: 2,
                display: 'flex',
                alignItems: 'center',
                gap: 1
              }}>
                <AccountCircle /> 个人信息
              </Typography>
              <List>
                {[
                  { icon: School, label: '学校', value: '某某高级中学', action: '修改' },
                  { icon: Badge, label: '职称', value: '高级教师', action: '更新' },
                  { icon: Timeline, label: '教龄', value: '12年', action: '编辑' },
                  { icon: ContactSupport, label: '联系方式', value: 'zhang@school.edu.cn', action: '更改' },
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
                        color: '#8B5CF6',
                        filter: 'drop-shadow(0 0 5px currentColor)'
                      }
                    }}>
                      <item.icon fontSize="medium" />
                    </ListItemIcon>
                    <ListItemText 
                      primary={item.label}
                      secondary={item.value}
                      primaryTypographyProps={{ 
                        fontWeight: '500',
                        color: 'text.primary'
                      }}
                      secondaryTypographyProps={{ 
                        color: 'text.secondary',
                        fontSize: '0.875rem'
                      }}
                    />
                    <ProfileButton size="small" variant="outlined">
                      {item.action}
                    </ProfileButton>
                  </ListItem>
                ))}
              </List>
            </CardContent>
          </StyledPaper>
        </Grid>

        {/* 系统设置 */}
        <Grid item xs={12} md={6}>
          <StyledPaper sx={{ p: 0 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ 
                fontWeight: 'bold',
                color: '#06B6D4',
                mb: 2,
                display: 'flex',
                alignItems: 'center',
                gap: 1
              }}>
                <Settings /> 系统设置
              </Typography>
              <List>
                {[
                  { icon: Notifications, label: '消息通知', value: '已开启', action: '管理' },
                  { icon: Security, label: '隐私安全', value: '已保护', action: '设置' },
                  { icon: Palette, label: '界面主题', value: '深色模式', action: '切换' },
                  { icon: Language, label: '语言设置', value: '简体中文', action: '更改' },
                  { icon: Storage, label: '数据存储', value: '云端同步', action: '配置' },
                  { icon: Help, label: '帮助中心', value: '', action: '查看' },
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
                        color: '#06B6D4',
                        filter: 'drop-shadow(0 0 5px currentColor)'
                      }
                    }}>
                      <item.icon fontSize="medium" />
                    </ListItemIcon>
                    <ListItemText 
                      primary={item.label}
                      secondary={item.value}
                      primaryTypographyProps={{ 
                        fontWeight: '500',
                        color: 'text.primary'
                      }}
                      secondaryTypographyProps={{ 
                        color: 'text.secondary',
                        fontSize: '0.875rem'
                      }}
                    />
                    <ProfileButton size="small" variant="outlined">
                      {item.action}
                    </ProfileButton>
                  </ListItem>
                ))}
              </List>
            </CardContent>
          </StyledPaper>
        </Grid>
      </Grid>

      {/* AI助手设置 */}
      <Grid container spacing={3} sx={{ mt: 3 }}>
        <Grid item xs={12}>
          <StyledPaper sx={{ p: 0 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ 
                fontWeight: 'bold',
                color: '#10B981',
                mb: 2,
                display: 'flex',
                alignItems: 'center',
                gap: 1
              }}>
                🤖 AI助手设置
              </Typography>
              <Grid container spacing={3}>
                <Grid item xs={12} md={4}>
                  <Box sx={{ textAlign: 'center', p: 3 }}>
                    <Typography variant="h5" sx={{ 
                      fontWeight: 'bold',
                      color: '#F8FAFC',
                      mb: 2
                    }}>
                      智能推荐
                    </Typography>
                    <Typography variant="body2" sx={{ 
                      color: 'text.secondary',
                      mb: 3
                    }}>
                      根据您的教学习惯，AI将为您推荐最适合的教学资源
                    </Typography>
                    <TechChip label="已启用" />
                  </Box>
                </Grid>
                <Grid item xs={12} md={4}>
                  <Box sx={{ textAlign: 'center', p: 3 }}>
                    <Typography variant="h5" sx={{ 
                      fontWeight: 'bold',
                      color: '#F8FAFC',
                      mb: 2
                    }}>
                      自动批改
                    </Typography>
                    <Typography variant="body2" sx={{ 
                      color: 'text.secondary',
                      mb: 3
                    }}>
                      开启后，AI将自动批改学生作业并生成详细报告
                    </Typography>
                    <TechChip label="已启用" />
                  </Box>
                </Grid>
                <Grid item xs={12} md={4}>
                  <Box sx={{ textAlign: 'center', p: 3 }}>
                    <Typography variant="h5" sx={{ 
                      fontWeight: 'bold',
                      color: '#F8FAFC',
                      mb: 2
                    }}>
                      智能提醒
                    </Typography>
                    <Typography variant="body2" sx={{ 
                      color: 'text.secondary',
                      mb: 3
                    }}>
                      重要教学任务和截止时间，AI会及时提醒您
                    </Typography>
                    <TechChip label="已启用" />
                  </Box>
                </Grid>
              </Grid>
            </CardContent>
            <CardActions sx={{ px: 3, pb: 3, justifyContent: 'center' }}>
              <ProfileButton size="large" variant="contained">
                配置AI助手
              </ProfileButton>
            </CardActions>
          </StyledPaper>
        </Grid>
      </Grid>

      {/* 退出登录 */}
      <Box sx={{ textAlign: 'center', mt: 4 }}>
        <ProfileButton 
          variant="outlined" 
          startIcon={<Logout />}
          sx={{ 
            background: 'transparent',
            color: '#EF4444',
            border: '2px solid #EF4444',
            '&:hover': {
              background: 'rgba(239, 68, 68, 0.1)',
              border: '2px solid #DC2626',
              transform: 'translateY(-2px)',
              boxShadow: '0 8px 32px rgba(239, 68, 68, 0.3)',
            }
          }}
        >
          退出登录
        </ProfileButton>
      </Box>
    </Container>
  );
};

export default ProfilePage;