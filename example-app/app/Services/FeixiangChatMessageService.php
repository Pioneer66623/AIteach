<?php

namespace App\Services;

use App\Models\FeixiangChatMessage;
use App\Services\FileContentExtractionService;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class FeixiangChatMessageService
{
    /**
     * @var FeixiangApiService
     */
    protected $feixiangApiService;

    /**
     * @var FileContentExtractionService
     */
    protected $fileContentExtractionService;

    /**
     * 构造函数
     *
     * @param FeixiangApiService $feixiangApiService
     * @param FileContentExtractionService $fileContentExtractionService
     */
    public function __construct(FeixiangApiService $feixiangApiService, FileContentExtractionService $fileContentExtractionService)
    {
        $this->feixiangApiService = $feixiangApiService;
        $this->fileContentExtractionService = $fileContentExtractionService;
    }

    /**
     * 创建聊天消息
     */
    public function createMessage(array $data): FeixiangChatMessage
    {
        DB::beginTransaction();
        
        try {
            // 如果没有提供session_id，生成一个
            if (empty($data['session_id'])) {
                $data['session_id'] = $this->generateSessionId();
            }

            // 创建聊天消息
            $message = FeixiangChatMessage::create($data);

            DB::commit();

            Log::info('飞象大模型聊天消息创建成功', [
                'message_id' => $message->id,
                'user_id' => $message->user_id,
                'session_id' => $message->session_id,
                'role' => $message->role
            ]);

            return $message->load('user');

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('飞象大模型聊天消息创建失败', [
                'error' => $e->getMessage(),
                'data' => $data
            ]);
            throw $e;
        }
    }

    /**
     * 获取聊天消息列表
     */
    public function getAllMessages(array $filters = [], array $sort = [], int $perPage = 15)
    {
        try {
            $query = FeixiangChatMessage::with('user');
            
            // 应用过滤器
            if (!empty($filters['user_id'])) {
                $query->where('user_id', $filters['user_id']);
            }
            
            if (!empty($filters['session_id'])) {
                $query->where('session_id', $filters['session_id']);
            }
            
            if (!empty($filters['role'])) {
                $query->where('role', $filters['role']);
            }
            
            if (!empty($filters['status'])) {
                $query->where('status', $filters['status']);
            }
            
            if (!empty($filters['model'])) {
                $query->where('model', $filters['model']);
            }
            
            if (!empty($filters['created_at_from'])) {
                $query->where('created_at', '>=', $filters['created_at_from']);
            }
            
            if (!empty($filters['created_at_to'])) {
                $query->where('created_at', '<=', $filters['created_at_to']);
            }
            
            if (!empty($filters['search'])) {
                $search = $filters['search'];
                $query->where(function($q) use ($search) {
                    $q->where('content', 'like', "%{$search}%")
                      ->orWhere('session_id', 'like', "%{$search}%")
                      ->orWhere('error_message', 'like', "%{$search}%");
                });
            }
            
            // 应用排序
            if (!empty($sort['sort_field']) && !empty($sort['sort_direction'])) {
                $query->orderBy($sort['sort_field'], $sort['sort_direction']);
            } else {
                $query->latest('created_at');
            }
            
            // 分页
            $messages = $query->paginate($perPage);

            Log::info('获取飞象大模型聊天消息列表成功', [
                'total' => $messages->total(),
                'per_page' => $perPage
            ]);

            return $messages;

        } catch (\Exception $e) {
            Log::error('获取飞象大模型聊天消息列表失败', [
                'error' => $e->getMessage(),
                'filters' => $filters
            ]);
            throw $e;
        }
    }

    /**
     * 获取单个聊天消息
     */
    public function getMessageById(int $id): FeixiangChatMessage
    {
        try {
            $message = FeixiangChatMessage::with('user')->find($id);
            
            if (!$message) {
                throw new \Exception('聊天消息不存在');
            }

            Log::info('获取飞象大模型聊天消息成功', [
                'message_id' => $id
            ]);

            return $message;

        } catch (\Exception $e) {
            Log::error('获取飞象大模型聊天消息失败', [
                'message_id' => $id,
                'error' => $e->getMessage()
            ]);
            throw $e;
        }
    }

    /**
     * 获取会话的所有消息
     */
    public function getMessagesBySession(string $sessionId, int $perPage = 50)
    {
        try {
            $messages = FeixiangChatMessage::with('user')
                ->where('session_id', $sessionId)
                ->orderBy('created_at', 'asc')
                ->paginate($perPage);

            Log::info('获取飞象大模型会话消息成功', [
                'session_id' => $sessionId,
                'total' => $messages->total()
            ]);

            return $messages;

        } catch (\Exception $e) {
            Log::error('获取飞象大模型会话消息失败', [
                'session_id' => $sessionId,
                'error' => $e->getMessage()
            ]);
            throw $e;
        }
    }

    /**
     * 更新聊天消息
     */
    public function updateMessage(int $id, array $data): FeixiangChatMessage
    {
        DB::beginTransaction();
        
        try {
            $message = FeixiangChatMessage::find($id);
            
            if (!$message) {
                throw new \Exception('聊天消息不存在');
            }
            
            // 执行更新操作
            $message->update($data);

            DB::commit();

            Log::info('飞象大模型聊天消息更新成功', [
                'message_id' => $id,
                'updated_fields' => array_keys($data)
            ]);

            return $message->load('user');

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('飞象大模型聊天消息更新失败', [
                'message_id' => $id,
                'error' => $e->getMessage(),
                'data' => $data
            ]);
            throw $e;
        }
    }

    /**
     * 删除聊天消息
     */
    public function deleteMessage(int $id): bool
    {
        DB::beginTransaction();
        
        try {
            $message = FeixiangChatMessage::find($id);
            
            if (!$message) {
                throw new \Exception('聊天消息不存在');
            }
            
            // 执行删除
            $deleted = $message->delete();

            DB::commit();

            Log::info('飞象大模型聊天消息删除成功', [
                'message_id' => $id
            ]);

            return $deleted;

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('飞象大模型聊天消息删除失败', [
                'message_id' => $id,
                'error' => $e->getMessage()
            ]);
            throw $e;
        }
    }

    /**
     * 删除会话的所有消息
     */
    public function deleteMessagesBySession(string $sessionId): int
    {
        DB::beginTransaction();
        
        try {
            $deletedCount = FeixiangChatMessage::where('session_id', $sessionId)->delete();

            DB::commit();

            Log::info('删除飞象大模型会话消息成功', [
                'session_id' => $sessionId,
                'deleted_count' => $deletedCount
            ]);

            return $deletedCount;

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('删除飞象大模型会话消息失败', [
                'session_id' => $sessionId,
                'error' => $e->getMessage()
            ]);
            throw $e;
        }
    }

    /**
     * 更新消息状态
     */
    public function updateMessageStatus(int $id, string $status, ?string $errorMessage = null, ?string $errorCode = null): FeixiangChatMessage
    {
        DB::beginTransaction();
        
        try {
            $message = FeixiangChatMessage::find($id);
            
            if (!$message) {
                throw new \Exception('聊天消息不存在');
            }
            
            // 保存旧状态
            $oldStatus = $message->status;
            
            // 更新状态
            $updateData = ['status' => $status];
            if ($errorMessage !== null) {
                $updateData['error_message'] = $errorMessage;
            }
            if ($errorCode !== null) {
                $updateData['error_code'] = $errorCode;
            }
            
            $message->update($updateData);

            DB::commit();

            Log::info('飞象大模型聊天消息状态更新成功', [
                'message_id' => $id,
                'old_status' => $oldStatus,
                'new_status' => $status
            ]);

            return $message->load('user');

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('飞象大模型聊天消息状态更新失败', [
                'message_id' => $id,
                'status' => $status,
                'error' => $e->getMessage()
            ]);
            throw $e;
        }
    }

    /**
     * 发送消息并获取AI回复（完整的AI交互流程）
     *
     * @param int $userId 用户ID
     * @param string $content 用户消息内容
     * @param string|null $sessionId 会话ID，如果为空则创建新会话
     * @param array $options API调用选项（temperature, max_tokens, model等）
     * @param int|null $fileId 文件ID，如果提供则提取文件内容并附加到消息中
     * @return array 返回用户消息和AI回复
     * @throws \Exception
     */
    public function sendMessage(int $userId, string $content, ?string $sessionId = null, array $options = [], ?int $fileId = null): array
    {
        DB::beginTransaction();
        
        try {
            // 如果没有提供session_id，生成一个
            if (empty($sessionId)) {
                $sessionId = $this->generateSessionId();
            }

            // 如果提供了文件ID，提取文件内容并附加到消息中
            $finalContent = $content;
            if (!empty($fileId)) {
                try {
                    $fileContent = $this->fileContentExtractionService->extractContent($fileId);
                    
                    // 将文件内容附加到用户消息中
                    $finalContent = $content . "\n\n【文件内容】\n" . $fileContent;
                    
                    Log::info('文件内容提取成功', [
                        'file_id' => $fileId,
                        'content_length' => strlen($fileContent)
                    ]);
                } catch (\Exception $e) {
                    Log::warning('文件内容提取失败，继续使用原始消息', [
                        'file_id' => $fileId,
                        'error' => $e->getMessage()
                    ]);
                    // 如果文件提取失败，在消息中提示用户
                    $errorMessage = $e->getMessage();
                    $suggestion = $this->getFileExtractionSuggestion($errorMessage);
                    $finalContent = $content . "\n\n【注意】文件内容提取失败: " . $errorMessage;
                    if ($suggestion) {
                        $finalContent .= "\n\n" . $suggestion;
                    }
                }
            }

            // 1. 保存用户消息
            $userMessage = FeixiangChatMessage::create([
                'user_id' => $userId,
                'session_id' => $sessionId,
                'role' => 'user',
                'content' => $finalContent,
                'status' => 'pending',
                'model' => $options['model'] ?? env('FEIXIANG_MODEL', 'feixiang-teacher-agent'),
                'temperature' => $options['temperature'] ?? 0.7,
                'max_tokens' => $options['max_tokens'] ?? null,
                'system_prompt' => $options['system_prompt'] ?? null,
            ]);

            // 2. 获取会话历史消息（用于构建上下文）
            $historyMessages = FeixiangChatMessage::where('session_id', $sessionId)
                ->where('id', '<', $userMessage->id)
                ->orderBy('created_at', 'asc')
                ->get();

            // 3. 构建消息历史（包含系统提示词）
            $messages = [];
            
            // 获取当前时间信息
            $currentTime = now()->format('Y年m月d日 H:i:s');
            $currentDate = now()->format('Y-m-d');
            $currentWeekday = now()->locale('zh_CN')->dayName;
            
            // 构建系统提示词（始终包含当前时间信息）
            $systemPrompt = '';
            
            // 如果用户提供了系统提示词，先添加用户的自定义提示词
            if (!empty($options['system_prompt'])) {
                $systemPrompt = $options['system_prompt'] . "\n\n";
            }
            
            // 自动添加当前时间信息（无论是否有自定义提示词）
            $systemPrompt .= "【当前时间信息】今天是{$currentDate}（{$currentWeekday}），当前时间是{$currentTime}。在回复用户时，如果需要涉及时间、日期或星期几等问题，请直接使用这个当前时间信息进行回答。\n\n";
            
            // 添加位置信息（如果提供）
            if (!empty($options['location'])) {
                $systemPrompt .= "【用户位置信息】用户所在位置：{$options['location']}。当用户询问天气、地理位置相关问题时，请基于此位置信息进行回答。如果无法获取实时天气数据，可以提供该地区当前季节的一般天气特点和建议。";
            } else {
                // 如果没有提供位置信息，提示AI如何处理天气问题
                $systemPrompt .= "【天气查询提示】当用户询问天气时：1) 如果用户的问题中提到了具体城市或地区，请基于该位置回答；2) 如果用户的问题中没有明确提到位置，可以基于对话上下文推测，或提供一般性的天气建议；3) 如果确实需要位置信息才能准确回答，可以友好地询问用户所在的城市或地区。即使无法获取实时天气数据，也可以根据当前日期和季节提供该地区的一般天气特点和建议。";
            }
            
            // 添加系统提示词到消息开头
            $messages[] = [
                'role' => 'system',
                'content' => $systemPrompt
            ];
            
            // 添加历史消息（最多保留最近20条，避免token超限）
            $recentHistory = $historyMessages->slice(-20);
            foreach ($recentHistory as $msg) {
                $messages[] = [
                    'role' => $msg->role,
                    'content' => $msg->content
                ];
            }
            
            // 添加当前用户消息
            $messages[] = [
                'role' => 'user',
                'content' => $finalContent
            ];

            // 4. 调用飞象大模型API
            $apiResponse = $this->feixiangApiService->sendMessage($messages, $options);

            // 5. 更新用户消息状态和请求数据
            $userMessage->update([
                'status' => 'success',
                'request_data' => [
                    'messages' => $messages,
                    'options' => $options
                ],
                'response_time' => $apiResponse['response_time'] ?? null,
            ]);

            // 6. 保存AI回复
            $aiMessage = FeixiangChatMessage::create([
                'user_id' => $userId,
                'session_id' => $sessionId,
                'role' => 'assistant',
                'content' => $apiResponse['content'],
                'status' => 'success',
                'model' => $options['model'] ?? env('FEIXIANG_MODEL', 'feixiang-teacher-agent'),
                'model_version' => $apiResponse['raw_response']['model'] ?? null,
                'input_tokens' => $apiResponse['usage']['input_tokens'] ?? 0,
                'output_tokens' => $apiResponse['usage']['output_tokens'] ?? 0,
                'total_tokens' => $apiResponse['usage']['total_tokens'] ?? 0,
                'request_data' => [
                    'messages' => $messages,
                    'options' => $options
                ],
                'response_data' => $apiResponse['raw_response'],
                'response_time' => $apiResponse['response_time'] ?? null,
                'temperature' => $options['temperature'] ?? 0.7,
                'max_tokens' => $options['max_tokens'] ?? null,
            ]);

            DB::commit();

            Log::info('飞象大模型AI交互完成', [
                'user_id' => $userId,
                'session_id' => $sessionId,
                'user_message_id' => $userMessage->id,
                'ai_message_id' => $aiMessage->id,
                'input_tokens' => $aiMessage->input_tokens,
                'output_tokens' => $aiMessage->output_tokens,
            ]);

            return [
                'user_message' => $userMessage->load('user'),
                'ai_message' => $aiMessage->load('user'),
                'session_id' => $sessionId,
            ];

        } catch (\Exception $e) {
            DB::rollBack();
            
            // 如果用户消息已创建，更新其状态为失败
            if (isset($userMessage)) {
                $userMessage->update([
                    'status' => 'failed',
                    'error_message' => $e->getMessage(),
                    'error_code' => 'API_CALL_FAILED',
                ]);
            }

            Log::error('飞象大模型AI交互失败', [
                'user_id' => $userId,
                'session_id' => $sessionId ?? null,
                'error' => $e->getMessage(),
            ]);

            throw $e;
        }
    }

    /**
     * 生成会话ID
     */
    private function generateSessionId(): string
    {
        return 'feixiang_session_' . time() . '_' . uniqid();
    }

    /**
     * 根据错误信息获取文件提取建议
     *
     * @param string $errorMessage
     * @return string|null
     */
    private function getFileExtractionSuggestion(string $errorMessage): ?string
    {
        if (strpos($errorMessage, 'phpoffice/phpword') !== false) {
            return "【建议】DOCX文件解析需要安装 phpoffice/phpword 库。系统管理员可以运行以下命令安装：\ncomposer require phpoffice/phpword\n\n或者，您可以：\n1. 将DOCX文件转换为TXT或PDF格式后重新上传\n2. 将文件内容复制粘贴到聊天框中\n3. 将文件截图后上传图片";
        }
        
        if (strpos($errorMessage, 'smalot/pdfparser') !== false) {
            return "【建议】PDF文件解析需要安装 smalot/pdfparser 库。系统管理员可以运行以下命令安装：\ncomposer require smalot/pdfparser\n\n或者，您可以：\n1. 将PDF文件转换为TXT格式后重新上传\n2. 将文件内容复制粘贴到聊天框中\n3. 将文件截图后上传图片";
        }
        
        return null;
    }
}

