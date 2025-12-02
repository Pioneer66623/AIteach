<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class FileUpload extends Model
{
    use HasFactory;

    /**
     * 模型关联的表名
     *
     * @var string
     */
    protected $table = 'file_uploads';

    /**
     * 可以批量赋值的字段
     *
     * @var array
     */
    protected $fillable = [
        'file_id',
        'user_id',
        'folder_id',
        'original_name',
        'file_name',
        'path',
        'url',
        'mime_type',
        'size',
        'disk',
        'directory',
        'description',
        'status',
        'load_count'
    ];

    /**
     * 定义字段的类型转换
     *
     * @var array
     */
    protected $casts = [
        'size' => 'integer',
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

