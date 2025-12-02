import React from 'react';
import {
  Container,
  Grid,
  CardContent,
  CardActions,
  Button,
  Typography,
  Box,
  Stack,
} from '@mui/material';
import {
  AutoAwesome,
  Create,
  Group,
  Assignment,
  Assessment,
  LibraryBooks,
  Psychology,
  Analytics,
  School,
} from '@mui/icons-material';
import { TechCard, TechChip, GlowButton } from './styles';

// 卡片边距控制常量
const CARD_PADDING = {
  cardContentPadding: '12px !important',    // 卡片内容内边距
  lastChildPadding: '1px !important',      // 最后子元素底部内边距
  titleMarginBottom: 1,                     // 标题底部边距
  descriptionMarginBottom: 5,               // 描述文字底部边距
  chipMarginBottom: 0.5,                      // 标签底部边距
  buttonMarginTop: 2                        // 按钮区域顶部边距
};

// 主要功能模块数据
const mainFeatures = [
  {
    title: '个人中心',
    description: '个人信息管理、教学统计、头像设置',
    icon: AutoAwesome,
    modules: ['个人信息', '教学统计', '头像设置', '偏好设置'],
    color: 'primary',
    targetPage: 'profile'
  },
  {
    title: '智能备课中心',
    description: 'AI课件生成、教案设计、习题生成器',
    icon: Create,
    modules: ['AI课件生成', 'AI教案设计', 'AI习题生成器', 'AI学案制作', '多媒体素材库'],
    color: 'primary',
    targetPage: 'preparation'
  },
  {
    title: '互动课堂助手',
    description: 'AI助教、互动工具集、随堂测试',
    icon: Group,
    modules: ['AI助教', '互动工具集', 'AI随堂测', '知识点可视化'],
    color: 'secondary',
    targetPage: 'classroom'
  },
  {
    title: '作业与评测中心',
    description: 'AI作业批改、评语生成、错题本分析',
    icon: Assignment,
    modules: ['AI作业批改', 'AI评语生成', '错题本分析', 'AI作文辅导'],
    color: 'success',
    targetPage: 'homework'
  },
  {
    title: '考试与评估管理',
    description: 'AI智能组卷、考情分析报告、学生成长档案',
    icon: Assessment,
    modules: ['AI智能组卷', '考情分析报告', '学生成长档案'],
    color: 'warning',
    targetPage: 'exam'
  },
  {
    title: 'AI资源库',
    description: '个人资源、校本资源库、AI推荐资源',
    icon: LibraryBooks,
    modules: ['我的资源', '校本资源库', 'AI推荐资源'],
    color: 'info',
    targetPage: 'airesource'
  },
  {
    title: '创意工具集',
    description: 'AI思维导图、演示视频制作、虚拟形象',
    icon: Psychology,
    modules: ['AI思维导图', 'AI演示视频制作', 'AI虚拟形象', 'AI翻译与润色'],
    color: 'error',
    targetPage: 'creativetools'
  },
  {
    title: '班级学情总览',
    description: '成绩趋势图、知识点掌握热力图、学生分层分析',
    icon: Analytics,
    modules: ['成绩趋势图', '知识点掌握热力图', '学生分层分析'],
    color: 'primary',
    targetPage: 'student'
  },
  {
    title: '个体学生分析',
    description: '学生个人画像、学习路径规划、预警与提醒',
    icon: School,
    modules: ['学生个人画像', '学习路径规划', '预警与提醒'],
    color: 'secondary',
    targetPage: 'student'
  }
];

// 工作台首页组件
const HomePage = ({ onNavigate }) => {
  const handleStartAI = () => {
    // 导航到智能备课中心
    if (onNavigate) {
      onNavigate('preparation');
    }
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      {/* 欢迎标题 */}
      <Box sx={{ textAlign: 'center', mb: 6 }}>
        <Typography variant="h3" component="h1" sx={{ 
          fontWeight: 'bold',
          background: 'linear-gradient(45deg, #8B5CF6 30%, #06B6D4 90%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          mb: 2
        }}>
          欢迎来到AI教师工作台
        </Typography>
        <Typography variant="h6" color="text.secondary" sx={{ mb: 4 }}>
          智能化教学新时代，让教育更高效、更智能
        </Typography>
        <Stack direction="row" spacing={2} justifyContent="center">
          <GlowButton 
            size="large" 
            startIcon={<AutoAwesome />}
            onClick={handleStartAI}
          >
            开始使用AI功能
          </GlowButton>
        </Stack>
      </Box>

      {/* 功能模块网格 */}
      <Grid container spacing={3}>
        {mainFeatures.map((feature, index) => (
          <Grid item xs={12} sm={6} md={4} key={index}>
            <TechCard>
              <CardContent sx={{ 
                flex: 1, 
                display: 'flex', 
                flexDirection: 'column',
                p: CARD_PADDING.cardContentPadding,
                '&:last-child': {
                  pb: CARD_PADDING.lastChildPadding
                }
              }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: CARD_PADDING.titleMarginBottom }}>
                  <feature.icon sx={{ 
                    fontSize: 40, 
                    color: 'primary.main',
                    mr: 2,
                    filter: 'drop-shadow(0 0 10px rgba(139, 92, 246, 0.5))'
                  }} />
                  <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                    {feature.title}
                  </Typography>
                </Box>
                <Typography variant="body2" color="text.secondary" sx={{ mb: CARD_PADDING.descriptionMarginBottom }}>
                  {feature.description}
                </Typography>
                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mb: 'auto' }}>
                  {feature.modules.map((module, moduleIndex) => (
                    <TechChip 
                      key={moduleIndex} 
                      label={module} 
                      size="small" 
                      variant="outlined"
                      sx={{ mb: CARD_PADDING.chipMarginBottom }}
                    />
                  ))}
                </Stack>
                <CardActions sx={{ px: 0, pt: CARD_PADDING.buttonMarginTop }}>
                  <Button 
                    size="small" 
                    onClick={() => {
                      if (onNavigate && feature.targetPage) {
                        onNavigate(feature.targetPage);
                      }
                    }}
                    sx={{ 
                      color: 'primary.main',
                      fontWeight: 'bold',
                      '&:hover': {
                        background: 'rgba(139, 92, 246, 0.1)',
                      }
                    }}
                  >
                    立即使用
                  </Button>
                </CardActions>
              </CardContent>
            </TechCard>
          </Grid>
        ))}
      </Grid>
    </Container>
  );
};

export default HomePage;