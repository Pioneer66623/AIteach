<?php

namespace App\Services;

use GuzzleHttp\Client;
use Illuminate\Support\Facades\Log;

class FeixiangApiService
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
        $this->apiKey = env('FEIXIANG_API_KEY', '');
        $this->apiUrl = env('FEIXIANG_API_URL', '');
        $this->model = env('FEIXIANG_MODEL', 'feixiang-teacher-agent');
    }

    /**
     * 发送消息到飞象大模型API
     *
     * @param array $messages 消息数组，格式：[['role' => 'user', 'content' => '...'], ...]
     * @param array $options 可选参数：temperature, max_tokens, system_prompt等
     * @return array
     * @throws \Exception
     */
    public function sendMessage(array $messages, array $options = []): array
    {
        if (empty($this->apiKey)) {
            throw new \Exception('飞象大模型API密钥未配置，请在.env文件中设置FEIXIANG_API_KEY');
        }

        if (empty($this->apiUrl)) {
            throw new \Exception('飞象大模型API地址未配置，请在.env文件中设置FEIXIANG_API_URL');
        }

        $startTime = microtime(true);

        try {
            // 构建请求体 - 根据飞象大模型API的实际格式调整
            $requestBody = [
                'model' => $options['model'] ?? $this->model,
                'messages' => $messages
            ];

            // 构建parameters对象（如果API支持）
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
            
            // 如果API需要parameters字段，则添加
            if (!empty($parameters)) {
                $requestBody['parameters'] = $parameters;
            } else {
                // 否则直接添加到请求体
                $requestBody = array_merge($requestBody, $parameters);
            }
            
            // 记录请求日志用于调试
            Log::debug('飞象大模型API请求', [
                'url' => $this->apiUrl,
                'request_body' => $requestBody,
            ]);

            // 发送请求 - 根据飞象大模型API的实际认证方式调整headers
            $headers = [
                'Content-Type' => 'application/json',
            ];

            // 根据API要求添加认证信息（Bearer Token、API Key等）
            if (!empty($this->apiKey)) {
                // 如果API使用Bearer Token
                $headers['Authorization'] = 'Bearer ' . $this->apiKey;
                // 或者如果使用其他方式，例如：
                // $headers['X-API-Key'] = $this->apiKey;
            }

            $response = $this->client->post($this->apiUrl, [
                'headers' => $headers,
                'json' => $requestBody,
            ]);

            $responseTime = (int)((microtime(true) - $startTime) * 1000);
            $responseBody = json_decode($response->getBody()->getContents(), true);

            // 检查响应状态
            if ($response->getStatusCode() !== 200) {
                throw new \Exception('飞象大模型API请求失败，状态码：' . $response->getStatusCode());
            }

            // 记录响应日志用于调试
            Log::debug('飞象大模型API响应', [
                'status_code' => $response->getStatusCode(),
                'response_body' => $responseBody,
                'response_body_json' => json_encode($responseBody, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT),
            ]);

            // 检查API返回的错误
            if (isset($responseBody['code']) && $responseBody['code'] !== null && $responseBody['code'] !== 'Success' && $responseBody['code'] !== 200) {
                $errorMessage = $responseBody['message'] ?? ($responseBody['error'] ?? '未知错误');
                $errorCode = $responseBody['code'] ?? 'UNKNOWN_ERROR';
                throw new \Exception("飞象大模型API错误：{$errorMessage} (错误码: {$errorCode})");
            }

            // 解析响应数据 - 支持多种可能的响应格式
            $content = '';
            $usage = [];
            $requestId = '';

            // 尝试多种响应格式（根据飞象大模型API的实际响应格式调整）
            if (isset($responseBody['choices'][0]['message']['content'])) {
                // OpenAI格式：choices[0].message.content
                $content = $responseBody['choices'][0]['message']['content'];
                $usage = $responseBody['usage'] ?? [];
                $requestId = $responseBody['id'] ?? '';
            } elseif (isset($responseBody['data']['choices'][0]['message']['content'])) {
                // 嵌套格式：data.choices[0].message.content
                $content = $responseBody['data']['choices'][0]['message']['content'];
                $usage = $responseBody['data']['usage'] ?? [];
                $requestId = $responseBody['data']['id'] ?? '';
            } elseif (isset($responseBody['result']['content'])) {
                // 简单格式：result.content
                $content = $responseBody['result']['content'];
                $usage = $responseBody['usage'] ?? [];
                $requestId = $responseBody['request_id'] ?? ($responseBody['id'] ?? '');
            } elseif (isset($responseBody['content'])) {
                // 直接格式：content
                $content = $responseBody['content'];
                $usage = $responseBody['usage'] ?? [];
                $requestId = $responseBody['request_id'] ?? ($responseBody['id'] ?? '');
            } elseif (isset($responseBody['output']['text'])) {
                // DashScope格式：output.text
                $content = $responseBody['output']['text'];
                $usage = $responseBody['usage'] ?? [];
                $requestId = $responseBody['request_id'] ?? '';
            } else {
                // 如果都找不到，记录完整响应并抛出异常
                Log::error('飞象大模型API响应格式异常，无法解析内容', [
                    'response_body' => $responseBody,
                    'response_body_json' => json_encode($responseBody, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT),
                    'available_keys' => array_keys($responseBody),
                ]);
                throw new \Exception('飞象大模型API响应格式异常，无法解析响应内容。响应结构：' . json_encode($responseBody, JSON_UNESCAPED_UNICODE));
            }

            $result = [
                'success' => true,
                'content' => $content,
                'usage' => $usage,
                'request_id' => $requestId,
                'response_time' => $responseTime,
                'raw_response' => $responseBody,
            ];

            Log::info('飞象大模型API调用成功', [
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
                Log::error('飞象大模型API错误响应', [
                    'status_code' => $e->getResponse()->getStatusCode(),
                    'response_body' => $responseBody,
                    'error_response' => $errorResponse,
                ]);
                
                $errorMessage = $errorResponse['message'] ?? ($errorResponse['error'] ?? $e->getMessage());
                $errorCode = $errorResponse['code'] ?? 'API_ERROR';
            } else {
                $errorMessage = $e->getMessage();
            }

            Log::error('飞象大模型API调用失败', [
                'error' => $errorMessage,
                'error_code' => $errorCode,
                'response_time' => $responseTime,
            ]);

            throw new \Exception("飞象大模型API调用失败：{$errorMessage}", 0, $e);
        } catch (\Exception $e) {
            $responseTime = (int)((microtime(true) - $startTime) * 1000);
            
            Log::error('飞象大模型API调用异常', [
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

