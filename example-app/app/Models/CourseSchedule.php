<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CourseSchedule extends Model
{
    use HasFactory;

    /**
     * 模型关联的表名
     *
     * @var string
     */
    protected $table = 'course_schedules';

    /**
     * 可以批量赋值的字段
     *
     * @var array
     */
    protected $fillable = [
        'user_id',
        'username',
        'title',
        'grade',
        'subject',
        'difficulty_level',
        'duration',
        'description',
    ];

    /**
     * 定义字段的类型转换
     *
     * @var array
     */
    protected $casts = [
        'duration' => 'integer',
        'difficulty_level' => 'string',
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