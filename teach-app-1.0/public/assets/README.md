# 静态资源目录

此目录用于存放项目的静态文件资源。

## 目录结构

```
public/assets/
├── images/     # 图片文件（PNG, JPG, SVG等）
├── icons/      # 图标文件
├── fonts/      # 字体文件
├── audio/      # 音频文件
└── videos/     # 视频文件
```

## 使用方法

在React组件中引用静态文件时，使用以下路径格式：

```jsx
// 图片
<img src="/assets/images/example.png" alt="示例" />

// 图标
<img src="/assets/icons/icon.svg" alt="图标" />

// 字体（在CSS中）
@font-face {
  font-family: 'CustomFont';
  src: url('/assets/fonts/custom-font.woff2') format('woff2');
}

// 音频
<audio src="/assets/audio/sound.mp3" controls />

// 视频
<video src="/assets/videos/video.mp4" controls />
```

## 注意事项

- 所有静态文件应放在 `public/assets/` 目录下
- 文件路径以 `/assets/` 开头（注意：不需要包含 `public`）
- 建议使用有意义的文件名，便于管理和维护

