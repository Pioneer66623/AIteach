<?php

namespace App\Http\Controllers;

use App\Http\Requests\LoginRequest;
use App\Http\Requests\RegisterRequest;
use App\Services\AuthService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Log;

class AuthController extends Controller
{
    protected $authService;

    public function __construct(AuthService $authService)
    {
        $this->authService = $authService;
    }

    /**
     * 用户注册
     */
    public function register(RegisterRequest $request): JsonResponse
    {
        try {
            $validated = $request->validated();
            
            $result = $this->authService->register(
                $validated['name'],
                $validated['email'],
                $validated['password']
            );

            return response()->json([
                'success' => true,
                'message' => '注册成功',
                'data' => [
                    'user_id' => $result['user_id'], // 数据库中users表的user_id字段值
                    'user' => [
                        'id' => $result['user']->id,
                        'name' => $result['user']->name,
                        'email' => $result['user']->email,
                    ],
                    'token' => $result['token']
                ]
            ], 201);

        } catch (\Exception $e) {
            Log::error('注册失败', [
                'error' => $e->getMessage(),
                'email' => $request->input('email')
            ]);

            $statusCode = strpos($e->getMessage(), '已被注册') !== false ? 409 : 500;

            return response()->json([
                'success' => false,
                'message' => '注册失败',
                'error' => $e->getMessage()
            ], $statusCode);
        }
    }

    /**
     * 用户登录
     */
    public function login(LoginRequest $request): JsonResponse
    {
        try {
            $result = $this->authService->login(
                $request->validated()['name'],
                $request->validated()['password']
            );

            return response()->json([
                'success' => true,
                'message' => '登录成功',
                'data' => [
                    'user' => [
                        'id' => $result['user']->id,
                        'name' => $result['user']->name,
                        'email' => $result['user']->email,
                    ],
                    'token' => $result['token']
                ]
            ], 200);

        } catch (\Exception $e) {
            Log::error('登录失败', [
                'error' => $e->getMessage(),
                'name' => $request->input('name')
            ]);

            $statusCode = strpos($e->getMessage(), '不存在') !== false || 
                         strpos($e->getMessage(), '错误') !== false ? 401 : 500;

            return response()->json([
                'success' => false,
                'message' => '登录失败',
                'error' => $e->getMessage()
            ], $statusCode);
        }
    }

    /**
     * 用户退出登录
     */
    public function logout(Request $request): JsonResponse
    {
        try {
            $user = $request->user();

            if (!$user) {
                return response()->json([
                    'success' => false,
                    'message' => '用户未登录'
                ], 401);
            }

            $this->authService->logout($user);

            return response()->json([
                'success' => true,
                'message' => '退出登录成功'
            ], 200);

        } catch (\Exception $e) {
            Log::error('退出登录失败', [
                'error' => $e->getMessage(),
                'user_id' => $request->user()?->id
            ]);

            return response()->json([
                'success' => false,
                'message' => '退出登录失败',
                'error' => $e->getMessage()
            ], 500);
        }
    }
}

