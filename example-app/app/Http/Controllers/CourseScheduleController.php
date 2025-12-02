<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreCourseScheduleRequest;
use App\Http\Requests\UpdateCourseScheduleRequest;
use App\Services\CourseScheduleService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CourseScheduleController extends Controller
{
    /**
     * @var CourseScheduleService
     */
    protected $courseScheduleService;

    /**
     * 构造函数
     *
     * @param CourseScheduleService $courseScheduleService
     */
    public function __construct(CourseScheduleService $courseScheduleService)
    {
        $this->courseScheduleService = $courseScheduleService;
    }

    // /**
    //  * 获取课程安排列表
    //  *
    //  * @param Request $request
    //  * @return JsonResponse
    //  */
    // public function index(Request $request): JsonResponse
    // {
    //     try {
    //         // 获取过滤和排序参数
    //         $filters = $request->only(['user_id', 'username', 'title', 'grade', 'subject', 'difficulty_level', 'search']);
    //         $sort = $request->only(['sort_field', 'sort_direction']);
    //         $perPage = $request->get('per_page', 15);

    //         $courseSchedules = $this->courseScheduleService->getAllCourseSchedules($filters, $sort, $perPage);

    //         return response()->json([
    //             'success' => true,
    //             'data' => $courseSchedules,
    //             'message' => '获取课程安排列表成功'
    //         ]);
    //     } catch (\Exception $e) {
    //         return response()->json([
    //             'success' => false,
    //             'message' => $e->getMessage()
    //         ], 400);
    //     }
    // }

    /**
     * 通过user_id获取课程安排列表
     *
     * @param int $user_id
     * @param Request $request
     * @return JsonResponse
     */
    public function index(int $user_id, Request $request): JsonResponse
    {
        try {
            // 获取排序和分页参数
            $sort = $request->only(['sort_field', 'sort_direction']);
            $perPage = $request->get('per_page', 15);

            // 使用user_id过滤
            $filters = ['user_id' => $user_id];
            
            // 如果请求中有其他过滤条件，也可以添加
            $additionalFilters = $request->only(['title', 'grade', 'subject', 'difficulty_level', 'search']);
            $filters = array_merge($filters, array_filter($additionalFilters));

            $courseSchedules = $this->courseScheduleService->getAllCourseSchedules($filters, $sort, $perPage);

            return response()->json([
                'success' => true,
                'data' => $courseSchedules,
                'message' => '获取课程安排列表成功'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 400);
        }
    }

    /**
     * 创建课程安排
     *
     * @param Request $request
     * @return JsonResponse
     */
    public function store(Request $request): JsonResponse
    {
        try {
            // 验证请求数据
            // 验证请求数据，确保字段格式正确且符合业务规则
            $validatedData = $request->validate([
                'user_id' => 'nullable|integer', // 关联用户ID，不再强制要求存在于users表中
                'username' => 'required_with:user_id|string|max:50', // 当提供user_id时，username必填
                'title' => 'required|string|max:255', // 课程标题，必填，字符串，最大255字符
                'grade' => 'required|string|max:50', // 年级，必填，字符串，最大50字符
                'subject' => 'required|string|max:50', // 学科，必填，字符串，最大50字符
                'difficulty_level' => 'required|string|max:50', // 难度级别，必填，字符串，最大12字符
                'duration' => 'required|integer|min:1', // 课程时长（分钟），必填，正整数
                'description' => 'nullable|string' // 课程描述，可选，字符串
            ]);

            $courseSchedule = $this->courseScheduleService->createCourseSchedule($validatedData);

            return response()->json([
                'success' => true,
                'data' => $courseSchedule,
                'message' => '课程安排创建成功'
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
     * 获取单个课程安排（通过user_id）
     *
     * @param int $user_id
     * @return JsonResponse
     */
    public function show(int $user_id): JsonResponse
    {
        try {
            // 使用user_id查找课程安排
            $courseSchedule = $this->courseScheduleService->getCourseSchedulesByUserId($user_id);

            return response()->json([
                'success' => true,
                'data' => $courseSchedule,
                'message' => '获取课程安排成功'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 404);
        }
    }

    /**
     * 更新课程安排（通过user_id）
     *
     * @param Request $request
     * @param int $user_id
     * @return JsonResponse
     */
    public function update(Request $request, int $user_id): JsonResponse
    {
        try {
            // 验证请求数据，包含id字段
            // difficulty_level 支持中文和英文值，不做转换，保持原值
            $validatedData = $request->validate([
                'id' => 'required|integer|exists:course_schedules,id',
                'username' => 'sometimes|string|max:50',
                'title' => 'sometimes|string|max:255',
                'grade' => 'sometimes|string|max:50',
                'subject' => 'sometimes|string|max:50',
                'difficulty_level' => 'sometimes|string|max:12',
                'duration' => 'sometimes|integer|min:1',
                'description' => 'nullable|string'
            ]);

            // 验证该课程安排是否属于指定的user_id（安全检查）
            $courseScheduleId = $validatedData['id'];
            $courseSchedule = \App\Models\CourseSchedule::find($courseScheduleId);
            if (!$courseSchedule) {
                return response()->json([
                    'success' => false,
                    'message' => '课程安排不存在'
                ], 404);
            }
            if ($courseSchedule->user_id != $user_id) {
                return response()->json([
                    'success' => false,
                    'message' => '该课程安排不属于指定的用户'
                ], 403);
            }

            // 移除id字段，因为不需要更新id
            unset($validatedData['id']);

            // 根据id更新特定的课程安排
            $courseSchedule = $this->courseScheduleService->updateCourseSchedule($courseScheduleId, $validatedData);

            return response()->json([
                'success' => true,
                'data' => $courseSchedule,
                'message' => '课程安排更新成功'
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
     * 删除课程安排（通过id）
     *
     * @param int $id
     * @return JsonResponse
     */
    public function destroy(int $id): JsonResponse
    {
        try {
            $this->courseScheduleService->deleteCourseSchedule($id);

            return response()->json([
                'success' => true,
                'message' => '课程安排删除成功'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 400);
        }
    }
}