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
        Schema::create('student_scores', function (Blueprint $table) {
            $table->id();
            
            // 学生关联字段
            $table->unsignedBigInteger('student_id')->comment('学生ID');
            $table->string('student_name', 50)->comment('学生名字');
            
            // 用户关联字段
            $table->unsignedBigInteger('user_id')->nullable()->comment('用户ID');
            
            // 考试信息
            $table->string('exam_name', 255)->comment('考试名称');
            $table->string('subject', 100)->comment('科目');
            $table->dateTime('exam_date')->comment('考试时间');
            
            // 成绩信息
            $table->decimal('score', 5, 2)->nullable()->comment('分数');
            $table->decimal('total_score', 5, 2)->nullable()->comment('总分');
            
            // 备注
            $table->text('remark')->nullable()->comment('备注');
            
            // 外键关联
            $table->foreign('student_id')->references('id')->on('students')->onDelete('cascade');
            $table->foreign('user_id')->references('id')->on('users')->onDelete('set null');
            
            // 索引优化查询性能
            $table->index('student_id');
            $table->index('student_name');
            $table->index('user_id');
            // 注意：exam_name 字段过长，不单独创建索引以避免超过MySQL索引长度限制
            $table->index('subject');
            $table->index('exam_date');
            $table->index(['student_id', 'subject']);
            $table->index(['student_id', 'exam_date']);
            $table->index(['user_id', 'exam_date']);
            
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('student_scores');
    }
};
