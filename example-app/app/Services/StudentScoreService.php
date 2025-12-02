<?php

namespace App\Services;

use App\Models\StudentScore;
use App\Models\Student;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class StudentScoreService
{
    /**
     * 创建学生成绩记录
     */
    public function createStudentScore(array $data): StudentScore
    {
        DB::beginTransaction();
        
        try {
            // 验证学生是否存在
            if (!empty($data['student_id'])) {
                $student = Student::find($data['student_id']);
                if (!$student) {
                    throw new \Exception('学生不存在');
                }
                // 如果提供了student_id但没有提供student_name，自动填充
                if (empty($data['student_name']) && $student) {
                    $data['student_name'] = $student->name;
                }
            }

            // 创建成绩记录
            $studentScore = StudentScore::create($data);

            DB::commit();

            Log::info('学生成绩记录创建成功', [
                'score_id' => $studentScore->id,
                'student_id' => $studentScore->student_id,
                'exam_name' => $studentScore->exam_name
            ]);

            return $studentScore->load(['student', 'user']);

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('学生成绩记录创建失败', [
                'error' => $e->getMessage(),
                'data' => $data
            ]);
            throw $e;
        }
    }

    /**
     * 获取学生成绩列表
     */
    public function getAllStudentScores(array $filters = [], array $sort = [], int $perPage = 15)
    {
        try {
            $query = StudentScore::with(['student', 'user']);
            
            // 应用过滤器
            if (!empty($filters['student_id'])) {
                $query->where('student_id', $filters['student_id']);
            }
            
            if (!empty($filters['student_name'])) {
                $query->where('student_name', 'like', "%{$filters['student_name']}%");
            }
            
            if (!empty($filters['user_id'])) {
                $query->where('user_id', $filters['user_id']);
            }
            
            if (!empty($filters['exam_name'])) {
                $query->where('exam_name', 'like', "%{$filters['exam_name']}%");
            }
            
            if (!empty($filters['subject'])) {
                $query->where('subject', $filters['subject']);
            }
            
            if (!empty($filters['exam_time_start'])) {
                $query->where('exam_date', '>=', $filters['exam_time_start']);
            }
            
            if (!empty($filters['exam_time_end'])) {
                $query->where('exam_date', '<=', $filters['exam_time_end']);
            }
            
            if (!empty($filters['search'])) {
                $search = $filters['search'];
                $query->where(function($q) use ($search) {
                    $q->where('student_name', 'like', "%{$search}%")
                      ->orWhere('exam_name', 'like', "%{$search}%")
                      ->orWhere('subject', 'like', "%{$search}%");
                });
            }
            
            // 应用排序
            if (!empty($sort['sort_field']) && !empty($sort['sort_direction'])) {
                $query->orderBy($sort['sort_field'], $sort['sort_direction']);
            } else {
                $query->latest('exam_date');
            }
            
            // 分页
            $scores = $query->paginate($perPage);

            Log::info('获取学生成绩列表成功', [
                'total' => $scores->total(),
                'per_page' => $perPage
            ]);

            return $scores;

        } catch (\Exception $e) {
            Log::error('获取学生成绩列表失败', [
                'error' => $e->getMessage(),
                'filters' => $filters
            ]);
            throw $e;
        }
    }

    /**
     * 获取单个学生成绩记录
     */
    public function getStudentScoreById(int $id): StudentScore
    {
        try {
            $studentScore = StudentScore::with(['student', 'user'])->find($id);
            
            if (!$studentScore) {
                throw new \Exception('学生成绩记录不存在');
            }

            Log::info('获取学生成绩记录成功', [
                'score_id' => $id
            ]);

            return $studentScore;

        } catch (\Exception $e) {
            Log::error('获取学生成绩记录失败', [
                'score_id' => $id,
                'error' => $e->getMessage()
            ]);
            throw $e;
        }
    }

    /**
     * 通过student_id获取学生成绩列表
     */
    public function getStudentScoresByStudentId(int $studentId, array $filters = [])
    {
        try {
            $query = StudentScore::with(['student', 'user'])
                ->where('student_id', $studentId);
            
            // 应用额外的过滤器
            if (!empty($filters['subject'])) {
                $query->where('subject', $filters['subject']);
            }
            
            if (!empty($filters['exam_name'])) {
                $query->where('exam_name', 'like', "%{$filters['exam_name']}%");
            }
            
            // 按考试时间倒序排列
            $scores = $query->orderBy('exam_date', 'desc')->get();

            Log::info('通过student_id获取学生成绩列表成功', [
                'student_id' => $studentId,
                'count' => $scores->count()
            ]);

            return $scores;

        } catch (\Exception $e) {
            Log::error('通过student_id获取学生成绩列表失败', [
                'student_id' => $studentId,
                'error' => $e->getMessage()
            ]);
            throw $e;
        }
    }

    /**
     * 更新学生成绩记录
     */
    public function updateStudentScore(int $id, array $data): StudentScore
    {
        DB::beginTransaction();
        
        try {
            $studentScore = StudentScore::find($id);
            
            if (!$studentScore) {
                throw new \Exception('学生成绩记录不存在');
            }

            // 如果更新student_id，验证学生是否存在
            if (isset($data['student_id']) && $data['student_id'] != $studentScore->student_id) {
                $student = Student::find($data['student_id']);
                if (!$student) {
                    throw new \Exception('学生不存在');
                }
                // 自动更新student_name
                if (empty($data['student_name'])) {
                    $data['student_name'] = $student->name;
                }
            }
            
            // 更新成绩记录
            $studentScore->update($data);

            DB::commit();

            Log::info('学生成绩记录更新成功', [
                'score_id' => $id,
                'updated_fields' => array_keys($data)
            ]);

            return $studentScore->load(['student', 'user']);

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('学生成绩记录更新失败', [
                'score_id' => $id,
                'error' => $e->getMessage(),
                'data' => $data
            ]);
            throw $e;
        }
    }

    /**
     * 删除学生成绩记录
     */
    public function deleteStudentScore(int $id): bool
    {
        DB::beginTransaction();
        
        try {
            $studentScore = StudentScore::find($id);
            
            if (!$studentScore) {
                throw new \Exception('学生成绩记录不存在');
            }
            
            // 执行删除
            $deleted = $studentScore->delete();

            DB::commit();

            Log::info('学生成绩记录删除成功', [
                'score_id' => $id
            ]);

            return $deleted;

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('学生成绩记录删除失败', [
                'score_id' => $id,
                'error' => $e->getMessage()
            ]);
            throw $e;
        }
    }
}

