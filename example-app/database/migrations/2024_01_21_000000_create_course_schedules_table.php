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
        Schema::create('course_schedules', function (Blueprint $table) {
            $table->id();
            
            // 用户关联字段
            $table->unsignedBigInteger('user_id')->nullable()->comment('关联用户ID');
            $table->string('username', 50)->comment('用户名');
            
            // 课程基本信息
            $table->string('title', 255)->comment('课程标题');
            $table->string('grade', 50)->comment('年级');
            $table->string('subject', 50)->comment('学科');
            $table->enum('difficulty_level', ['beginner', 'intermediate', 'advanced', 'expert'])->comment('难度等级');
            $table->integer('duration')->comment('课程时长（分钟）');
            $table->text('description')->nullable()->comment('课程描述');
            
            // 外键关联
            $table->foreign('user_id')->references('id')->on('users')->onDelete('cascade');
            
            // 索引优化查询性能
            $table->index('user_id');
            $table->index('username');
            $table->index('title');
            $table->index('grade');
            $table->index('subject');
            $table->index('difficulty_level');
            
            // 时间戳
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('course_schedules');
    }
};