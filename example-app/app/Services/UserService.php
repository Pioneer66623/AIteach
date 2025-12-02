<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class UserService
{
    /**
     * 创建用户
     */
    public function createUser(array $data): User
    {
        DB::beginTransaction();
        
        try {
            // 如果没有提供user_id，自动生成简单的数字ID
            if (empty($data['user_id'])) {
                // 获取最大的user_id，然后加1
                $maxUserId = User::max('user_id');
                $data['user_id'] = ($maxUserId ?? 0) + 1;
            } else {
                // 如果提供了user_id，检查是否已存在
                $existingUser = User::where('user_id', $data['user_id'])->first();
                if ($existingUser) {
                    throw new \Exception('用户ID已存在');
                }
            }

            // 检查邮箱是否已存在
            if (!empty($data['email'])) {
                $existingEmail = User::where('email', $data['email'])->first();
                if ($existingEmail) {
                    throw new \Exception('邮箱已被注册');
                }
            }

            // 设置默认值
            $data['is_active'] = $data['is_active'] ?? true;
            
            // 创建用户
            $user = User::create($data);

            DB::commit();

            Log::info('用户创建成功', [
                'user_id' => $user->user_id,
                'id' => $user->id
            ]);

            return $user;

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('用户创建失败', [
                'error' => $e->getMessage(),
                'data' => $data
            ]);
            throw $e;
        }
    }

    /**
     * 获取用户列表
     */
    public function getAllUsers(array $filters = [], array $sort = [], int $perPage = 15)
    {
        try {
            $query = User::query();
            
            // 应用过滤器
            if (!empty($filters['user_id'])) {
                $query->where('user_id', $filters['user_id']);
            }
            
            if (!empty($filters['is_active'])) {
                $query->where('is_active', $filters['is_active']);
            }
            
            if (!empty($filters['gender'])) {
                $query->where('gender', $filters['gender']);
            }
            
            if (!empty($filters['country'])) {
                $query->where('country', $filters['country']);
            }
            
            if (!empty($filters['search'])) {
                $search = $filters['search'];
                $query->where(function($q) use ($search) {
                    $q->where('name', 'like', "%{$search}%")
                      ->orWhere('email', 'like', "%{$search}%")
                      ->orWhere('phone', 'like', "%{$search}%");
                });
            }
            
            // 应用排序
            if (!empty($sort['field']) && !empty($sort['direction'])) {
                $query->orderBy($sort['field'], $sort['direction']);
            } else {
                $query->latest('updated_at');
            }
            
            // 分页
            $users = $query->paginate($perPage);

            Log::info('获取用户列表成功', [
                'total' => $users->total(),
                'per_page' => $perPage
            ]);

            return $users;

        } catch (\Exception $e) {
            Log::error('获取用户列表失败', [
                'error' => $e->getMessage(),
                'filters' => $filters
            ]);
            throw $e;
        }
    }

    /**
     * 获取单个用户（通过id）
     */
    public function getUserById(int $id): User
    {
        try {
            $user = User::find($id);
            
            if (!$user) {
                throw new \Exception('用户不存在');
            }

            Log::info('获取用户成功', [
                'user_id' => $id
            ]);

            return $user;

        } catch (\Exception $e) {
            Log::error('获取用户失败', [
                'user_id' => $id,
                'error' => $e->getMessage()
            ]);
            throw $e;
        }
    }

    /**
     * 通过user_id获取单个用户
     */
    public function getUserByUserId(string $user_id): User
    {
        try {
            $user = User::where('user_id', $user_id)->first();
            
            if (!$user) {
                throw new \Exception('用户不存在');
            }

            Log::info('通过user_id获取用户成功', [
                'user_id' => $user_id
            ]);

            return $user;

        } catch (\Exception $e) {
            Log::error('通过user_id获取用户失败', [
                'user_id' => $user_id,
                'error' => $e->getMessage()
            ]);
            throw $e;
        }
    }

    /**
     * 通过user_id更新用户（如果不存在则自动创建）
     */
    public function updateUserByUserId(string $user_id, array $data): User
    {
        DB::beginTransaction();
        
        try {
            // 尝试通过user_id获取用户
            $user = User::where('user_id', $user_id)->first();
            
            // 如果用户不存在，则创建一个新的
            if (!$user) {
                Log::info('用户不存在，正在创建新用户', ['user_id' => $user_id]);
                
                // 确保user_id在数据中
                $data['user_id'] = $user_id;
                $data['is_active'] = $data['is_active'] ?? true;
                
                // 创建新用户
                $user = User::create($data);
                
                DB::commit();
                
                Log::info('用户创建成功', [
                    'id' => $user->id,
                    'user_id' => $user_id,
                    'created_fields' => array_keys($data)
                ]);
                
                return $user;
            }
            
            // 如果用户存在，则更新它
            DB::commit();
            return $this->updateUser($user->id, $data);

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('通过user_id更新用户失败', [
                'user_id' => $user_id,
                'error' => $e->getMessage(),
                'data' => $data
            ]);
            throw $e;
        }
    }

    /**
     * 通过user_id删除用户
     */
    public function deleteUserByUserId(string $user_id): bool
    {
        try {
            // 先通过user_id获取用户
            $user = $this->getUserByUserId($user_id);
            
            // 然后删除用户
            return $this->deleteUser($user->id);

        } catch (\Exception $e) {
            Log::error('通过user_id删除用户失败', [
                'user_id' => $user_id,
                'error' => $e->getMessage()
            ]);
            throw $e;
        }
    }

    /**
     * 更新用户
     */
    public function updateUser(int $id, array $data): User
    {
        DB::beginTransaction();
        
        try {
            $user = User::find($id);
            
            if (!$user) {
                throw new \Exception('用户不存在');
            }

            // 如果更新email，检查是否已被其他用户使用
            if (isset($data['email']) && $data['email'] != $user->email) {
                $existingUser = User::where('email', $data['email'])->first();
                if ($existingUser) {
                    throw new \Exception('邮箱已被注册');
                }
            }

            // 如果更新user_id，检查是否已被其他用户使用
            if (isset($data['user_id']) && $data['user_id'] != $user->user_id) {
                $existingUser = User::where('user_id', $data['user_id'])->first();
                if ($existingUser) {
                    throw new \Exception('用户ID已被使用');
                }
            }
            
            // 更新用户
            $user->update($data);

            DB::commit();

            Log::info('用户更新成功', [
                'user_id' => $id,
                'updated_fields' => array_keys($data)
            ]);

            return $user->fresh();

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('用户更新失败', [
                'user_id' => $id,
                'error' => $e->getMessage(),
                'data' => $data
            ]);
            throw $e;
        }
    }

    /**
     * 删除用户
     */
    public function deleteUser(int $id): bool
    {
        DB::beginTransaction();
        
        try {
            $user = User::find($id);
            
            if (!$user) {
                throw new \Exception('用户不存在');
            }
            
            // 执行删除
            $deleted = $user->delete();

            DB::commit();

            Log::info('用户删除成功', [
                'user_id' => $id
            ]);

            return $deleted;

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('用户删除失败', [
                'user_id' => $id,
                'error' => $e->getMessage()
            ]);
            throw $e;
        }
    }
}

