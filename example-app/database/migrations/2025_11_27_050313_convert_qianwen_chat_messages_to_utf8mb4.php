<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     * 将 qianwen_chat_messages 表的字符集转换为 utf8mb4 以支持 emoji 等 4 字节字符
     */
    public function up(): void
    {
        // 修改表的默认字符集和排序规则
        DB::statement('ALTER TABLE `qianwen_chat_messages` CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci');
        
        // 确保所有文本字段都使用 utf8mb4
        DB::statement('ALTER TABLE `qianwen_chat_messages` MODIFY `content` TEXT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci');
        DB::statement('ALTER TABLE `qianwen_chat_messages` MODIFY `error_message` TEXT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci');
        DB::statement('ALTER TABLE `qianwen_chat_messages` MODIFY `request_data` TEXT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci');
        DB::statement('ALTER TABLE `qianwen_chat_messages` MODIFY `response_data` TEXT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci');
        DB::statement('ALTER TABLE `qianwen_chat_messages` MODIFY `system_prompt` TEXT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci');
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // 回滚到 utf8（不推荐，但为了完整性提供）
        DB::statement('ALTER TABLE `qianwen_chat_messages` CONVERT TO CHARACTER SET utf8 COLLATE utf8_unicode_ci');
    }
};
