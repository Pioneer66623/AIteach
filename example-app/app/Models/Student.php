<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Student extends Model
{
    use HasFactory;

    /**
     * 模型关联的表名
     *
     * @var string
     */
    protected $table = 'students';

    /**
     * 可以批量赋值的字段
     *
     * @var array
     */
    protected $fillable = [
        'user_id',
        'student_number',
        'name',
        'gender',
        'date_of_birth',
        'id_card',
        'grade_class',
        'major',
        'department',
        'enrollment_date',
        'graduation_date',
        'phone',
        'email',
        'address',
        'emergency_contact',
        'emergency_phone',
        'avatar',
        'notes',
        'status',
    ];

    /**
     * 定义字段的类型转换
     *
     * @var array
     */
    protected $casts = [
        'date_of_birth' => 'date',
        'enrollment_date' => 'date',
        'graduation_date' => 'date',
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

