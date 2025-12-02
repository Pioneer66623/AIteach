<?php

namespace App\Services;

use App\Models\Exam;
use App\Models\CourseSchedule;
use App\Models\Student;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class ExamService
{
    /**
     * 创建考试信息
     */
    public function createExam(array $data): Exam
    {
        DB::beginTransaction();
        
        try {
            // 验证课程是否存在
            if (!empty($data['course_schedule_id'])) {
                $courseSchedule = CourseSchedule::find($data['course_schedule_id']);
                if (!$courseSchedule) {
                    throw new \Exception('课程不存在');
                }
            }

            // 验证学生是否存在
            if (!empty($data['student_number'])) {
                $student = Student::find($data['student_number']);
                if (!$student) {
                    throw new \Exception('学生不存在');
                }
            }

            // 创建考试信息
            $exam = Exam::create($data);

            DB::commit();

            Log::info('考试信息创建成功', [
                'exam_id' => $exam->id,
                'exam_title' => $exam->exam_title,
                'course_schedule_id' => $exam->course_schedule_id,
                'student_number' => $exam->student_number
            ]);

            return $exam->load(['courseSchedule', 'student']);

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('考试信息创建失败', [
                'error' => $e->getMessage(),
                'data' => $data
            ]);
            throw $e;
        }
    }

    /**
     * 获取考试信息列表
     */
    public function getAllExams(array $filters = [], array $sort = [], int $perPage = 15)
    {
        try {
            $query = Exam::with(['courseSchedule', 'student']);
            
            // 应用过滤器
            if (!empty($filters['user_id'])) {
                $query->where('user_id', $filters['user_id']);
            }
            
            if (!empty($filters['course_schedule_id'])) {
                $query->where('course_schedule_id', $filters['course_schedule_id']);
            }
            
            if (!empty($filters['student_number'])) {
                $query->where('student_number', $filters['student_number']);
            }
            
            if (!empty($filters['exam_title'])) {
                $query->where('exam_title', 'like', "%{$filters['exam_title']}%");
            }
            
            if (!empty($filters['exam_type'])) {
                $query->where('exam_type', $filters['exam_type']);
            }
            
            if (!empty($filters['subject'])) {
                $query->where('subject', 'like', "%{$filters['subject']}%");
            }
            
            if (!empty($filters['grade_class'])) {
                $query->where('grade_class', 'like', "%{$filters['grade_class']}%");
            }
            
            if (!empty($filters['difficulty_level'])) {
                $query->where('difficulty_level', $filters['difficulty_level']);
            }
            
            if (!empty($filters['status'])) {
                $query->where('status', $filters['status']);
            }
            
            if (!empty($filters['result'])) {
                $query->where('result', $filters['result']);
            }
            
            if (!empty($filters['exam_date_from'])) {
                $query->where('exam_date', '>=', $filters['exam_date_from']);
            }
            
            if (!empty($filters['exam_date_to'])) {
                $query->where('exam_date', '<=', $filters['exam_date_to']);
            }
            
            if (!empty($filters['search'])) {
                $search = $filters['search'];
                $query->where(function($q) use ($search) {
                    $q->where('exam_title', 'like', "%{$search}%")
                      ->orWhere('subject', 'like', "%{$search}%")
                      ->orWhere('grade_class', 'like', "%{$search}%")
                      ->orWhere('invigilator', 'like', "%{$search}%");
                });
            }
            
            // 应用排序
            if (!empty($sort['sort_field']) && !empty($sort['sort_direction'])) {
                $query->orderBy($sort['sort_field'], $sort['sort_direction']);
            } else {
                $query->latest('exam_date');
            }
            
            // 分页
            $exams = $query->paginate($perPage);

            Log::info('获取考试信息列表成功', [
                'total' => $exams->total(),
                'per_page' => $perPage
            ]);

            return $exams;

        } catch (\Exception $e) {
            Log::error('获取考试信息列表失败', [
                'error' => $e->getMessage(),
                'filters' => $filters
            ]);
            throw $e;
        }
    }

    /**
     * 获取单个考试信息
     */
    public function getExamById(int $id): Exam
    {
        try {
            $exam = Exam::with(['courseSchedule', 'student'])->find($id);
            
            if (!$exam) {
                throw new \Exception('考试信息不存在');
            }

            Log::info('获取考试信息成功', [
                'exam_id' => $id
            ]);

            return $exam;

        } catch (\Exception $e) {
            Log::error('获取考试信息失败', [
                'exam_id' => $id,
                'error' => $e->getMessage()
            ]);
            throw $e;
        }
    }

    /**
     * 更新考试信息
     * 
     * 该方法用于更新指定ID的考试信息。更新前会进行以下验证：
     * 1. 检查考试记录是否存在
     * 2. 如果提供了课程ID，验证课程是否存在
     * 3. 如果提供了学生学号，验证学生是否存在
     * 
     * 更新操作在数据库事务中执行，确保数据一致性。
     * 如果任何验证失败或更新过程中出现异常，将回滚事务。
     * 
     * @param int $id 考试记录ID
     * @param array $data 要更新的考试数据（可包含：course_schedule_id、student_number等字段）
     * @return Exam 更新后的考试模型实例（包含关联的课程和学生信息）
     * @throws \Exception 当考试不存在、课程不存在或学生不存在时抛出异常
     */
    public function updateExam(int $id, array $data): Exam
    {
        // 开始数据库事务，确保数据更新的原子性
        DB::beginTransaction();
        
        try {
            // 根据ID查找要更新的考试记录
            $exam = Exam::find($id);
            
            // 如果考试记录不存在，抛出异常
            if (!$exam) {
                throw new \Exception('考试信息不存在');
            }

            // 验证课程是否存在
            // 如果更新数据中包含课程ID，需要验证该课程是否存在
            if (isset($data['course_schedule_id']) && !empty($data['course_schedule_id'])) {
                $courseSchedule = CourseSchedule::find($data['course_schedule_id']);
                // 如果课程不存在，抛出异常并回滚事务
                if (!$courseSchedule) {
                    throw new \Exception('课程不存在');
                }
            }

            // 验证学生是否存在
            // 如果更新数据中包含学生学号，需要验证该学生是否存在
            if (isset($data['student_number']) && !empty($data['student_number'])) {
                $student = Student::find($data['student_number']);
                // 如果学生不存在，抛出异常并回滚事务
                if (!$student) {
                    throw new \Exception('学生不存在');
                }
            }
            
            // 执行更新操作，将提供的数据更新到考试记录中
            $exam->update($data);

            // 提交事务，确认所有更改
            DB::commit();

            // 记录更新成功的日志，包含考试ID和更新的字段列表
            Log::info('考试信息更新成功', [
                'exam_id' => $id,
                'updated_fields' => array_keys($data)
            ]);

            // 返回更新后的考试记录，并预加载关联的课程和学生信息
            return $exam->load(['courseSchedule', 'student']);

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('考试信息更新失败', [
                'exam_id' => $id,
                'error' => $e->getMessage(),
                'data' => $data
            ]);
            throw $e;
        }
    }

    /**
     * 删除考试信息
     */
    public function deleteExam(int $id): bool
    {
        DB::beginTransaction();
        
        try {
            $exam = Exam::find($id);
            
            if (!$exam) {
                throw new \Exception('考试信息不存在');
            }
            
            // 执行删除
            $deleted = $exam->delete();

            DB::commit();

            Log::info('考试信息删除成功', [
                'exam_id' => $id
            ]);

            return $deleted;

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('考试信息删除失败', [
                'exam_id' => $id,
                'error' => $e->getMessage()
            ]);
            throw $e;
        }
    }

    /**
     * 更新考试状态
     */
    public function updateExamStatus(int $id, string $status): Exam
    {
        DB::beginTransaction();
        
        try {
            $exam = Exam::find($id);
            
            if (!$exam) {
                throw new \Exception('考试信息不存在');
            }
            
            // 保存旧状态
            $oldStatus = $exam->status;
            
            // 更新状态
            $exam->update(['status' => $status]);

            DB::commit();

            Log::info('考试状态更新成功', [
                'exam_id' => $id,
                'old_status' => $oldStatus,
                'new_status' => $status
            ]);

            return $exam->load(['courseSchedule', 'student']);

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('考试状态更新失败', [
                'exam_id' => $id,
                'status' => $status,
                'error' => $e->getMessage()
            ]);
            throw $e;
        }
    }
}

