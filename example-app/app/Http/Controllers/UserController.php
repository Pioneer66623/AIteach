<?php

namespace App\Http\Controllers;

use App\Services\UserService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Log;

class UserController extends Controller
{
    protected $userService;

    public function __construct(UserService $userService)
    {
        $this->userService = $userService;
    }

    /**
     * Store a newly created user.
     */
    public function store(Request $request): JsonResponse
    {
        try {
            $validated = $request->validate([
                'user_id' => 'nullable|string|unique:users,user_id',
                'name' => 'required|string|max:255',
                'email' => 'required|email|max:255|unique:users,email',
                'password' => 'nullable|string|min:6',
                'phone' => 'nullable|string|max:20',
                'gender' => 'nullable|in:male,female,other',
                'address' => 'nullable|string|max:255',
                'city' => 'nullable|string|max:50',
                'country' => 'nullable|string|max:50',
                'postal_code' => 'nullable|string|max:20',
                'avatar' => 'nullable|url',
                'bio' => 'nullable|string|max:500',
                'subject' => 'nullable|string|max:50',
                'department' => 'nullable|string|max:50',
                'is_active' => 'nullable|boolean',
            ]);
            
            $user = $this->userService->createUser($validated);
            
            // 构建响应数据
            $responseData = [
                'success' => true,
                'message' => '用户创建成功',
                'data' => $user,
            ];
            
            if ($user->user_id) {
                $responseData['user_id'] = $user->user_id;
            }

            return response()->json($responseData, 201);
        } catch (\Exception $e) {
            // 记录日志
            Log::error('User创建失败', [
                'error' => $e->getMessage(),
                'request_data' => $request->all()
            ]);

            return response()->json([
                'success' => false,
                'message' => '用户创建失败',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Display a listing of users.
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

            $users = $this->userService->getAllUsers($filters, $sort, $perPage);
            
            return response()->json([
                'success' => true,
                'message' => '用户列表获取成功',
                'data' => $users->items(),
                'pagination' => [
                    'current_page' => $users->currentPage(),
                    'last_page' => $users->lastPage(),
                    'per_page' => $users->perPage(),
                    'total' => $users->total(),
                    'from' => $users->firstItem(),
                    'to' => $users->lastItem(),
                ]
            ]);
        } catch (\Exception $e) {
            Log::error('获取用户列表失败', [
                'error' => $e->getMessage(),
                'request_params' => $request->all()
            ]);

            return response()->json([
                'success' => false,
                'message' => '用户列表获取失败',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Display the specified user.
     */
    public function show(string $user_id): JsonResponse
    {
        //验证user_id必填
        if (!$user_id) {
            return response()->json([
                'success' => false,
                'message' => '用户ID不能为空'
            ], 400);
        }

        try {
            $user = $this->userService->getUserByUserId($user_id);
            
            return response()->json([
                'success' => true,
                'message' => '用户获取成功',
                'data' => $user
            ]);
        } catch (\Exception $e) {
            Log::error('获取用户失败', [
                'user_id' => $user_id,
                'error' => $e->getMessage()
            ]);

            $statusCode = strpos($e->getMessage(), '不存在') !== false ? 404 : 500;

            return response()->json([
                'success' => false,
                'message' => '用户获取失败',
                'error' => $e->getMessage()
            ], $statusCode);
        }
    }

    /**
     * Update the specified user.
     */
    public function update(Request $request, string $user_id): JsonResponse
    {
        try {
            // 获取当前用户用于排除唯一性验证
            $currentUser = \App\Models\User::where('user_id', $user_id)->first();
            $userIdForUnique = $currentUser ? $currentUser->id : null;
            
            $rules = [
                'username' => 'sometimes|string|max:255',
                'name' => 'sometimes|string|max:255',
                'password' => 'nullable|string|min:6',
                'phone' => 'nullable|string|max:20',
                'gender' => 'nullable|in:male,female,other',
                'address' => 'nullable|string|max:255',
                'city' => 'nullable|string|max:50',
                'country' => 'nullable|string|max:50',
                'postal_code' => 'nullable|string|max:20',
                'avatar' => 'nullable|url',
                'bio' => 'nullable|string|max:500',
                'subject' => 'nullable|string|max:50',
                'department' => 'nullable|string|max:50',
                'is_active' => 'sometimes|boolean',
            ];
            
            // 添加唯一性验证，排除当前用户
            if ($userIdForUnique) {
                $rules['user_id'] = 'sometimes|string|unique:users,user_id,' . $userIdForUnique;
                $rules['email'] = 'sometimes|email|max:255|unique:users,email,' . $userIdForUnique;
            } else {
                $rules['user_id'] = 'sometimes|string|unique:users,user_id';
                $rules['email'] = 'sometimes|email|max:255|unique:users,email';
            }
            
            $validated = $request->validate($rules);
            
            // 将 username 映射到 name 字段
            if (isset($validated['username'])) {
                $validated['name'] = $validated['username'];
                unset($validated['username']);
            }
            
            $user = $this->userService->updateUserByUserId($user_id, $validated);
            
            return response()->json([
                'success' => true,
                'message' => '用户更新成功',
                'data' => $user
            ]);
        } catch (\Exception $e) {
            Log::error('用户更新失败', [
                'user_id' => $user_id,
                'error' => $e->getMessage(),
                'request_data' => $request->all()
            ]);

            $statusCode = strpos($e->getMessage(), '不存在') !== false ? 404 : 500;

            return response()->json([
                'success' => false,
                'message' => '用户更新失败',
                'error' => $e->getMessage()
            ], $statusCode);
        }
    }

    /**
     * Remove the specified user.
     */
    public function destroy(string $user_id): JsonResponse
    {
        try {
            $result = $this->userService->deleteUserByUserId($user_id);
            
            if ($result) {
                return response()->json([
                    'success' => true,
                    'message' => '用户删除成功'
                ]);
            } else {
                return response()->json([
                    'success' => false,
                    'message' => '用户删除失败'
                ], 500);
            }
        } catch (\Exception $e) {
            Log::error('用户删除失败', [
                'user_id' => $user_id,
                'error' => $e->getMessage()
            ]);

            $statusCode = strpos($e->getMessage(), '不存在') !== false ? 404 : 500;

            return response()->json([
                'success' => false,
                'message' => '用户删除失败',
                'error' => $e->getMessage()
            ], $statusCode);
        }
    }
}

