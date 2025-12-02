<?php

namespace App\Services;

use App\Models\UserProfile;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class UserProfileService
{
    /**
     * 创建用户资料
     */
    public function createProfile(array $data): UserProfile
    {
        DB::beginTransaction();
        
        try {
            // 如果没有提供user_id，自动生成简单的数字ID
            if (empty($data['user_id'])) {
                // 获取最大的user_id，然后加1
                $maxUserId = UserProfile::max('user_id');
                $data['user_id'] = ($maxUserId ?? 0) + 1;
            } else {
                // 如果提供了user_id，验证用户是否存在
                $user = User::find($data['user_id']);
                if (!$user) {
                    throw new \Exception('用户不存在');
                }
                
                // 检查是否已有该用户的资料
                $existingProfile = UserProfile::where('user_id', $data['user_id'])->first();
                if ($existingProfile) {
                    throw new \Exception('用户资料已存在，每个用户只能有一个资料');
                }
            }

            // 设置默认值
            $data['is_active'] = $data['is_active'] ?? true;
            
            // 创建用户资料
            $userProfile = UserProfile::create($data);

            DB::commit();

            Log::info('用户资料创建成功', [
                'user_id' => $userProfile->user_id,
                'profile_id' => $userProfile->id
            ]);

            return $userProfile->load('user');

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('用户资料创建失败', [
                'error' => $e->getMessage(),
                'data' => $data
            ]);
            throw $e;
        }
    }

    /**
     * 获取用户资料列表
     */
    public function getAllProfiles(array $filters = [], array $sort = [], int $perPage = 15)
    {
        try {
            $query = UserProfile::with('user');
            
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
                    $q->where('first_name', 'like', "%{$search}%")
                      ->orWhere('last_name', 'like', "%{$search}%")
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
            $profiles = $query->paginate($perPage);

            Log::info('获取用户资料列表成功', [
                'total' => $profiles->total(),
                'per_page' => $perPage
            ]);

            return $profiles;

        } catch (\Exception $e) {
            Log::error('获取用户资料列表失败', [
                'error' => $e->getMessage(),
                'filters' => $filters
            ]);
            throw $e;
        }
    }

    /**
     * 获取单个用户资料
     */
    public function getProfileById(int $id): UserProfile
    {
        try {
            $profile = UserProfile::with('user')->find($id);
            
            if (!$profile) {
                throw new \Exception('用户资料不存在');
            }

            Log::info('获取用户资料成功', [
                'profile_id' => $id
            ]);

            return $profile;

        } catch (\Exception $e) {
            Log::error('获取用户资料失败', [
                'profile_id' => $id,
                'error' => $e->getMessage()
            ]);
            throw $e;
        }
    }

    /**
     * 通过user_id获取单个用户资料
     */
    public function getProfileByUserId(int $user_id): UserProfile
    {
        try {
            $profile = UserProfile::with('user')->where('user_id', $user_id)->first();
            
            if (!$profile) {
                throw new \Exception('用户资料不存在');
            }

            Log::info('通过user_id获取用户资料成功', [
                'user_id' => $user_id
            ]);

            return $profile;

        } catch (\Exception $e) {
            Log::error('通过user_id获取用户资料失败', [
                'user_id' => $user_id,
                'error' => $e->getMessage()
            ]);
            throw $e;
        }
    }

    /**
     * 通过user_id更新用户资料（如果不存在则自动创建）
     */
    public function updateProfileByUserId(int $user_id, array $data): UserProfile
    {
        DB::beginTransaction();
        
        try {
            // 尝试通过user_id获取profile
            $profile = UserProfile::with('user')->where('user_id', $user_id)->first();
            
            // 如果profile不存在，则创建一个新的
            if (!$profile) {
                Log::info('用户资料不存在，正在创建新的资料', ['user_id' => $user_id]);
                
                // 确保user_id在数据中
                $data['user_id'] = $user_id;
                $data['is_active'] = true;
                
                // 创建新的profile
                $profile = UserProfile::create($data);
                
                DB::commit();
                
                Log::info('用户资料创建成功', [
                    'profile_id' => $profile->id,
                    'user_id' => $user_id,
                    'created_fields' => array_keys($data)
                ]);
                
                return $profile->load('user');
            }
            
            // 如果profile存在，则更新它
            DB::commit();
            return $this->updateProfile($profile->id, $data);

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('通过user_id更新用户资料失败', [
                'user_id' => $user_id,
                'error' => $e->getMessage(),
                'data' => $data
            ]);
            throw $e;
        }
    }

    /**
     * 通过user_id删除用户资料
     */
    public function deleteProfileByUserId(int $user_id): bool
    {
        try {
            // 先通过user_id获取profile
            $profile = $this->getProfileByUserId($user_id);
            
            // 然后删除profile
            return $this->deleteProfile($profile->id);

        } catch (\Exception $e) {
            Log::error('通过user_id删除用户资料失败', [
                'user_id' => $user_id,
                'error' => $e->getMessage()
            ]);
            throw $e;
        }
    }

    /**
     * 更新用户资料
     */
    public function updateProfile(int $id, array $data): UserProfile
    {
        DB::beginTransaction();
        
        try {
            $profile = UserProfile::find($id);
            
            if (!$profile) {
                throw new \Exception('用户资料不存在');
            }

            // 如果更新user_id，验证新用户是否存在
            if (isset($data['user_id']) && $data['user_id'] != $profile->user_id) {
                $user = User::find($data['user_id']);
                if (!$user) {
                    throw new \Exception('用户不存在');
                }

                // 检查新用户是否已经有其他资料
                $existingProfile = UserProfile::where('user_id', $data['user_id'])
                                            ->where('id', '!=', $id)
                                            ->first();
                if ($existingProfile) {
                    throw new \Exception('该用户已经有资料，无法重复创建');
                }
            }
            
            // 更新用户资料
            $profile->update($data);

            DB::commit();

            Log::info('用户资料更新成功', [
                'profile_id' => $id,
                'updated_fields' => array_keys($data)
            ]);

            return $profile->load('user');

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('用户资料更新失败', [
                'profile_id' => $id,
                'error' => $e->getMessage(),
                'data' => $data
            ]);
            throw $e;
        }
    }

    /**
     * 删除用户资料
     */
    public function deleteProfile(int $id): bool
    {
        DB::beginTransaction();
        
        try {
            $profile = UserProfile::find($id);
            
            if (!$profile) {
                throw new \Exception('用户资料不存在');
            }
            
            // 执行删除
            $deleted = $profile->delete();

            DB::commit();

            Log::info('用户资料删除成功', [
                'profile_id' => $id
            ]);

            return $deleted;

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('用户资料删除失败', [
                'profile_id' => $id,
                'error' => $e->getMessage()
            ]);
            throw $e;
        }
    }
}