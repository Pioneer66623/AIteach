<?php

namespace App\Services;

use App\Models\FileUpload;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Str;
use Illuminate\Filesystem\FilesystemAdapter;
use Illuminate\Contracts\Filesystem\Factory as StorageFactory;

class FileUploadService
{
    /**
     * @var StorageFactory
     */
    protected $storage;

    /**
     * @var array 允许的文件类型
     */
    protected $allowedTypes = [
        'image/jpeg',
        'image/png',
        'image/gif',
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    ];

    /**
     * @var int 最大文件大小（字节）
     */
    protected $maxSize = 10 * 1024 * 1024; // 5MB

    /**
     * FileUploadService constructor.
     * @param StorageFactory $storage
     */
    public function __construct(StorageFactory $storage)
    {
        $this->storage = $storage;
    }

    /**
     * 上传单个文件
     *
     * @param UploadedFile $file
     * @param string $directory 存储目录
     * @param string $disk 存储磁盘
     * @return array 文件信息
     * @throws \Exception
     */
    public function upload(UploadedFile $file, string $directory = 'uploads', string $disk = 'public'): array
    {
        // 验证文件类型
        if (!$this->validateFileType($file)) {
            throw new \Exception('不支持的文件类型');
        }

        // 验证文件大小
        if (!$this->validateFileSize($file)) {
            throw new \Exception('文件大小超过限制');
        }

        // 获取存储适配器
        $storage = $this->getStorage($disk);

        // 生成唯一文件名
        $fileName = $this->generateFileName($file);

        // 完整路径
        $path = $directory . '/' . $fileName;

        // 存储文件
        $storedPath = $storage->putFileAs($directory, $file, $fileName);

        // 获取文件URL
        $url = $storage->url($storedPath);

        return [
            'original_name' => $file->getClientOriginalName(),
            'file_name' => $fileName,
            'path' => $storedPath,
            'url' => $url,
            'mime_type' => $file->getMimeType(),
            'size' => $file->getSize(),
            'disk' => $disk,
        ];
    }

    /**
     * 上传多个文件
     *
     * @param array $files
     * @param string $directory
     * @param string $disk
     * @return array 上传结果
     */
    public function uploadMultiple(array $files, string $directory = 'uploads', string $disk = 'public'): array
    {
        $results = [];
        $errors = [];

        foreach ($files as $index => $file) {
            try {
                $results[] = $this->upload($file, $directory, $disk);
            } catch (\Exception $e) {
                $errors[] = [
                    'index' => $index,
                    'error' => $e->getMessage(),
                ];
            }
        }

        return [
            'success' => $results,
            'errors' => $errors,
        ];
    }

    /**
     * 删除文件
     *
     * @param string $path
     * @param string $disk
     * @return bool
     */
    public function delete(string $path, string $disk = 'public'): bool
    {
        $storage = $this->getStorage($disk);
        
        if ($storage->exists($path)) {
            return $storage->delete($path);
        }
        
        return false;
    }

    /**
     * 验证文件类型
     *
     * @param UploadedFile $file
     * @return bool
     */
    protected function validateFileType(UploadedFile $file): bool
    {
        return in_array($file->getMimeType(), $this->allowedTypes);
    }

    /**
     * 验证文件大小
     *
     * @param UploadedFile $file
     * @return bool
     */
    protected function validateFileSize(UploadedFile $file): bool
    {
        return $file->getSize() <= $this->maxSize;
    }

    /**
     * 生成唯一文件名
     *
     * @param UploadedFile $file
     * @return string
     */
    protected function generateFileName(UploadedFile $file): string
    {
        $extension = $file->getClientOriginalExtension();
        $name = Str::uuid() . '.' . $extension;
        return $name;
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

    /**
     * 设置允许的文件类型
     *
     * @param array $types
     * @return $this
     */
    public function setAllowedTypes(array $types)
    {
        $this->allowedTypes = $types;
        return $this;
    }

    /**
     * 设置最大文件大小
     *
     * @param int $size 字节
     * @return $this
     */
    public function setMaxSize(int $size)
    {
        $this->maxSize = $size;
        return $this;
    }

    /**
     * 获取文件列表
     *
     * @param array $filters 筛选条件
     * @return array
     */
    public function getFileList(array $filters = []): array
    {
        $query = FileUpload::query();

        // 根据用户ID筛选
        if (isset($filters['user_id'])) {
            $query->where('user_id', $filters['user_id']);
        }

        // 根据目录筛选
        if (isset($filters['directory'])) {
            $query->where('directory', $filters['directory']);
        }

        // 根据状态筛选
        if (isset($filters['status'])) {
            $query->where('status', $filters['status']);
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
     * @return FileUpload|null
     */
    public function getFileById(int $id): ?FileUpload
    {
        return FileUpload::find($id);
    }
}