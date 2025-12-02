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
        Schema::create('students', function (Blueprint $table) {
            $table->id();
            
            // 用户关联字段
            $table->unsignedBigInteger('user_id')->nullable()->comment('关联用户ID');
            
            // 学生基本信息
            $table->string('student_number', 50)->unique()->comment('学号');
            $table->string('name', 50)->comment('姓名');
            $table->enum('gender', ['male', 'female', 'other'])->nullable()->comment('性别');
            $table->date('date_of_birth')->nullable()->comment('出生日期');
            $table->string('id_card', 18)->nullable()->comment('身份证号');
            
            // 学校信息
            $table->string('grade_class', 50)->nullable()->comment('年级班级');
            $table->string('major', 100)->nullable()->comment('专业');
            $table->string('department', 100)->nullable()->comment('院系');
            $table->date('enrollment_date')->nullable()->comment('入学日期');
            $table->date('graduation_date')->nullable()->comment('毕业日期');
            
            // 联系方式
            $table->string('phone', 20)->nullable()->comment('联系电话');
            $table->string('email', 255)->nullable()->comment('邮箱地址');
            $table->text('address')->nullable()->comment('家庭地址');
            $table->string('emergency_contact', 50)->nullable()->comment('紧急联系人');
            $table->string('emergency_phone', 20)->nullable()->comment('紧急联系电话');
            
            // 其他信息
            $table->string('avatar')->nullable()->comment('头像URL');
            $table->text('notes')->nullable()->comment('备注');
            $table->enum('status', ['active', 'inactive', 'graduated', 'suspended'])->default('active')->comment('学生状态');
            
            // 外键关联
            $table->foreign('user_id')->references('id')->on('users')->onDelete('cascade');
            
            // 索引优化查询性能
            $table->index('user_id');
            $table->index('student_number');
            $table->index('name');
            $table->index('grade_class');
            $table->index('major');
            $table->index('department');
            $table->index('status');
            $table->index('enrollment_date');
            
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('students');
    }
};

