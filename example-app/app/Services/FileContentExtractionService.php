<?php

namespace App\Services;

use App\Models\FileUpload;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Log;

class FileContentExtractionService
{
    /**
     * 提取文件内容
     *
     * @param int $fileId 文件ID
     * @return string 文件内容
     * @throws \Exception
     */
    public function extractContent(int $fileId): string
    {
        // 通过 file_id 字段查找文件信息
        $fileUpload = FileUpload::where('file_id', $fileId)->first();
        
        if (!$fileUpload) {
            throw new \Exception('文件不存在');
        }

        // 获取文件路径和磁盘
        $path = $fileUpload->path;
        $disk = $fileUpload->disk ?? 'public';
        $mimeType = $fileUpload->mime_type;
        $extension = strtolower(pathinfo($fileUpload->original_name, PATHINFO_EXTENSION));

        // 获取存储适配器
        $storage = Storage::disk($disk);

        // 检查文件是否存在
        if (!$storage->exists($path)) {
            throw new \Exception('文件不存在于存储中');
        }

        // 根据文件类型提取内容
        try {
            switch ($mimeType) {
                case 'text/plain':
                case 'text/html':
                case 'text/css':
                case 'text/javascript':
                case 'application/json':
                    return $this->extractTextFile($storage, $path);
                
                case 'application/pdf':
                    return $this->extractPdfFile($storage, $path);
                
                case 'application/msword':
                case 'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
                    return $this->extractWordFile($storage, $path, $extension);
                
                case 'application/vnd.ms-excel':
                case 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet':
                    return $this->extractExcelFile($storage, $path, $extension);
                
                case 'image/jpeg':
                case 'image/png':
                case 'image/gif':
                case 'image/bmp':
                case 'image/webp':
                    return $this->extractImageFile($fileUpload);
                
                default:
                    // 尝试按扩展名判断
                    return $this->extractByExtension($storage, $path, $extension, $mimeType);
            }
        } catch (\Exception $e) {
            Log::error('文件内容提取失败', [
                'file_id' => $fileId,
                'path' => $path,
                'mime_type' => $mimeType,
                'error' => $e->getMessage()
            ]);
            throw new \Exception('文件内容提取失败: ' . $e->getMessage());
        }
    }

    /**
     * 提取文本文件内容
     *
     * @param \Illuminate\Contracts\Filesystem\Filesystem $storage
     * @param string $path
     * @return string
     */
    protected function extractTextFile($storage, string $path): string
    {
        $content = $storage->get($path);
        
        // 尝试检测编码并转换
        $encoding = mb_detect_encoding($content, ['UTF-8', 'GBK', 'GB2312', 'ISO-8859-1'], true);
        if ($encoding && $encoding !== 'UTF-8') {
            $content = mb_convert_encoding($content, 'UTF-8', $encoding);
        }
        
        return $content;
    }

    /**
     * 提取PDF文件内容
     *
     * @param \Illuminate\Contracts\Filesystem\Filesystem $storage
     * @param string $path
     * @return string
     */
    protected function extractPdfFile($storage, string $path): string
    {
        // 检查是否安装了PDF解析库
        $parserClass = '\Smalot\PdfParser\Parser';
        if (!class_exists($parserClass)) {
            throw new \Exception('PDF文件解析需要安装 smalot/pdfparser 库。请运行: composer require smalot/pdfparser');
        }

        $filePath = $this->getLocalFilePath($storage, $path);
        // 使用动态类名避免 Intelephense 报错
        $parser = new $parserClass();
        $pdf = $parser->parseFile($filePath);
        
        $text = $pdf->getText();
        
        // 清理临时文件（如果是临时文件）
        $this->cleanupTempFile($storage, $path, $filePath);
        
        return $text;
    }

    /**
     * 提取Word文件内容
     *
     * @param \Illuminate\Contracts\Filesystem\Filesystem $storage
     * @param string $path
     * @param string $extension
     * @return string
     */
    protected function extractWordFile($storage, string $path, string $extension): string
    {
        if ($extension === 'docx') {
            // 检查是否安装了PHPWord库
            $ioFactoryClass = '\PhpOffice\PhpWord\IOFactory';
            if (!class_exists($ioFactoryClass)) {
                throw new \Exception('DOCX文件解析需要安装 phpoffice/phpword 库。请运行: composer require phpoffice/phpword');
            }

            $filePath = $this->getLocalFilePath($storage, $path);
            // 使用动态类名避免 Intelephense 报错
            $phpWord = $ioFactoryClass::load($filePath);
            
            $content = '';
            foreach ($phpWord->getSections() as $section) {
                foreach ($section->getElements() as $element) {
                    if (method_exists($element, 'getText')) {
                        $content .= $element->getText() . "\n";
                    }
                }
            }
            
            // 清理临时文件（如果是临时文件）
            $this->cleanupTempFile($storage, $path, $filePath);
            
            return trim($content);
        } else {
            // .doc 格式需要特殊处理，可能需要使用其他库
            throw new \Exception('DOC格式文件暂不支持，请转换为DOCX格式');
        }
    }

    /**
     * 提取Excel文件内容
     *
     * @param \Illuminate\Contracts\Filesystem\Filesystem $storage
     * @param string $path
     * @param string $extension
     * @return string
     */
    protected function extractExcelFile($storage, string $path, string $extension): string
    {
        // 检查是否安装了Maatwebsite Excel库（项目中已有）
        if (!class_exists('\Maatwebsite\Excel\Facades\Excel')) {
            throw new \Exception('Excel文件解析需要安装 maatwebsite/excel 库');
        }

        $filePath = $this->getLocalFilePath($storage, $path);
        
        try {
            $data = \Maatwebsite\Excel\Facades\Excel::toArray([], $filePath);
            
            $content = '';
            foreach ($data as $sheet) {
                foreach ($sheet as $row) {
                    $content .= implode("\t", $row) . "\n";
                }
                $content .= "\n";
            }
            
            // 清理临时文件（如果是临时文件）
            $this->cleanupTempFile($storage, $path, $filePath);
            
            return trim($content);
        } catch (\Exception $e) {
            // 清理临时文件（如果是临时文件）
            $this->cleanupTempFile($storage, $path, $filePath);
            throw new \Exception('Excel文件解析失败: ' . $e->getMessage());
        }
    }

    /**
     * 提取图片文件内容（返回图片URL和描述）
     *
     * @param FileUpload $fileUpload
     * @return string
     */
    protected function extractImageFile(FileUpload $fileUpload): string
    {
        // 获取图片URL
        $imageUrl = $fileUpload->url;
        
        // 如果URL是相对路径，尝试构建完整URL
        if (!empty($imageUrl) && !filter_var($imageUrl, FILTER_VALIDATE_URL)) {
            // 如果URL以 / 开头，添加应用URL前缀
            if (strpos($imageUrl, '/') === 0) {
                $appUrl = rtrim(config('app.url', 'http://localhost'), '/');
                $imageUrl = $appUrl . $imageUrl;
            }
        }
        
        // 返回图片信息，包含图片URL，让AI能够访问图片
        $content = "【图片文件】\n";
        $content .= "文件名: {$fileUpload->original_name}\n";
        $content .= "文件大小: " . $this->formatFileSize($fileUpload->size) . "\n";
        $content .= "图片类型: {$fileUpload->mime_type}\n";
        
        if (!empty($imageUrl)) {
            $content .= "\n图片访问地址: {$imageUrl}\n\n";
            $content .= "这是一张图片文件。请通过上述URL访问图片，然后：\n";
            $content .= "1. 查看并描述图片中的内容\n";
            $content .= "2. 识别图片中的文字（如果包含文字）\n";
            $content .= "3. 如果是作业图片，请批改作业内容\n";
            $content .= "4. 提供详细的反馈和建议\n\n";
            $content .= "请直接分析这张图片，无需等待用户手动输入文字内容。";
        } else {
            $content .= "\n注意：图片URL不可用，无法直接查看图片。请将图片中的文字手动输入或使用OCR工具转换后再上传。";
        }
        
        return $content;
    }

    /**
     * 根据扩展名提取内容
     *
     * @param \Illuminate\Contracts\Filesystem\Filesystem $storage
     * @param string $path
     * @param string $extension
     * @param string $mimeType
     * @return string
     */
    protected function extractByExtension($storage, string $path, string $extension, string $mimeType): string
    {
        // 尝试作为文本文件读取
        if (in_array($extension, ['txt', 'md', 'log', 'csv', 'json', 'xml', 'html', 'htm'])) {
            return $this->extractTextFile($storage, $path);
        }

        throw new \Exception("不支持的文件类型: {$mimeType} ({$extension})");
    }

    /**
     * 获取本地文件路径（如果是本地存储直接返回，否则下载到临时文件）
     *
     * @param \Illuminate\Contracts\Filesystem\Filesystem $storage
     * @param string $path
     * @return string 本地文件路径
     */
    protected function getLocalFilePath($storage, string $path): string
    {
        // 尝试使用path方法（本地存储）
        try {
            if (method_exists($storage, 'path')) {
                /** @var \Illuminate\Filesystem\FilesystemAdapter $storage */
                return $storage->path($path);
            }
        } catch (\Exception $e) {
            // path方法不可用，继续使用临时文件方式
        }

        // 对于非本地存储（如S3），下载到临时文件
        $tempPath = sys_get_temp_dir() . '/' . uniqid('file_extract_') . '_' . basename($path);
        $content = $storage->get($path);
        file_put_contents($tempPath, $content);
        
        return $tempPath;
    }

    /**
     * 清理临时文件
     *
     * @param \Illuminate\Contracts\Filesystem\Filesystem $storage
     * @param string $originalPath
     * @param string $localFilePath
     */
    protected function cleanupTempFile($storage, string $originalPath, string $localFilePath): void
    {
        // 如果文件路径在临时目录中，且不是原始路径，则删除临时文件
        if (strpos($localFilePath, sys_get_temp_dir()) === 0 && $localFilePath !== $originalPath) {
            if (file_exists($localFilePath)) {
                @unlink($localFilePath);
            }
        }
    }

    /**
     * 格式化文件大小
     *
     * @param int $bytes
     * @return string
     */
    protected function formatFileSize(int $bytes): string
    {
        $units = ['B', 'KB', 'MB', 'GB'];
        $bytes = max($bytes, 0);
        $pow = floor(($bytes ? log($bytes) : 0) / log(1024));
        $pow = min($pow, count($units) - 1);
        $bytes /= pow(1024, $pow);
        
        return round($bytes, 2) . ' ' . $units[$pow];
    }
}

