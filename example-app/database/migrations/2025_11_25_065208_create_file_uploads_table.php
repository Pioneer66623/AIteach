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
        Schema::create('file_uploads', function (Blueprint $table) {
            $table->id();
            
            // 文件ID（自动递增：1, 2, 3...）
            $table->unsignedBigInteger('file_id')->nullable()->comment('文件ID（自动递增）');
            
            // 用户关联字段
            $table->unsignedBigInteger('user_id')->nullable()->comment('上传用户ID');
            $table->string('folder_id', 1000)->nullable()->comment('文件夹ID');
            
            // 文件基本信息
            $table->string('original_name', 255)->comment('原始文件名');
            $table->string('file_name', 255)->comment('存储的文件名');
            $table->string('path', 500)->comment('文件存储路径');
            $table->string('url', 500)->nullable()->comment('文件访问URL');
            $table->string('load_count', 500)->nullable()->comment('下载次数');
            
            // 文件属性
            $table->string('mime_type', 100)->comment('MIME类型');
            $table->unsignedBigInteger('size')->comment('文件大小（字节）');
            $table->string('disk', 50)->default('public')->comment('存储磁盘名称');
            $table->string('directory', 255)->nullable()->comment('存储目录');
            
            // 其他信息
            $table->text('description')->nullable()->comment('文件描述');
            $table->enum('status', ['active', 'deleted'])->default('active')->comment('文件状态');
            
            // 外键关联
            $table->foreign('user_id')->references('id')->on('users')->onDelete('set null');
            
            // 索引优化查询性能
            $table->index('file_id');
            $table->index('user_id');
            $table->index('folder_id');
            $table->index('file_name');
            $table->index('mime_type');
            $table->index('disk');
            $table->index('load_count');
            $table->index('status');
            $table->index('created_at');
            
            $table->timestamps();
        });
        
        // path字段使用前缀索引（前255个字符）避免索引键过长
        DB::statement('ALTER TABLE `file_uploads` ADD INDEX `file_uploads_path_index` (`path`(255))');
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('file_uploads');
    }
};
