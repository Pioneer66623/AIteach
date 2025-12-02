<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\UserProfileController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\FileUploadController;
use App\Http\Controllers\FileDownloadController;
use App\Http\Controllers\CourseScheduleController;
use App\Http\Controllers\StudentController;
use App\Http\Controllers\StudentScoreController;
use App\Http\Controllers\ExamController;
use App\Http\Controllers\QianwenChatMessageController;
use App\Http\Controllers\FeixiangChatMessageController;
use App\Http\Controllers\FolderController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider and all of them will
| be assigned to the "api" middleware group. Make something great!
|
*/

Route::middleware('auth:sanctum')->get('/user', function (Request $request) {
    return $request->user();
});

// 认证路由
Route::prefix('auth')->group(function () {
    // 用户注册 (需要速率限制保护，仅未登录用户可访问)
    Route::middleware(['guest:sanctum', 'throttle:5,1'])->post('/register', [AuthController::class, 'register']);
    
    // 用户登录 (需要速率限制保护，仅未登录用户可访问)
    Route::middleware(['guest:sanctum', 'throttle:5,1'])->post('/login', [AuthController::class, 'login']);
    
    // 用户退出登录 (需要认证)
    Route::middleware('auth:sanctum')->post('/logout', [AuthController::class, 'logout']);
});

//用户资料路由 (不需要认证)
Route::prefix('user-profiles')->group(function () {
    // 创建用户资料
    Route::post('/', [UserProfileController::class, 'store']);
    
    // 获取用户资料列表
    Route::get('/', [UserController::class, 'index']);
    
    // 获取单个用户（通过user_id）
    Route::get('{user_id}/getUserinfo', [UserController::class, 'show']);
    
    // 更新用户（通过user_id）
    Route::post('{user_id}/updateUserinfo', [UserController::class, 'update']);
    
    // 删除用户（通过user_id）
    Route::delete('{user_id}/deleteUserinfo', [UserController::class, 'destroy']);
});

// 文件上传路由 (不需要认证)
Route::prefix('upload')->group(function () {
    // 单个文件上传（通过URL中的user_id）
    Route::post('/{user_id}/uploadFile', [FileUploadController::class, 'upload'])->where('user_id', '[0-9]+');
    
    // 多个文件上传（通过URL中的user_id）
    Route::post('/{user_id}/multiple', [FileUploadController::class, 'uploadMultiple'])->where('user_id', '[0-9]+');
    
    // // 单个文件上传（通过请求体中的user_id）
    // Route::post('/uploadFile', [FileUploadController::class, 'upload']);
    
    // // 多个文件上传（通过请求体中的user_id）
    // Route::post('/multiple', [FileUploadController::class, 'uploadMultiple']);
    
    // 文件删除
    Route::delete('/{file_id}/deleteFile', [FileUploadController::class, 'delete'])->where('file_id', '[0-9]+');
    
    // 获取文件列表（通过user_id）
    Route::get('/{user_id}/getFile', [FileUploadController::class, 'index']);
    
    // 获取单个文件信息（通过id）
    Route::get('/{id}/getFile', [FileUploadController::class, 'show']);
});

// 文件下载路由 (不需要认证)
Route::prefix('download')->group(function () {
    // 下载文件（通过文件ID）
    Route::get('/{id}/downloadFile', [FileDownloadController::class, 'download'])->where('id', '[0-9]+');
    
    // 下载文件（通过文件路径）
    Route::post('/downloadByPath', [FileDownloadController::class, 'downloadByPath']);
    
    // 批量下载文件（打包为ZIP）
    Route::post('/downloadMultiple', [FileDownloadController::class, 'downloadMultiple']);
    
    // 获取可下载文件列表（通过user_id）
    Route::get('/{user_id}/getFile', [FileDownloadController::class, 'index'])->where('user_id', '[0-9]+');
    
    // 获取单个文件信息（通过id，用于下载预览）
    Route::get('/{id}/getFile', [FileDownloadController::class, 'show'])->where('id', '[0-9]+');
});

// 课程安排路由 (不需要认证)
Route::prefix('course-schedules')->group(function () {
    // 创建课程安排
    Route::post('/createCourse', [CourseScheduleController::class, 'store']);
    
    // 获取课程安排列表（支持查询参数过滤）
    Route::get('/{user_id}/getlist', [CourseScheduleController::class, 'index']);
    
    // // 通过user_id获取课程安排列表
    // Route::get('/getlist/{user_id}', [CourseScheduleController::class, 'indexByUserId']);
    
    // 获取单个课程安排（通过user_id）
    Route::get('/{user_id}/getCourse', [CourseScheduleController::class, 'show']);
    
    // 更新课程安排（通过user_id）
    Route::post('/{user_id}/updateCourse', [CourseScheduleController::class, 'update']);
    
    // 删除课程安排（通过id）
    Route::delete('/{id}/deleteCourse', [CourseScheduleController::class, 'destroy']);
});

// 学生信息路由 (不需要认证)
Route::prefix('students')->group(function () {
    // 创建学生信息
    Route::post('/createStudent', [StudentController::class, 'store']);
    
    // 获取学生信息列表
    Route::get('/{user_id}/getlist-student', [StudentController::class, 'index']);
    
    // 导出学生数据
    Route::get('/export', [StudentController::class, 'export']);
    
    // 获取单个学生信息（通过user_id）
    Route::get('/{id}/getStudent', [StudentController::class, 'show']);
    
    // 获取学生信息（通过学号）
    Route::get('/number/{student_number}/getStudent', [StudentController::class, 'showByStudentNumber']);
    
    // 获取学生信息（通过user_id）
    Route::get('/user/{user_id}/getStudent', [StudentController::class, 'showByUserId']);
    
    // 更新学生信息（通过id）
    Route::put('/{id}', [StudentController::class, 'update']);
    Route::post('/{id}/updateStudent', [StudentController::class, 'update']);
    
    // 删除学生信息（通过id）
    Route::delete('/{id}', [StudentController::class, 'destroy']);
    Route::delete('/{id}/deleteStudent', [StudentController::class, 'destroy']);
});

// 学生成绩管理路由 (不需要认证)
Route::prefix('student-scores')->group(function () {
    // 创建学生成绩记录
    Route::post('/createScore', [StudentScoreController::class, 'store']);
    
    // 获取学生成绩列表（通过user_id）
    Route::get('/{user_id}/getlist', [StudentScoreController::class, 'index']);
    
    // 获取单个学生成绩记录（通过id）
    Route::get('/{id}/getScore', [StudentScoreController::class, 'show']);
    
    // 获取学生成绩列表（通过student_id）
    Route::get('/student/{student_id}/getlist', [StudentScoreController::class, 'showByStudentId']);
    
    // 更新学生成绩记录（通过id）
    Route::put('/{id}', [StudentScoreController::class, 'update']);
    Route::post('/{id}/updateScore', [StudentScoreController::class, 'update']);
    
    // 删除学生成绩记录（通过id）
    Route::delete('/{id}', [StudentScoreController::class, 'destroy']);
    Route::delete('/{id}/deleteScore', [StudentScoreController::class, 'destroy']);
});

// 考试管理路由 (不需要认证)
Route::prefix('exams')->group(function () {
    // 创建考试信息
    Route::post('/{user_id}/createExam', [ExamController::class, 'store']);
    
    // 获取考试信息列表（通过user_id）
    Route::get('/{user_id}/getlist', [ExamController::class, 'index']);
    
    // 获取单个考试信息（通过id）
    Route::get('/{id}/getExam', [ExamController::class, 'show']);
    
    // 更新考试信息（通过id）
    Route::put('/{id}', [ExamController::class, 'update']);
    Route::post('/{id}/updateExam', [ExamController::class, 'update']);
    
    // 删除考试信息（通过id）
    Route::delete('/{id}', [ExamController::class, 'destroy']);
    Route::delete('/{id}/deleteExam', [ExamController::class, 'destroy']);
    
    // 更新考试状态（通过id）
    Route::post('/{id}/updateStatus', [ExamController::class, 'updateStatus']);
});

// 千问大模型聊天路由 (不需要认证)
Route::prefix('qianwen-chat')->group(function () {
    // AI聊天交互接口（发送消息并获取AI回复）
    Route::post('/{user_id}/chat', [QianwenChatMessageController::class, 'chat']);
    
    // 从AI回复的content生成PPT
    Route::post('/{user_id}/generate-ppt', [QianwenChatMessageController::class, 'generatePpt']);
    
    // 创建聊天消息（手动创建，不调用AI）
    Route::post('/{user_id}/createMessage', [QianwenChatMessageController::class, 'store']);
    
    // 获取聊天消息列表（通过user_id）
    Route::get('/{user_id}/getlist', [QianwenChatMessageController::class, 'index']);
    
    // 获取单个聊天消息（通过id）
    Route::get('/{id}/getMessage', [QianwenChatMessageController::class, 'show']);
    
    // 更新聊天消息（通过id）
    Route::put('/{id}', [QianwenChatMessageController::class, 'update']);
    Route::post('/{id}/updateMessage', [QianwenChatMessageController::class, 'update']);
    
    // 删除聊天消息（通过id）
    Route::delete('/{id}', [QianwenChatMessageController::class, 'destroy']);
    Route::delete('/{id}/deleteMessage', [QianwenChatMessageController::class, 'destroy']);
    
    // 获取会话的所有消息（通过session_id）
    Route::get('/session/{session_id}/getMessages', [QianwenChatMessageController::class, 'getMessagesBySession']);
    
    // 删除会话的所有消息（通过session_id）
    Route::delete('/session/{session_id}/deleteMessages', [QianwenChatMessageController::class, 'deleteMessagesBySession']);
    
    // 更新消息状态（通过id）
    Route::post('/{id}/updateStatus', [QianwenChatMessageController::class, 'updateStatus']);
});

// 飞象大模型聊天路由 (不需要认证)
Route::prefix('feixiang-chat')->group(function () {
    // AI聊天交互接口（发送消息并获取AI回复）
    Route::post('/{user_id}/chat', [FeixiangChatMessageController::class, 'chat']);
    
    // 创建聊天消息（手动创建，不调用AI）
    Route::post('/{user_id}/createMessage', [FeixiangChatMessageController::class, 'store']);
    
    // 获取聊天消息列表（通过user_id）
    Route::get('/{user_id}/getlist', [FeixiangChatMessageController::class, 'index']);
    
    // 获取单个聊天消息（通过id）
    Route::get('/{id}/getMessage', [FeixiangChatMessageController::class, 'show']);
    
    // 更新聊天消息（通过id）
    Route::put('/{id}', [FeixiangChatMessageController::class, 'update']);
    Route::post('/{id}/updateMessage', [FeixiangChatMessageController::class, 'update']);
    
    // 删除聊天消息（通过id）
    Route::delete('/{id}', [FeixiangChatMessageController::class, 'destroy']);
    Route::delete('/{id}/deleteMessage', [FeixiangChatMessageController::class, 'destroy']);
    
    // 获取会话的所有消息（通过session_id）
    Route::get('/session/{session_id}/getMessages', [FeixiangChatMessageController::class, 'getMessagesBySession']);
    
    // 删除会话的所有消息（通过session_id）
    Route::delete('/session/{session_id}/deleteMessages', [FeixiangChatMessageController::class, 'deleteMessagesBySession']);
    
    // 更新消息状态（通过id）
    Route::post('/{id}/updateStatus', [FeixiangChatMessageController::class, 'updateStatus']);
});

// 文件夹管理路由 (不需要认证)
Route::prefix('folders')->group(function () {
    // 创建文件夹
    Route::post('/{user_id}/createFolder', [FolderController::class, 'store'])->where('user_id', '[0-9]+');
    
    // 获取文件夹列表（通过folder_id）
    Route::get('/{folder_id}/getlist', [FolderController::class, 'index'])->where('folder_id', '[0-9]+');
    
    // 获取单个文件夹（通过id）
    Route::get('/{id}/getFolder', [FolderController::class, 'show'])->where('id', '[0-9]+');
    
    // 更新文件夹（通过id）
    Route::put('/{id}', [FolderController::class, 'update'])->where('id', '[0-9]+');
    Route::post('/{id}/updateFolder', [FolderController::class, 'update'])->where('id', '[0-9]+');
    
    // 删除文件夹（通过id）
    Route::delete('/{id}', [FolderController::class, 'destroy'])->where('id', '[0-9]+');
    Route::delete('/{id}/deleteFolder', [FolderController::class, 'destroy'])->where('id', '[0-9]+');
});

