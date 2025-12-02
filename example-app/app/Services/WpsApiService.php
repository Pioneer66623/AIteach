<?php

namespace App\Services;

use GuzzleHttp\Client;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Cache;

class WpsApiService
{
    protected $client;
    protected $appId;
    protected $appSecret;
    protected $apiBaseUrl;
    protected $accessToken;

    public function __construct()
    {
        $this->client = new Client([
            'timeout' => 60.0,
            'verify' => false,
        ]);
        
        $this->appId = env('WPS_APP_ID', '');
        $this->appSecret = env('WPS_APP_SECRET', '');
        // 尝试使用WPS 365的API端点
        $this->apiBaseUrl = env('WPS_API_BASE_URL', 'https://openapi.wps.cn');
    }

    /**
     * 获取访问令牌 (Access Token)
     *
     * @return string
     * @throws \Exception
     */
    public function getAccessToken(): string
    {
        // 尝试从缓存获取 token
        $cacheKey = 'wps_access_token';
        $cachedToken = Cache::get($cacheKey);
        
        if ($cachedToken) {
            return $cachedToken;
        }

        if (empty($this->appId) || empty($this->appSecret)) {
            throw new \Exception('WPS API 配置未完成，请在.env文件中设置WPS_APP_ID和WPS_APP_SECRET');
        }

        try {
            // 尝试多个可能的端点
            $tokenEndpoints = [
                $this->apiBaseUrl . '/oauth2/token',  // WPS 365端点
                $this->apiBaseUrl . '/oauth/2/token',  // 旧端点
                'https://openapi.wps.cn/oauth2/token', // 直接使用WPS 365
            ];
            
            $lastException = null;
            foreach ($tokenEndpoints as $tokenUrl) {
                try {
                    Log::info('尝试获取WPS Access Token', [
                        'url' => $tokenUrl,
                        'app_id' => substr($this->appId, 0, 10) . '...',
                    ]);
                    
                    // 尝试不同的参数组合
                    $params = [
                        'grant_type' => 'client_credentials',
                        'appid' => $this->appId,
                        'secret' => $this->appSecret,
                    ];
                    
                    $response = $this->client->post($tokenUrl, [
                        'form_params' => $params,
                    ]);
                    
                    // 如果成功，跳出循环
                    break;
                } catch (\GuzzleHttp\Exception\RequestException $e) {
                    $lastException = $e;
                    // 如果返回404，尝试下一个端点
                    if ($e->hasResponse() && $e->getResponse()->getStatusCode() === 404) {
                        Log::warning('WPS API端点返回404，尝试下一个端点', [
                            'url' => $tokenUrl,
                        ]);
                        continue;
                    }
                    // 其他错误直接抛出
                    throw $e;
                }
            }
            
            // 如果所有端点都失败
            if ($lastException && !isset($response)) {
                throw $lastException;
            }

            $responseBody = json_decode($response->getBody()->getContents(), true);

            if ($response->getStatusCode() !== 200) {
                throw new \Exception('获取 WPS Access Token 失败，状态码：' . $response->getStatusCode());
            }

            if (isset($responseBody['errcode']) && $responseBody['errcode'] !== 0) {
                throw new \Exception('获取 WPS Access Token 失败：' . ($responseBody['errmsg'] ?? '未知错误'));
            }

            $accessToken = $responseBody['access_token'] ?? '';
            $expiresIn = $responseBody['expires_in'] ?? 7200; // 默认2小时

            if (empty($accessToken)) {
                throw new \Exception('WPS Access Token 为空');
            }

            // 缓存 token，提前5分钟过期
            Cache::put($cacheKey, $accessToken, now()->addSeconds($expiresIn - 300));

            Log::info('获取 WPS Access Token 成功', [
                'expires_in' => $expiresIn,
            ]);

            return $accessToken;

        } catch (\GuzzleHttp\Exception\RequestException $e) {
            $requestUrl = $this->apiBaseUrl . '/oauth/2/token';
            $response = $e->hasResponse() ? $e->getResponse() : null;
            $statusCode = $response ? $response->getStatusCode() : 'N/A';
            $responseBody = $response ? $response->getBody()->getContents() : 'N/A';
            
            Log::error('获取 WPS Access Token 网络错误', [
                'request_url' => $requestUrl,
                'status_code' => $statusCode,
                'response_body' => $responseBody,
                'error' => $e->getMessage(),
            ]);
            
            $errorMessage = "获取 WPS Access Token 失败";
            if ($statusCode === 404) {
                $errorMessage .= "：API端点不存在（404）。请检查WPS_API_BASE_URL配置是否正确。当前使用的端点：{$requestUrl}";
            } else {
                $errorMessage .= "：{$e->getMessage()}";
            }
            
            throw new \Exception($errorMessage, 0, $e);
        } catch (\Exception $e) {
            Log::error('获取 WPS Access Token 失败', [
                'error' => $e->getMessage(),
            ]);
            throw $e;
        }
    }

    /**
     * 创建演示文稿
     *
     * @param string $fileName 文件名
     * @return array 返回文件信息
     * @throws \Exception
     */
    public function createPresentation(string $fileName): array
    {
        $accessToken = $this->getAccessToken();

        try {
            $response = $this->client->post($this->apiBaseUrl . '/files', [
                'headers' => [
                    'Authorization' => 'Bearer ' . $accessToken,
                    'Content-Type' => 'application/json',
                ],
                'json' => [
                    'name' => $fileName,
                    'type' => 'pptx', // 演示文稿类型
                ],
            ]);

            $responseBody = json_decode($response->getBody()->getContents(), true);

            if ($response->getStatusCode() !== 200) {
                throw new \Exception('创建 WPS 演示文稿失败，状态码：' . $response->getStatusCode());
            }

            if (isset($responseBody['errcode']) && $responseBody['errcode'] !== 0) {
                throw new \Exception('创建 WPS 演示文稿失败：' . ($responseBody['errmsg'] ?? '未知错误'));
            }

            Log::info('创建 WPS 演示文稿成功', [
                'file_id' => $responseBody['id'] ?? null,
                'file_name' => $fileName,
            ]);

            return [
                'file_id' => $responseBody['id'] ?? '',
                'file_name' => $responseBody['name'] ?? $fileName,
                'edit_url' => $responseBody['url'] ?? '',
                'download_url' => $responseBody['download_url'] ?? '',
            ];

        } catch (\GuzzleHttp\Exception\RequestException $e) {
            Log::error('创建 WPS 演示文稿网络错误', [
                'error' => $e->getMessage(),
            ]);
            throw new \Exception("创建 WPS 演示文稿失败：{$e->getMessage()}", 0, $e);
        } catch (\Exception $e) {
            Log::error('创建 WPS 演示文稿失败', [
                'error' => $e->getMessage(),
            ]);
            throw $e;
        }
    }

    /**
     * 更新演示文稿内容
     *
     * @param string $fileId 文件ID
     * @param array $slides 幻灯片数据
     * @return array
     * @throws \Exception
     */
    public function updatePresentationContent(string $fileId, array $slides): array
    {
        $accessToken = $this->getAccessToken();

        try {
            // 构建幻灯片内容
            $content = [
                'slides' => [],
            ];

            foreach ($slides as $index => $slide) {
                $content['slides'][] = [
                    'index' => $index,
                    'title' => $slide['title'] ?? '',
                    'content' => is_array($slide['content'] ?? null) 
                        ? $slide['content'] 
                        : [],
                ];
            }

            $response = $this->client->put($this->apiBaseUrl . '/files/' . $fileId . '/content', [
                'headers' => [
                    'Authorization' => 'Bearer ' . $accessToken,
                    'Content-Type' => 'application/json',
                ],
                'json' => $content,
            ]);

            $responseBody = json_decode($response->getBody()->getContents(), true);

            if ($response->getStatusCode() !== 200) {
                throw new \Exception('更新 WPS 演示文稿内容失败，状态码：' . $response->getStatusCode());
            }

            if (isset($responseBody['errcode']) && $responseBody['errcode'] !== 0) {
                throw new \Exception('更新 WPS 演示文稿内容失败：' . ($responseBody['errmsg'] ?? '未知错误'));
            }

            Log::info('更新 WPS 演示文稿内容成功', [
                'file_id' => $fileId,
                'slide_count' => count($slides),
            ]);

            return [
                'success' => true,
                'file_id' => $fileId,
            ];

        } catch (\GuzzleHttp\Exception\RequestException $e) {
            Log::error('更新 WPS 演示文稿内容网络错误', [
                'error' => $e->getMessage(),
            ]);
            throw new \Exception("更新 WPS 演示文稿内容失败：{$e->getMessage()}", 0, $e);
        } catch (\Exception $e) {
            Log::error('更新 WPS 演示文稿内容失败', [
                'error' => $e->getMessage(),
            ]);
            throw $e;
        }
    }

    /**
     * 获取文件下载链接
     *
     * @param string $fileId 文件ID
     * @return array
     * @throws \Exception
     */
    public function getFileDownloadUrl(string $fileId): array
    {
        $accessToken = $this->getAccessToken();

        try {
            $response = $this->client->get($this->apiBaseUrl . '/files/' . $fileId . '/download', [
                'headers' => [
                    'Authorization' => 'Bearer ' . $accessToken,
                ],
            ]);

            $responseBody = json_decode($response->getBody()->getContents(), true);

            if ($response->getStatusCode() !== 200) {
                throw new \Exception('获取 WPS 文件下载链接失败，状态码：' . $response->getStatusCode());
            }

            if (isset($responseBody['errcode']) && $responseBody['errcode'] !== 0) {
                throw new \Exception('获取 WPS 文件下载链接失败：' . ($responseBody['errmsg'] ?? '未知错误'));
            }

            return [
                'download_url' => $responseBody['download_url'] ?? '',
                'expires_in' => $responseBody['expires_in'] ?? 3600,
            ];

        } catch (\GuzzleHttp\Exception\RequestException $e) {
            Log::error('获取 WPS 文件下载链接网络错误', [
                'error' => $e->getMessage(),
            ]);
            throw new \Exception("获取 WPS 文件下载链接失败：{$e->getMessage()}", 0, $e);
        } catch (\Exception $e) {
            Log::error('获取 WPS 文件下载链接失败', [
                'error' => $e->getMessage(),
            ]);
            throw $e;
        }
    }

    /**
     * 获取文件编辑链接
     *
     * @param string $fileId 文件ID
     * @return array
     * @throws \Exception
     */
    public function getFileEditUrl(string $fileId): array
    {
        $accessToken = $this->getAccessToken();

        try {
            $response = $this->client->get($this->apiBaseUrl . '/files/' . $fileId, [
                'headers' => [
                    'Authorization' => 'Bearer ' . $accessToken,
                ],
            ]);

            $responseBody = json_decode($response->getBody()->getContents(), true);

            if ($response->getStatusCode() !== 200) {
                throw new \Exception('获取 WPS 文件信息失败，状态码：' . $response->getStatusCode());
            }

            if (isset($responseBody['errcode']) && $responseBody['errcode'] !== 0) {
                throw new \Exception('获取 WPS 文件信息失败：' . ($responseBody['errmsg'] ?? '未知错误'));
            }

            return [
                'edit_url' => $responseBody['url'] ?? '',
                'file_name' => $responseBody['name'] ?? '',
            ];

        } catch (\GuzzleHttp\Exception\RequestException $e) {
            Log::error('获取 WPS 文件信息网络错误', [
                'error' => $e->getMessage(),
            ]);
            throw new \Exception("获取 WPS 文件信息失败：{$e->getMessage()}", 0, $e);
        } catch (\Exception $e) {
            Log::error('获取 WPS 文件信息失败', [
                'error' => $e->getMessage(),
            ]);
            throw $e;
        }
    }

    /**
     * 下载文件到本地
     *
     * @param string $fileId 文件ID
     * @param string $savePath 保存路径
     * @return string 保存的文件路径
     * @throws \Exception
     */
    public function downloadFile(string $fileId, string $savePath): string
    {
        $downloadInfo = $this->getFileDownloadUrl($fileId);
        $downloadUrl = $downloadInfo['download_url'];

        if (empty($downloadUrl)) {
            throw new \Exception('下载链接为空');
        }

        try {
            // 确保目录存在
            $dir = dirname($savePath);
            if (!is_dir($dir)) {
                mkdir($dir, 0755, true);
            }

            // 下载文件
            $response = $this->client->get($downloadUrl, [
                'sink' => $savePath,
            ]);

            if ($response->getStatusCode() !== 200) {
                throw new \Exception('下载文件失败，状态码：' . $response->getStatusCode());
            }

            Log::info('下载 WPS 文件成功', [
                'file_id' => $fileId,
                'save_path' => $savePath,
            ]);

            return $savePath;

        } catch (\GuzzleHttp\Exception\RequestException $e) {
            Log::error('下载 WPS 文件网络错误', [
                'error' => $e->getMessage(),
            ]);
            throw new \Exception("下载 WPS 文件失败：{$e->getMessage()}", 0, $e);
        } catch (\Exception $e) {
            Log::error('下载 WPS 文件失败', [
                'error' => $e->getMessage(),
            ]);
            throw $e;
        }
    }
}

