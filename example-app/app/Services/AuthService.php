<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class AuthService
{
    /**
     * 用户注册
     */
    public function register(string $name, string $email, string $password): array
    {
        DB::beginTransaction();
        
        try {
            // 检查邮箱是否已存在
            $existingUser = User::where('email', $email)->first();
            if ($existingUser) {
                throw new \Exception('该邮箱已被注册');
            }

            // 生成唯一的user_id（递增数字：1, 2, 3...）
            // 获取当前最大的user_id（转换为整数）
            $maxUserId = User::selectRaw('MAX(CAST(user_id AS UNSIGNED)) as max_id')->value('max_id');
            $user_id = ($maxUserId ?? 0) + 1;

            // 创建新用户，同时写入user_id字段
            $user = User::create([
                'name' => $name,
                'email' => $email,
                'password' => Hash::make($password),
                'user_id' => (string)$user_id, // 转换为字符串存储
            ]);

            // 生成token
            $token = $user->createToken('auth-token')->plainTextToken;

            DB::commit();

            Log::info('用户注册成功', [
                'user_id' => $user_id,
                'email' => $email
            ]);

            return [
                'user' => $user,
                'user_id' => $user->user_id, // 返回数据库中users表的user_id字段值
                'token' => $token
            ];

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('用户注册失败', [
                'email' => $email,
                'error' => $e->getMessage()
            ]);
            throw $e;
        }
    }

    /**
     * 用户登录
     */
    public function login(string $name, string $password): array
    {
        try {
            // 校验用户名和密码不能为空（虽然请求验证已处理，但这里再加一层保护）
            if (empty(trim($name))) {
                throw new \Exception('用户名不能为空');
            }

            if (empty($password)) {
                throw new \Exception('密码不能为空');
            }

            // 查找用户
            $user = User::where('name', trim($name))->first();

            // 校验用户是否存在
            if (!$user) {
                Log::warning('登录失败：用户不存在', [
                    'name' => $name
                ]);
                throw new \Exception('用户名或密码错误'); // 统一错误信息，避免泄露用户是否存在
            }

            // 校验密码是否正确
            if (!Hash::check($password, $user->password)) {
                Log::warning('登录失败：密码错误', [
                    'user_id' => $user->id,
                    'name' => $name
                ]);
                throw new \Exception('用户名或密码错误'); // 统一错误信息，避免泄露用户是否存在
            }

            // 生成token
            $token = $user->createToken('auth-token')->plainTextToken;

            Log::info('用户登录成功', [
                'user_id' => $user->id,
                'name' => $name
            ]);

            return [
                'user' => $user,
                'token' => $token
            ];

        } catch (\Exception $e) {
            Log::error('用户登录失败', [
                'name' => $name,
                'error' => $e->getMessage()
            ]);
            throw $e;
        }
    }

    /**
     * 用户退出登录
     */
    public function logout($user): bool
    {
        try {
            // 删除当前用户的所有token
            $user->tokens()->delete();

            Log::info('用户退出登录成功', [
                'user_id' => $user->id
            ]);

            return true;

        } catch (\Exception $e) {
            Log::error('用户退出登录失败', [
                'user_id' => $user->id,
                'error' => $e->getMessage()
            ]);
            throw $e;
        }
    }
}

