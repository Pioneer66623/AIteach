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
        Schema::create('user_profiles', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('user_id')->nullable()->comment('关联用户ID');
            
            // 基本信息 - 符合表单验证规则
            $table->string('username', 50)->comment('用户名/姓名');
            $table->string('email', 255)->comment('邮箱地址');
            $table->string('phone', 20)->comment('电话号码');
            
            // 个人详细信息
            $table->date('date_of_birth')->nullable()->comment('出生日期');
            $table->enum('gender', ['male', 'female', 'other'])->nullable()->comment('性别');
            $table->text('address')->nullable()->comment('地址');
            $table->string('city', 50)->nullable()->comment('城市');
            $table->string('country', 50)->nullable()->comment('国家');
            $table->string('postal_code', 20)->nullable()->comment('邮政编码');
            
            // 用户资料
            $table->string('avatar')->nullable()->comment('头像URL');
            $table->text('bio')->nullable()->comment('个人简介');
            $table->string('subject', 50)->nullable()->comment('专业/科目');
            $table->string('department', 50)->nullable()->comment('部门');
            $table->boolean('is_active')->default(1)->comment('是否激活');
            
            // 外键关联
            $table->foreign('user_id')->references('id')->on('users')->onDelete('cascade');
            
            // 索引优化查询性能
            $table->index('email');
            $table->index('phone');
            $table->index('username');
            $table->index('city');
            $table->index('country');
            $table->index('subject');
            $table->index('department');
            $table->index('is_active');
            
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('user_profiles');
    }
};