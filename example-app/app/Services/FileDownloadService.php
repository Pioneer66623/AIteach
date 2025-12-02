<?php

namespace App\Services;

use App\Models\FileDownload;
use Illuminate\Filesystem\FilesystemAdapter;
use Illuminate\Contracts\Filesystem\Factory as StorageFactory;
use ZipArchive;

class FileDownloadService
{
    /**
     * @var StorageFactory
     */
    protected $storage;

    /**
     * FileDownloadService constructor.
     * @param StorageFactory $storage
     */
    public function __construct(StorageFactory $storage)
    {
        $this->storage = $storage;
    }

    /**
     * 根据文件ID下载文件
     *
     * @param int $id
     * @return array
     */
    public function downloadById(int $id): array
    {
        // 获取文件记录
        $file = FileDownload::find($id);

        if (!$file) {
            return [
                'success' => false,
                'message' => '文件不存在',
                'code' => 404
            ];
        }

        // 检查文件状态
        if ($file->status !== 'active') {
            return [
                'success' => false,
                'message' => '文件不可用',
                'code' => 403
            ];
        }

        // 获取存储适配器
        $storage = $this->getStorage($file->disk);

        // 检查文件是否存在
        if (!$storage->exists($file->path)) {
            return [
                'success' => false,
                'message' => '文件不存在于存储中',
                'code' => 404
            ];
        }

        // 获取文件内容
        $content = $storage->get($file->path);

        return [
            'success' => true,
            'content' => $content,
            'filename' => $file->original_name,
            'mime_type' => $file->mime_type,
            'size' => $file->size,
        ];
    }

    /**
     * 根据文件路径下载文件
     *
     * @param string $path
     * @param string $disk
     * @return array
     */
    public function downloadByPath(string $path, string $disk = 'public'): array
    {
        // 获取存储适配器
        $storage = $this->getStorage($disk);

        // 检查文件是否存在
        if (!$storage->exists($path)) {
            return [
                'success' => false,
                'message' => '文件不存在',
                'code' => 404
            ];
        }

        // 获取文件内容
        $content = $storage->get($path);

        // 从路径中提取文件名
        $filename = basename($path);

        // 尝试从数据库获取文件信息
        $file = FileDownload::where('path', $path)->where('disk', $disk)->first();
        
        if ($file) {
            $filename = $file->original_name;
            $mimeType = $file->mime_type;
        } else {
            // 根据文件扩展名推断MIME类型
            $mimeType = $storage->mimeType($path) ?? 'application/octet-stream';
        }

        return [
            'success' => true,
            'content' => $content,
            'filename' => $filename,
            'mime_type' => $mimeType,
            'size' => strlen($content),
        ];
    }

    /**
     * 批量下载文件（打包为ZIP）
     *
     * @param array $fileIds
     * @return array
     */
    public function downloadMultiple(array $fileIds): array
    {
        if (empty($fileIds)) {
            return [
                'success' => false,
                'message' => '文件ID列表不能为空',
                'code' => 400
            ];
        }

        // 获取文件记录
        $files = FileDownload::whereIn('id', $fileIds)
            ->where('status', 'active')
            ->get();

        if ($files->isEmpty()) {
            return [
                'success' => false,
                'message' => '没有可下载的文件',
                'code' => 404
            ];
        }

        // 创建临时ZIP文件
        $zipPath = storage_path('app/temp/' . uniqid('download_', true) . '.zip');
        $zipDir = dirname($zipPath);
        
        if (!is_dir($zipDir)) {
            mkdir($zipDir, 0755, true);
        }

        $zip = new ZipArchive();
        
        if ($zip->open($zipPath, ZipArchive::CREATE | ZipArchive::OVERWRITE) !== true) {
            return [
                'success' => false,
                'message' => '无法创建ZIP文件',
                'code' => 500
            ];
        }

        $addedCount = 0;
        foreach ($files as $file) {
            $storage = $this->getStorage($file->disk);
            
            if ($storage->exists($file->path)) {
                $content = $storage->get($file->path);
                $zip->addFromString($file->original_name, $content);
                $addedCount++;
            }
        }

        $zip->close();

        if ($addedCount === 0) {
            @unlink($zipPath);
            return [
                'success' => false,
                'message' => '没有可用的文件',
                'code' => 404
            ];
        }

        // 读取ZIP文件内容
        $zipContent = file_get_contents($zipPath);
        
        // 删除临时文件
        @unlink($zipPath);

        return [
            'success' => true,
            'content' => $zipContent,
            'filename' => 'files_' . date('YmdHis') . '.zip',
            'mime_type' => 'application/zip',
            'size' => strlen($zipContent),
        ];
    }

    /**
     * 获取可下载的文件列表
     *
     * @param array $filters 筛选条件
     * @return array
     */
    public function getDownloadableFiles(array $filters = []): array
    {
        $query = FileDownload::query();

        // 只获取状态为active的文件
        $query->where('status', 'active');

        // 根据用户ID筛选
        if (isset($filters['user_id'])) {
            $query->where('user_id', $filters['user_id']);
        }

        // 根据目录筛选
        if (isset($filters['directory'])) {
            $query->where('directory', $filters['directory']);
        }

        // 根据文件类型筛选
        if (isset($filters['mime_type'])) {
            $query->where('mime_type', 'like', '%' . $filters['mime_type'] . '%');
        }

        // 根据原始文件名搜索
        if (isset($filters['search'])) {
            $query->where(function ($q) use ($filters) {
                $q->where('original_name', 'like', '%' . $filters['search'] . '%')
                  ->orWhere('description', 'like', '%' . $filters['search'] . '%');
            });
        }

        // 排序
        $orderBy = $filters['order_by'] ?? 'created_at';
        $orderDirection = $filters['order_direction'] ?? 'desc';
        $query->orderBy($orderBy, $orderDirection);

        // 分页
        $perPage = $filters['per_page'] ?? 15;
        $files = $query->paginate($perPage);

        return [
            'files' => $files->items(),
            'pagination' => [
                'current_page' => $files->currentPage(),
                'last_page' => $files->lastPage(),
                'per_page' => $files->perPage(),
                'total' => $files->total(),
            ]
        ];
    }

    /**
     * 根据ID获取文件信息
     *
     * @param int $id
     * @return FileDownload|null
     */
    public function getFileById(int $id): ?FileDownload
    {
        return FileDownload::find($id);
    }

    /**
     * 记录下载日志
     *
     * @param int $fileId
     * @param int|null $userId
     * @return void
     */
    public function recordDownload(int $fileId, ?int $userId = null): void
    {
        // 这里可以扩展为记录下载日志到数据库
        // 例如：创建 file_download_logs 表来记录下载历史
        // 目前仅作为占位方法，可根据需求实现
    }

    /**
     * 获取存储适配器
     *
     * @param string $disk
     * @return FilesystemAdapter
     */
    protected function getStorage(string $disk): FilesystemAdapter
    {
        return $this->storage->disk($disk);
    }
}

