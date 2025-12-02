<?php

namespace App\Http\Controllers;

use App\Services\ExamService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ExamController extends Controller
{
    /**
     * @var ExamService
     */
    protected $examService;

    /**
     * 构造函数
     *
     * @param ExamService $examService
     */
    public function __construct(ExamService $examService)
    {
        $this->examService = $examService;
    }

    /**
     * 获取考试信息列表（通过user_id）
     *
     * @param int $user_id
     * @param Request $request
     * @return JsonResponse
     */
    public function index(int $user_id, Request $request): JsonResponse
    {
        try {
            // 使用user_id过滤
            $filters = ['user_id' => $user_id];
            
            // 获取其他过滤和排序参数
            $additionalFilters = $request->only([
                'course_schedule_id',
                'student_number',
                'exam_title',
                'exam_type',
                'subject',
                'grade_class',
                'difficulty_level',
                'status',
                'result',
                'exam_date_from',
                'exam_date_to',
                'search'
            ]);
            $filters = array_merge($filters, array_filter($additionalFilters));
            
            $sort = $request->only(['sort_field', 'sort_direction']);
            $perPage = $request->get('per_page', 15);

            $exams = $this->examService->getAllExams($filters, $sort, $perPage);

            return response()->json([
                'success' => true,
                'data' => $exams,
                'message' => '获取考试信息列表成功'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 400);
        }
    }

    /**
     * 创建考试信息
     *
     * @param Request $request
     * @param int $user_id
     * @return JsonResponse
     */
    public function store(Request $request, int $user_id): JsonResponse
    {
        try {
            // 验证请求数据
            $validatedData = $request->validate([
                'course_schedule_id' => 'nullable|integer',
                'student_number' => 'nullable|integer|exists:students,id',
                'exam_title' => 'required|string|max:255',
                'exam_type' => 'nullable|string|max:50',
                'subject' => 'required|string|max:100',
                'grade_class' => 'required|string|max:50',
                'difficulty_level' => 'required|string|max:50',
                'exam_date' => 'nullable|date',
                'duration' => 'required|integer|min:1',
                'start_time' => 'nullable|date',
                'end_time' => 'nullable|date',
                'exam_location' => 'nullable|string|max:255',
                'exam_mode' => 'nullable|string|in:online,offline,hybrid',
                'exam_url' => 'nullable|string|max:500',
                'total_score' => 'required|integer|min:0',
                'passing_score' => 'nullable|numeric|min:0',
                'student_score' => 'nullable|numeric|min:0',
                'result' => 'nullable|string|in:pass,fail,pending,absent',
                'status' => 'nullable|string|in:scheduled,in_progress,completed,cancelled,postponed',
                'description' => 'nullable|string',
                'notes' => 'nullable|string',
                'exam_content' => 'nullable|string',
                'invigilator' => 'nullable|string|max:100',
            ]);

            // 将路由参数中的 user_id 添加到验证数据中
            $validatedData['user_id'] = $user_id;

            $exam = $this->examService->createExam($validatedData);

            return response()->json([
                'success' => true,
                'data' => $exam,
                'message' => '考试信息创建成功'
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
     * 获取单个考试信息（通过id）
     *
     * @param int $id
     * @return JsonResponse
     */
    public function show(int $id): JsonResponse
    {
        try {
            $exam = $this->examService->getExamById($id);

            return response()->json([
                'success' => true,
                'data' => $exam,
                'message' => '获取考试信息成功'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 404);
        }
    }

    /**
     * 更新考试信息（通过id）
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
                'course_schedule_id' => 'nullable|integer',
                'student_number' => 'nullable|integer|exists:students,id',
                'exam_title' => 'sometimes|string|max:255',
                'exam_type' => 'nullable|string|in:midterm,final,quiz,assignment,practice,other',
                'subject' => 'sometimes|string|max:100',
                'grade_class' => 'nullable|string|max:50',
                'difficulty_level' => 'nullable|string|max:50',
                'exam_date' => 'nullable|date',
                'duration' => 'sometimes|integer|min:1',
                'start_time' => 'nullable|date',
                'end_time' => 'nullable|date',
                'exam_location' => 'nullable|string|max:255',
                'exam_mode' => 'nullable|string|in:online,offline,hybrid',
                'exam_url' => 'nullable|string|max:500',
                'total_score' => 'sometimes|numeric|min:0',
                'passing_score' => 'nullable|numeric|min:0',
                'student_score' => 'nullable|numeric|min:0',
                'result' => 'nullable|string|in:pass,fail,pending,absent',
                'status' => 'sometimes|string|in:scheduled,in_progress,completed,cancelled,postponed',
                'description' => 'nullable|string',
                'notes' => 'nullable|string',
                'exam_content' => 'nullable|string',
                'invigilator' => 'nullable|string|max:100',
            ]);

            $exam = $this->examService->updateExam($id, $validatedData);

            return response()->json([
                'success' => true,
                'data' => $exam,
                'message' => '考试信息更新成功'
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
     * 删除考试信息（通过id）
     *
     * @param int $id
     * @return JsonResponse
     */
    public function destroy(int $id): JsonResponse
    {
        try {
            $this->examService->deleteExam($id);

            return response()->json([
                'success' => true,
                'message' => '考试信息删除成功'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 400);
        }
    }

    /**
     * 更新考试状态（通过id）
     *
     * @param Request $request
     * @param int $id
     * @return JsonResponse
     */
    public function updateStatus(Request $request, int $id): JsonResponse
    {
        try {
            // 验证请求数据，只验证status字段
            $validatedData = $request->validate([
                'status' => 'required|string|in:scheduled,in_progress,completed,cancelled,postponed',
            ]);

            $exam = $this->examService->updateExamStatus($id, $validatedData['status']);

            return response()->json([
                'success' => true,
                'data' => $exam,
                'message' => '考试状态更新成功'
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
}

