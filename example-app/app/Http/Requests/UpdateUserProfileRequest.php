<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Contracts\Validation\Validator;
use Illuminate\Http\JsonResponse;

class UpdateUserProfileRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true; // 可以根据实际需求调整授权逻辑
    }

    /**
     * Get the validation rules that apply to the request.
     */
    public function rules(): array
    {
        return [
            'user_id' => 'sometimes|exists:users,id',
            'username' => 'sometimes|string|max:50',
            // 'last_name' => 'sometimes|string|max:50',
            'email' => 'sometimes|email|max:255',
            'phone' => 'nullable|string|max:20',
            'date_of_birth' => 'nullable|date|before:today',
            'gender' => 'nullable|in:male,female,other',
            'address' => 'nullable|string|max:255',
            'city' => 'nullable|string|max:50',
            'country' => 'nullable|string|max:50',
            'postal_code' => 'nullable|string|max:20',
            'avatar' => 'nullable|url',
            'bio' => 'nullable|string|max:500',
            'subject' => 'sometimes|string|max:50',
            'department' => 'sometimes|string|max:50',
            'is_active' => 'sometimes|boolean',
        ];
    }

    /**
     * Get the error messages for the defined validation rules.
     */
    public function messages(): array
    {
        return [
            'user_id.exists' => '用户不存在',
            'username.string' => '姓名必须是字符串',
            'username.max' => '姓名不能超过50个字符',
            // 'last_name.string' => '姓必须是字符串',
            // 'last_name.max' => '姓不能超过50个字符',
            'email.email' => '邮箱格式不正确',
            'email.max' => '邮箱不能超过255个字符',
            'phone.string' => '电话必须是字符串',
            'phone.max' => '电话不能超过20个字符',
            'date_of_birth.date' => '出生日期格式不正确',
            'date_of_birth.before' => '出生日期不能是今天或未来日期',
            'gender.in' => '性别只能是 male、female 或 other',
            'address.string' => '地址必须是字符串',
            'address.max' => '地址不能超过255个字符',
            'city.string' => '城市必须是字符串',
            'city.max' => '城市不能超过50个字符',
            'country.string' => '国家必须是字符串',
            'country.max' => '国家不能超过50个字符',
            'postal_code.string' => '邮政编码必须是字符串',
            'postal_code.max' => '邮政编码不能超过20个字符',
            'avatar.url' => '头像URL格式不正确',
            'bio.string' => '个人简介必须是字符串',
            'bio.max' => '个人简介不能超过500个字符',
            'subject.string' => '科目必须是字符串',
            'subject.max' => '科目不能超过50个字符',
            'department.string' => '部门必须是字符串',
            'department.max' => '部门不能超过50个字符',
            'is_active.boolean' => '激活状态必须是布尔值',
        ];
    }

    /**
     * Handle a failed validation attempt.
     */
    protected function failedValidation(Validator $validator)
    {
        throw new HttpResponseException(
            response()->json([
                'success' => false,
                'message' => '输入数据验证失败',
                'errors' => $validator->errors()
            ], 422)
        );
    }
}