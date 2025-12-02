<?php

namespace App\Http\Controllers;

use App\Services\StudentService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class StudentController extends Controller
{
    /**
     * @var StudentService
     */
    protected $studentService;

    /**
     * 构造函数
     *
     * @param StudentService $studentService
     */
    public function __construct(StudentService $studentService)
    {
        $this->studentService = $studentService;
    }

    /**
     * 获取学生信息列表
     *
     * @param Request $request
     * @param int $user_id
     * @return JsonResponse
     */
    public function index(Request $request, int $user_id): JsonResponse
    {
        try {
            // 获取过滤和排序参数
            $filters = $request->only([
                'student_number',
                'name',
                'gender',
                'grade_class',
                'major',
                'department',
                'status',
                'search'
            ]);
            
            // 使用路由参数中的user_id进行过滤
            $filters['user_id'] = $user_id;
            
            $sort = $request->only(['sort_field', 'sort_direction']);
            $perPage = $request->get('per_page', 15);

            $students = $this->studentService->getAllStudents($filters, $sort, $perPage);

            return response()->json([
                'success' => true,
                'data' => $students,
                'message' => '获取学生信息列表成功'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 400);
        }
    }

    /**
     * 创建学生信息
     *
     * @param Request $request
     * @return JsonResponse
     */
    public function store(Request $request): JsonResponse
    {
        try {
            // 验证请求数据
            $validatedData = $request->validate([
                'user_id' => 'nullable|integer', // user_id可选，如果不提供会自动生成
                'student_number' => 'required|string|max:50|unique:students,student_number',
                'name' => 'required|string|max:50',
                'gender' => 'nullable|string|in:male,female,other',
                'date_of_birth' => 'nullable|date',
                'id_card' => 'nullable|string|max:18',
                'grade_class' => 'required|string|max:50',
                'major' => 'required|string|max:100',
                'department' => 'nullable|string|max:100',
                'enrollment_date' => 'nullable|date',
                'graduation_date' => 'nullable|date',
                'phone' => 'required|string|max:20',
                'email' => 'required|email|max:255',
                'address' => 'nullable|string',
                'emergency_contact' => 'nullable|string|max:50',
                'emergency_phone' => 'nullable|string|max:20',
                'avatar' => 'nullable|string',
                'notes' => 'nullable|string',
                'status' => 'nullable|string|in:active,inactive,graduated,suspended',
            ]);

            $student = $this->studentService->createStudent($validatedData);

            return response()->json([
                'success' => true,
                'data' => $student,
                'message' => '学生信息创建成功'
            ], 201);
        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => '数据验证失败',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 400);
        }
    }

    /**
     * 获取单个学生信息（通过user_id）
     *
     * @param int $id
     * @return JsonResponse
     */
    public function show(int $id): JsonResponse
    {
        try {
            $student = $this->studentService->getStudentsByUserId($id);

            return response()->json([
                'success' => true,
                'data' => $student,
                'message' => '获取学生信息成功'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 404);
        }
    }

    /**
     * 获取学生信息（通过学号）
     *
     * @param string $student_number
     * @return JsonResponse
     */
    public function showByStudentNumber(string $student_number): JsonResponse
    {
        try {
            $student = $this->studentService->getStudentByStudentNumber($student_number);

            return response()->json([
                'success' => true,
                'data' => $student,
                'message' => '获取学生信息成功'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 404);
        }
    }

    /**
     * 获取学生信息（通过user_id）
     *
     * @param int $user_id
     * @return JsonResponse
     */
    public function showByUserId(int $user_id): JsonResponse
    {
        try {
            $students = $this->studentService->getStudentsByUserId($user_id);

            return response()->json([
                'success' => true,
                'data' => $students,
                'message' => '获取学生信息成功'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 404);
        }
    }

    /**
     * 更新学生信息（通过id）
     *
     * @param Request $request
     * @param int $id
     * @return JsonResponse
     */
    public function update(Request $request, int $id): JsonResponse
    {
        try {
            // 验证请求数据
            $validatedData = $request->validate([
                'user_id' => 'sometimes|integer', // user_id可选，如果不存在会在服务层自动创建
                'student_number' => 'sometimes|string|max:50|unique:students,student_number,' . $id,
                'name' => 'sometimes|string|max:50',
                'gender' => 'sometimes|string|in:male,female,other',
                'date_of_birth' => 'nullable|date',
                'id_card' => 'nullable|string|max:18',
                'grade_class' => 'nullable|string|max:50',
                'major' => 'nullable|string|max:100',
                'department' => 'nullable|string|max:100',
                'enrollment_date' => 'nullable|date',
                'graduation_date' => 'nullable|date',
                'phone' => 'nullable|string|max:20',
                'email' => 'nullable|email|max:255',
                'address' => 'nullable|string',
                'emergency_contact' => 'nullable|string|max:50',
                'emergency_phone' => 'nullable|string|max:20',
                'avatar' => 'nullable|string',
                'notes' => 'nullable|string',
                'status' => 'sometimes|string|in:active,inactive,graduated,suspended',
            ]);

            $student = $this->studentService->updateStudent($id, $validatedData);

            return response()->json([
                'success' => true,
                'data' => $student,
                'message' => '学生信息更新成功'
            ]);
        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => '数据验证失败',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 400);
        }
    }

    /**
     * 删除学生信息（通过id）
     *
     * @param int $id
     * @return JsonResponse
     */
    public function destroy(int $id): JsonResponse
    {
        try {
            $this->studentService->deleteStudent($id);

            return response()->json([
                'success' => true,
                'message' => '学生信息删除成功'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 400);
        }
    }

    /**
     * 导出学生数据
     *
     * @param Request $request
     * @return \Symfony\Component\HttpFoundation\BinaryFileResponse|JsonResponse
     */
    public function export(Request $request)
    {
        try {
            // 获取过滤参数
            $filters = $request->only([
                'user_id',
                'student_number',
                'name',
                'gender',
                'grade_class',
                'major',
                'department',
                'status',
                'search'
            ]);
            
            // 获取导出格式，默认为csv
            $format = $request->get('format', 'csv');
            
            if (!in_array($format, ['csv', 'excel'])) {
                return response()->json([
                    'success' => false,
                    'message' => '不支持的导出格式，仅支持csv和excel'
                ], 400);
            }
            
            // 调用服务层导出数据
            $exportResult = $this->studentService->exportStudents($filters, $format);
            
            // 返回文件下载响应
            return response()->download(
                $exportResult['filepath'],
                $exportResult['filename'],
                [
                    'Content-Type' => $format === 'csv' 
                        ? 'text/csv; charset=UTF-8' 
                        : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                ]
            )->deleteFileAfterSend(true);
            
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 400);
        }
    }
}

