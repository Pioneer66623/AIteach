<?php

namespace App\Services;

use GuzzleHttp\Client;
use Illuminate\Support\Facades\Log;

class QianwenApiService
{
    protected $client;
    protected $apiKey;
    protected $apiUrl;
    protected $model;

    public function __construct()
    {
        $this->client = new Client([
            'timeout' => 60.0,
            'verify' => false, // 如果需要可以设置为true
        ]);
        $this->apiKey = env('QIANWEN_API_KEY', '');
        $this->apiUrl = env('QIANWEN_API_URL', 'https://dashscope.aliyuncs.com/api/v1/services/aigc/text-generation/generation');
        $this->model = env('QIANWEN_MODEL', 'qwen-turbo');
    }

    /**
     * 发送消息到千问API
     *
     * @param array $messages 消息数组，格式：[['role' => 'user', 'content' => '...'], ...]
     * @param array $options 可选参数：temperature, max_tokens, system_prompt等
     * @return array
     * @throws \Exception
     */
    public function sendMessage(array $messages, array $options = []): array
    {
        if (empty($this->apiKey)) {
            throw new \Exception('千问API密钥未配置，请在.env文件中设置QIANWEN_API_KEY');
        }

        $startTime = microtime(true);

        try {
            // 构建请求体
            $requestBody = [
                'model' => $options['model'] ?? $this->model,
                'input' => [
                    'messages' => $messages
                ]
            ];

            // 构建parameters对象（只在有参数时添加）
            $parameters = [];
            if (isset($options['temperature'])) {
                $parameters['temperature'] = (float)$options['temperature'];
            }
            if (isset($options['max_tokens'])) {
                $parameters['max_tokens'] = (int)$options['max_tokens'];
            }
            if (isset($options['top_p'])) {
                $parameters['top_p'] = (float)$options['top_p'];
            }
            if (isset($options['top_k'])) {
                $parameters['top_k'] = (int)$options['top_k'];
            }
            if (isset($options['repetition_penalty'])) {
                $parameters['repetition_penalty'] = (float)$options['repetition_penalty'];
            }
            
            // 只有当parameters不为空时才添加到请求体
            if (!empty($parameters)) {
                $requestBody['parameters'] = $parameters;
            }
            
            // 记录请求日志用于调试
            Log::debug('千问API请求', [
                'url' => $this->apiUrl,
                'request_body' => $requestBody,
            ]);

            // 发送请求
            $response = $this->client->post($this->apiUrl, [
                'headers' => [
                    'Authorization' => 'Bearer ' . $this->apiKey,
                    'Content-Type' => 'application/json',
                ],
                'json' => $requestBody,
            ]);

            $responseTime = (int)((microtime(true) - $startTime) * 1000);
            $responseBody = json_decode($response->getBody()->getContents(), true);

            // 检查响应状态
            if ($response->getStatusCode() !== 200) {
                throw new \Exception('千问API请求失败，状态码：' . $response->getStatusCode());
            }

            // 记录响应日志用于调试
            Log::debug('千问API响应', [
                'status_code' => $response->getStatusCode(),
                'response_body' => $responseBody,
                'response_body_json' => json_encode($responseBody, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT),
            ]);

            // 检查API返回的错误
            if (isset($responseBody['code']) && $responseBody['code'] !== null && $responseBody['code'] !== 'Success') {
                $errorMessage = $responseBody['message'] ?? ($responseBody['error'] ?? '未知错误');
                $errorCode = $responseBody['code'] ?? 'UNKNOWN_ERROR';
                throw new \Exception("千问API错误：{$errorMessage} (错误码: {$errorCode})");
            }

            // 解析响应数据 - 支持多种可能的响应格式
            $content = '';
            $usage = [];
            $requestId = '';

            // 尝试多种响应格式
            if (isset($responseBody['output']['choices'][0]['message']['content'])) {
                // 标准格式：output.choices[0].message.content
                $content = $responseBody['output']['choices'][0]['message']['content'];
                $usage = $responseBody['usage'] ?? [];
                $requestId = $responseBody['request_id'] ?? '';
            } elseif (isset($responseBody['output']['text'])) {
                // 可能的格式：output.text
                $content = $responseBody['output']['text'];
                $usage = $responseBody['usage'] ?? [];
                $requestId = $responseBody['request_id'] ?? '';
            } elseif (isset($responseBody['choices'][0]['message']['content'])) {
                // 可能的格式：choices[0].message.content
                $content = $responseBody['choices'][0]['message']['content'];
                $usage = $responseBody['usage'] ?? [];
                $requestId = $responseBody['request_id'] ?? '';
            } elseif (isset($responseBody['result']['output']['text'])) {
                // 可能的格式：result.output.text
                $content = $responseBody['result']['output']['text'];
                $usage = $responseBody['usage'] ?? [];
                $requestId = $responseBody['request_id'] ?? '';
            } else {
                // 如果都找不到，记录完整响应并抛出异常
                Log::error('千问API响应格式异常，无法解析内容', [
                    'response_body' => $responseBody,
                    'response_body_json' => json_encode($responseBody, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT),
                    'available_keys' => array_keys($responseBody),
                ]);
                throw new \Exception('千问API响应格式异常，无法解析响应内容。响应结构：' . json_encode($responseBody, JSON_UNESCAPED_UNICODE));
            }

            $result = [
                'success' => true,
                'content' => $content,
                'usage' => $usage,
                'request_id' => $requestId,
                'response_time' => $responseTime,
                'raw_response' => $responseBody,
            ];

            Log::info('千问API调用成功', [
                'model' => $requestBody['model'],
                'request_id' => $result['request_id'],
                'response_time' => $responseTime,
                'input_tokens' => $result['usage']['input_tokens'] ?? 0,
                'output_tokens' => $result['usage']['output_tokens'] ?? 0,
            ]);

            return $result;

        } catch (\GuzzleHttp\Exception\RequestException $e) {
            $responseTime = (int)((microtime(true) - $startTime) * 1000);
            
            $errorMessage = '网络请求失败';
            $errorCode = 'NETWORK_ERROR';
            
            if ($e->hasResponse()) {
                $responseBody = $e->getResponse()->getBody()->getContents();
                $errorResponse = json_decode($responseBody, true);
                
                // 记录详细的错误信息
                Log::error('千问API错误响应', [
                    'status_code' => $e->getResponse()->getStatusCode(),
                    'response_body' => $responseBody,
                    'error_response' => $errorResponse,
                ]);
                
                $errorMessage = $errorResponse['message'] ?? ($errorResponse['error'] ?? $e->getMessage());
                $errorCode = $errorResponse['code'] ?? 'API_ERROR';
            } else {
                $errorMessage = $e->getMessage();
            }

            Log::error('千问API调用失败', [
                'error' => $errorMessage,
                'error_code' => $errorCode,
                'response_time' => $responseTime,
            ]);

            throw new \Exception("千问API调用失败：{$errorMessage}", 0, $e);
        } catch (\Exception $e) {
            $responseTime = (int)((microtime(true) - $startTime) * 1000);
            
            Log::error('千问API调用异常', [
                'error' => $e->getMessage(),
                'response_time' => $responseTime,
            ]);

            throw $e;
        }
    }

    /**
     * 构建消息历史记录
     *
     * @param array $messages 消息数组
     * @return array
     */
    public function buildMessages(array $messages): array
    {
        $formattedMessages = [];
        
        foreach ($messages as $message) {
            $formattedMessages[] = [
                'role' => $message['role'] ?? 'user',
                'content' => $message['content'] ?? '',
            ];
        }
        
        return $formattedMessages;
    }
}

