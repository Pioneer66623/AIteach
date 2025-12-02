<?php

namespace App\Http\Controllers;

use App\Models\FileDownload;
use App\Services\FileDownloadService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpFoundation\StreamedResponse;

class FileDownloadController extends Controller
{
    /**
     * @var FileDownloadService
     */
    protected $fileDownloadService;

    /**
     * FileDownloadController constructor.
     * @param FileDownloadService $fileDownloadService
     */
    public function __construct(FileDownloadService $fileDownloadService)
    {
        $this->fileDownloadService = $fileDownloadService;
    }

    /**
     * 下载文件（通过文件ID）
     *
     * @param int $id
     * @param Request $request
     * @return StreamedResponse|JsonResponse
     */
    public function download(int $id, Request $request): StreamedResponse|JsonResponse
    {
        try {
            // 验证文件是否存在
            $file = FileDownload::find($id);
            
            if (!$file) {
                return response()->json([
                    'success' => false,
                    'message' => '文件不存在'
                ], 404);
            }

            // 调用服务层下载文件
            $result = $this->fileDownloadService->downloadById($id);

            if (!$result['success']) {
                return response()->json([
                    'success' => false,
                    'message' => $result['message']
                ], $result['code'] ?? 404);
            }

            // 在返回文件流之前，更新下载次数（原子操作）
            try {
                // load_count 字段是字符串类型，需要转换为整数后加1，再转回字符串
                // 使用 MySQL 的 CAST 函数处理：如果 load_count 为 NULL 或空字符串，则从 0 开始
                DB::table('file_uploads')
                    ->where('id', $id)
                    ->update([
                        'load_count' => DB::raw("CAST(CAST(COALESCE(NULLIF(load_count, ''), '0') AS UNSIGNED) + 1 AS CHAR)")
                    ]);
            } catch (\Exception $e) {
                // 记录更新失败日志，但不影响文件下载
                Log::warning('更新文件下载次数失败', [
                    'file_id' => $id,
                    'error' => $e->getMessage()
                ]);
            }

            // 记录下载日志
            $this->fileDownloadService->recordDownload($id, $request->user()?->id);

            // 返回文件下载响应
            return response()->streamDownload(function () use ($result) {
                echo $result['content'];
            }, $result['filename'], [
                'Content-Type' => $result['mime_type'],
                'Content-Disposition' => 'attachment; filename="' . $result['filename'] . '"',
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 400);
        }
    }

    /**
     * 下载文件（通过文件路径）
     *
     * @param Request $request
     * @return StreamedResponse|JsonResponse
     */
    public function downloadByPath(Request $request): StreamedResponse|JsonResponse
    {
        try {
            // 验证请求
            $request->validate([
                'path' => 'required|string',
                'disk' => 'sometimes|string'
            ]);

            // 获取参数
            $path = $request->input('path');
            $disk = $request->input('disk', 'public');

            // 调用服务层下载文件
            $result = $this->fileDownloadService->downloadByPath($path, $disk);

            if (!$result['success']) {
                return response()->json([
                    'success' => false,
                    'message' => $result['message']
                ], $result['code'] ?? 404);
            }

            // 返回文件下载响应
            return response()->streamDownload(function () use ($result) {
                echo $result['content'];
            }, $result['filename'], [
                'Content-Type' => $result['mime_type'],
                'Content-Disposition' => 'attachment; filename="' . $result['filename'] . '"',
            ]);

        } catch (ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => '验证失败',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 400);
        }
    }

    /**
     * 获取文件下载列表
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
            $files = $this->fileDownloadService->getDownloadableFiles($filters);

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
     * 获取单个文件信息（用于下载预览）
     *
     * @param int $id
     * @return JsonResponse
     */
    public function show(int $id): JsonResponse
    {
        try {
            // 调用服务层获取文件信息
            $file = $this->fileDownloadService->getFileById($id);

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
     * 批量下载文件
     *
     * @param Request $request
     * @return StreamedResponse|JsonResponse
     */
    public function downloadMultiple(Request $request): StreamedResponse|JsonResponse
    {
        try {
            // 验证请求
            $request->validate([
                'file_ids' => 'required|array|min:1',
                'file_ids.*' => 'required|integer|exists:file_uploads,id'
            ]);

            // 获取文件ID数组
            $fileIds = $request->input('file_ids');

            // 调用服务层批量下载文件
            $result = $this->fileDownloadService->downloadMultiple($fileIds);

            if (!$result['success']) {
                return response()->json([
                    'success' => false,
                    'message' => $result['message']
                ], $result['code'] ?? 400);
            }

            // 返回ZIP文件下载响应
            return response()->streamDownload(function () use ($result) {
                echo $result['content'];
            }, $result['filename'], [
                'Content-Type' => 'application/zip',
                'Content-Disposition' => 'attachment; filename="' . $result['filename'] . '"',
            ]);

        } catch (ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => '验证失败',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 400);
        }
    }
}

