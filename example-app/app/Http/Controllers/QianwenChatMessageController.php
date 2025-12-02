<?php

namespace App\Http\Controllers;

use App\Services\QianwenChatMessageService;
use App\Services\PptGenerationService;
use App\Services\QianwenApiService;
use App\Services\WpsApiService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class QianwenChatMessageController extends Controller
{
    /**
     * @var QianwenChatMessageService
     */
    protected $chatMessageService;

    /**
     * @var PptGenerationService
     */
    protected $pptGenerationService;

    /**
     * 构造函数
     *
     * @param QianwenChatMessageService $chatMessageService
     */
    public function __construct(QianwenChatMessageService $chatMessageService)
    {
        $this->chatMessageService = $chatMessageService;
    }

    /**
     * 获取PPT生成服务实例
     *
     * @return PptGenerationService
     */
    protected function getPptGenerationService(): PptGenerationService
    {
        if (!$this->pptGenerationService) {
            $qianwenService = new QianwenApiService();
            $wpsService = new WpsApiService();
            $this->pptGenerationService = new PptGenerationService($qianwenService, $wpsService);
        }
        return $this->pptGenerationService;
    }

    /**
     * 获取聊天消息列表（通过user_id）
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
                'session_id',
                'role',
                'status',
                'model',
                'created_at_from',
                'created_at_to',
                'search'
            ]);
            $filters = array_merge($filters, array_filter($additionalFilters));
            
            $sort = $request->only(['sort_field', 'sort_direction']);
            $perPage = $request->get('per_page', 15);

            $messages = $this->chatMessageService->getAllMessages($filters, $sort, $perPage);

            return response()->json([
                'success' => true,
                'data' => $messages,
                'message' => '获取聊天消息列表成功'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 400);
        }
    }

    /**
     * 创建聊天消息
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
                'session_id' => 'nullable|string|max:100',
                'role' => 'required|string|in:user,assistant,system',
                'content' => 'required|string',
                'model' => 'nullable|string|max:100',
                'model_version' => 'nullable|string|max:50',
                'input_tokens' => 'nullable|integer|min:0',
                'output_tokens' => 'nullable|integer|min:0',
                'total_tokens' => 'nullable|integer|min:0',
                'request_data' => 'nullable|string',
                'response_data' => 'nullable|string',
                'response_time' => 'nullable|integer|min:0',
                'status' => 'nullable|string|in:pending,success,failed',
                'error_message' => 'nullable|string',
                'error_code' => 'nullable|string|max:50',
                'temperature' => 'nullable|numeric|min:0|max:2',
                'max_tokens' => 'nullable|integer|min:1',
                'system_prompt' => 'nullable|string',
            ]);

            // 将路由参数中的 user_id 添加到验证数据中
            $validatedData['user_id'] = $user_id;

            // 处理JSON字段
            if (isset($validatedData['request_data']) && is_string($validatedData['request_data'])) {
                $validatedData['request_data'] = json_decode($validatedData['request_data'], true);
            }
            if (isset($validatedData['response_data']) && is_string($validatedData['response_data'])) {
                $validatedData['response_data'] = json_decode($validatedData['response_data'], true);
            }

            $message = $this->chatMessageService->createMessage($validatedData);

            return response()->json([
                'success' => true,
                'data' => $message,
                'message' => '聊天消息创建成功'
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
     * 获取单个聊天消息（通过id）
     *
     * @param int $id
     * @return JsonResponse
     */
    public function show(int $id): JsonResponse
    {
        try {
            $message = $this->chatMessageService->getMessageById($id);

            return response()->json([
                'success' => true,
                'data' => $message,
                'message' => '获取聊天消息成功'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 404);
        }
    }

    /**
     * 更新聊天消息（通过id）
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
                'session_id' => 'sometimes|string|max:100',
                'role' => 'sometimes|string|in:user,assistant,system',
                'content' => 'sometimes|string',
                'model' => 'nullable|string|max:100',
                'model_version' => 'nullable|string|max:50',
                'input_tokens' => 'nullable|integer|min:0',
                'output_tokens' => 'nullable|integer|min:0',
                'total_tokens' => 'nullable|integer|min:0',
                'request_data' => 'nullable|string',
                'response_data' => 'nullable|string',
                'response_time' => 'nullable|integer|min:0',
                'status' => 'sometimes|string|in:pending,success,failed',
                'error_message' => 'nullable|string',
                'error_code' => 'nullable|string|max:50',
                'temperature' => 'nullable|numeric|min:0|max:2',
                'max_tokens' => 'nullable|integer|min:1',
                'system_prompt' => 'nullable|string',
            ]);

            // 处理JSON字段
            if (isset($validatedData['request_data']) && is_string($validatedData['request_data'])) {
                $validatedData['request_data'] = json_decode($validatedData['request_data'], true);
            }
            if (isset($validatedData['response_data']) && is_string($validatedData['response_data'])) {
                $validatedData['response_data'] = json_decode($validatedData['response_data'], true);
            }

            $message = $this->chatMessageService->updateMessage($id, $validatedData);

            return response()->json([
                'success' => true,
                'data' => $message,
                'message' => '聊天消息更新成功'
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
     * 删除聊天消息（通过id）
     *
     * @param int $id
     * @return JsonResponse
     */
    public function destroy(int $id): JsonResponse
    {
        try {
            $this->chatMessageService->deleteMessage($id);

            return response()->json([
                'success' => true,
                'message' => '聊天消息删除成功'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 400);
        }
    }

    /**
     * 获取会话的所有消息
     *
     * @param string $session_id
     * @param Request $request
     * @return JsonResponse
     */
    public function getMessagesBySession(string $session_id, Request $request): JsonResponse
    {
        try {
            $perPage = $request->get('per_page', 50);
            $messages = $this->chatMessageService->getMessagesBySession($session_id, $perPage);

            return response()->json([
                'success' => true,
                'data' => $messages,
                'message' => '获取会话消息成功'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 400);
        }
    }

    /**
     * 删除会话的所有消息
     *
     * @param string $session_id
     * @return JsonResponse
     */
    public function deleteMessagesBySession(string $session_id): JsonResponse
    {
        try {
            $deletedCount = $this->chatMessageService->deleteMessagesBySession($session_id);

            return response()->json([
                'success' => true,
                'data' => ['deleted_count' => $deletedCount],
                'message' => '删除会话消息成功'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 400);
        }
    }

    /**
     * 更新消息状态（通过id）
     *
     * @param Request $request
     * @param int $id
     * @return JsonResponse
     */
    public function updateStatus(Request $request, int $id): JsonResponse
    {
        try {
            // 验证请求数据
            $validatedData = $request->validate([
                'status' => 'required|string|in:pending,success,failed',
                'error_message' => 'nullable|string',
                'error_code' => 'nullable|string|max:50',
            ]);

            $message = $this->chatMessageService->updateMessageStatus(
                $id,
                $validatedData['status'],
                $validatedData['error_message'] ?? null,
                $validatedData['error_code'] ?? null
            );

            return response()->json([
                'success' => true,
                'data' => $message,
                'message' => '消息状态更新成功'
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
     * 发送消息并获取AI回复（实际AI交互接口）
     *
     * @param Request $request
     * @param int $user_id
     * @return JsonResponse
     */
    public function chat(Request $request, int $user_id): JsonResponse
    {
        try {
            // 验证请求数据
            $validatedData = $request->validate([
                'content' => 'required|string|max:5000',
                'file_id' => 'nullable|integer|exists:file_uploads,file_id', // 支持文件ID参数，检查file_id字段
                'session_id' => 'nullable|string|max:100',
                'model' => 'nullable|string|max:100',
                'temperature' => 'nullable|numeric|min:0|max:2',
                'max_tokens' => 'nullable|integer|min:1|max:2000',
                'system_prompt' => 'nullable|string|max:2000', // 增加系统提示词长度限制
                'top_p' => 'nullable|numeric|min:0|max:1',
                'top_k' => 'nullable|integer|min:1',
                'repetition_penalty' => 'nullable|numeric|min:0|max:2',
                'location' => 'nullable|string|max:200', // 用户位置信息（城市或地区）
            ]);

            // 构建API选项
            $options = [];
            if (isset($validatedData['model'])) {
                $options['model'] = $validatedData['model'];
            }
            if (isset($validatedData['temperature'])) {
                $options['temperature'] = $validatedData['temperature'];
            }
            if (isset($validatedData['max_tokens'])) {
                $options['max_tokens'] = $validatedData['max_tokens'];
            }
            if (isset($validatedData['system_prompt'])) {
                $options['system_prompt'] = $validatedData['system_prompt'];
            }
            if (isset($validatedData['top_p'])) {
                $options['top_p'] = $validatedData['top_p'];
            }
            if (isset($validatedData['top_k'])) {
                $options['top_k'] = $validatedData['top_k'];
            }
            if (isset($validatedData['repetition_penalty'])) {
                $options['repetition_penalty'] = $validatedData['repetition_penalty'];
            }
            if (isset($validatedData['location'])) {
                $options['location'] = $validatedData['location'];
            }

            // 调用服务层发送消息并获取AI回复
            $result = $this->chatMessageService->sendMessage(
                $user_id,
                $validatedData['content'],
                $validatedData['session_id'] ?? null,
                $options,
                $validatedData['file_id'] ?? null // 传递文件ID
            );

            return response()->json([
                'success' => true,
                'data' => [
                    'session_id' => $result['session_id'],
                    'user_message' => $result['user_message'],
                    'ai_message' => $result['ai_message'],
                ],
                'message' => 'AI回复成功'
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
     * 从AI回复的content生成PPT
     *
     * @param Request $request
     * @param int $user_id
     * @return JsonResponse
     */
    public function generatePpt(Request $request, int $user_id): JsonResponse
    {
        try {
            // 验证请求数据
            $validatedData = $request->validate([
                'content' => 'required|string|max:10000', // AI回复的内容
                'slide_count' => 'nullable|integer|min:3|max:50', // 幻灯片数量（可选）
                'file_name' => 'nullable|string|max:100', // 文件名（可选）
                'download_local' => 'nullable|boolean', // 是否下载到本地（可选）
            ]);

            // 获取PPT生成服务
            $pptService = $this->getPptGenerationService();

            // 生成PPT
            $result = $pptService->generatePptFromContent(
                $validatedData['content'],
                $validatedData['slide_count'] ?? null,
                [
                    'file_name' => $validatedData['file_name'] ?? null,
                    'download_local' => $validatedData['download_local'] ?? false,
                ]
            );

            return response()->json([
                'success' => true,
                'data' => $result,
                'message' => 'PPT生成成功'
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
                'message' => 'PPT生成失败：' . $e->getMessage()
            ], 400);
        }
    }
}
