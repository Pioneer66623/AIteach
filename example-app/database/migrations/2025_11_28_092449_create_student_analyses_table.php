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
        Schema::create('student_analyses', function (Blueprint $table) {
            $table->id();
            
            // 学生关联字段
            $table->unsignedBigInteger('student_id')->comment('学生ID');
            
            // 学科信息
            $table->string('subject', 100)->comment('学科');
            $table->string('current_semester', 50)->nullable()->comment('本学期');
            
            // 学习时长（单位：分钟）
            $table->integer('total_study_time')->default(0)->comment('总学习时长（分钟）');
            
            // 成绩相关
            $table->decimal('score', 5, 2)->nullable()->comment('成绩');
            $table->decimal('average_score', 5, 2)->nullable()->comment('平均成绩');
            
            // 任务相关
            $table->integer('completed_tasks')->default(0)->comment('已完成任务数');
            $table->integer('pending_tasks')->default(0)->comment('待完成任务数');
            
            // 时间相关
            $table->string('last_month', 50)->nullable()->comment('上月');
            $table->text('monthly_goal')->nullable()->comment('本月目标');
            
            // 补充字段
            $table->integer('total_tasks')->default(0)->comment('总任务数');
            $table->decimal('completion_rate', 5, 2)->default(0)->comment('任务完成率（百分比）');
            $table->integer('study_days')->default(0)->comment('学习天数');
            $table->integer('current_month_study_time')->default(0)->comment('本月学习时长（分钟）');
            $table->integer('last_month_study_time')->default(0)->comment('上月学习时长（分钟）');
            $table->decimal('current_month_average_score', 5, 2)->nullable()->comment('本月平均成绩');
            $table->decimal('last_month_average_score', 5, 2)->nullable()->comment('上月平均成绩');
            $table->text('analysis_notes')->nullable()->comment('分析备注');
            $table->date('analysis_date')->nullable()->comment('分析日期');
            
            // 外键关联
            $table->foreign('student_id')->references('id')->on('students')->onDelete('cascade');
            
            // 索引优化查询性能
            $table->index('student_id');
            $table->index('subject');
            $table->index('current_semester');
            $table->index('analysis_date');
            $table->index(['student_id', 'subject']);
            $table->index(['student_id', 'current_semester']);
            
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('student_analyses');
    }
};
