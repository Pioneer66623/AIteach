<?php

namespace App\Http\Controllers;

use App\Services\StudentScoreService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class StudentScoreController extends Controller
{
    /**
     * @var StudentScoreService
     */
    protected $studentScoreService;

    /**
     * 构造函数
     *
     * @param StudentScoreService $studentScoreService
     */
    public function __construct(StudentScoreService $studentScoreService)
    {
        $this->studentScoreService = $studentScoreService;
    }

    /**
     * 获取学生成绩列表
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
                'student_id',
                'student_name',
                'exam_name',
                'subject',
                'exam_time_start',
                'exam_time_end',
                'search'
            ]);
            
            // 使用路由参数中的user_id进行过滤
            $filters['user_id'] = $user_id;
            
            $sort = $request->only(['sort_field', 'sort_direction']);
            $perPage = $request->get('per_page', 15);

            $scores = $this->studentScoreService->getAllStudentScores($filters, $sort, $perPage);

            return response()->json([
                'success' => true,
                'data' => $scores,
                'message' => '获取学生成绩列表成功'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 400);
        }
    }

    /**
     * 创建学生成绩记录
     *
     * @param Request $request
     * @return JsonResponse
     */
    public function store(Request $request): JsonResponse
    {
        try {
            // 验证请求数据
            $validatedData = $request->validate([
                'student_id' => 'required|integer|exists:students,id',
                'student_name' => 'nullable|string|max:50',
                'user_id' => 'nullable|integer|exists:users,id',
                'exam_name' => 'required|string|max:255',
                'subject' => 'required|string|max:100',
                'exam_date' => 'required|date',
                'score' => 'nullable|numeric|min:0',
                'total_score' => 'nullable|numeric|min:0',
                'remark' => 'nullable|string',
            ]);

            $studentScore = $this->studentScoreService->createStudentScore($validatedData);

            return response()->json([
                'success' => true,
                'data' => $studentScore,
                'message' => '学生成绩记录创建成功'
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
     * 获取单个学生成绩记录
     *
     * @param int $id
     * @return JsonResponse
     */
    public function show(int $id): JsonResponse
    {
        try {
            $studentScore = $this->studentScoreService->getStudentScoreById($id);

            return response()->json([
                'success' => true,
                'data' => $studentScore,
                'message' => '获取学生成绩记录成功'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 404);
        }
    }

    /**
     * 通过student_id获取学生成绩列表
     *
     * @param int $student_id
     * @param Request $request
     * @return JsonResponse
     */
    public function showByStudentId(int $student_id, Request $request): JsonResponse
    {
        try {
            $filters = $request->only(['subject', 'exam_name']);
            $scores = $this->studentScoreService->getStudentScoresByStudentId($student_id, $filters);

            return response()->json([
                'success' => true,
                'data' => $scores,
                'message' => '获取学生成绩列表成功'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 404);
        }
    }

    /**
     * 更新学生成绩记录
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
                'student_id' => 'sometimes|integer|exists:students,id',
                'student_name' => 'nullable|string|max:50',
                'user_id' => 'nullable|integer|exists:users,id',
                'exam_name' => 'sometimes|string|max:255',
                'subject' => 'sometimes|string|max:100',
                'exam_date' => 'sometimes|date',
                'score' => 'nullable|numeric|min:0',
                'total_score' => 'nullable|numeric|min:0',
                'remark' => 'nullable|string',
            ]);

            $studentScore = $this->studentScoreService->updateStudentScore($id, $validatedData);

            return response()->json([
                'success' => true,
                'data' => $studentScore,
                'message' => '学生成绩记录更新成功'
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
     * 删除学生成绩记录
     *
     * @param int $id
     * @return JsonResponse
     */
    public function destroy(int $id): JsonResponse
    {
        try {
            $this->studentScoreService->deleteStudentScore($id);

            return response()->json([
                'success' => true,
                'message' => '学生成绩记录删除成功'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 400);
        }
    }
}

