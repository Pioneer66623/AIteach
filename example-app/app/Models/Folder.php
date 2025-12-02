<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Folder extends Model
{
    use HasFactory;

    /**
     * 模型关联的表名
     *
     * @var string
     */
    protected $table = 'folders';

    /**
     * 可以批量赋值的字段
     *
     * @var array
     */
    protected $fillable = [
        'name',
        'folder_id',
        'description',
        'parent_id',
        'path',
        'user_id',
        'sort_order',
        'is_public',
        'files_count',
        'subfolders_count',
        'total_size',
    ];

    /**
     * 定义字段的类型转换
     *
     * @var array
     */
    protected $casts = [
        'is_public' => 'boolean',
        'sort_order' => 'integer',
        'files_count' => 'integer',
        'subfolders_count' => 'integer',
        'total_size' => 'integer',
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

    /**
     * 定义与父文件夹的关联
     *
     * @return \Illuminate\Database\Eloquent\Relations\BelongsTo
     */
    public function parent(): BelongsTo
    {
        return $this->belongsTo(Folder::class, 'parent_id', 'id');
    }

    /**
     * 定义与子文件夹的关联
     *
     * @return \Illuminate\Database\Eloquent\Relations\HasMany
     */
    public function children(): HasMany
    {
        return $this->hasMany(Folder::class, 'parent_id', 'id');
    }
}

