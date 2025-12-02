<?php

use App\Http\Controllers\FileUploadController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Web Routes
|--------------------------------------------------------------------------
|
| Here is where you can register web routes for your application. These
| routes are loaded by the RouteServiceProvider and all of them will
| be assigned to the "web" middleware group. Make something great!
|
*/

Route::get('/', function () {
    return view('welcome');
});

/*
|--------------------------------------------------------------------------
| 文件上传相关路由
|--------------------------------------------------------------------------
*/
// 显示文件上传表单
Route::get('/file-upload', [FileUploadController::class, 'index'])->name('file-upload.index');

// Route::get(
//     '/file-upload/test',
//     function () {
//         return view('file-upload.from');
//     }
// );
// // 处理单个文件上传
// Route::post('/file-upload/upload', [FileUploadController::class, 'upload'])->name('file-upload.upload');

// // 处理多个文件上传
// Route::post('/file-upload/upload-multiple', [FileUploadController::class, 'uploadMultiple'])->name('file-upload.upload-multiple');

// // 删除文件
// Route::delete('/file-upload/delete', [FileUploadController::class, 'delete'])->name('file-upload.delete');
