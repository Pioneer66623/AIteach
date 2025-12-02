<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('qianwen_chat_messages', function (Blueprint $table) {
            $table->id();
            
            // 用户关联字段
            $table->unsignedBigInteger('user_id')->nullable()->comment('用户ID');
            
            // 会话信息
            $table->string('session_id', 100)->nullable()->comment('会话ID，用于区分不同的对话会话');
            
            // 消息角色和内容
            $table->enum('role', ['user', 'assistant', 'system'])->default('user')->comment('消息角色：user-用户消息，assistant-AI回复，system-系统消息');
            $table->text('content')->charset('utf8mb4')->collation('utf8mb4_unicode_ci')->comment('消息内容');
            
            // 模型信息
            $table->string('model', 100)->nullable()->comment('使用的千问模型版本，如：qwen-turbo、qwen-plus、qwen-max等');
            $table->string('model_version', 50)->nullable()->comment('模型版本号');
            
            // Token使用情况
            $table->integer('input_tokens')->nullable()->default(0)->comment('输入Token数量');
            $table->integer('output_tokens')->nullable()->default(0)->comment('输出Token数量');
            $table->integer('total_tokens')->nullable()->default(0)->comment('总Token数量');
            
            // 请求和响应信息
            $table->text('request_data')->charset('utf8mb4')->collation('utf8mb4_unicode_ci')->nullable()->comment('请求数据（JSON格式）');
            $table->text('response_data')->charset('utf8mb4')->collation('utf8mb4_unicode_ci')->nullable()->comment('响应数据（JSON格式）');
            $table->integer('response_time')->nullable()->comment('响应时间（毫秒）');
            
            // 状态信息
            $table->enum('status', ['pending', 'success', 'failed'])->default('pending')->comment('消息状态：pending-处理中，success-成功，failed-失败');
            $table->text('error_message')->charset('utf8mb4')->collation('utf8mb4_unicode_ci')->nullable()->comment('错误信息（如果失败）');
            $table->string('error_code', 50)->nullable()->comment('错误代码');
            
            // 其他配置
            $table->decimal('temperature', 3, 2)->nullable()->default(0.7)->comment('温度参数');
            $table->integer('max_tokens')->nullable()->comment('最大Token数');
            $table->text('system_prompt')->charset('utf8mb4')->collation('utf8mb4_unicode_ci')->nullable()->comment('系统提示词');
            
            // 外键关联
            $table->foreign('user_id')->references('id')->on('users')->onDelete('set null');
            
            // 索引优化查询性能
            $table->index('user_id');
            $table->index('session_id');
            $table->index('role');
            $table->index('status');
            $table->index('model');
            $table->index('created_at');
            $table->index(['user_id', 'session_id']);
            $table->index(['session_id', 'created_at']);
            
            $table->timestamps();
        });
        
        // 设置表的默认字符集为 utf8mb4（支持 emoji 等 4 字节字符）
        DB::statement('ALTER TABLE `qianwen_chat_messages` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci');
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('qianwen_chat_messages');
    }
};
