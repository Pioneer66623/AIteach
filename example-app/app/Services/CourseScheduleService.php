<?php

namespace App\Services;

use App\Models\CourseSchedule;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class CourseScheduleService
{
    /**
     * 创建课程安排
     */
    public function createCourseSchedule(array $data): CourseSchedule
    {
        DB::beginTransaction();
        
        try {
            // 处理用户信息（如果提供了user_id）
            if (!empty($data['user_id'])) {
                $user = User::find($data['user_id']);
                
                // 如果用户不存在但提供了用户名，创建新用户
                if (!$user && !empty($data['username'])) {
                    // 生成唯一邮箱，使用时间戳和随机字符串确保唯一性
                    $timestamp = time();
                    $randomStr = substr(md5(uniqid()), 0, 8);
                    $user = User::create([
                        'id' => $data['user_id'], // 使用提供的user_id
                        'name' => $data['username'],
                        'email' => 'user_'.$data['user_id'].'_'.$timestamp.'_'.$randomStr.'@example.com', // 生成唯一邮箱
                        'password' => bcrypt('default_password'), // 生成默认密码
                    ]);
                    Log::info('为课程安排创建了新用户', [
                        'user_id' => $user->id,
                        'username' => $user->name
                    ]);
                } elseif (!$user) {
                    // 用户不存在且没有提供用户名，抛出异常
                    throw new \Exception('用户不存在');
                }
                
                // 确保用户名正确设置
                $data['username'] = $user->name;
            }

            // 创建课程安排
            $courseSchedule = CourseSchedule::create($data);

            DB::commit();

            Log::info('课程安排创建成功', [
                'course_schedule_id' => $courseSchedule->id,
                'user_id' => $courseSchedule->user_id
            ]);

            return $courseSchedule->load('user');

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('课程安排创建失败', [
                'error' => $e->getMessage(),
                'data' => $data
            ]);
            throw $e;
        }
    }

    /**
     * 获取课程安排列表
     */
    public function getAllCourseSchedules(array $filters = [], array $sort = [], int $perPage = 15)
    {
        try {
            $query = CourseSchedule::with('user');
            
            // 应用过滤器
            if (!empty($filters['user_id'])) {
                $query->where('user_id', $filters['user_id']);
            }
            
            if (!empty($filters['username'])) {
                $query->where('username', 'like', "%{$filters['username']}%");
            }
            
            if (!empty($filters['title'])) {
                $query->where('title', 'like', "%{$filters['title']}%");
            }
            
            if (!empty($filters['grade'])) {
                $query->where('grade', $filters['grade']);
            }
            
            if (!empty($filters['subject'])) {
                $query->where('subject', $filters['subject']);
            }
            
            if (!empty($filters['difficulty_level'])) {
                $query->where('difficulty_level', $filters['difficulty_level']);
            }
            
            if (!empty($filters['search'])) {
                $search = $filters['search'];
                $query->where(function($q) use ($search) {
                    $q->where('title', 'like', "%{$search}%")
                      ->orWhere('username', 'like', "%{$search}%")
                      ->orWhere('description', 'like', "%{$search}%");
                });
            }
            
            // 应用排序
            if (!empty($sort['field']) && !empty($sort['direction'])) {
                $query->orderBy($sort['field'], $sort['direction']);
            } else {
                $query->latest('updated_at');
            }
            
            // 分页
            $courseSchedules = $query->paginate($perPage);

            Log::info('获取课程安排列表成功', [
                'total' => $courseSchedules->total(),
                'per_page' => $perPage
            ]);

            return $courseSchedules;

        } catch (\Exception $e) {
            Log::error('获取课程安排列表失败', [
                'error' => $e->getMessage(),
                'filters' => $filters
            ]);
            throw $e;
        }
    }

    /**
     * 获取单个课程安排
     */
    public function getCourseScheduleById(int $id): CourseSchedule
    {
        try {
            $courseSchedule = CourseSchedule::with('user')->find($id);
            
            if (!$courseSchedule) {
                throw new \Exception('课程安排不存在');
            }

            Log::info('获取课程安排成功', [
                'course_schedule_id' => $id
            ]);

            return $courseSchedule;

        } catch (\Exception $e) {
            Log::error('获取课程安排失败', [
                'course_schedule_id' => $id,
                'error' => $e->getMessage()
            ]);
            throw $e;
        }
    }

    /**
     * 更新课程安排
     */
    public function updateCourseSchedule(int $id, array $data): CourseSchedule
    {
        DB::beginTransaction();
        
        try {
            $courseSchedule = CourseSchedule::find($id);
            
            if (!$courseSchedule) {
                throw new \Exception('课程安排不存在');
            }

            // 如果更新user_id，验证新用户是否存在
            if (isset($data['user_id']) && $data['user_id'] != $courseSchedule->user_id) {
                $user = User::find($data['user_id']);
                if (!$user) {
                    throw new \Exception('用户不存在');
                }
                // 自动更新用户名
                $data['username'] = $user->name ?? $data['username'];
            }
            
            // 更新课程安排
            $courseSchedule->update($data);

            DB::commit();

            Log::info('课程安排更新成功', [
                'course_schedule_id' => $id,
                'updated_fields' => array_keys($data)
            ]);

            return $courseSchedule->load('user');

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('课程安排更新失败', [
                'course_schedule_id' => $id,
                'error' => $e->getMessage(),
                'data' => $data
            ]);
            throw $e;
        }
    }

    /**
     * 通过user_id获取课程安排
     */
    public function getCourseSchedulesByUserId(int $user_id)
    {
        try {
            $courseSchedules = CourseSchedule::with('user')
                ->where('user_id', $user_id)
                ->get();
            
            if ($courseSchedules->isEmpty()) {
                throw new \Exception('该用户没有课程安排');
            }

            Log::info('通过user_id获取课程安排成功', [
                'user_id' => $user_id,
                'count' => $courseSchedules->count()
            ]);

            return $courseSchedules;

        } catch (\Exception $e) {
            Log::error('通过user_id获取课程安排失败', [
                'user_id' => $user_id,
                'error' => $e->getMessage()
            ]);
            throw $e;
        }
    }

    /**
     * 通过user_id更新课程安排
     */
    public function updateCourseScheduleByUserId(int $user_id, array $data)
    {
        DB::beginTransaction();
        
        try {
            $courseSchedules = CourseSchedule::where('user_id', $user_id)->get();
            
            if ($courseSchedules->isEmpty()) {
                throw new \Exception('该用户没有课程安排');
            }

            // 更新所有匹配的课程安排
            foreach ($courseSchedules as $courseSchedule) {
                $courseSchedule->update($data);
            }

            DB::commit();

            Log::info('通过user_id更新课程安排成功', [
                'user_id' => $user_id,
                'updated_count' => $courseSchedules->count(),
                'updated_fields' => array_keys($data)
            ]);

            return CourseSchedule::with('user')
                ->where('user_id', $user_id)
                ->get();

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('通过user_id更新课程安排失败', [
                'user_id' => $user_id,
                'error' => $e->getMessage(),
                'data' => $data
            ]);
            throw $e;
        }
    }

    /**
     * 通过user_id删除课程安排
     */
    public function deleteCourseSchedulesByUserId(int $user_id): bool
    {
        DB::beginTransaction();
        
        try {
            $courseSchedules = CourseSchedule::where('user_id', $user_id)->get();
            
            if ($courseSchedules->isEmpty()) {
                throw new \Exception('该用户没有课程安排');
            }
            
            // 执行删除
            $deletedCount = CourseSchedule::where('user_id', $user_id)->delete();

            DB::commit();

            Log::info('通过user_id删除课程安排成功', [
                'user_id' => $user_id,
                'deleted_count' => $deletedCount
            ]);

            return $deletedCount > 0;

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('通过user_id删除课程安排失败', [
                'user_id' => $user_id,
                'error' => $e->getMessage()
            ]);
            throw $e;
        }
    }

    /**
     * 通过ID删除单个课程安排（保留原有功能）
     */
    public function deleteCourseSchedule(int $id): bool
    {
        DB::beginTransaction();
        
        try {
            $courseSchedule = CourseSchedule::find($id);
            
            if (!$courseSchedule) {
                throw new \Exception('课程安排不存在');
            }
            
            // 执行删除
            $deleted = $courseSchedule->delete();

            DB::commit();

            Log::info('课程安排删除成功', [
                'course_schedule_id' => $id
            ]);

            return $deleted;

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('课程安排删除失败', [
                'course_schedule_id' => $id,
                'error' => $e->getMessage()
            ]);
            throw $e;
        }
    }
}