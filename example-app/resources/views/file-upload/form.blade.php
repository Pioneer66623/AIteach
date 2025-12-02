<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>文件上传</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.1.3/dist/css/bootstrap.min.css" rel="stylesheet">
    <style>
        body {
            padding-top: 2rem;
            padding-bottom: 2rem;
        }
        .card {
            margin-bottom: 2rem;
        }
        .form-group {
            margin-bottom: 1.5rem;
        }
        .alert {
            margin-top: 1rem;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="row justify-content-center">
            <div class="col-md-8">
                <h1 class="text-center mb-5">文件上传演示</h1>
                
                <!-- 状态消息 -->
                @if (session('success'))
                    <div class="alert alert-success">
                        {{ session('success') }}
                    </div>
                @endif
                
                @if (session('error'))
                    <div class="alert alert-danger">
                        {{ session('error') }}
                    </div>
                @endif
                
                <!-- 单个文件上传 -->
                <div class="card">
                    <div class="card-header">
                        单个文件上传
                    </div>
                    <div class="card-body">
                        <form action="{{ route('file-upload.upload') }}" method="POST" enctype="multipart/form-data">
                            @csrf
                            <div class="form-group">
                                <label for="singleFile">选择文件</label>
                                <input type="file" class="form-control-file" id="singleFile" name="file" required>
                                <small class="form-text text-muted">支持jpg、png、gif、pdf、doc、docx、xls、xlsx格式，文件大小不超过5MB</small>
                            </div>
                            <div class="form-group">
                                <label for="directory">存储目录（可选）</label>
                                <input type="text" class="form-control" id="directory" name="directory" value="uploads" placeholder="例如: uploads">
                            </div>
                            <button type="submit" class="btn btn-primary">上传文件</button>
                        </form>
                    </div>
                </div>
                
                <!-- 多个文件上传 -->
                <div class="card">
                    <div class="card-header">
                        多个文件上传
                    </div>
                    <div class="card-body">
                        <form action="{{ route('file-upload.upload-multiple') }}" method="POST" enctype="multipart/form-data">
                            @csrf
                            <div class="form-group">
                                <label for="multipleFiles">选择文件</label>
                                <input type="file" class="form-control-file" id="multipleFiles" name="files[]" multiple required>
                                <small class="form-text text-muted">支持jpg、png、gif、pdf、doc、docx、xls、xlsx格式，单个文件大小不超过5MB</small>
                            </div>
                            <div class="form-group">
                                <label for="multiDirectory">存储目录（可选）</label>
                                <input type="text" class="form-control" id="multiDirectory" name="directory" value="uploads" placeholder="例如: uploads">
                            </div>
                            <button type="submit" class="btn btn-primary">上传文件</button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    </div>
    
    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.1.3/dist/js/bootstrap.bundle.min.js"></script>
</body>
</html>