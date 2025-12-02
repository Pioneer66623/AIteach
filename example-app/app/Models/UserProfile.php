<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * 用户资料模型
 * 用于存储用户的扩展信息，与 User 模型一对一关联
 */
class UserProfile extends Model
{
    use HasFactory;

    /**
     * 是否自动维护时间戳字段
     * 
     * @var bool
     */
    public $timestamps = true;

    /**
     * 允许批量赋值的字段
     * 这些字段可以通过 create() 或 fill() 方法一次性赋值
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'user_id',         // 关联的用户主键
        'username',      // 名字
        // 'last_name',       // 姓氏
        'email',           // 联系邮箱（可与用户登录邮箱不同）
        'phone',           // 联系电话
        'date_of_birth',   // 出生日期
        'gender',          // 性别：male、female、other
        'address',         // 详细地址
        'city',            // 城市
        'country',         // 国家
        'postal_code',     // 邮政编码
        'avatar',          // 头像文件路径或 URL
        'bio',             // 个人简介
        'subject',         // 科目
        'department',      // 部门
        'is_active',       // 资料是否激活：true 激活，false 未激活
        'last_login_at',   // 最后登录时间
    ];

    /**
     * 需要自动类型转换的字段
     * 在读取或写入时自动进行类型处理
     *
     * @var array<string, string>
     */
    protected $casts = [
        'date_of_birth' => 'date',          // 自动转为 Carbon 日期实例
        'is_active' => 'boolean',           // 自动转为布尔值
        'last_login_at' => 'datetime',      // 自动转为 Carbon 日期时间实例
    ];

    /**
     * 获取拥有此资料的用户
     * 与 User 模型建立一对一的反向关联
     */
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    /**
     * 获取用户的全名
     * 访问器：通过 $profile->full_name 获取
     */
    public function getFullNameAttribute()
    {
        return $this->username ?: '未设置姓名';
    }
}