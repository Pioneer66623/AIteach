<?php

namespace App\Http\Controllers;

use App\Services\FolderService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class FolderController extends Controller
{
    /**
     * @var FolderService
     */
    protected $folderService;

    /**
     * 构造函数
     *
     * @param FolderService $folderService
     */
    public function __construct(FolderService $folderService)
    {
        $this->folderService = $folderService;
    }

    /**
     * 获取文件夹列表（通过folder_id）
     *
     * @param int $folder_id
     * @param Request $request
     * @return JsonResponse
     */
    public function index(int $folder_id, Request $request): JsonResponse
    {
        try {
            // 通过folder_id找到对应的文件夹记录
            $folder = \App\Models\Folder::where('folder_id', $folder_id)->first();
            
            if (!$folder) {
                return response()->json([
                    'success' => false,
                    'message' => '文件夹不存在'
                ], 404);
            }
            
            // 使用该文件夹的id作为parent_id来获取子文件夹列表
            $filters = ['parent_id' => $folder->id];
            
            // 获取其他过滤和排序参数
            $additionalFilters = $request->only([
                'name',
                'is_public',
                'search'
            ]);
            $filters = array_merge($filters, array_filter($additionalFilters));
            
            $sort = $request->only(['sort_field', 'sort_direction']);
            $perPage = $request->get('per_page', 15);

            $folders = $this->folderService->getAllFolders($filters, $sort, $perPage);

            return response()->json([
                'success' => true,
                'data' => $folders,
                'message' => '获取文件夹列表成功'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 400);
        }
    }

    /**
     * 创建文件夹
     *
     * @param Request $request
     * @param int $user_id
     * @return JsonResponse
     */
    public function store(Request $request, int $user_id): JsonResponse
    {
        try {
            // 验证请求数据
            $validatedData = $request->validate([
                'name' => 'required|string|max:255',
                'description' => 'nullable|string',
                'parent_id' => 'nullable|integer|exists:folders,id',
                'sort_order' => 'nullable|integer|min:0',
                'is_public' => 'nullable|boolean',
            ]);

            $validatedData['user_id'] = $user_id;

            $folder = $this->folderService->createFolder($validatedData);

            return response()->json([
                'success' => true,
                'message' => '文件夹创建成功',
                'data' => [
                    'folder_id' => $folder->folder_id,
                    'folder' => $folder
                ]
            ], 201);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 400);
        }
    }

    /**
     * 获取单个文件夹（通过id）
     *
     * @param int $id
     * @return JsonResponse
     */
    public function show(int $id): JsonResponse
    {
        try {
            $folder = $this->folderService->getFolderById($id);

            return response()->json([
                'success' => true,
                'data' => $folder,
                'message' => '获取文件夹信息成功'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 404);
        }
    }

    /**
     * 更新文件夹（通过id）
     *
     * @param Request $request
     * @param int $id
     * @return JsonResponse
     */
    public function update(Request $request, int $id): JsonResponse
    {
        try {
            // 验证请求数据
            $validatedData = $request->validate([
                'name' => 'sometimes|required|string|max:255',
                'description' => 'nullable|string',
                'parent_id' => 'nullable|integer|exists:folders,id',
                'sort_order' => 'nullable|integer|min:0',
                'is_public' => 'nullable|boolean',
            ]);

            $folder = $this->folderService->updateFolder($id, $validatedData);

            return response()->json([
                'success' => true,
                'message' => '文件夹更新成功',
                'data' => $folder
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 400);
        }
    }

    /**
     * 删除文件夹（通过id）
     *
     * @param int $id
     * @return JsonResponse
     */
    public function destroy(int $id): JsonResponse
    {
        try {
            $this->folderService->deleteFolder($id);

            return response()->json([
                'success' => true,
                'message' => '文件夹删除成功'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 400);
        }
    }
}

