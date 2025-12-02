<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Contracts\Validation\Validator;
use Illuminate\Http\JsonResponse;

class CreateUserProfileRequest extends FormRequest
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
            // 'user_id' => 'nullable|exists:users,id',  // 不需要user_id，系统自动处理
            'username' => 'required|string|max:50',
            // 'last_name' => 'nullable|string|max:50',
            'email' => 'required|email|max:255',
            'phone' => 'required|string|max:20',
            'date_of_birth' => 'nullable|date|before:today',
            'gender' => 'nullable|in:male,female,other',
            'address' => 'nullable|string|max:255',
            'city' => 'nullable|string|max:50',
            'country' => 'nullable|string|max:50',
            'postal_code' => 'nullable|string|max:20',
            'avatar' => 'nullable|url',
            'bio' => 'nullable|string|max:500',
            'subject' => 'nullable|string|max:50',
            'department' => 'nullable|string|max:50',
            'is_active' => 'nullable|in:1,0',
        ];
    }

    /**
     * Get the error messages for the defined validation rules.
     */
    public function messages(): array
    {
        return [
            'user_id.required' => '用户ID是必填项',
            'user_id.exists' => '用户不存在',
            'username.required' => '姓名是必填项',
            'username.max' => '姓名不能超过50个字符',
            // 'last_name.required' => '姓是必填项',
            // 'last_name.max' => '姓不能超过50个字符',
            'email.required' => '邮箱是必填项',
            'email.email' => '邮箱格式不正确',
            'email.max' => '邮箱不能超过255个字符',
            'phone.max' => '电话不能超过20个字符',
            'date_of_birth.date' => '出生日期格式不正确',
            'date_of_birth.before' => '出生日期不能是今天或未来日期',
            'gender.in' => '性别只能是 male、female 或 other',
            'address.max' => '地址不能超过255个字符',
            'city.max' => '城市不能超过50个字符',
            'country.max' => '国家不能超过50个字符',
            'postal_code.max' => '邮政编码不能超过20个字符',
            'avatar.url' => '头像URL格式不正确',
            'subject.max' => '专业不能超过50个字符',
            'department.max' => '部门不能超过50个字符',
            'bio.max' => '个人简介不能超过500个字符',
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