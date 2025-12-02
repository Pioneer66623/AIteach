<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class StudentScore extends Model
{
    use HasFactory;

    /**
     * 模型关联的表名
     *
     * @var string
     */
    protected $table = 'student_scores';

    /**
     * 可以批量赋值的字段
     *
     * @var array
     */
    protected $fillable = [
        'student_id',
        'student_name',
        'user_id',
        'exam_name',
        'subject',
        'exam_date',
        'score',
        'total_score',
        'remark',
    ];

    /**
     * 定义字段的类型转换
     *
     * @var array
     */
    protected $casts = [
        'exam_date' => 'datetime',
        'score' => 'decimal:2',
        'total_score' => 'decimal:2',
    ];

    /**
     * 定义与Student模型的关联
     *
     * @return \Illuminate\Database\Eloquent\Relations\BelongsTo
     */
    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class, 'student_id', 'id');
    }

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

