import React, { useState } from 'react';
import {
  Box,
  Container,
  TextField,
  Button,
  Typography,
  Paper,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Link,
  Divider,
  CircularProgress,
} from '@mui/material';
import {
  School,
  Lock,
  Person,
  Email,
  Close,
  PersonAdd,
} from '@mui/icons-material';
import { styled } from '@mui/material/styles';
import { API_ENDPOINTS, getApiUrl } from '../config/api';

const StyledPaper = styled(Paper)(({ theme }) => ({
  background: 'rgba(15, 23, 42, 0.95)',
  backdropFilter: 'blur(20px)',
  borderRadius: '20px',
  border: '1px solid rgba(139, 92, 246, 0.2)',
  padding: '48px',
  maxWidth: '450px',
  margin: '0 auto',
  boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
}));

const LoginPage = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [registerOpen, setRegisterOpen] = useState(false);
  const [registerData, setRegisterData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [registerError, setRegisterError] = useState('');
  const [registerLoading, setRegisterLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // 基本验证
    if (!username.trim()) {
      setError('请输入用户名');
      return;
    }
    if (!password.trim()) {
      setError('请输入密码');
      return;
    }

    // 调用登录API
    try {
      setLoginLoading(true);
      setError('');

      const response = await fetch(getApiUrl(API_ENDPOINTS.LOGIN), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          name: username.trim(),
          password: password,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        // 处理错误响应
        const errorMessage = result.message || result.error || '登录失败，请检查用户名和密码';
        setError(errorMessage);
        setLoginLoading(false);
        return;
      }

      // 登录成功，保存用户信息到localStorage
      // 通常登录API返回格式为: { user: {...}, token: '...' } 或 { data: { user: {...}, token: '...' } }
      const userData = result.user || result.data?.user || result.data || {};
      const token = result.token || result.data?.token || result.access_token || '';
      const userId = userData.id || userData.user_id || result.user_id || result.data?.user_id || result.data?.id;

      // 保存用户信息到localStorage
      if (userId) {
        localStorage.setItem('currentUserId', userId.toString());
      }
      if (token) {
        localStorage.setItem('authToken', token);
      }
      if (userData) {
        localStorage.setItem('userData', JSON.stringify(userData));
      }

      console.log('登录成功，用户ID:', userId, '用户信息:', userData);

      // 登录成功
      setError('');
      setLoginLoading(false);
      // 调用回调函数，传递用户信息，进入系统
      onLogin(userId, userData);
    } catch (error) {
      console.error('登录请求失败:', error);
      setError('网络错误，请检查网络连接后重试');
      setLoginLoading(false);
    }
  };

  const handleRegisterOpen = () => {
    setRegisterOpen(true);
    setRegisterError('');
    setRegisterData({
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
    });
  };

  const handleRegisterClose = () => {
    setRegisterOpen(false);
    setRegisterError('');
  };

  const handleRegisterChange = (field) => (e) => {
    setRegisterData({
      ...registerData,
      [field]: e.target.value,
    });
    setRegisterError('');
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    
    // 验证表单
    if (!registerData.username.trim()) {
      setRegisterError('请输入用户名');
      return;
    }
    if (!registerData.email.trim()) {
      setRegisterError('请输入邮箱');
      return;
    }
    if (!registerData.email.includes('@')) {
      setRegisterError('请输入有效的邮箱地址');
      return;
    }
    if (!registerData.password.trim()) {
      setRegisterError('请输入密码');
      return;
    }
    if (registerData.password.length < 6) {
      setRegisterError('密码长度至少为6位');
      return;
    }
    if (registerData.password !== registerData.confirmPassword) {
      setRegisterError('两次输入的密码不一致');
      return;
    }

    // 调用注册API
    try {
      setRegisterLoading(true);
      setRegisterError('');

      const response = await fetch(getApiUrl(API_ENDPOINTS.REGISTER), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          name: registerData.username,
          email: registerData.email,
          password: registerData.password,
          password_confirmation: registerData.confirmPassword,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        // 处理错误响应
        const errorMessage = result.message || result.error || '注册失败，请重试';
        setRegisterError(errorMessage);
        setRegisterLoading(false);
        return;
      }

      // 注册成功，保存用户信息到localStorage
      const registerUserData = result.user || result.data?.user || result.data || {};
      const registerToken = result.token || result.data?.token || result.access_token || '';
      const registerUserId = registerUserData.id || registerUserData.user_id || result.user_id || result.data?.user_id || result.data?.id;

      // 保存用户信息到localStorage
      if (registerUserId) {
        localStorage.setItem('currentUserId', registerUserId.toString());
      }
      if (registerToken) {
        localStorage.setItem('authToken', registerToken);
      }
      if (registerUserData) {
        localStorage.setItem('userData', JSON.stringify(registerUserData));
      }

      console.log('注册成功，用户ID:', registerUserId, '用户信息:', registerUserData);

      // 注册成功
      setRegisterError('');
      handleRegisterClose();
      // 自动填充登录表单
      setUsername(registerData.username);
      setPassword(registerData.password);
      setError('');
      // 自动登录
      onLogin(registerUserId, registerUserData);
    } catch (error) {
      console.error('注册请求失败:', error);
      setRegisterError('网络错误，请检查网络连接后重试');
      setRegisterLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #0F172A 0%, #1E293B 50%, #334155 100%)',
        padding: 3,
      }}
    >
      <Container maxWidth="sm">
        <StyledPaper elevation={0}>
          <Box sx={{ textAlign: 'center', mb: 4 }}>
            <Box
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 80,
                height: 80,
                borderRadius: '50%',
                background: 'linear-gradient(45deg, #8B5CF6 30%, #06B6D4 90%)',
                mb: 2,
                boxShadow: '0 0 30px rgba(139, 92, 246, 0.5)',
              }}
            >
              <School sx={{ fontSize: 40, color: 'white' }} />
            </Box>
            <Typography
              variant="h4"
              sx={{
                fontWeight: 'bold',
                background: 'linear-gradient(45deg, #8B5CF6 30%, #06B6D4 90%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                mb: 1,
              }}
            >
              AI教师工作台
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              请登录您的账户
            </Typography>
          </Box>

          {error && (
            <Alert severity="error" sx={{ mb: 3 }}>
              {error}
            </Alert>
          )}

          <Box component="form" onSubmit={handleSubmit}>
            <TextField
              fullWidth
              label="用户名"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              InputProps={{
                startAdornment: (
                  <Person sx={{ color: '#8B5CF6', mr: 1 }} />
                ),
              }}
              InputLabelProps={{
                sx: { color: 'text.secondary' },
              }}
              sx={{
                // mt: 1.5, // 往下移动20px
                mb: 3,
                '& .MuiOutlinedInput-root': {
                  background: 'rgba(139, 92, 246, 0.05)',
                  '& fieldset': {
                    borderColor: 'rgba(139, 92, 246, 0.3)',
                  },
                  '&:hover fieldset': {
                    borderColor: '#8B5CF6',
                  },
                  '&.Mui-focused fieldset': {
                    borderColor: '#8B5CF6',
                  },
                },
                '& .MuiInputBase-input': {
                  color: 'text.primary',
                },
              }}
            />

            <TextField
              fullWidth
              type="password"
              label="密码"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              InputProps={{
                startAdornment: (
                  <Lock sx={{ color: '#8B5CF6', mr: 1 }} />
                ),
              }}
              InputLabelProps={{
                sx: { color: 'text.secondary' },
              }}
              sx={{
                mb: 4,
                '& .MuiOutlinedInput-root': {
                  background: 'rgba(139, 92, 246, 0.05)',
                  '& fieldset': {
                    borderColor: 'rgba(139, 92, 246, 0.3)',
                  },
                  '&:hover fieldset': {
                    borderColor: '#8B5CF6',
                  },
                  '&.Mui-focused fieldset': {
                    borderColor: '#8B5CF6',
                  },
                },
                '& .MuiInputBase-input': {
                  color: 'text.primary',
                },
              }}
            />

            <Button
              type="submit"
              fullWidth
              variant="contained"
              size="large"
              disabled={loginLoading}
              startIcon={loginLoading && <CircularProgress size={16} color="inherit" />}
              sx={{
                background: 'linear-gradient(45deg, #8B5CF6 30%, #06B6D4 90%)',
                color: 'white',
                py: 1.5,
                fontSize: '16px',
                fontWeight: 'bold',
                borderRadius: '12px',
                textTransform: 'none',
                '&:hover': {
                  background: 'linear-gradient(45deg, #7C3AED 30%, #0891B2 90%)',
                  transform: 'translateY(-2px)',
                  boxShadow: '0 8px 32px rgba(139, 92, 246, 0.4)',
                },
                '&:disabled': {
                  background: 'rgba(139, 92, 246, 0.5)',
                  color: 'white',
                },
              }}
            >
              {loginLoading ? '登录中...' : '登录'}
            </Button>
          </Box>

          <Box sx={{ mt: 3, textAlign: 'center' }}>
            <Typography variant="caption" sx={{ color: 'text.secondary', mb: 2, display: 'block' }}>
              提示：请输入正确的用户名和密码进行登录
            </Typography>
            <Divider sx={{ my: 2, borderColor: 'rgba(139, 92, 246, 0.2)' }} />
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              还没有账号？{' '}
              <Link
                component="button"
                variant="body2"
                onClick={handleRegisterOpen}
                sx={{
                  color: '#8B5CF6',
                  textDecoration: 'none',
                  fontWeight: 'bold',
                  '&:hover': {
                    textDecoration: 'underline',
                    color: '#A78BFA',
                  },
                }}
              >
                立即注册
              </Link>
            </Typography>
          </Box>
        </StyledPaper>
      </Container>

      {/* 注册对话框 */}
      <Dialog
        open={registerOpen}
        onClose={handleRegisterClose}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            background: 'rgba(15, 23, 42, 0.98)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(139, 92, 246, 0.2)',
            borderRadius: '20px',
          },
        }}
      >
        <DialogTitle
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            background: 'linear-gradient(45deg, #8B5CF6 30%, #06B6D4 90%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            fontWeight: 'bold',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <PersonAdd sx={{ color: '#8B5CF6' }} />
            <Typography variant="h6" component="span">
              注册新账户
            </Typography>
          </Box>
          <IconButton
            onClick={handleRegisterClose}
            sx={{
              color: 'text.secondary',
              '&:hover': {
                background: 'rgba(139, 92, 246, 0.1)',
                color: '#8B5CF6',
              },
            }}
          >
            <Close />
          </IconButton>
        </DialogTitle>

        <DialogContent>
          {registerError && (
            <Alert severity="error" sx={{ mb: 3 }}>
              {registerError}
            </Alert>
          )}

          <Box component="form" onSubmit={handleRegisterSubmit} id="register-form">
            <TextField
              fullWidth
              label="用户名"
              value={registerData.username}
              onChange={handleRegisterChange('username')}
              required
              InputProps={{
                startAdornment: (
                  <Person sx={{ color: '#8B5CF6', mr: 1 }} />
                ),
              }}
              InputLabelProps={{
                sx: { color: 'text.secondary' },
              }}
              sx={{
                mt: 2.5, // 往下移动20px
                mb: 3,
                '& .MuiOutlinedInput-root': {
                  background: 'rgba(139, 92, 246, 0.05)',
                  '& fieldset': {
                    borderColor: 'rgba(139, 92, 246, 0.3)',
                  },
                  '&:hover fieldset': {
                    borderColor: '#8B5CF6',
                  },
                  '&.Mui-focused fieldset': {
                    borderColor: '#8B5CF6',
                  },
                },
                '& .MuiInputBase-input': {
                  color: 'text.primary',
                },
              }}
            />

            <TextField
              fullWidth
              type="email"
              label="邮箱"
              value={registerData.email}
              onChange={handleRegisterChange('email')}
              required
              InputProps={{
                startAdornment: (
                  <Email sx={{ color: '#8B5CF6', mr: 1 }} />
                ),
              }}
              InputLabelProps={{
                sx: { color: 'text.secondary' },
              }}
              sx={{
                mb: 3,
                '& .MuiOutlinedInput-root': {
                  background: 'rgba(139, 92, 246, 0.05)',
                  '& fieldset': {
                    borderColor: 'rgba(139, 92, 246, 0.3)',
                  },
                  '&:hover fieldset': {
                    borderColor: '#8B5CF6',
                  },
                  '&.Mui-focused fieldset': {
                    borderColor: '#8B5CF6',
                  },
                },
                '& .MuiInputBase-input': {
                  color: 'text.primary',
                },
              }}
            />

            <TextField
              fullWidth
              type="password"
              label="密码"
              value={registerData.password}
              onChange={handleRegisterChange('password')}
              required
              InputProps={{
                startAdornment: (
                  <Lock sx={{ color: '#8B5CF6', mr: 1 }} />
                ),
              }}
              InputLabelProps={{
                sx: { color: 'text.secondary' },
              }}
              sx={{
                mb: 3,
                '& .MuiOutlinedInput-root': {
                  background: 'rgba(139, 92, 246, 0.05)',
                  '& fieldset': {
                    borderColor: 'rgba(139, 92, 246, 0.3)',
                  },
                  '&:hover fieldset': {
                    borderColor: '#8B5CF6',
                  },
                  '&.Mui-focused fieldset': {
                    borderColor: '#8B5CF6',
                  },
                },
                '& .MuiInputBase-input': {
                  color: 'text.primary',
                },
              }}
            />

            <TextField
              fullWidth
              type="password"
              label="确认密码"
              value={registerData.confirmPassword}
              onChange={handleRegisterChange('confirmPassword')}
              required
              InputProps={{
                startAdornment: (
                  <Lock sx={{ color: '#8B5CF6', mr: 1 }} />
                ),
              }}
              InputLabelProps={{
                sx: { color: 'text.secondary' },
              }}
              sx={{
                mb: 2,
                '& .MuiOutlinedInput-root': {
                  background: 'rgba(139, 92, 246, 0.05)',
                  '& fieldset': {
                    borderColor: 'rgba(139, 92, 246, 0.3)',
                  },
                  '&:hover fieldset': {
                    borderColor: '#8B5CF6',
                  },
                  '&.Mui-focused fieldset': {
                    borderColor: '#8B5CF6',
                  },
                },
                '& .MuiInputBase-input': {
                  color: 'text.primary',
                },
              }}
            />
          </Box>
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button
            onClick={handleRegisterClose}
            sx={{
              color: 'text.secondary',
              '&:hover': {
                background: 'rgba(139, 92, 246, 0.1)',
              },
            }}
          >
            取消
          </Button>
          <Button
            type="submit"
            form="register-form"
            variant="contained"
            disabled={registerLoading}
            startIcon={registerLoading && <CircularProgress size={16} color="inherit" />}
            sx={{
              background: 'linear-gradient(45deg, #8B5CF6 30%, #06B6D4 90%)',
              color: 'white',
              px: 3,
              fontWeight: 'bold',
              borderRadius: '12px',
              textTransform: 'none',
              '&:hover': {
                background: 'linear-gradient(45deg, #7C3AED 30%, #0891B2 90%)',
                transform: 'translateY(-2px)',
                boxShadow: '0 8px 32px rgba(139, 92, 246, 0.4)',
              },
              '&:disabled': {
                background: 'rgba(139, 92, 246, 0.5)',
                color: 'white',
              },
            }}
          >
            {registerLoading ? '注册中...' : '注册'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default LoginPage;

