<?php

namespace App\Services;

use Illuminate\Support\Facades\Log;

class PptGenerationService
{
    protected $qianwenService;
    protected $wpsService;

    public function __construct(QianwenApiService $qianwenService, WpsApiService $wpsService)
    {
        $this->qianwenService = $qianwenService;
        $this->wpsService = $wpsService;
    }

    /**
     * 从AI回复的content生成PPT文件
     *
     * @param string $content AI回复的内容
     * @param int $slideCount 幻灯片数量（可选，如果不提供则让AI自动决定）
     * @param array $options 可选参数：download_local（是否下载到本地）、file_name（文件名）
     * @return array 返回生成的文件信息
     * @throws \Exception
     */
    public function generatePptFromContent(string $content, ?int $slideCount = null, array $options = []): array
    {
        $generationMethod = env('PPT_GENERATION_METHOD', 'auto'); // auto, wps, local
        
        // 如果明确指定使用本地生成，或者WPS API失败，使用本地生成
        if ($generationMethod === 'local') {
            return $this->generatePptFromContentLocal($content, $slideCount, $options);
        }

        // 尝试使用WPS API
        try {
            Log::info('尝试使用WPS API生成PPT', [
                'content_length' => strlen($content),
                'slide_count' => $slideCount,
            ]);

            // 步骤1: 使用千问将content转换为PPT内容结构
            $pptContent = $this->convertContentToPptStructure($content, $slideCount);

            // 步骤2: 创建 WPS 演示文稿
            $fileName = $options['file_name'] ?? $this->generateFileName($pptContent['title'] ?? 'PPT');
            $fileInfo = $this->wpsService->createPresentation($fileName . '.pptx');

            // 步骤3: 更新演示文稿内容
            $this->wpsService->updatePresentationContent($fileInfo['file_id'], $pptContent['slides']);

            // 步骤4: 获取编辑链接和下载链接
            $editInfo = $this->wpsService->getFileEditUrl($fileInfo['file_id']);
            $downloadInfo = $this->wpsService->getFileDownloadUrl($fileInfo['file_id']);

            $result = [
                'success' => true,
                'file_id' => $fileInfo['file_id'],
                'file_name' => $fileInfo['file_name'],
                'edit_url' => $editInfo['edit_url'] ?? $fileInfo['edit_url'] ?? '',
                'download_url' => $downloadInfo['download_url'] ?? '',
                'slide_count' => count($pptContent['slides']),
            ];

            // 步骤5: 如果需要下载到本地
            if (!empty($options['download_local'])) {
                $localPath = $this->downloadToLocal($fileInfo['file_id'], $fileName);
                $result['local_path'] = $localPath;
                $result['local_url'] = $this->getLocalFileUrl($localPath);
            }

            Log::info('使用WPS API生成PPT成功', [
                'file_id' => $result['file_id'],
                'file_name' => $result['file_name'],
            ]);

            return $result;

        } catch (\Exception $e) {
            Log::warning('WPS API生成PPT失败，尝试使用本地生成', [
                'error' => $e->getMessage(),
            ]);

            // 如果WPS API失败且不是强制使用WPS，回退到本地生成
            if ($generationMethod !== 'wps') {
                return $this->generatePptFromContentLocal($content, $slideCount, $options);
            }

            // 如果强制使用WPS，抛出异常
            throw $e;
        }
    }

    /**
     * 使用本地生成方式从content生成PPT
     *
     * @param string $content AI回复的内容
     * @param int|null $slideCount 幻灯片数量
     * @param array $options 可选参数
     * @return array
     * @throws \Exception
     */
    protected function generatePptFromContentLocal(string $content, ?int $slideCount = null, array $options = []): array
    {
        // 检查是否安装了PHPOffice库
        if (!class_exists('PhpOffice\PhpPresentation\PhpPresentation')) {
            throw new \Exception('PHPOffice/PhpPresentation库未安装。请运行: composer require phpoffice/phppresentation');
        }

        $localService = new LocalPptGenerationService($this->qianwenService);
        return $localService->generatePptFromContent($content, $slideCount, $options);
    }

    /**
     * 生成 PPT 文件
     *
     * @param string $topic PPT 主题
     * @param int $slideCount 幻灯片数量
     * @param array $options 可选参数：download_local（是否下载到本地）、file_name（文件名）
     * @return array 返回生成的文件信息
     * @throws \Exception
     */
    public function generatePpt(string $topic, int $slideCount = 10, array $options = []): array
    {
        try {
            Log::info('开始生成 PPT', [
                'topic' => $topic,
                'slide_count' => $slideCount,
                'options' => $options,
            ]);

            // 步骤1: 使用千问生成 PPT 内容
            $pptContent = $this->generatePptContentWithQianwen($topic, $slideCount);

            // 步骤2: 创建 WPS 演示文稿
            $fileName = $options['file_name'] ?? $this->generateFileName($topic);
            $fileInfo = $this->wpsService->createPresentation($fileName . '.pptx');

            // 步骤3: 更新演示文稿内容
            $this->wpsService->updatePresentationContent($fileInfo['file_id'], $pptContent['slides']);

            // 步骤4: 获取编辑链接和下载链接
            $editInfo = $this->wpsService->getFileEditUrl($fileInfo['file_id']);
            $downloadInfo = $this->wpsService->getFileDownloadUrl($fileInfo['file_id']);

            $result = [
                'success' => true,
                'file_id' => $fileInfo['file_id'],
                'file_name' => $fileInfo['file_name'],
                'edit_url' => $editInfo['edit_url'] ?? $fileInfo['edit_url'] ?? '',
                'download_url' => $downloadInfo['download_url'] ?? '',
                'topic' => $topic,
                'slide_count' => count($pptContent['slides']),
            ];

            // 步骤5: 如果需要下载到本地
            if (!empty($options['download_local'])) {
                $localPath = $this->downloadToLocal($fileInfo['file_id'], $fileName);
                $result['local_path'] = $localPath;
                $result['local_url'] = $this->getLocalFileUrl($localPath);
            }

            Log::info('PPT 生成成功', [
                'file_id' => $result['file_id'],
                'file_name' => $result['file_name'],
            ]);

            return $result;

        } catch (\Exception $e) {
            Log::error('PPT 生成失败', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);
            throw $e;
        }
    }

    /**
     * 将AI回复的content转换为PPT结构
     *
     * @param string $content AI回复的内容
     * @param int|null $slideCount 期望的幻灯片数量（可选）
     * @return array PPT 内容结构
     * @throws \Exception
     */
    protected function convertContentToPptStructure(string $content, ?int $slideCount = null): array
    {
        $slideCountText = $slideCount ? "生成 {$slideCount} 页幻灯片内容" : "根据内容长度自动决定幻灯片数量（建议5-15页）";
        
        $systemPrompt = "你是一个专业的 PPT 内容生成助手。请根据用户提供的AI回复内容，将其转换为结构化的 PPT 内容。

要求：
1. {$slideCountText}
2. 第一页必须是标题页，包含主题和副标题（从内容中提取或总结）
3. 最后一页可以是总结页
4. 每页内容要简洁明了，适合演示
5. 每页内容以要点列表形式呈现，每个要点不超过20个字
6. 将原始内容合理分配到各个幻灯片中，保持逻辑连贯性
7. 返回 JSON 格式，结构如下：
{
  \"title\": \"PPT标题\",
  \"subtitle\": \"副标题\",
  \"slides\": [
    {
      \"title\": \"幻灯片标题\",
      \"content\": [\"要点1\", \"要点2\", \"要点3\"]
    }
  ]
}
请确保返回的是有效的 JSON 格式，不要包含其他说明文字。";

        $userPrompt = "请将以下AI回复内容转换为PPT格式：\n\n{$content}";

        $messages = [
            [
                'role' => 'system',
                'content' => $systemPrompt,
            ],
            [
                'role' => 'user',
                'content' => $userPrompt,
            ],
        ];

        $response = $this->qianwenService->sendMessage($messages, [
            'temperature' => 0.7,
            'max_tokens' => 4000,
        ]);

        $responseContent = $response['content'];

        // 尝试从响应中提取 JSON
        $jsonContent = $this->extractJsonFromResponse($responseContent);

        // 验证并规范化 PPT 内容结构
        $topic = $jsonContent['title'] ?? 'PPT演示文稿';
        $actualSlideCount = $slideCount ?? count($jsonContent['slides'] ?? []);
        if ($actualSlideCount < 3) {
            $actualSlideCount = 5; // 默认至少5页
        }
        
        return $this->normalizePptContent($jsonContent, $topic, $actualSlideCount);
    }

    /**
     * 使用千问生成 PPT 内容
     *
     * @param string $topic 主题
     * @param int $slideCount 幻灯片数量
     * @return array PPT 内容结构
     * @throws \Exception
     */
    protected function generatePptContentWithQianwen(string $topic, int $slideCount): array
    {
        $systemPrompt = "你是一个专业的 PPT 内容生成助手。请根据用户提供的主题，生成结构化的 PPT 内容。
要求：
1. 生成 {$slideCount} 页幻灯片内容
2. 第一页必须是标题页，包含主题和副标题
3. 最后一页可以是总结页
4. 每页内容要简洁明了，适合演示
5. 每页内容以要点列表形式呈现，每个要点不超过20个字
6. 返回 JSON 格式，结构如下：
{
  \"title\": \"PPT标题\",
  \"subtitle\": \"副标题\",
  \"slides\": [
    {
      \"title\": \"幻灯片标题\",
      \"content\": [\"要点1\", \"要点2\", \"要点3\"]
    }
  ]
}
请确保返回的是有效的 JSON 格式，不要包含其他说明文字。";

        $userPrompt = "请为以下主题生成 PPT 内容：{$topic}";

        $messages = [
            [
                'role' => 'system',
                'content' => $systemPrompt,
            ],
            [
                'role' => 'user',
                'content' => $userPrompt,
            ],
        ];

        $response = $this->qianwenService->sendMessage($messages, [
            'temperature' => 0.7,
            'max_tokens' => 4000,
        ]);

        $content = $response['content'];

        // 尝试从响应中提取 JSON
        $jsonContent = $this->extractJsonFromResponse($content);

        // 验证并规范化 PPT 内容结构
        return $this->normalizePptContent($jsonContent, $topic, $slideCount);
    }

    /**
     * 从千问响应中提取 JSON
     *
     * @param string $content 响应内容
     * @return array
     */
    protected function extractJsonFromResponse(string $content): array
    {
        // 尝试提取 JSON 代码块
        if (preg_match('/```json\s*([\s\S]*?)\s*```/', $content, $matches)) {
            $jsonStr = $matches[1];
        } elseif (preg_match('/```\s*([\s\S]*?)\s*```/', $content, $matches)) {
            $jsonStr = $matches[1];
        } else {
            // 尝试直接解析整个内容
            $jsonStr = $content;
        }

        // 清理可能的标记
        $jsonStr = trim($jsonStr);
        $jsonStr = preg_replace('/^json\s*/i', '', $jsonStr);

        // 尝试找到 JSON 对象的开始和结束
        $startPos = strpos($jsonStr, '{');
        $endPos = strrpos($jsonStr, '}');
        
        if ($startPos !== false && $endPos !== false && $endPos > $startPos) {
            $jsonStr = substr($jsonStr, $startPos, $endPos - $startPos + 1);
        }

        $decoded = json_decode($jsonStr, true);

        if (json_last_error() !== JSON_ERROR_NONE) {
            Log::warning('无法解析 JSON，使用备用方案', [
                'json_error' => json_last_error_msg(),
                'content_preview' => substr($content, 0, 500),
            ]);
            // 如果无法解析，返回一个基本结构
            return [];
        }

        return $decoded ?: [];
    }

    /**
     * 规范化 PPT 内容结构
     *
     * @param array $content 原始内容
     * @param string $topic 主题
     * @param int $slideCount 期望的幻灯片数量
     * @return array
     */
    protected function normalizePptContent(array $content, string $topic, int $slideCount): array
    {
        $normalized = [
            'title' => $content['title'] ?? $topic,
            'subtitle' => $content['subtitle'] ?? '自动生成',
            'slides' => [],
        ];

        // 处理幻灯片内容
        if (isset($content['slides']) && is_array($content['slides'])) {
            foreach ($content['slides'] as $slide) {
                $normalized['slides'][] = [
                    'title' => $slide['title'] ?? '无标题',
                    'content' => is_array($slide['content'] ?? null) 
                        ? $slide['content'] 
                        : (is_string($slide['content'] ?? null) 
                            ? [$slide['content']] 
                            : []),
                ];
            }
        }

        // 如果幻灯片数量不足，补充空白页
        while (count($normalized['slides']) < $slideCount) {
            $normalized['slides'][] = [
                'title' => '幻灯片 ' . (count($normalized['slides']) + 1),
                'content' => ['内容待补充'],
            ];
        }

        // 如果超过期望数量，截断
        if (count($normalized['slides']) > $slideCount) {
            $normalized['slides'] = array_slice($normalized['slides'], 0, $slideCount);
        }

        return $normalized;
    }

    /**
     * 生成文件名
     *
     * @param string $topic 主题
     * @return string
     */
    protected function generateFileName(string $topic): string
    {
        // 清理文件名，移除特殊字符
        $fileName = preg_replace('/[^\p{L}\p{N}\s-]/u', '', $topic);
        $fileName = preg_replace('/\s+/', '_', trim($fileName));
        $fileName = mb_substr($fileName, 0, 50); // 限制长度
        
        if (empty($fileName)) {
            $fileName = 'ppt_' . date('YmdHis');
        } else {
            $fileName .= '_' . date('YmdHis');
        }

        return $fileName;
    }

    /**
     * 下载文件到本地
     *
     * @param string $fileId 文件ID
     * @param string $fileName 文件名（不含扩展名）
     * @return string 本地文件路径
     * @throws \Exception
     */
    protected function downloadToLocal(string $fileId, string $fileName): string
    {
        $saveDir = storage_path('app/public/ppts');
        if (!is_dir($saveDir)) {
            mkdir($saveDir, 0755, true);
        }

        $savePath = $saveDir . '/' . $fileName . '.pptx';

        return $this->wpsService->downloadFile($fileId, $savePath);
    }

    /**
     * 获取本地文件的访问 URL
     *
     * @param string $filePath 文件路径
     * @return string
     */
    protected function getLocalFileUrl(string $filePath): string
    {
        // 将绝对路径转换为相对于 storage/app/public 的路径
        $relativePath = str_replace(storage_path('app/public/'), '', $filePath);
        return asset('storage/' . str_replace('\\', '/', $relativePath));
    }
}

