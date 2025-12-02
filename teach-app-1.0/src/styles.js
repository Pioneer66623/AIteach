import { styled, Paper, Card, Button, Chip } from '@mui/material';

// 科技感样式组件
export const StyledPaper = styled(Paper)(({ theme }) => ({
  background: 'rgba(15, 23, 42, 0.85)',
  backdropFilter: 'blur(20px)',
  border: '1px solid rgba(139, 92, 246, 0.2)',
  borderRadius: '16px',
  boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
  position: 'relative',
  overflow: 'hidden',
  '&::before': {
    content: '""',
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '1px',
    background: 'linear-gradient(90deg, transparent, rgba(139, 92, 246, 0.5), transparent)',
  }
}));

/**
 * TechCard 组件
 * 用途：为教学应用中的“课程卡片”“功能卡片”等提供统一的科技感外观与交互体验
 * 设计目标：
 * 1. 深色玻璃质感：通过半透背景 + 高斯模糊，营造沉浸式科技感
 * 2. 统一高度：固定 380px，保证网格布局整齐划一，避免视觉跳动
 * 3. 悬浮强化：鼠标移入时整体上浮 8px，同时紫光阴影扩散，提升可点击感知
 * 4. 顶部霓虹条：悬浮时渐变色条由透明渐显，暗示“激活”状态，强化未来感
 * 5. 内部元素联动：配合子元素 className="tech-glow" 实现额外发光放大效果，方便后期扩展
 * 6. 曲线缓动：采用 cubic-bezier(0.4, 0, 0.2, 1) 让动画更顺滑自然
 * 7. 响应式无障碍：保持纯 CSS 过渡，避免额外 JS 计算，提升低端设备性能
 */
export const TechCard = styled(Card)(({ theme }) => ({
  background: 'rgba(15, 23, 42, 0.9)',          // 深蓝灰半透明背景，与全局暗色主题保持一致
  backdropFilter: 'blur(20px)',                 // 背景模糊，制造玻璃质感
  border: '1px solid rgba(139, 92, 246, 0.3)',  // 紫色边框，初始透明度 30%，低调不刺眼
  borderRadius: '20px',                         // 大圆角，柔和现代
  padding: '24px',                              // 内边距，保证内容呼吸感
  height: '280px', // 统一卡片高度              // 固定高度，网格布局整齐
  display: 'flex',                              // 垂直布局，方便内容区与底部按钮分离
  flexDirection: 'column',
  transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)', // 统一缓动，视觉连贯
  position: 'relative',                         // 为伪元素及内部绝对定位提供参照
  overflow: 'hidden',                           // 隐藏溢出，保证圆角干净
  cursor: 'pointer',                            // 手型光标，暗示可点击
  // 字体渲染优化，防止模糊
  WebkitFontSmoothing: 'antialiased',
  MozOsxFontSmoothing: 'grayscale',
  textRendering: 'optimizeLegibility',
  '&:hover': {
    transform: 'translateY(-8px)',              // 整体上浮，制造悬浮层次
    boxShadow: '0 20px 40px rgba(139, 92, 246, 0.2)', // 紫光外发光，增强科技感
    border: '1px solid rgba(139, 92, 246, 0.5)',    // 边框透明度提升，强化视觉焦点
    // 悬停状态下保持字体清晰
    WebkitFontSmoothing: 'antialiased',
    MozOsxFontSmoothing: 'grayscale',
    textRendering: 'optimizeLegibility',
    '& .tech-glow': {                           // 联动子元素发光动画，方便后期扩展
      opacity: 1,
      transform: 'scale(1.05)',
    }
  },
  '&::before': {
    content: '""',                              // 顶部霓虹条，悬浮时显现
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '2px',
    background: 'linear-gradient(90deg, #8B5CF6, #06B6D4, #10B981)', // 紫-青-绿渐变，未来感
    opacity: 0,                                 // 默认隐藏
    transition: 'opacity 0.3s ease',
  },
  '&:hover::before': {
    opacity: 1,                                 // 悬浮时渐显，提示“激活”
  }
}));

export const GlowButton = styled(Button)(({ theme }) => ({
  background: 'linear-gradient(45deg, #8B5CF6 30%, #06B6D4 90%)',
  borderRadius: '25px',
  padding: '12px 24px',
  color: 'white',
  fontWeight: 'bold',
  textTransform: 'none',
  position: 'relative',
  overflow: 'hidden',
  transition: 'all 0.3s ease',
  boxShadow: '0 4px 15px rgba(139, 92, 246, 0.3)',
  '&:hover': {
    transform: 'translateY(-2px)',
    boxShadow: '0 8px 25px rgba(139, 92, 246, 0.4)',
    background: 'linear-gradient(45deg, #7C3AED 30%, #0891B2 90%)',
  },
  '&::before': {
    content: '""',
    position: 'absolute',
    top: 0,
    left: '-100%',
    width: '100%',
    height: '100%',
    background: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent)',
    transition: 'left 0.5s ease',
  },
  '&:hover::before': {
    left: '100%',
  }
}));

export const TechChip = styled(Chip)(({ theme }) => ({
  background: 'linear-gradient(45deg, rgba(139, 92, 246, 0.1), rgba(6, 182, 212, 0.1))',
  border: '1px solid rgba(139, 92, 246, 0.3)',
  color: '#8B5CF6',
  fontWeight: '500',
  transition: 'all 0.3s ease',
  '&:hover': {
    background: 'linear-gradient(45deg, rgba(139, 92, 246, 0.2), rgba(6, 182, 212, 0.2))',
    transform: 'scale(1.05)',
    boxShadow: '0 4px 15px rgba(139, 92, 246, 0.3)',
  }
}));