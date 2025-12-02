<?php

namespace App\Http\Controllers;

use App\Models\FileUpload;
use App\Services\FileUploadService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException;

class FileUploadController extends Controller
{
    /**
     * @var FileUploadService
     */
    protected $fileUploadService;

    /**
     * FileUploadController constructor.
     * @param FileUploadService $fileUploadService
     */
    public function __construct(FileUploadService $fileUploadService)
    {
        $this->fileUploadService = $fileUploadService;
    }

    /**
     * 获取文件列表
     *
     * @param int $user_id
     * @param Request $request
     * @return JsonResponse
     */
    public function index(int $user_id, Request $request): JsonResponse
    {
        try {
            // 将user_id添加到请求参数中
            $filters = $request->all();
            $filters['user_id'] = $user_id;
            
            // 调用服务层获取文件列表
            $files = $this->fileUploadService->getFileList($filters);

            return response()->json([
                'success' => true,
                'message' => '获取文件列表成功',
                'data' => $files
            ], 200);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 400);
        }
    }

    /**
     * 获取单个文件信息
     *
     * @param int $id
     * @return JsonResponse
     */
    public function show(int $id): JsonResponse
    {
        try {
            // 调用服务层获取文件信息
            $file = $this->fileUploadService->getFileById($id);

            if (!$file) {
                return response()->json([
                    'success' => false,
                    'message' => '文件不存在'
                ], 404);
            }

            return response()->json([
                'success' => true,
                'message' => '获取文件信息成功',
                'data' => $file
            ], 200);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 400);
        }
    }

    /**
     * 处理单个文件上传
     *
     * @param Request $request
     * @param int|null $user_id 从URL路由参数中获取的user_id
     * @return JsonResponse
     */
    public function upload(Request $request, ?int $user_id = null): JsonResponse
    {
        try {
            // 验证请求
            $this->validateRequest($request);

            // 获取上传的文件
            $file = $request->file('file');

            // 获取可选参数
            $directory = $request->input('directory', 'uploads');
            $disk = $request->input('disk', 'public');
            $description = $request->input('description');
            // 获取 folder_id（如果提供）
            $folderId = $request->input('folder_id');
            
            // 优先使用URL路由参数中的user_id，其次使用请求体中的user_id，最后尝试从认证用户获取
            $userId = $user_id ?? $request->input('user_id') ?? ($request->user() ? $request->user()->id : null);
            
            // 如果user_id为空，返回错误
            if (empty($userId)) {
                return response()->json([
                    'success' => false,
                    'message' => 'user_id参数必填'
                ], 422);
            }

            // 调用服务层上传文件
            $result = $this->fileUploadService->upload($file, $directory, $disk);

            // 自动生成递增的 file_id
            $fileId = $this->generateNextFileId();

            // 保存文件信息到数据库
            $fileUpload = FileUpload::create([
                'file_id' => $fileId,
                'user_id' => $userId,
                'folder_id' => $folderId,
                'original_name' => $result['original_name'],
                'file_name' => $result['file_name'],
                'path' => $result['path'],
                'url' => $result['url'],
                'mime_type' => $result['mime_type'],
                'size' => $result['size'],
                'disk' => $result['disk'],
                'directory' => $directory,
                'description' => $description,
                'status' => 'active',
            ]);

            // 将数据库记录ID和folder_id添加到返回结果中
            $result['id'] = $fileUpload->id;
            $result['file_id'] = $fileUpload->file_id; // 使用自动生成的file_id
            $result['folder_id'] = $fileUpload->folder_id;

            // 返回成功响应
            return response()->json([
                'success' => true,
                'message' => '文件上传成功',
                'data' => $result
            ], 200);

        } catch (ValidationException $e) {
            // 处理验证错误
            return response()->json([
                'success' => false,
                'message' => '验证失败',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            // 处理其他异常
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 400);
        }
    }

    /**
     * 处理多个文件上传
     *
     * @param Request $request
     * @param int|null $user_id 从URL路由参数中获取的user_id
     * @return JsonResponse
     */
    public function uploadMultiple(Request $request, ?int $user_id = null): JsonResponse
    {
        try {
            // 验证请求
            $request->validate([
                'files' => 'required|array|min:1',
                'files.*' => 'required|file',
                'user_id' => 'sometimes|integer|exists:users,id',
                'folder_id' => 'sometimes|nullable|string|max:1000'
            ]);

            // 获取上传的文件数组
            $files = $request->file('files');

            // 获取可选参数
            $directory = $request->input('directory', 'uploads');
            $disk = $request->input('disk', 'public');
            $description = $request->input('description');
            $folderId = $request->input('folder_id');
            
            // 优先使用URL路由参数中的user_id，其次使用请求体中的user_id，最后尝试从认证用户获取
            $userId = $user_id ?? $request->input('user_id') ?? ($request->user() ? $request->user()->id : null);
            
            // 如果user_id为空，返回错误
            if (empty($userId)) {
                return response()->json([
                    'success' => false,
                    'message' => 'user_id参数必填'
                ], 422);
            }

            // 调用服务层上传多个文件
            $result = $this->fileUploadService->uploadMultiple($files, $directory, $disk);

            // 将成功上传的文件信息保存到数据库
            $savedFiles = [];
            // 批量上传时，先获取起始 file_id，然后在循环中递增，避免并发问题
            $startFileId = $this->generateNextFileId();
            $currentFileId = $startFileId;
            
            foreach ($result['success'] as $fileData) {
                $fileUpload = FileUpload::create([
                    'file_id' => $currentFileId,
                    'user_id' => $userId,
                    'folder_id' => $folderId,
                    'original_name' => $fileData['original_name'],
                    'file_name' => $fileData['file_name'],
                    'path' => $fileData['path'],
                    'url' => $fileData['url'],
                    'mime_type' => $fileData['mime_type'],
                    'size' => $fileData['size'],
                    'disk' => $fileData['disk'],
                    'directory' => $directory,
                    'description' => $description,
                    'status' => 'active',
                ]);
                
                // 将数据库记录ID、file_id和folder_id添加到文件数据中
                $fileData['id'] = $fileUpload->id;
                $fileData['file_id'] = $fileUpload->file_id; // 使用自动生成的file_id
                $fileData['folder_id'] = $fileUpload->folder_id;
                $savedFiles[] = $fileData;
                
                // 递增 file_id 用于下一个文件
                $currentFileId++;
            }

            // 更新返回结果
            $result['success'] = $savedFiles;

            // 返回成功响应
            return response()->json([
                'success' => true,
                'message' => '文件上传完成',
                'data' => $result
            ], 200);

        } catch (ValidationException $e) {
            // 处理验证错误
            return response()->json([
                'success' => false,
                'message' => '验证失败',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            // 处理其他异常
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 400);
        }
    }

    /**
     * 删除文件（通过file_id）
     *
     * @param int $file_id 从URL路由参数中获取的file_id
     * @return JsonResponse
     */
    public function delete(int $file_id): JsonResponse
    {
        try {
            // 通过file_id查找文件记录
            $fileUpload = FileUpload::where('file_id', $file_id)->first();

            if (!$fileUpload) {
                return response()->json([
                    'success' => false,
                    'message' => '文件不存在'
                ], 404);
            }

            // 获取文件路径和磁盘
            $path = $fileUpload->path;
            $disk = $fileUpload->disk ?? 'public';

            // 调用服务层删除物理文件
            $result = $this->fileUploadService->delete($path, $disk);

            if ($result) {
                // 删除数据库记录
                $fileUpload->delete();

                return response()->json([
                    'success' => true,
                    'message' => '文件删除成功'
                ], 200);
            } else {
                // 即使物理文件删除失败，也删除数据库记录（文件可能已经不存在）
                $fileUpload->delete();

                return response()->json([
                    'success' => true,
                    'message' => '文件记录已删除（物理文件可能不存在）'
                ], 200);
            }

        } catch (\Exception $e) {
            // 处理其他异常
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 400);
        }
    }

    /**
     * 验证文件上传请求
     *
     * @param Request $request
     * @return array 验证后的数据
     * @throws ValidationException
     */
    protected function validateRequest(Request $request): array
    {
        return $request->validate([
            'file' => 'required|file',
            'user_id' => 'sometimes|integer|exists:users,id',
            'folder_id' => 'sometimes|nullable|string|max:1000'
        ]);
    }

    /**
     * 生成下一个文件ID（递增数字：1, 2, 3...）
     * 使用数据库锁确保并发安全
     *
     * @return int
     */
    protected function generateNextFileId(): int
    {
        // 使用数据库锁确保并发安全
        return DB::transaction(function () {
            // 查询所有非空的 file_id，找到最大值（使用锁）
            $maxFileId = FileUpload::whereNotNull('file_id')
                ->lockForUpdate()
                ->max('file_id');
            
            // 返回新的 file_id（最大值 + 1，如果没有任何记录则从1开始）
            return ($maxFileId ?? 0) + 1;
        });
    }

    /**
     * 生成下一个递增的 folder_id
     *
     * @return int
     */
    protected function generateNextFolderId(): int
    {
        // 查询所有非空的 folder_id，转换为数字后找到最大值
        $maxFolderId = FileUpload::whereNotNull('folder_id')
            ->where('folder_id', '!=', '')
            ->get()
            ->map(function ($file) {
                // 尝试将 folder_id 转换为数字
                $id = $file->folder_id;
                return is_numeric($id) ? (int)$id : 0;
            })
            ->max();
        
        // 返回新的 folder_id（最大值 + 1，如果没有任何记录则从1开始）
        return ($maxFolderId ?? 0) + 1;
    }
}