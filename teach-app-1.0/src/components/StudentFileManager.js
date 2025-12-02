import React, { useState, useRef, useMemo, useEffect } from 'react';
import {
  Box,
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  CardActions,
  Button,
  TextField,
  InputAdornment,
  IconButton,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  ListItemSecondaryAction,
  Tabs,
  Tab,
  Paper,
  Breadcrumbs,
  Link,
  Menu,
  MenuItem,
  Fade,
  LinearProgress,
  Tooltip,
  Avatar,
  MenuList,
  Divider,
} from '@mui/material';
import {
  Upload,
  Search,
  Folder,
  Description,
  Image,
  VideoLibrary,
  AudioFile,
  InsertDriveFile,
  MoreVert,
  Download,
  Edit,
  Delete,
  Share,
  ContentCopy,
  Visibility,
  CreateNewFolder,
  FileUpload,
  CloudUpload,
  FilterList,
  Sort,
  GridView,
  ViewList,
  History,
  Share as ShareIcon,
  CheckCircle,
  Warning,
  PictureAsPdf,
  TableChart,
  School,
  Assignment,
  Quiz,
  Settings,
  Clear,
  Add,
} from '@mui/icons-material';
import { useTheme } from '@mui/material/styles';
import { styled } from '@mui/material/styles';
import { getApiUrl, API_ENDPOINTS, getCurrentUserId } from '../config/api';

const StyledCard = styled(Box)(({ theme }) => ({
  background: 'rgba(255, 255, 255, 0.05)',
  backdropFilter: 'blur(20px)',
  borderRadius: '16px',
  border: '1px solid rgba(255, 255, 255, 0.1)',
  padding: '24px',
  marginBottom: '24px',
  transition: 'all 0.3s ease',
  '&:hover': {
    background: 'rgba(255, 255, 255, 0.08)',
  },
}));

const GradientText = styled(Typography)(({ theme }) => ({
  background: 'linear-gradient(45deg, #8B5CF6 30%, #06B6D4 90%)',
  WebkitBackgroundClip: 'text',
  WebkitTextFillColor: 'transparent',
  fontWeight: 'bold',
}));

const FileGridItem = styled(Box)(({ theme }) => ({
  background: 'rgba(0, 0, 0, 0.2)',
  borderRadius: '12px',
  border: '1px solid rgba(255, 255, 255, 0.1)',
  padding: '16px',
  cursor: 'pointer',
  transition: 'all 0.3s ease',
  '&:hover': {
    background: 'rgba(139, 92, 246, 0.1)',
    borderColor: 'rgba(139, 92, 246, 0.3)',
    transform: 'translateY(-2px)',
    boxShadow: '0 8px 25px rgba(139, 92, 246, 0.2)',
  },
}));

const TabPanel = (props) => {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`file-manager-tabpanel-${index}`}
      aria-labelledby={`file-manager-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
};

const StudentFileManager = () => {
  const theme = useTheme();
  const fileInputRef = useRef(null);
  const folderFileInputRef = useRef(null);
  const [activeTab, setActiveTab] = useState(0);
  const [viewMode, setViewMode] = useState('grid'); // grid or list
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [currentPath, setCurrentPath] = useState(['根目录']);
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedFileForMenu, setSelectedFileForMenu] = useState(null);
  const [createFolderDialogOpen, setCreateFolderDialogOpen] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [renameFolderDialogOpen, setRenameFolderDialogOpen] = useState(false);
  const [renameFolderName, setRenameFolderName] = useState('');
  const [folderToRename, setFolderToRename] = useState(null);
  const [folderViewDialogOpen, setFolderViewDialogOpen] = useState(false);
  const [currentViewingFolder, setCurrentViewingFolder] = useState(null);
  const [folderFiles, setFolderFiles] = useState([]);
  const [loadingFolderFiles, setLoadingFolderFiles] = useState(false);
  const [folderUploadProgress, setFolderUploadProgress] = useState(0);
  const [isUploadingToFolder, setIsUploadingToFolder] = useState(false);

  // 文件数据状态
  const [fileData, setFileData] = useState({
    files: [],
    folders: [],
    recentFiles: [],
    sharedFiles: [],
  });

  const fileCategories = useMemo(() => [
    { label: '全部文件', icon: InsertDriveFile, count: fileData.files.length + fileData.folders.length },
    { label: '文档', icon: Description, count: 12 },
    { label: '图片', icon: Image, count: 8 },
    { label: '视频', icon: VideoLibrary, count: 3 },
    { label: '音频', icon: AudioFile, count: 5 },
    { label: '压缩包', icon: InsertDriveFile, count: 2 },
  ], [fileData.files.length, fileData.folders.length]);

  // 格式化文件大小
  const formatFileSize = (bytes) => {
    if (!bytes || bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  // 根据文件名获取文件类型
  const getFileTypeFromName = (fileName) => {
    const ext = fileName.split('.').pop()?.toLowerCase() || '';
    const typeMap = {
      pdf: 'pdf',
      doc: 'word',
      docx: 'word',
      xls: 'excel',
      xlsx: 'excel',
      ppt: 'ppt',
      pptx: 'ppt',
      jpg: 'image',
      jpeg: 'image',
      png: 'image',
      gif: 'image',
      bmp: 'image',
      mp4: 'video',
      avi: 'video',
      mov: 'video',
      wmv: 'video',
      mp3: 'audio',
      wav: 'audio',
      flac: 'audio',
      zip: 'zip',
      rar: 'zip',
      '7z': 'zip',
    };
    return typeMap[ext] || 'default';
  };

  // 根据文件类型获取图标和颜色
  const getFileIconAndColor = (fileType) => {
    const iconMap = {
      pdf: { icon: PictureAsPdf, color: '#EF4444' },
      word: { icon: Description, color: '#3B82F6' },
      excel: { icon: TableChart, color: '#10B981' },
      ppt: { icon: Description, color: '#F59E0B' },
      image: { icon: Image, color: '#06B6D4' },
      video: { icon: VideoLibrary, color: '#8B5CF6' },
      audio: { icon: AudioFile, color: '#06B6D4' },
      zip: { icon: InsertDriveFile, color: '#F59E0B' },
      default: { icon: InsertDriveFile, color: '#8B5CF6' },
    };
    return iconMap[fileType] || iconMap.default;
  };

  // 格式化日期
  const formatDate = (date) => {
    if (!date) return new Date().toISOString().split('T')[0];
    const d = new Date(date);
    return d.toISOString().split('T')[0];
  };

  // 获取文件夹列表
  const fetchFolderList = async () => {
    try {
      const userId = getCurrentUserId();
      const folderId = null;
      const response = await fetch(getApiUrl(API_ENDPOINTS.GET_FOLDER_LIST(userId, folderId)), {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`获取文件夹列表失败: ${response.status}`);
      }

      const result = await response.json();
      
      // 处理API返回的数据
      if (result.success && result.data.data) {
        // 将API返回的数据映射到文件夹对象格式
        const folderList = Array.isArray(result.data.data.folders) ? result.data.data.folders : 
                          Array.isArray(result.data.data) ? result.data.data : [];
        
        const formattedFolders = folderList.map((folder, index) => {
          const folderName = folder.folder_name || folder.name || folder.folderName || '未命名文件夹';
          const rawDate = folder.created_at || folder.create_date || folder.date || new Date().toISOString();
          
          return {
            id: folder.id || folder.folder_id || `folder_${Date.now()}_${index}`,
            name: folderName,
            path: folder.path || folderName,
            type: 'folder',
            size: '',
            lastModified: formatDate(rawDate),
            uploadedBy: folder.created_by || folder.creator || '我',
            icon: Folder,
            color: '#8B5CF6',
            itemCount: folder.item_count || folder.file_count || 0,
            versions: 1,
          };
        });

        // 更新文件夹列表
        setFileData(prevData => ({
          ...prevData,
          folders: formattedFolders,
        }));
      } else {
        console.warn('API返回格式不符合预期:', result);
      }
    } catch (error) {
      console.error('获取文件夹列表错误:', error);
      // 不显示错误提示，避免影响用户体验
    }
  };

  // 获取文件列表
  const fetchFileList = async () => {
    try {
      const userId = getCurrentUserId();
      const response = await fetch(getApiUrl(API_ENDPOINTS.GET_FILE(userId)), {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`获取文件列表失败: ${response.status}`);
      }

      const result = await response.json();
      
      // 处理API返回的数据
      if (result.success && result.data) {
        // 将API返回的数据映射到文件对象格式
        const fileList = Array.isArray(result.data.files) ? result.data.files : 
                        Array.isArray(result.data) ? result.data : [];
        
        const formattedFiles = fileList.map((file, index) => {
          const fileName = file.original_name || file.file_name || file.filename || file.name || '未命名文件';
          const fileType = getFileTypeFromName(fileName);
          const { icon, color } = getFileIconAndColor(fileType);
          const rawDate = file.date || file.created_at || file.upload_date || file.lastModified || new Date().toISOString();
          
          return {
            id: file.id || file.file_id || `file_${Date.now()}_${index}`,
            name: fileName,
            path: file.path || fileName,
            type: fileType,
            size: file.size ? formatFileSize(file.size) : (file.file_size ? formatFileSize(file.file_size) : '0 B'),
            lastModified: formatDate(rawDate),
            uploadedBy: file.uploaded_by || file.uploader || '我',
            icon: icon,
            color: color,
            url: file.url || file.file_url || file.download_url || '',
            versions: file.versions || 1,
          };
        });

        // 更新文件列表
        setFileData(prevData => ({
          ...prevData,
          files: formattedFiles,
        }));
      } else {
        console.warn('API返回格式不符合预期:', result);
      }
    } catch (error) {
      console.error('获取文件列表错误:', error);
      // 不显示错误提示，避免影响用户体验
    }
  };

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const handleFileUpload = async (event) => {
    const files = Array.from(event.target.files);
    if (files.length === 0) return;

    setIsUploading(true);
    setUploadProgress(0);

    try {
      const userId = getCurrentUserId();
      const uploadUrl = getApiUrl(API_ENDPOINTS.UPLOAD_FILE(userId));
      const uploadedFiles = []; // 存储上传成功的文件信息

      // 如果有多个文件，逐个上传
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const formData = new FormData();
        formData.append('file', file);

        // 使用 XMLHttpRequest 来跟踪上传进度
        const response = await new Promise((resolve, reject) => {
          const xhr = new XMLHttpRequest();

          // 监听上传进度
          xhr.upload.addEventListener('progress', (e) => {
            if (e.lengthComputable) {
              const percentComplete = Math.round(
                ((i * 100 + (e.loaded / e.total) * 100) / files.length)
              );
              setUploadProgress(percentComplete);
            }
          });

          // 监听完成事件
          xhr.addEventListener('load', () => {
            if (xhr.status >= 200 && xhr.status < 300) {
              try {
                const response = JSON.parse(xhr.responseText);
                if (!response.success) {
                  throw new Error(response.message || '上传失败');
                }
                resolve({ file, response });
              } catch (e) {
                reject(new Error('响应解析失败'));
              }
            } else {
              reject(new Error(`上传失败: ${xhr.status}`));
            }
          });

          // 监听错误事件
          xhr.addEventListener('error', () => {
            reject(new Error('网络错误'));
          });

          // 发送请求
          xhr.open('POST', uploadUrl);
          xhr.send(formData);
        });

        uploadedFiles.push(response);
      }

      // 将上传成功的文件添加到文件列表
      const newFiles = uploadedFiles.map(({ file, response }, index) => {
        const fileType = getFileTypeFromName(file.name);
        const { icon, color } = getFileIconAndColor(fileType);
        const currentPathStr = currentPath.join('/');
        
        return {
          id: `file_${Date.now()}_${index}_${Math.random().toString(36).substr(2, 9)}`,
          name: file.name,
          path: currentPathStr === '根目录' ? file.name : `${currentPathStr}/${file.name}`,
          type: fileType,
          size: formatFileSize(file.size),
          lastModified: formatDate(new Date()),
          uploadedBy: '我',
          icon: icon,
          color: color,
          url: response.data?.url || '',
          versions: 1,
        };
      });

      // 上传成功
      setUploadProgress(100);
      setIsUploading(false);
      
      // 上传成功后调用接口获取最新文件列表
      await fetchFileList();
      
      // 延迟关闭对话框，让用户看到成功消息
      setTimeout(() => {
        setUploadDialogOpen(false);
        setUploadProgress(0);
        // 清空文件输入
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      }, 1000);
    } catch (error) {
      console.error('文件上传错误:', error);
      setIsUploading(false);
      setUploadProgress(0);
      alert(`上传失败: ${error.message}`);
    }
  };

  // 上传文件到指定文件夹
  const handleFolderFileUpload = async (event) => {
    const files = Array.from(event.target.files);
    if (files.length === 0 || !currentViewingFolder || currentViewingFolder.type !== 'folder') return;

    setIsUploadingToFolder(true);
    setFolderUploadProgress(0);

    try {
      const userId = getCurrentUserId();
      const uploadUrl = getApiUrl(API_ENDPOINTS.UPLOAD_FILE(userId));
      const uploadedFiles = []; // 存储上传成功的文件信息

      // 如果有多个文件，逐个上传
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const formData = new FormData();
        formData.append('file', file);
        // 添加文件夹ID到表单数据
        if (currentViewingFolder.id) {
          formData.append('folder_id', currentViewingFolder.id);
        }

        // 使用 XMLHttpRequest 来跟踪上传进度
        const response = await new Promise((resolve, reject) => {
          const xhr = new XMLHttpRequest();

          // 监听上传进度
          xhr.upload.addEventListener('progress', (e) => {
            if (e.lengthComputable) {
              const percentComplete = Math.round(
                ((i * 100 + (e.loaded / e.total) * 100) / files.length)
              );
              setFolderUploadProgress(percentComplete);
            }
          });

          // 监听完成事件
          xhr.addEventListener('load', () => {
            if (xhr.status >= 200 && xhr.status < 300) {
              try {
                const response = JSON.parse(xhr.responseText);
                if (!response.success) {
                  throw new Error(response.message || '上传失败');
                }
                resolve({ file, response });
              } catch (e) {
                reject(new Error('响应解析失败'));
              }
            } else {
              reject(new Error(`上传失败: ${xhr.status}`));
            }
          });

          // 监听错误事件
          xhr.addEventListener('error', () => {
            reject(new Error('网络错误'));
          });

          // 发送请求
          xhr.open('POST', uploadUrl);
          xhr.send(formData);
        });

        uploadedFiles.push(response);
      }

      // 上传成功
      setFolderUploadProgress(100);
      setIsUploadingToFolder(false);
      
      // 上传成功后刷新文件夹文件列表
      await fetchFolderFiles(currentViewingFolder.id);
      
      // 延迟清空文件输入，让用户看到成功消息
      setTimeout(() => {
        setFolderUploadProgress(0);
        // 清空文件输入
        if (folderFileInputRef.current) {
          folderFileInputRef.current.value = '';
        }
      }, 1000);
    } catch (error) {
      console.error('文件上传错误:', error);
      setIsUploadingToFolder(false);
      setFolderUploadProgress(0);
      alert(`上传失败: ${error.message}`);
    }
  };

  const handleFileSelect = (fileId) => {
    setSelectedFiles(prev => 
      prev.includes(fileId) 
        ? prev.filter(id => id !== fileId)
        : [...prev, fileId]
    );
  };

  const getFileIcon = (type) => {
    const iconMap = {
      pdf: PictureAsPdf,
      word: Description,
      excel: TableChart,
      image: Image,
      video: VideoLibrary,
      audio: AudioFile,
      default: InsertDriveFile,
    };
    return iconMap[type] || iconMap.default;
  };

  const handleMenuClick = (event, file) => {
    setAnchorEl(event.currentTarget);
    setSelectedFileForMenu(file);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedFileForMenu(null);
  };

  const handleCreateFolder = async () => {
    if (!newFolderName.trim()) {
      alert('请输入文件夹名称');
      return;
    }

    try {
      const userId = getCurrentUserId();
      const response = await fetch(getApiUrl(API_ENDPOINTS.CREATE_FOLDER(userId)), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: newFolderName.trim(),
        }),
      });

      if (!response.ok) {
        throw new Error(`创建文件夹失败: ${response.status}`);
      }

      const result = await response.json();
      
      if (result.success) {
        // 创建成功后关闭对话框并清空输入
        setCreateFolderDialogOpen(false);
        setNewFolderName('');
        
        // 调用获取文件夹列表接口，更新文件夹列表
        await fetchFolderList();
      } else {
        throw new Error(result.message || '创建文件夹失败');
      }
    } catch (error) {
      console.error('创建文件夹错误:', error);
      alert(`创建文件夹失败: ${error.message}`);
    }
  };

  const handleRenameFolder = async () => {
    if (!renameFolderName.trim() || !folderToRename) {
      alert('请输入文件夹名称');
      return;
    }

    try {
      const folderId = folderToRename.id;
      const response = await fetch(getApiUrl(API_ENDPOINTS.UPDATE_FOLDER(folderId)), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: renameFolderName.trim(),
        }),
      });

      if (!response.ok) {
        throw new Error(`重命名文件夹失败: ${response.status}`);
      }

      const result = await response.json();
      
      if (result.success) {
        // 重命名成功后关闭对话框并清空输入
        setRenameFolderDialogOpen(false);
        setRenameFolderName('');
        setFolderToRename(null);
        
        // 调用获取文件夹列表接口，更新文件夹列表
        await fetchFolderList();
      } else {
        throw new Error(result.message || '重命名文件夹失败');
      }
    } catch (error) {
      console.error('重命名文件夹错误:', error);
      alert(`重命名文件夹失败: ${error.message}`);
    }
  };

  const handleBreadcrumbClick = (path, index) => {
    if (index < currentPath.length - 1) {
      setCurrentPath(currentPath.slice(0, index + 1));
    }
  };

  // 获取文件夹下的文件列表
  const fetchFolderFiles = async (folderId) => {
    setLoadingFolderFiles(true);
    try {
      const response = await fetch(getApiUrl(API_ENDPOINTS.GET_FOLDER_FILES(folderId)), {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`获取文件夹文件失败: ${response.status}`);
      }

      const result = await response.json();
      
      if (result.success && result.data) {
        const fileList = Array.isArray(result.data.files) ? result.data.files : 
                        Array.isArray(result.data) ? result.data : [];
        
        const formattedFiles = fileList.map((file, index) => {
          const fileName = file.original_name || file.file_name || file.filename || file.name || '未命名文件';
          const fileType = getFileTypeFromName(fileName);
          const { icon, color } = getFileIconAndColor(fileType);
          const rawDate = file.date || file.created_at || file.upload_date || file.lastModified || new Date().toISOString();
          
          return {
            id: file.id || file.file_id || `file_${Date.now()}_${index}`,
            name: fileName,
            path: file.path || fileName,
            type: fileType,
            size: file.size ? formatFileSize(file.size) : (file.file_size ? formatFileSize(file.file_size) : '0 B'),
            lastModified: formatDate(rawDate),
            uploadedBy: file.uploaded_by || file.uploader || '我',
            icon: icon,
            color: color,
            url: file.url || file.file_url || file.download_url || '',
            versions: file.versions || 1,
          };
        });

        setFolderFiles(formattedFiles);
      } else {
        // 如果API不存在或返回空，使用空数组
        setFolderFiles([]);
      }
    } catch (error) {
      console.error('获取文件夹文件错误:', error);
      // 如果API不存在，设置为空数组
      setFolderFiles([]);
    } finally {
      setLoadingFolderFiles(false);
    }
  };

  // 处理打开文件夹
  const handleOpenFolder = async (folder) => {
    setCurrentViewingFolder(folder);
    setFolderViewDialogOpen(true);
    await fetchFolderFiles(folder.id);
  };

  // 处理查看文件
  const handleViewFile = (file) => {
    // 如果是文件夹，打开文件夹
    if (file.type === 'folder') {
      handleOpenFolder(file);
    } else {
      // 如果是文件，也打开弹窗显示文件信息
      setCurrentViewingFolder(file);
      setFolderFiles([file]);
      setFolderViewDialogOpen(true);
    }
  };

  // 组件加载时获取文件列表和文件夹列表
  useEffect(() => {
    fetchFileList();
    fetchFolderList();
  }, []);

  const filteredFiles = [...fileData.folders, ...fileData.files].filter(item =>
    item.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const renderFileGrid = (files) => (
    <Grid container spacing={2}>
      {files.map((file) => (
        <Grid item xs={12} sm={6} md={4} lg={3} key={file.id}>
          <FileGridItem
            onClick={() => {
              // 点击打开文件夹或查看文件
              handleViewFile(file);
            }}
            sx={{
              border: selectedFiles.includes(file.id) 
                ? '2px solid #8B5CF6' 
                : '1px solid rgba(255, 255, 255, 0.1)',
              position: 'relative',
            }}
          >
            <Box sx={{ textAlign: 'center', mb: 2 }}>
              <Box sx={{ 
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 60,
                height: 60,
                borderRadius: '12px',
                background: `linear-gradient(45deg, ${file.color}40, ${file.color}60)`,
                margin: '0 auto 12px',
              }}>
                <file.icon sx={{ fontSize: 30, color: file.color }} />
              </Box>
              <Typography variant="body2" sx={{ 
                color: 'white',
                fontWeight: 500,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}>
                {file.name}
              </Typography>
              {file.size && (
                <Typography variant="caption" color="text.secondary">
                  {file.size}
                </Typography>
              )}
              {file.type === 'folder' && (
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                  {file.itemCount} 个项目
                </Typography>
              )}
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="caption" color="text.secondary">
                {file.lastModified}
              </Typography>
              <IconButton size="small" onClick={(e) => { e.stopPropagation(); handleMenuClick(e, file); }}>
                <MoreVert sx={{ fontSize: 16, color: 'text.secondary' }} />
              </IconButton>
            </Box>
            {file.versions && (
              <Chip
                label={`v${file.versions}`}
                size="small"
                sx={{ 
                  position: 'absolute',
                  top: 8,
                  right: 8,
                  fontSize: '10px',
                  background: '#8B5CF6',
                  color: 'white',
                }}
              />
            )}
          </FileGridItem>
        </Grid>
      ))}
    </Grid>
  );

  const renderFileList = (files) => (
    <Paper sx={{ background: 'rgba(0, 0, 0, 0.2)', border: '1px solid rgba(255, 255, 255, 0.1)' }}>
      <List>
        {files.map((file, index) => (
          <React.Fragment key={file.id}>
            <ListItem
              sx={{
                cursor: 'pointer',
                background: selectedFiles.includes(file.id) ? 'rgba(139, 92, 246, 0.1)' : 'transparent',
                '&:hover': {
                  background: 'rgba(255, 255, 255, 0.05)',
                },
              }}
              onClick={() => {
                // 点击打开文件夹或查看文件
                handleViewFile(file);
              }}
            >
              <ListItemIcon>
                <Box sx={{ 
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 40,
                  height: 40,
                  borderRadius: '8px',
                  background: `linear-gradient(45deg, ${file.color}40, ${file.color}60)`,
                }}>
                  <file.icon sx={{ fontSize: 20, color: file.color }} />
                </Box>
              </ListItemIcon>
              <ListItemText
                primary={
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Typography variant="body1" sx={{ color: 'white' }}>
                      {file.name}
                    </Typography>
                    {file.type === 'folder' && (
                      <Chip
                        label={`${file.itemCount}项`}
                        size="small"
                        sx={{ fontSize: '10px', height: 20 }}
                      />
                    )}
                    {file.versions && (
                      <Chip
                        label={`v${file.versions}`}
                        size="small"
                        sx={{ fontSize: '10px', height: 20, background: '#8B5CF6', color: 'white' }}
                      />
                    )}
                  </Box>
                }
                secondary={
                  <Box sx={{ display: 'flex', gap: 2, mt: 0.5 }}>
                    <Typography variant="caption" color="text.secondary">
                      {file.size || '文件夹'}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      修改时间: {file.lastModified}
                    </Typography>
                    {file.uploadedBy && (
                      <Typography variant="caption" color="text.secondary">
                        上传者: {file.uploadedBy}
                      </Typography>
                    )}
                  </Box>
                }
              />
              <ListItemSecondaryAction>
                <IconButton
                  edge="end"
                  onClick={(e) => handleMenuClick(e, file)}
                >
                  <MoreVert sx={{ color: 'text.secondary' }} />
                </IconButton>
              </ListItemSecondaryAction>
            </ListItem>
            {index < files.length - 1 && (
              <Divider sx={{ borderColor: 'rgba(255, 255, 255, 0.1)' }} />
            )}
          </React.Fragment>
        ))}
      </List>
    </Paper>
  );

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      {/* 页面标题 */}
      <StyledCard>
        <Grid container alignItems="center" justifyContent="space-between">
          <Grid item>
            <GradientText variant="h4" gutterBottom>
              📁 学生文件管理中心
            </GradientText>
            <Typography variant="body1" color="text.secondary">
              统一管理学习资料、作业文档和学习资源
            </Typography>
          </Grid>
          <Grid item>
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Button
                variant="contained"
                startIcon={<CloudUpload />}
                onClick={() => setUploadDialogOpen(true)}
                sx={{
                  background: 'linear-gradient(45deg, #8B5CF6, #06B6D4)',
                  borderRadius: '12px',
                }}
              >
                上传文件
              </Button>
              <Button
                variant="outlined"
                startIcon={<CreateNewFolder />}
                onClick={() => setCreateFolderDialogOpen(true)}
                sx={{
                  color: 'white',
                  borderColor: 'rgba(255, 255, 255, 0.3)',
                  borderRadius: '12px',
                }}
              >
                新建文件夹
              </Button>
            </Box>
          </Grid>
        </Grid>
      </StyledCard>

      {/* 工具栏 */}
      <StyledCard sx={{ p: 0 }}>
        <Box sx={{ p: 3, borderBottom: '1px solid rgba(255, 255, 255, 0.1)' }}>
          {/* 面包屑导航 */}
          <Breadcrumbs sx={{ mb: 2 }} aria-label="breadcrumb">
            {currentPath.map((path, index) => (
              <Link
                key={index}
                component="button"
                sx={{
                  color: index === currentPath.length - 1 ? '#8B5CF6' : 'white',
                  textDecoration: 'none',
                  '&:hover': {
                    textDecoration: 'underline',
                  },
                }}
                onClick={() => handleBreadcrumbClick(path, index)}
              >
                {index === 0 ? '🏠 ' + path : path}
              </Link>
            ))}
          </Breadcrumbs>

          {/* 搜索和操作栏 */}
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                placeholder="搜索文件或文件夹..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search sx={{ color: 'text.secondary' }} />
                    </InputAdornment>
                  ),
                  endAdornment: searchQuery && (
                    <InputAdornment position="end">
                      <IconButton size="small" onClick={() => setSearchQuery('')}>
                        <Clear sx={{ color: 'text.secondary' }} />
                      </IconButton>
                    </InputAdornment>
                  ),
                  sx: {
                    '& .MuiOutlinedInput-root': {
                      background: 'rgba(0, 0, 0, 0.2)',
                      '& fieldset': {
                        borderColor: 'rgba(255, 255, 255, 0.2)',
                      },
                      '&:hover fieldset': {
                        borderColor: 'rgba(255, 255, 255, 0.3)',
                      },
                      '&.Mui-focused fieldset': {
                        borderColor: '#8B5CF6',
                      },
                    },
                    '& .MuiInputBase-input': {
                      color: 'white',
                    },
                  },
                }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
                <Button
                  variant={viewMode === 'grid' ? 'contained' : 'outlined'}
                  size="small"
                  onClick={() => setViewMode('grid')}
                  startIcon={<GridView />}
                  sx={{
                    borderRadius: '8px',
                    minWidth: 'auto',
                    p: 1,
                  }}
                />
                <Button
                  variant={viewMode === 'list' ? 'contained' : 'outlined'}
                  size="small"
                  onClick={() => setViewMode('list')}
                  startIcon={<ViewList />}
                  sx={{
                    borderRadius: '8px',
                    minWidth: 'auto',
                    p: 1,
                  }}
                />
                <Button
                  variant="outlined"
                  size="small"
                  startIcon={<Sort />}
                  sx={{ borderRadius: '8px' }}
                >
                  排序
                </Button>
                <Button
                  variant="outlined"
                  size="small"
                  startIcon={<FilterList />}
                  sx={{ borderRadius: '8px' }}
                >
                  筛选
                </Button>
              </Box>
            </Grid>
          </Grid>
        </Box>

        {/* 标签页 */}
        <Box sx={{ borderBottom: 1, borderColor: 'rgba(255,255,255,0.1)' }}>
          <Tabs
            value={activeTab}
            onChange={handleTabChange}
            sx={{
              '& .MuiTab-root': {
                color: 'white',
                '&.Mui-selected': {
                  color: '#8B5CF6',
                },
              },
              '& .MuiTabs-indicator': {
                background: 'linear-gradient(90deg, #8B5CF6, #06B6D4)',
              },
            }}
          >
            <Tab label={`我的文件 (${filteredFiles.length})`} />
            <Tab label={`最近访问 (${fileData.recentFiles.length})`} />
            <Tab label={`共享文件 (${fileData.sharedFiles.length})`} />
            <Tab label={`分类浏览`} />
          </Tabs>
        </Box>

        {/* 我的文件 */}
        <TabPanel value={activeTab} index={0}>
          {isUploading && (
            <Box sx={{ mb: 3 }}>
              <LinearProgress 
                variant="determinate" 
                value={uploadProgress} 
                sx={{ mb: 1 }}
              />
              <Typography variant="body2" color="text.secondary">
                上传进度: {uploadProgress}%
              </Typography>
            </Box>
          )}
          
          {viewMode === 'grid' 
            ? renderFileGrid(filteredFiles)
            : renderFileList(filteredFiles)
          }

          {filteredFiles.length === 0 && (
            <Box sx={{ textAlign: 'center', py: 8 }}>
              <InsertDriveFile sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
              <Typography variant="h6" color="text.secondary">
                {searchQuery ? '未找到匹配的文件' : '文件夹为空'}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                {searchQuery ? '尝试使用不同的关键词搜索' : '上传文件或创建新文件夹开始使用'}
              </Typography>
            </Box>
          )}
        </TabPanel>

        {/* 最近访问 */}
        <TabPanel value={activeTab} index={1}>
          {renderFileList(fileData.recentFiles)}
        </TabPanel>

        {/* 共享文件 */}
        <TabPanel value={activeTab} index={2}>
          {renderFileList(fileData.sharedFiles)}
        </TabPanel>

        {/* 分类浏览 */}
        <TabPanel value={activeTab} index={3}>
          <Grid container spacing={3}>
            {fileCategories.map((category, index) => (
              <Grid item xs={12} sm={6} md={4} key={index}>
                <FileGridItem
                  onClick={() => console.log('点击分类:', category.label)}
                  sx={{ textAlign: 'center' }}
                >
                  <Box sx={{ 
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: 60,
                    height: 60,
                    borderRadius: '12px',
                    background: 'linear-gradient(45deg, #8B5CF6, #06B6D4)',
                    margin: '0 auto 12px',
                  }}>
                    <category.icon sx={{ fontSize: 30, color: 'white' }} />
                  </Box>
                  <Typography variant="body1" sx={{ color: 'white', mb: 1 }}>
                    {category.label}
                  </Typography>
                  <Typography variant="h6" sx={{ color: '#8B5CF6' }}>
                    {category.count}
                  </Typography>
                </FileGridItem>
              </Grid>
            ))}
          </Grid>
        </TabPanel>
      </StyledCard>

      {/* 文件操作菜单 */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        TransitionComponent={Fade}
        PaperProps={{
          sx: {
            background: 'rgba(0, 0, 0, 0.9)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
          },
        }}
      >
        <MenuList>
          <MenuItem onClick={() => {
            if (selectedFileForMenu) {
              handleViewFile(selectedFileForMenu);
            }
            handleMenuClose();
          }}>
            <ListItemIcon>
              <Visibility sx={{ color: 'white' }} />
            </ListItemIcon>
            <Typography sx={{ color: 'white' }}>查看</Typography>
          </MenuItem>
          <MenuItem onClick={handleMenuClose}>
            <ListItemIcon>
              <Download sx={{ color: 'white' }} />
            </ListItemIcon>
            <Typography sx={{ color: 'white' }}>下载</Typography>
          </MenuItem>
          {selectedFileForMenu?.type === 'folder' && (
            <MenuItem onClick={() => {
              setFolderToRename(selectedFileForMenu);
              setRenameFolderName(selectedFileForMenu.name);
              setRenameFolderDialogOpen(true);
              handleMenuClose();
            }}>
              <ListItemIcon>
                <Edit sx={{ color: 'white' }} />
              </ListItemIcon>
              <Typography sx={{ color: 'white' }}>重命名</Typography>
            </MenuItem>
          )}
          <MenuItem onClick={handleMenuClose}>
            <ListItemIcon>
              <ContentCopy sx={{ color: 'white' }} />
            </ListItemIcon>
            <Typography sx={{ color: 'white' }}>复制</Typography>
          </MenuItem>
          <MenuItem onClick={handleMenuClose}>
            <ListItemIcon>
              <Share sx={{ color: 'white' }} />
            </ListItemIcon>
            <Typography sx={{ color: 'white' }}>分享</Typography>
          </MenuItem>
          {selectedFileForMenu?.type === 'folder' && (
            <MenuItem onClick={handleMenuClose}>
              <ListItemIcon>
                <History sx={{ color: 'white' }} />
              </ListItemIcon>
              <Typography sx={{ color: 'white' }}>版本历史</Typography>
            </MenuItem>
          )}
          <Divider sx={{ borderColor: 'rgba(255, 255, 255, 0.1)' }} />
          <MenuItem onClick={handleMenuClose} sx={{ color: '#EF4444' }}>
            <ListItemIcon>
              <Delete sx={{ color: '#EF4444' }} />
            </ListItemIcon>
            <Typography sx={{ color: '#EF4444' }}>删除</Typography>
          </MenuItem>
        </MenuList>
      </Menu>

      {/* 创建文件夹对话框 */}
      <Dialog
        open={createFolderDialogOpen}
        onClose={() => setCreateFolderDialogOpen(false)}
        PaperProps={{
          sx: {
            background: 'rgba(0, 0, 0, 0.9)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
          },
        }}
      >
        <DialogTitle sx={{ color: 'white' }}>创建新文件夹</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            fullWidth
            label="文件夹名称"
            value={newFolderName}
            onChange={(e) => setNewFolderName(e.target.value)}
            sx={{
              mt: 1,
              '& .MuiOutlinedInput-root': {
                '& fieldset': {
                  borderColor: 'rgba(255, 255, 255, 0.2)',
                },
                '&:hover fieldset': {
                  borderColor: 'rgba(255, 255, 255, 0.3)',
                },
                '&.Mui-focused fieldset': {
                  borderColor: '#8B5CF6',
                },
              },
              '& .MuiInputLabel-root': {
                color: 'white',
              },
              '& .MuiInputBase-input': {
                color: 'white',
              },
            }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCreateFolderDialogOpen(false)} sx={{ color: 'text.secondary' }}>
            取消
          </Button>
          <Button
            onClick={handleCreateFolder}
            variant="contained"
            sx={{
              background: 'linear-gradient(45deg, #8B5CF6, #06B6D4)',
            }}
          >
            创建
          </Button>
        </DialogActions>
      </Dialog>

      {/* 重命名文件夹对话框 */}
      <Dialog
        open={renameFolderDialogOpen}
        onClose={() => {
          setRenameFolderDialogOpen(false);
          setRenameFolderName('');
          setFolderToRename(null);
        }}
        PaperProps={{
          sx: {
            background: 'rgba(0, 0, 0, 0.9)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
          },
        }}
      >
        <DialogTitle sx={{ color: 'white' }}>重命名文件夹</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            fullWidth
            label="文件夹名称"
            value={renameFolderName}
            onChange={(e) => setRenameFolderName(e.target.value)}
            sx={{
              mt: 1,
              '& .MuiOutlinedInput-root': {
                '& fieldset': {
                  borderColor: 'rgba(255, 255, 255, 0.2)',
                },
                '&:hover fieldset': {
                  borderColor: 'rgba(255, 255, 255, 0.3)',
                },
                '&.Mui-focused fieldset': {
                  borderColor: '#8B5CF6',
                },
              },
              '& .MuiInputLabel-root': {
                color: 'white',
              },
              '& .MuiInputBase-input': {
                color: 'white',
              },
            }}
          />
        </DialogContent>
        <DialogActions>
          <Button 
            onClick={() => {
              setRenameFolderDialogOpen(false);
              setRenameFolderName('');
              setFolderToRename(null);
            }} 
            sx={{ color: 'text.secondary' }}
          >
            取消
          </Button>
          <Button
            onClick={handleRenameFolder}
            variant="contained"
            sx={{
              background: 'linear-gradient(45deg, #8B5CF6, #06B6D4)',
            }}
          >
            确定
          </Button>
        </DialogActions>
      </Dialog>

      {/* 上传文件对话框 */}
      <Dialog
        open={uploadDialogOpen}
        onClose={() => setUploadDialogOpen(false)}
        PaperProps={{
          sx: {
            background: 'rgba(0, 0, 0, 0.9)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
          },
        }}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ color: 'white' }}>上传文件</DialogTitle>
        <DialogContent>
          <Box
            sx={{
              border: '2px dashed rgba(255, 255, 255, 0.3)',
              borderRadius: '12px',
              p: 4,
              textAlign: 'center',
              cursor: 'pointer',
              '&:hover': {
                borderColor: '#8B5CF6',
                background: 'rgba(139, 92, 246, 0.05)',
              },
            }}
            onClick={() => fileInputRef.current?.click()}
          >
            <CloudUpload sx={{ fontSize: 48, color: '#8B5CF6', mb: 2 }} />
            <Typography variant="h6" sx={{ color: 'white', mb: 1 }}>
              点击或拖拽文件到这里
            </Typography>
            <Typography variant="body2" color="text.secondary">
              支持 PDF, DOC, DOCX, XLS, XLSX, JPG, PNG, MP4, MP3 等格式
            </Typography>
          </Box>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            onChange={handleFileUpload}
            style={{ display: 'none' }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setUploadDialogOpen(false)} sx={{ color: 'text.secondary' }}>
            取消
          </Button>
        </DialogActions>
      </Dialog>

      {/* 文件夹/文件查看弹窗 */}
      <Dialog
        open={folderViewDialogOpen}
        onClose={() => {
          setFolderViewDialogOpen(false);
          setCurrentViewingFolder(null);
          setFolderFiles([]);
          setIsUploadingToFolder(false);
          setFolderUploadProgress(0);
          if (folderFileInputRef.current) {
            folderFileInputRef.current.value = '';
          }
        }}
        PaperProps={{
          sx: {
            background: 'rgba(0, 0, 0, 0.9)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
          },
        }}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle sx={{ color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {currentViewingFolder && (
              <>
                {currentViewingFolder.type === 'folder' ? (
                  <Folder sx={{ color: '#8B5CF6' }} />
                ) : (
                  <currentViewingFolder.icon sx={{ color: currentViewingFolder.color }} />
                )}
                <span>{currentViewingFolder.name}</span>
                {currentViewingFolder.type === 'folder' && (
                  <Chip
                    label={`${folderFiles.length} 个文件`}
                    size="small"
                    sx={{ ml: 1, fontSize: '10px', height: 20 }}
                  />
                )}
              </>
            )}
          </Box>
          {/* 上传文件按钮 - 仅在查看文件夹时显示 */}
          {currentViewingFolder?.type === 'folder' && (
            <Tooltip title="上传文件到此文件夹">
              <IconButton
                onClick={() => folderFileInputRef.current?.click()}
                sx={{
                  color: '#8B5CF6',
                  border: '1px solid rgba(139, 92, 246, 0.3)',
                  '&:hover': {
                    background: 'rgba(139, 92, 246, 0.1)',
                    borderColor: '#8B5CF6',
                  },
                }}
              >
                <Add />
              </IconButton>
            </Tooltip>
          )}
        </DialogTitle>
        <DialogContent>
          <input
            ref={folderFileInputRef}
            type="file"
            multiple
            onChange={handleFolderFileUpload}
            style={{ display: 'none' }}
          />
          {isUploadingToFolder && (
            <Box sx={{ mb: 2 }}>
              <LinearProgress 
                variant="determinate" 
                value={folderUploadProgress} 
                sx={{ mb: 1 }}
              />
              <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center' }}>
                上传进度: {folderUploadProgress}%
              </Typography>
            </Box>
          )}
          {loadingFolderFiles ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 4 }}>
              <LinearProgress sx={{ width: '100%' }} />
            </Box>
          ) : folderFiles.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <InsertDriveFile sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
              <Typography variant="h6" color="text.secondary">
                {currentViewingFolder?.type === 'folder' ? '文件夹为空' : '文件信息'}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                {currentViewingFolder?.type === 'folder' 
                  ? '该文件夹下暂无文件' 
                  : '暂无详细信息'}
              </Typography>
            </Box>
          ) : (
            <Paper sx={{ background: 'rgba(0, 0, 0, 0.2)', border: '1px solid rgba(255, 255, 255, 0.1)' }}>
              <List>
                {folderFiles.map((file, index) => (
                  <React.Fragment key={file.id}>
                    <ListItem
                      sx={{
                        cursor: 'pointer',
                        '&:hover': {
                          background: 'rgba(255, 255, 255, 0.05)',
                        },
                      }}
                      onClick={() => {
                        if (file.url) {
                          window.open(file.url, '_blank');
                        }
                      }}
                    >
                      <ListItemIcon>
                        <Box sx={{ 
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          width: 40,
                          height: 40,
                          borderRadius: '8px',
                          background: `linear-gradient(45deg, ${file.color}40, ${file.color}60)`,
                        }}>
                          <file.icon sx={{ fontSize: 20, color: file.color }} />
                        </Box>
                      </ListItemIcon>
                      <ListItemText
                        primary={
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Typography variant="body1" sx={{ color: 'white' }}>
                              {file.name}
                            </Typography>
                            {file.versions && (
                              <Chip
                                label={`v${file.versions}`}
                                size="small"
                                sx={{ fontSize: '10px', height: 20, background: '#8B5CF6', color: 'white' }}
                              />
                            )}
                          </Box>
                        }
                        secondary={
                          <Box sx={{ display: 'flex', gap: 2, mt: 0.5 }}>
                            <Typography variant="caption" color="text.secondary">
                              {file.size || '文件夹'}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              修改时间: {file.lastModified}
                            </Typography>
                            {file.uploadedBy && (
                              <Typography variant="caption" color="text.secondary">
                                上传者: {file.uploadedBy}
                              </Typography>
                            )}
                          </Box>
                        }
                      />
                      <ListItemSecondaryAction>
                        {file.url && (
                          <IconButton
                            edge="end"
                            onClick={(e) => {
                              e.stopPropagation();
                              window.open(file.url, '_blank');
                            }}
                          >
                            <Download sx={{ color: 'text.secondary' }} />
                          </IconButton>
                        )}
                      </ListItemSecondaryAction>
                    </ListItem>
                    {index < folderFiles.length - 1 && (
                      <Divider sx={{ borderColor: 'rgba(255, 255, 255, 0.1)' }} />
                    )}
                  </React.Fragment>
                ))}
              </List>
            </Paper>
          )}
        </DialogContent>
        <DialogActions>
          <Button 
            onClick={() => {
              setFolderViewDialogOpen(false);
              setCurrentViewingFolder(null);
              setFolderFiles([]);
              setIsUploadingToFolder(false);
              setFolderUploadProgress(0);
              if (folderFileInputRef.current) {
                folderFileInputRef.current.value = '';
              }
            }} 
            sx={{ color: 'text.secondary' }}
          >
            关闭
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default StudentFileManager;