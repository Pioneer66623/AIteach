<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Exam extends Model
{
    use HasFactory;

    /**
     * 模型关联的表名
     *
     * @var string
     */
    protected $table = 'exams';

    /**
     * 可以批量赋值的字段
     *
     * @var array
     */
    protected $fillable = [
        'course_schedule_id',
        'student_number',
        'exam_title',
        'exam_type',
        'subject',
        'grade_class',
        'difficulty_level',
        'exam_date',
        'duration',
        'start_time',
        'end_time',
        'exam_location',
        'exam_mode',
        'exam_url',
        'total_score',
        'passing_score',
        'student_score',
        'result',
        'status',
        'description',
        'notes',
        'exam_content',
        'user_id',
        'invigilator',
    ];

    /**
     * 定义字段的类型转换
     *
     * @var array
     */
    protected $casts = [
        'exam_date' => 'datetime',
        'start_time' => 'datetime',
        'end_time' => 'datetime',
        'duration' => 'integer',
        'total_score' => 'decimal:2',
        'passing_score' => 'decimal:2',
        'student_score' => 'decimal:2',
        'exam_type' => 'string',
        'exam_mode' => 'string',
        'result' => 'string',
        'status' => 'string',
    ];

    /**
     * 定义与CourseSchedule模型的关联
     *
     * @return \Illuminate\Database\Eloquent\Relations\BelongsTo
     */
    public function courseSchedule(): BelongsTo
    {
        return $this->belongsTo(CourseSchedule::class, 'course_schedule_id', 'id');
    }

    /**
     * 定义与Student模型的关联
     *
     * @return \Illuminate\Database\Eloquent\Relations\BelongsTo
     */
    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class, 'student_number', 'id');
    }
}

