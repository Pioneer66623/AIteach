<?php

namespace App\Http\Controllers;

use App\Http\Requests\CreateUserProfileRequest;
use App\Http\Requests\UpdateUserProfileRequest;
use App\Services\UserProfileService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Log;

class UserProfileController extends Controller
{
    protected $userProfileService;

    public function __construct(UserProfileService $userProfileService)
    {
        $this->userProfileService = $userProfileService;
    }

    /**
     * Store a newly created user profile.
     */
    public function store(CreateUserProfileRequest $request): JsonResponse
    {
        try {
            $userProfile = $this->userProfileService->createProfile($request->validated());
            
            // 构建响应数据
            $responseData = [
                'success' => true,
                'message' => '用户资料创建成功',
                'data' => $userProfile,
            ];
            
            // 根据用户类型返回标识符
            if ($userProfile->user_id) {
                $responseData['user_id'] = $userProfile->user_id;
            }
            
            if ($userProfile->anonymous_id) {
                $responseData['anonymous_id'] = $userProfile->anonymous_id;
            }

            return response()->json($responseData, 201);
        } catch (\Exception $e) {
            // 记录日志
            Log::error('UserProfile创建失败', [
                'error' => $e->getMessage(),
                'request_data' => $request->all()
            ]);

            return response()->json([
                'success' => false,
                'message' => '用户资料创建失败',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Display a listing of user profiles.
     */
    public function index(Request $request): JsonResponse
    {
        try {
            // 获取查询参数
            $filters = [
                'user_id' => $request->query('user_id'),
                'is_active' => $request->query('is_active'),
                'gender' => $request->query('gender'),
                'country' => $request->query('country'),
                'search' => $request->query('search'),
            ];

            // 获取排序参数
            $sort = [
                'field' => $request->query('sort_field', 'updated_at'),
                'direction' => $request->query('sort_direction', 'desc'),
            ];

            // 获取分页参数
            $perPage = min((int) $request->query('per_page', 15), 100); // 限制最大100条

            $profiles = $this->userProfileService->getAllProfiles($filters, $sort, $perPage);
            
            return response()->json([
                'success' => true,
                'message' => '用户资料列表获取成功',
                'data' => $profiles->items(),
                'pagination' => [
                    'current_page' => $profiles->currentPage(),
                    'last_page' => $profiles->lastPage(),
                    'per_page' => $profiles->perPage(),
                    'total' => $profiles->total(),
                    'from' => $profiles->firstItem(),
                    'to' => $profiles->lastItem(),
                ]
            ]);
        } catch (\Exception $e) {
            Log::error('获取用户资料列表失败', [
                'error' => $e->getMessage(),
                'request_params' => $request->all()
            ]);

            return response()->json([
                'success' => false,
                'message' => '用户资料列表获取失败',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Display the specified user profile.
     */
    public function show(int $user_id): JsonResponse
    {
        //验证user_id必填
        if (!$user_id) {
            return response()->json([
                'success' => false,
                'message' => '用户ID不能为空'
            ], 400);
        }

        try {
            $profile = $this->userProfileService->getProfileByUserId($user_id);
            
            return response()->json([
                'success' => true,
                'message' => '用户资料获取成功',
                'data' => $profile
            ]);
        } catch (\Exception $e) {
            Log::error('获取用户资料失败', [
                'user_id' => $user_id,
                'error' => $e->getMessage()
            ]);

            $statusCode = strpos($e->getMessage(), '不存在') !== false ? 404 : 500;

            return response()->json([
                'success' => false,
                'message' => '用户资料获取失败',
                'error' => $e->getMessage()
            ], $statusCode);
        }
    }

    /**
     * Update the specified user profile.
     */
    public function update(UpdateUserProfileRequest $request, int $user_id): JsonResponse
    {
        try {
            $profile = $this->userProfileService->updateProfileByUserId($user_id, $request->validated());
            
            return response()->json([
                'success' => true,
                'message' => '用户资料更新成功',
                'data' => $profile
            ]);
        } catch (\Exception $e) {
            Log::error('用户资料更新失败', [
                'user_id' => $user_id,
                'error' => $e->getMessage(),
                'request_data' => $request->all()
            ]);

            $statusCode = strpos($e->getMessage(), '不存在') !== false ? 404 : 500;

            return response()->json([
                'success' => false,
                'message' => '用户资料更新失败',
                'error' => $e->getMessage()
            ], $statusCode);
        }
    }

    /**
     * Remove the specified user profile.
     */
    public function destroy(int $user_id): JsonResponse
    {
        try {
            $result = $this->userProfileService->deleteProfileByUserId($user_id);
            
            if ($result) {
                return response()->json([
                    'success' => true,
                    'message' => '用户资料删除成功'
                ]);
            } else {
                return response()->json([
                    'success' => false,
                    'message' => '用户资料删除失败'
                ], 500);
            }
        } catch (\Exception $e) {
            Log::error('用户资料删除失败', [
                'user_id' => $user_id,
                'error' => $e->getMessage()
            ]);

            $statusCode = strpos($e->getMessage(), '不存在') !== false ? 404 : 500;

            return response()->json([
                'success' => false,
                'message' => '用户资料删除失败',
                'error' => $e->getMessage()
            ], $statusCode);
        }
    }
}