# User Profile API 使用说明

## 问题修复
✅ **已修复**: 解决了表单验证失败时重定向到首页而不是返回JSON错误的问题
- 现在验证失败会返回422状态码和JSON格式的错误信息
- 详细的错误信息会在"errors"字段中显示

## 新增用户资料

### API 端点
- **URL**: `POST /api/user-profiles`
- **认证**: 需要 Bearer Token (Sanctum)

### 请求示例

#### Request Headers
```
Content-Type: application/json
Authorization: Bearer {your_token}
```

#### Request Body
```json
{
    "user_id": 1,
    "first_name": "张三",
    "last_name": "李四",
    "email": "zhangsan@example.com",
    "phone": "13800138000",
    "date_of_birth": "1990-01-01",
    "gender": "male",
    "address": "北京市朝阳区",
    "city": "北京",
    "country": "中国",
    "postal_code": "100000",
    "avatar": "https://example.com/avatar.jpg",
    "bio": "这是一个用户简介",
    "is_active": true
}
```

#### 必填字段
- `user_id`: 用户ID
- `first_name`: 名字
- `last_name`: 姓
- `email`: 邮箱

#### 可选字段
- `phone`: 电话号码
- `date_of_birth`: 出生日期
- `gender`: 性别 (male/female/other)
- `address`: 地址
- `city`: 城市
- `country`: 国家
- `postal_code`: 邮政编码
- `avatar`: 头像URL
- `bio`: 个人简介
- `is_active`: 是否激活 (默认 true)

### 响应示例

#### 成功响应 (201)
```json
{
    "success": true,
    "message": "用户资料创建成功",
    "data": {
        "id": 1,
        "user_id": 1,
        "first_name": "张三",
        "last_name": "李四",
        "email": "zhangsan@example.com",
        "phone": "13800138000",
        "date_of_birth": "1990-01-01",
        "gender": "male",
        "address": "北京市朝阳区",
        "city": "北京",
        "country": "中国",
        "postal_code": "100000",
        "avatar": "https://example.com/avatar.jpg",
        "bio": "这是一个用户简介",
        "is_active": true,
        "last_login_at": null,
        "created_at": "2023-12-01T10:00:00.000000Z",
        "updated_at": "2023-12-01T10:00:00.000000Z",
        "user": {
            "id": 1,
            "name": "用户名",
            "email": "user@example.com"
        }
    }
}
```

#### 错误响应 (500)
```json
{
    "success": false,
    "message": "用户资料创建失败",
    "error": "用户不存在"
}
```

## 创建的文件

1. **模型**: `app/Models/UserProfile.php`
2. **控制器**: `app/Http/Controllers/UserProfileController.php`
3. **服务层**: `app/Services/UserProfileService.php`
4. **请求验证**: `app/Http/Requests/CreateUserProfileRequest.php`
5. **服务提供者**: `app/Providers/UserProfileServiceProvider.php`
6. **路由配置**: `routes/api.php` (已更新)

## 字段验证规则

- `first_name`: 必填，最大50字符
- `last_name`: 必填，最大50字符
- `email`: 必填，邮箱格式，最大255字符
- `phone`: 可选，最大20字符
- `date_of_birth`: 可选，日期格式，不能是未来日期
- `gender`: 可选，值为 male/female/other
- `address`: 可选，最大255字符
- `city`: 可选，最大50字符
- `country`: 可选，最大50字符
- `postal_code`: 可选，最大20字符
- `avatar`: 可选，URL格式
- `bio`: 可选，最大500字符

## 特殊功能

1. **全名属性**: `$userProfile->full_name` 返回 "first_name last_name"
2. **用户关系**: `$userProfile->user` 返回关联的 User 模型
3. **数据验证**: 完整的输入验证和错误消息
4. **事务处理**: 使用数据库事务确保数据一致性
5. **日志记录**: 成功和失败的操作都会记录日志