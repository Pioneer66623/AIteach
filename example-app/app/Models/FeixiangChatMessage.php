<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class FeixiangChatMessage extends Model
{
    use HasFactory;

    /**
     * 模型关联的表名
     *
     * @var string
     */
    protected $table = 'feixiang_chat_messages';

    /**
     * 可以批量赋值的字段
     *
     * @var array
     */
    protected $fillable = [
        'user_id',
        'session_id',
        'role',
        'content',
        'model',
        'model_version',
        'input_tokens',
        'output_tokens',
        'total_tokens',
        'request_data',
        'response_data',
        'response_time',
        'status',
        'error_message',
        'error_code',
        'temperature',
        'max_tokens',
        'system_prompt',
    ];

    /**
     * 定义字段的类型转换
     *
     * @var array
     */
    protected $casts = [
        'input_tokens' => 'integer',
        'output_tokens' => 'integer',
        'total_tokens' => 'integer',
        'response_time' => 'integer',
        'temperature' => 'decimal:2',
        'max_tokens' => 'integer',
        'request_data' => 'array',
        'response_data' => 'array',
        'role' => 'string',
        'status' => 'string',
    ];

    /**
     * 定义与User模型的关联
     *
     * @return \Illuminate\Database\Eloquent\Relations\BelongsTo
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id', 'id');
    }
}
