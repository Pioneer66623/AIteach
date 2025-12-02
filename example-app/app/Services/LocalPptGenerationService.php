<?php

namespace App\Services;

use PhpOffice\PhpPresentation\PhpPresentation;
use PhpOffice\PhpPresentation\IOFactory;
use PhpOffice\PhpPresentation\Style\Alignment;
use PhpOffice\PhpPresentation\Style\Color;
use PhpOffice\PhpPresentation\Style\Fill;
use PhpOffice\PhpPresentation\Slide\Layout;
use PhpOffice\PhpPresentation\Slide\Background\Color as BackgroundColor;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;

class LocalPptGenerationService
{
    protected $qianwenService;

    public function __construct(QianwenApiService $qianwenService)
    {
        $this->qianwenService = $qianwenService;
    }

    /**
     * 从AI回复的content生成PPT文件（本地生成）
     *
     * @param string $content AI回复的内容
     * @param int|null $slideCount 幻灯片数量（可选）
     * @param array $options 可选参数：file_name（文件名）
     * @return array 返回生成的文件信息
     * @throws \Exception
     */
    public function generatePptFromContent(string $content, ?int $slideCount = null, array $options = []): array
    {
        try {
            Log::info('开始本地生成 PPT', [
                'content_length' => strlen($content),
                'slide_count' => $slideCount,
            ]);

            // 步骤1: 使用千问将content转换为PPT内容结构
            $pptContent = $this->convertContentToPptStructure($content, $slideCount);

            // 步骤2: 创建PPT对象
            $presentation = new PhpPresentation();
            $presentation->getDocumentProperties()
                ->setCreator('AI PPT Generator')
                ->setTitle($pptContent['title'])
                ->setSubject($pptContent['subtitle'])
                ->setDescription('自动生成的PPT演示文稿');

            // 步骤3: 创建幻灯片
            foreach ($pptContent['slides'] as $index => $slide) {
                if ($index === 0) {
                    // 第一张幻灯片使用默认的幻灯片
                    $slideObj = $presentation->getActiveSlide();
                } else {
                    // 创建新的幻灯片
                    $slideObj = $presentation->createSlide();
                }

                // 设置背景色为白色
                try {
                    $background = new BackgroundColor();
                    $background->setColor(new Color('FFFFFF')); // 白色背景
                    $slideObj->setBackground($background);
                } catch (\Exception $e) {
                    // 如果背景设置失败，记录日志但继续处理
                    Log::warning('设置幻灯片背景失败', ['error' => $e->getMessage()]);
                }

                // 如果是第一张幻灯片（标题页），使用不同的布局
                if ($index === 0) {
                    // 标题页：大标题居中
                    $titleShape = $slideObj->createRichTextShape()
                        ->setHeight(150)
                        ->setWidth(900)
                        ->setOffsetX(50)
                        ->setOffsetY(200);
                    $titleShape->getActiveParagraph()
                        ->getAlignment()
                        ->setHorizontal(Alignment::HORIZONTAL_CENTER)
                        ->setVertical(Alignment::VERTICAL_CENTER);
                    $titleShape->createTextRun($slide['title'])
                        ->getFont()
                        ->setBold(true)
                        ->setSize(48)
                        ->setColor(new Color('000000'));

                    // 副标题
                    if (!empty($pptContent['subtitle'])) {
                        $subtitleShape = $slideObj->createRichTextShape()
                            ->setHeight(60)
                            ->setWidth(900)
                            ->setOffsetX(50)
                            ->setOffsetY(380);
                        $subtitleShape->getActiveParagraph()
                            ->getAlignment()
                            ->setHorizontal(Alignment::HORIZONTAL_CENTER)
                            ->setVertical(Alignment::VERTICAL_CENTER);
                        $subtitleShape->createTextRun($pptContent['subtitle'])
                            ->getFont()
                            ->setSize(24)
                            ->setColor(new Color('666666'));
                    }
                } else {
                    // 内容页：标题 + 要点列表
                    // 添加标题
                    $titleShape = $slideObj->createRichTextShape()
                        ->setHeight(80)
                        ->setWidth(900)
                        ->setOffsetX(50)
                        ->setOffsetY(50);
                    $titleShape->getActiveParagraph()
                        ->getAlignment()
                        ->setHorizontal(Alignment::HORIZONTAL_LEFT)
                        ->setVertical(Alignment::VERTICAL_CENTER);
                    $titleShape->createTextRun($slide['title'])
                        ->getFont()
                        ->setBold(true)
                        ->setSize(32)
                        ->setColor(new Color('000000'));

                    // 添加内容要点
                    $contentY = 150;
                    foreach ($slide['content'] as $contentItem) {
                        if (empty($contentItem)) {
                            continue;
                        }
                        $contentShape = $slideObj->createRichTextShape()
                            ->setHeight(50)
                            ->setWidth(850)
                            ->setOffsetX(100)
                            ->setOffsetY($contentY);
                        $contentShape->createTextRun('• ' . $contentItem)
                            ->getFont()
                            ->setSize(18)
                            ->setColor(new Color('333333'));
                        $contentY += 60;
                    }
                }
            }

            // 步骤4: 保存文件
            $fileName = $options['file_name'] ?? $this->generateFileName($pptContent['title'] ?? 'PPT');
            $saveDir = storage_path('app/public/ppts');
            if (!is_dir($saveDir)) {
                mkdir($saveDir, 0755, true);
            }

            $savePath = $saveDir . '/' . $fileName . '.pptx';
            $writer = IOFactory::createWriter($presentation, 'PowerPoint2007');
            $writer->save($savePath);

            // 步骤5: 生成访问URL
            $relativePath = 'ppts/' . $fileName . '.pptx';
            $publicUrl = asset('storage/' . $relativePath);

            Log::info('本地PPT生成成功', [
                'file_path' => $savePath,
                'file_name' => $fileName . '.pptx',
            ]);

            return [
                'success' => true,
                'file_name' => $fileName . '.pptx',
                'local_path' => $savePath,
                'local_url' => $publicUrl,
                'slide_count' => count($pptContent['slides']),
            ];

        } catch (\Exception $e) {
            Log::error('本地PPT生成失败', [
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
}

