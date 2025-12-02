<?php

namespace App\Services;

use App\Models\Student;
use App\Models\StudentScore;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Maatwebsite\Excel\Facades\Excel;

class StudentService
{
    /**
     * 创建学生信息
     */
    public function createStudent(array $data): Student
    {
        DB::beginTransaction();
        
        try {
            // 如果没有提供user_id，自动生成一个并创建对应的用户
            if (empty($data['user_id'])) {
                // 生成唯一邮箱，使用时间戳和随机字符串确保唯一性
                $timestamp = time();
                $randomStr = substr(md5(uniqid()), 0, 8);
                $email = 'student_' . $timestamp . '_' . $randomStr . '@example.com';
                
                // 创建新用户（让数据库自动生成id）
                $user = User::create([
                    'name' => $data['name'] ?? '学生',
                    'email' => $email,
                    'password' => bcrypt('default_password'), // 生成默认密码
                ]);
                
                $data['user_id'] = $user->id;
                
                Log::info('为学生信息自动创建了新用户', [
                    'user_id' => $user->id,
                    'student_name' => $data['name'] ?? null
                ]);
            } else {
                // 如果提供了user_id，验证用户是否存在
                $user = User::find($data['user_id']);
                
                if (!$user) {
                    throw new \Exception('用户不存在');
                }
            }

            // 验证学号是否已存在
            if (!empty($data['student_number'])) {
                $existingStudent = Student::where('student_number', $data['student_number'])->first();
                if ($existingStudent) {
                    throw new \Exception('学号已存在');
                }
            }

            // 创建学生信息
            $student = Student::create($data);

            DB::commit();

            Log::info('学生信息创建成功', [
                'student_id' => $student->id,
                'student_number' => $student->student_number,
                'user_id' => $student->user_id
            ]);

            return $student->load('user');

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('学生信息创建失败', [
                'error' => $e->getMessage(),
                'data' => $data
            ]);
            throw $e;
        }
    }

    /**
     * 获取学生信息列表
     */
    public function getAllStudents(array $filters = [], array $sort = [], int $perPage = 15)
    {
        try {
            $query = Student::with('user');
            
            // 应用过滤器
            if (!empty($filters['user_id'])) {
                $query->where('user_id', $filters['user_id']);
            }
            
            if (!empty($filters['student_number'])) {
                $query->where('student_number', $filters['student_number']);
            }
            
            if (!empty($filters['name'])) {
                $query->where('name', 'like', "%{$filters['name']}%");
            }
            
            if (!empty($filters['gender'])) {
                $query->where('gender', $filters['gender']);
            }
            
            if (!empty($filters['grade_class'])) {
                $query->where('grade_class', 'like', "%{$filters['grade_class']}%");
            }
            
            if (!empty($filters['major'])) {
                $query->where('major', 'like', "%{$filters['major']}%");
            }
            
            if (!empty($filters['department'])) {
                $query->where('department', 'like', "%{$filters['department']}%");
            }
            
            if (!empty($filters['status'])) {
                $query->where('status', $filters['status']);
            }
            
            if (!empty($filters['search'])) {
                $search = $filters['search'];
                $query->where(function($q) use ($search) {
                    $q->where('name', 'like', "%{$search}%")
                      ->orWhere('student_number', 'like', "%{$search}%")
                      ->orWhere('phone', 'like', "%{$search}%")
                      ->orWhere('email', 'like', "%{$search}%");
                });
            }
            
            // 应用排序
            if (!empty($sort['sort_field']) && !empty($sort['sort_direction'])) {
                $query->orderBy($sort['sort_field'], $sort['sort_direction']);
            } else {
                $query->latest('updated_at');
            }
            
            // 分页
            $students = $query->paginate($perPage);

            Log::info('获取学生信息列表成功', [
                'total' => $students->total(),
                'per_page' => $perPage
            ]);

            return $students;

        } catch (\Exception $e) {
            Log::error('获取学生信息列表失败', [
                'error' => $e->getMessage(),
                'filters' => $filters
            ]);
            throw $e;
        }
    }

    /**
     * 获取单个学生信息
     */
    public function getStudentById(int $id): Student
    {
        try {
            $student = Student::with('user')->find($id);
            
            if (!$student) {
                throw new \Exception('学生信息不存在');
            }

            Log::info('获取学生信息成功', [
                'student_id' => $id
            ]);

            return $student;

        } catch (\Exception $e) {
            Log::error('获取学生信息失败', [
                'student_id' => $id,
                'error' => $e->getMessage()
            ]);
            throw $e;
        }
    }

    /**
     * 通过student_number获取学生信息
     */
    public function getStudentByStudentNumber(string $studentNumber): Student
    {
        try {
            $student = Student::with('user')->where('student_number', $studentNumber)->first();
            
            if (!$student) {
                throw new \Exception('学生信息不存在');
            }

            Log::info('通过学号获取学生信息成功', [
                'student_number' => $studentNumber
            ]);

            return $student;

        } catch (\Exception $e) {
            Log::error('通过学号获取学生信息失败', [
                'student_number' => $studentNumber,
                'error' => $e->getMessage()
            ]);
            throw $e;
        }
    }

    /**
     * 通过user_id获取单个学生信息
     */
    public function getStudentByUserId(int $user_id): Student
    {
        try {
            $student = Student::with('user')
                ->where('user_id', $user_id)
                ->first();
            
            if (!$student) {
                throw new \Exception('该用户没有学生信息');
            }

            Log::info('通过user_id获取学生信息成功', [
                'user_id' => $user_id,
                'student_id' => $student->id
            ]);

            return $student;

        } catch (\Exception $e) {
            Log::error('通过user_id获取学生信息失败', [
                'user_id' => $user_id,
                'error' => $e->getMessage()
            ]);
            throw $e;
        }
    }

    /**
     * 通过user_id获取学生信息列表
     */
    public function getStudentsByUserId(int $user_id)
    {
        try {
            $students = Student::with('user')
                ->where('user_id', $user_id)
                ->get();
            
            if ($students->isEmpty()) {
                throw new \Exception('该用户没有学生信息');
            }

            Log::info('通过user_id获取学生信息列表成功', [
                'user_id' => $user_id,
                'count' => $students->count()
            ]);

            return $students;

        } catch (\Exception $e) {
            Log::error('通过user_id获取学生信息列表失败', [
                'user_id' => $user_id,
                'error' => $e->getMessage()
            ]);
            throw $e;
        }
    }

    /**
     * 更新学生信息
     */
    public function updateStudent(int $id, array $data): Student
    {
        DB::beginTransaction();
        
        try {
            $student = Student::find($id);
            
            if (!$student) {
                throw new \Exception('学生信息不存在');
            }

            // 如果更新学号，验证新学号是否已存在
            if (isset($data['student_number']) && $data['student_number'] != $student->student_number) {
                $existingStudent = Student::where('student_number', $data['student_number'])
                    ->where('id', '!=', $id)
                    ->first();
                if ($existingStudent) {
                    throw new \Exception('学号已存在');
                }
            }

            // 如果更新user_id，验证新用户是否存在，如果不存在则自动创建
            if (isset($data['user_id']) && $data['user_id'] != $student->user_id) {
                $requestedUserId = $data['user_id'];
                $user = User::find($requestedUserId);
                if (!$user) {
                    // 如果用户不存在，自动创建用户（使用数据库自动生成的id）
                    $timestamp = time();
                    $randomStr = substr(md5(uniqid()), 0, 8);
                    $email = 'student_' . $timestamp . '_' . $randomStr . '@example.com';
                    
                    // 创建新用户（让数据库自动生成id）
                    $user = User::create([
                        'name' => $data['name'] ?? $student->name ?? '学生',
                        'email' => $email,
                        'password' => bcrypt('default_password'),
                    ]);
                    
                    // 使用实际创建的用户id
                    $data['user_id'] = $user->id;
                    
                    Log::info('更新学生信息时自动创建了新用户', [
                        'requested_user_id' => $requestedUserId,
                        'actual_user_id' => $user->id,
                        'student_id' => $id,
                        'student_name' => $data['name'] ?? $student->name ?? null
                    ]);
                }
            }
            
            // 检测是否更新了学生名字
            $nameUpdated = false;
            $oldName = $student->name;
            $newName = null;
            if (isset($data['name']) && $data['name'] != $student->name) {
                $nameUpdated = true;
                $newName = $data['name'];
            }
            
            // 更新学生信息
            $student->update($data);
            
            // 如果更新了学生名字，同步更新student_scores表中的student_name字段
            if ($nameUpdated && $newName) {
                $updatedCount = StudentScore::where('student_id', $id)
                    ->update(['student_name' => $newName]);
                
                Log::info('同步更新学生成绩表中的学生名字', [
                    'student_id' => $id,
                    'old_name' => $oldName,
                    'new_name' => $newName,
                    'updated_scores_count' => $updatedCount
                ]);
            }

            DB::commit();

            Log::info('学生信息更新成功', [
                'student_id' => $id,
                'updated_fields' => array_keys($data)
            ]);

            return $student->load('user');

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('学生信息更新失败', [
                'student_id' => $id,
                'error' => $e->getMessage(),
                'data' => $data
            ]);
            throw $e;
        }
    }

    /**
     * 删除学生信息
     */
    public function deleteStudent(int $id): bool
    {
        DB::beginTransaction();
        
        try {
            $student = Student::find($id);
            
            if (!$student) {
                throw new \Exception('学生信息不存在');
            }
            
            // 执行删除
            $deleted = $student->delete();

            DB::commit();

            Log::info('学生信息删除成功', [
                'student_id' => $id
            ]);

            return $deleted;

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('学生信息删除失败', [
                'student_id' => $id,
                'error' => $e->getMessage()
            ]);
            throw $e;
        }
    }

    /**
     * 导出学生数据
     * 
     * @param array $filters 过滤条件
     * @param string $format 导出格式 (csv, excel)
     * @return array 包含文件路径和文件名的数组
     * @throws \Exception
     */
    public function exportStudents(array $filters = [], string $format = 'csv'): array
    {
        try {
            // 构建查询
            $query = Student::with('user');
            
            // 应用过滤器（与getAllStudents相同的过滤逻辑）
            if (!empty($filters['user_id'])) {
                $query->where('user_id', $filters['user_id']);
            }
            
            if (!empty($filters['student_number'])) {
                $query->where('student_number', $filters['student_number']);
            }
            
            if (!empty($filters['name'])) {
                $query->where('name', 'like', "%{$filters['name']}%");
            }
            
            if (!empty($filters['gender'])) {
                $query->where('gender', $filters['gender']);
            }
            
            if (!empty($filters['grade_class'])) {
                $query->where('grade_class', 'like', "%{$filters['grade_class']}%");
            }
            
            if (!empty($filters['major'])) {
                $query->where('major', 'like', "%{$filters['major']}%");
            }
            
            if (!empty($filters['department'])) {
                $query->where('department', 'like', "%{$filters['department']}%");
            }
            
            if (!empty($filters['status'])) {
                $query->where('status', $filters['status']);
            }
            
            if (!empty($filters['search'])) {
                $search = $filters['search'];
                $query->where(function($q) use ($search) {
                    $q->where('name', 'like', "%{$search}%")
                      ->orWhere('student_number', 'like', "%{$search}%")
                      ->orWhere('phone', 'like', "%{$search}%")
                      ->orWhere('email', 'like', "%{$search}%");
                });
            }
            
            // 获取所有符合条件的学生数据（不分页）
            $students = $query->orderBy('id', 'asc')->get();
            
            if ($students->isEmpty()) {
                throw new \Exception('没有可导出的学生数据');
            }
            
            // 根据格式导出
            if ($format === 'csv') {
                return $this->exportToCsv($students);
            } elseif ($format === 'excel') {
                return $this->exportToExcel($students);
            } else {
                throw new \Exception('不支持的导出格式');
            }
            
        } catch (\Exception $e) {
            Log::error('导出学生数据失败', [
                'error' => $e->getMessage(),
                'filters' => $filters,
                'format' => $format
            ]);
            throw $e;
        }
    }

    /**
     * 导出为CSV格式
     * 
     * @param \Illuminate\Database\Eloquent\Collection $students
     * @return array
     */
    private function exportToCsv($students): array
    {
        // 生成文件名
        $filename = 'students_export_' . date('Y-m-d_His') . '.csv';
        $filepath = storage_path('app/exports/' . $filename);
        
        // 确保目录存在
        $directory = dirname($filepath);
        if (!is_dir($directory)) {
            mkdir($directory, 0755, true);
        }
        
        // 打开文件句柄
        $file = fopen($filepath, 'w');
        
        // 写入BOM，解决中文乱码问题
        fprintf($file, chr(0xEF).chr(0xBB).chr(0xBF));
        
        // 写入表头
        $headers = [
            'ID',
            '用户ID',
            '学号',
            '姓名',
            '性别',
            '出生日期',
            '身份证号',
            '年级班级',
            '专业',
            '院系',
            '入学日期',
            '毕业日期',
            '手机号',
            '邮箱',
            '地址',
            '紧急联系人',
            '紧急联系电话',
            '头像',
            '备注',
            '状态',
            '创建时间',
            '更新时间'
        ];
        fputcsv($file, $headers);
        
        // 写入数据
        foreach ($students as $student) {
            $row = [
                $student->id,
                $student->user_id,
                $student->student_number,
                $student->name,
                $student->gender ?? '',
                $student->date_of_birth ? $student->date_of_birth->format('Y-m-d') : '',
                $student->id_card ?? '',
                $student->grade_class ?? '',
                $student->major ?? '',
                $student->department ?? '',
                $student->enrollment_date ? $student->enrollment_date->format('Y-m-d') : '',
                $student->graduation_date ? $student->graduation_date->format('Y-m-d') : '',
                $student->phone ?? '',
                $student->email ?? '',
                $student->address ?? '',
                $student->emergency_contact ?? '',
                $student->emergency_phone ?? '',
                $student->avatar ?? '',
                $student->notes ?? '',
                $student->status ?? '',
                $student->created_at ? $student->created_at->format('Y-m-d H:i:s') : '',
                $student->updated_at ? $student->updated_at->format('Y-m-d H:i:s') : ''
            ];
            fputcsv($file, $row);
        }
        
        fclose($file);
        
        Log::info('学生数据CSV导出成功', [
            'filename' => $filename,
            'count' => $students->count()
        ]);
        
        return [
            'filepath' => $filepath,
            'filename' => $filename,
            'format' => 'csv',
            'count' => $students->count()
        ];
    }

    /**
     * 导出为Excel格式
     * 
     * @param \Illuminate\Database\Eloquent\Collection $students
     * @return array
     * @throws \Exception
     */
    private function exportToExcel($students): array
    {
        // 如果项目中没有安装maatwebsite/excel包，抛出异常提示
        if (!class_exists(Excel::class)) {
            throw new \Exception('Excel导出功能需要安装maatwebsite/excel包，请运行: composer require maatwebsite/excel');
        }
        
        // 生成文件名
        $filename = 'students_export_' . date('Y-m-d_His') . '.xlsx';
        $filepath = storage_path('app/exports/' . $filename);
        
        // 确保目录存在
        $directory = dirname($filepath);
        if (!is_dir($directory)) {
            mkdir($directory, 0755, true);
        }
        
        // 准备导出数据
        $exportData = [];
        
        // 添加表头
        $exportData[] = [
            'ID',
            '用户ID',
            '学号',
            '姓名',
            '性别',
            '出生日期',
            '身份证号',
            '年级班级',
            '专业',
            '院系',
            '入学日期',
            '毕业日期',
            '手机号',
            '邮箱',
            '地址',
            '紧急联系人',
            '紧急联系电话',
            '头像',
            '备注',
            '状态',
            '创建时间',
            '更新时间'
        ];
        
        // 添加数据行
        foreach ($students as $student) {
            $exportData[] = [
                $student->id,
                $student->user_id,
                $student->student_number,
                $student->name,
                $student->gender ?? '',
                $student->date_of_birth ? $student->date_of_birth->format('Y-m-d') : '',
                $student->id_card ?? '',
                $student->grade_class ?? '',
                $student->major ?? '',
                $student->department ?? '',
                $student->enrollment_date ? $student->enrollment_date->format('Y-m-d') : '',
                $student->graduation_date ? $student->graduation_date->format('Y-m-d') : '',
                $student->phone ?? '',
                $student->email ?? '',
                $student->address ?? '',
                $student->emergency_contact ?? '',
                $student->emergency_phone ?? '',
                $student->avatar ?? '',
                $student->notes ?? '',
                $student->status ?? '',
                $student->created_at ? $student->created_at->format('Y-m-d H:i:s') : '',
                $student->updated_at ? $student->updated_at->format('Y-m-d H:i:s') : ''
            ];
        }
        
        // 使用Excel包导出（需要安装maatwebsite/excel）
        Excel::store(
            new \App\Exports\StudentsExport($exportData),
            'exports/' . $filename,
            'local'
        );
        
        Log::info('学生数据Excel导出成功', [
            'filename' => $filename,
            'count' => $students->count()
        ]);
        
        return [
            'filepath' => $filepath,
            'filename' => $filename,
            'format' => 'excel',
            'count' => $students->count()
        ];
    }
}

