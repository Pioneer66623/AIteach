<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('exams', function (Blueprint $table) {
            $table->id();
            
            // 课程关联字段
            $table->unsignedBigInteger('course_schedule_id')->nullable()->comment('关联课程ID');
            
            // 学生关联字段
            $table->unsignedBigInteger('student_number')->nullable()->comment('关联学号');
            
            // 考试基本信息
            $table->string('exam_title', 255)->comment('考试标题');
            $table->enum('exam_type', ['midterm', 'final', 'quiz', 'assignment', 'practice', 'other'])->comment('考试类型');
            $table->string('subject', 100)->comment('考试学科');
            $table->string('grade_class', 50)->nullable()->comment('年级班级');
            $table->string('difficulty_level', 50)->nullable()->comment('难度');

            
            // 考试时间信息
            $table->dateTime('exam_date')->comment('考试日期时间');
            $table->integer('duration')->comment('考试时长（分钟）');
            $table->dateTime('start_time')->nullable()->comment('开始时间');
            $table->dateTime('end_time')->nullable()->comment('结束时间');
            
            // 考试地点和方式
            $table->string('exam_location', 255)->nullable()->comment('考试地点');
            $table->enum('exam_mode', ['online', 'offline', 'hybrid'])->default('offline')->comment('考试方式');
            $table->string('exam_url', 500)->nullable()->comment('在线考试链接');
            
            // 成绩信息
            $table->decimal('total_score', 5, 2)->nullable()->comment('总分');
            $table->decimal('passing_score', 5, 2)->nullable()->comment('及格分数');
            $table->decimal('student_score', 5, 2)->nullable()->comment('学生得分');
            $table->enum('result', ['pass', 'fail', 'pending', 'absent'])->nullable()->comment('考试结果');
            
            // 考试状态
            $table->enum('status', ['scheduled', 'in_progress', 'completed', 'cancelled', 'postponed'])->default('scheduled')->comment('考试状态');
            
            // 其他信息
            $table->text('description')->nullable()->comment('考试说明');
            $table->text('notes')->nullable()->comment('备注');
            $table->text('exam_content')->nullable()->comment('考试内容');
            $table->text('user_id')->nullable()->comment('班主任ID');
            $table->string('invigilator', 100)->nullable()->comment('监考老师');
            
            // 外键关联
            $table->foreign('course_schedule_id')->references('id')->on('course_schedules')->onDelete('set null');
            $table->foreign('student_number')->references('id')->on('students')->onDelete('set null');
            
            // 索引优化查询性能
            $table->index('course_schedule_id');
            $table->index('student_number');
            $table->index('exam_title');
            $table->index('exam_type');
            $table->index('subject');
            $table->index('grade_class');
            $table->index('difficulty_level');
            $table->index('exam_date');
            $table->index('status');
            $table->index('result');
            $table->index('user_id');
            $table->index(['student_number', 'exam_date']);
            $table->index(['course_schedule_id', 'exam_date']);
            
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('exams');
    }
};

