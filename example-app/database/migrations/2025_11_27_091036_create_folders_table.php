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
        Schema::create('folders', function (Blueprint $table) {
            $table->id();
            
            // 文件夹基本信息
            $table->string('name', 255)->comment('文件夹名称');
            $table->string('folder_id', 1000)->comment('文件夹ID');
            $table->text('description')->charset('utf8mb4')->collation('utf8mb4_unicode_ci')->nullable()->comment('文件夹描述');
            
            // 层级关系
            $table->unsignedBigInteger('parent_id')->nullable()->comment('父文件夹ID，null表示根文件夹');
            $table->string('path', 1000)->nullable()->comment('完整路径，用于快速查询');
            
            // 用户关联
            $table->unsignedBigInteger('user_id')->nullable()->comment('所属用户ID');
            
            // 排序和显示
            $table->integer('sort_order')->default(0)->comment('排序顺序');
            $table->boolean('is_public')->default(false)->comment('是否公开');
            
            // 文件统计信息
            $table->integer('files_count')->default(0)->comment('文件夹中的文件数量');
            $table->integer('subfolders_count')->default(0)->comment('子文件夹数量');
            $table->unsignedBigInteger('total_size')->default(0)->comment('文件夹中所有文件的总大小（字节）');
            
            // 外键关联
            $table->foreign('parent_id')->references('id')->on('folders')->onDelete('cascade');
            $table->foreign('user_id')->references('id')->on('users')->onDelete('cascade');
            
            // 索引优化查询性能
            $table->index('parent_id');
            $table->index('user_id');
            $table->index('path');
            $table->index('folder_id');
            $table->index(['user_id', 'parent_id']);
            $table->index(['user_id', 'sort_order']);
            
            $table->timestamps();
        });
        
        // 设置表的默认字符集为 utf8mb4（支持 emoji 等 4 字节字符）
        DB::statement('ALTER TABLE `folders` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci');
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('folders');
    }
};
