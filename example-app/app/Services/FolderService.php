<?php

namespace App\Services;

use App\Models\Folder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class FolderService
{
    /**
     * 创建文件夹
     */
    public function createFolder(array $data): Folder
    {
        DB::beginTransaction();
        
        try {
            // 验证父文件夹是否存在
            if (!empty($data['parent_id'])) {
                $parentFolder = Folder::find($data['parent_id']);
                if (!$parentFolder) {
                    throw new \Exception('父文件夹不存在');
                }
                
                // 验证父文件夹是否属于同一用户
                if ($parentFolder->user_id != $data['user_id']) {
                    throw new \Exception('无权访问该父文件夹');
                }
                
                // 生成路径
                $data['path'] = $parentFolder->path ? $parentFolder->path . '/' . $data['name'] : $data['name'];
            } else {
                $data['path'] = $data['name'];
            }
            
            // 检查同级文件夹下是否存在同名文件夹
            $existingFolder = Folder::where('user_id', $data['user_id'])
                ->where('parent_id', $data['parent_id'] ?? null)
                ->where('name', $data['name'])
                ->first();
            
            if ($existingFolder) {
                throw new \Exception('该文件夹名称已存在');
            }
            
            // 生成唯一的folder_id（递增数字：1, 2, 3...）
            // 获取当前最大的folder_id（转换为整数）
            $maxFolderId = Folder::selectRaw('MAX(CAST(folder_id AS UNSIGNED)) as max_id')->value('max_id');
            $folder_id = ($maxFolderId ?? 0) + 1;
            $data['folder_id'] = (string)$folder_id; // 转换为字符串存储
            
            // 创建文件夹（会自动插入数据库并生成 id）
            $folder = Folder::create($data);
            
            // 更新父文件夹的子文件夹数量
            if (!empty($data['parent_id'])) {
                Folder::where('id', $data['parent_id'])->increment('subfolders_count');
            }
            
            DB::commit();
            
            // 刷新模型以确保获取数据库中的最新数据（包括 folder_id）
            $folder->refresh();
            
            Log::info('文件夹创建成功', [
                'id' => $folder->id,
                'folder_id' => $folder->folder_id,
                'name' => $folder->name,
                'user_id' => $folder->user_id,
                'parent_id' => $folder->parent_id
            ]);
            
            return $folder->load(['user', 'parent']);
            
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('文件夹创建失败', [
                'error' => $e->getMessage(),
                'data' => $data
            ]);
            throw $e;
        }
    }
    
    /**
     * 获取文件夹列表
     */
    public function getAllFolders(array $filters = [], array $sort = [], int $perPage = 15)
    {
        try {
            $query = Folder::with(['user', 'parent']);
            
            // 应用过滤器
            if (!empty($filters['user_id'])) {
                $query->where('user_id', $filters['user_id']);
            }
            
            if (isset($filters['parent_id'])) {
                if ($filters['parent_id'] === null || $filters['parent_id'] === 'null') {
                    $query->whereNull('parent_id');
                } else {
                    $query->where('parent_id', $filters['parent_id']);
                }
            }
            
            if (!empty($filters['name'])) {
                $query->where('name', 'like', "%{$filters['name']}%");
            }
            
            if (isset($filters['is_public'])) {
                $query->where('is_public', $filters['is_public']);
            }
            
            if (!empty($filters['search'])) {
                $search = $filters['search'];
                $query->where(function($q) use ($search) {
                    $q->where('name', 'like', "%{$search}%")
                      ->orWhere('description', 'like', "%{$search}%");
                });
            }
            
            // 应用排序
            if (!empty($sort['sort_field']) && !empty($sort['sort_direction'])) {
                $query->orderBy($sort['sort_field'], $sort['sort_direction']);
            } else {
                $query->orderBy('sort_order')->orderBy('created_at', 'desc');
            }
            
            // 分页
            $folders = $query->paginate($perPage);
            
            Log::info('获取文件夹列表成功', [
                'total' => $folders->total(),
                'per_page' => $perPage
            ]);
            
            return $folders;
            
        } catch (\Exception $e) {
            Log::error('获取文件夹列表失败', [
                'error' => $e->getMessage(),
                'filters' => $filters
            ]);
            throw $e;
        }
    }
    
    /**
     * 获取单个文件夹
     */
    public function getFolderById(int $id): Folder
    {
        try {
            $folder = Folder::with(['user', 'parent', 'children'])->find($id);
            
            if (!$folder) {
                throw new \Exception('文件夹不存在');
            }
            
            return $folder;
            
        } catch (\Exception $e) {
            Log::error('获取文件夹失败', [
                'error' => $e->getMessage(),
                'folder_id' => $id
            ]);
            throw $e;
        }
    }
    
    /**
     * 更新文件夹
     */
    public function updateFolder(int $id, array $data): Folder
    {
        DB::beginTransaction();
        
        try {
            $folder = Folder::find($id);
            
            if (!$folder) {
                throw new \Exception('文件夹不存在');
            }
            
            // 如果更新父文件夹
            if (isset($data['parent_id']) && $data['parent_id'] != $folder->parent_id) {
                // 验证父文件夹是否存在
                if (!empty($data['parent_id'])) {
                    $parentFolder = Folder::find($data['parent_id']);
                    if (!$parentFolder) {
                        throw new \Exception('父文件夹不存在');
                    }
                    
                    // 验证父文件夹是否属于同一用户
                    if ($parentFolder->user_id != $folder->user_id) {
                        throw new \Exception('无权访问该父文件夹');
                    }
                    
                    // 不能将文件夹移动到自己的子文件夹中
                    if ($this->isDescendant($data['parent_id'], $id)) {
                        throw new \Exception('不能将文件夹移动到自己的子文件夹中');
                    }
                    
                    // 生成新路径
                    $data['path'] = $parentFolder->path ? $parentFolder->path . '/' . ($data['name'] ?? $folder->name) : ($data['name'] ?? $folder->name);
                } else {
                    $data['path'] = $data['name'] ?? $folder->name;
                }
                
                // 更新子文件夹的路径
                $this->updateChildrenPaths($id, $data['path']);
                
                // 更新父文件夹的子文件夹数量
                if ($folder->parent_id) {
                    Folder::where('id', $folder->parent_id)->decrement('subfolders_count');
                }
                if (!empty($data['parent_id'])) {
                    Folder::where('id', $data['parent_id'])->increment('subfolders_count');
                }
            } elseif (isset($data['name']) && $data['name'] != $folder->name) {
                // 如果只更新名称，需要更新路径
                $parentPath = $folder->parent ? ($folder->parent->path ? $folder->parent->path . '/' : '') : '';
                $data['path'] = $parentPath . $data['name'];
                
                // 更新子文件夹的路径
                $this->updateChildrenPaths($id, $data['path']);
            }
            
            // 检查同级文件夹下是否存在同名文件夹
            if (isset($data['name']) && $data['name'] != $folder->name) {
                $parentId = $data['parent_id'] ?? $folder->parent_id;
                $existingFolder = Folder::where('user_id', $folder->user_id)
                    ->where('parent_id', $parentId)
                    ->where('name', $data['name'])
                    ->where('id', '!=', $id)
                    ->first();
                
                if ($existingFolder) {
                    throw new \Exception('该文件夹名称已存在');
                }
            }
            
            // 更新文件夹
            $folder->update($data);
            
            DB::commit();
            
            Log::info('文件夹更新成功', [
                'folder_id' => $id,
                'data' => $data
            ]);
            
            return $folder->fresh(['user', 'parent']);
            
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('文件夹更新失败', [
                'error' => $e->getMessage(),
                'folder_id' => $id,
                'data' => $data
            ]);
            throw $e;
        }
    }
    
    /**
     * 删除文件夹
     */
    public function deleteFolder(int $id): bool
    {
        DB::beginTransaction();
        
        try {
            $folder = Folder::find($id);
            
            if (!$folder) {
                throw new \Exception('文件夹不存在');
            }
            
            // 检查是否有子文件夹
            if ($folder->children()->count() > 0) {
                throw new \Exception('该文件夹下存在子文件夹，无法删除');
            }
            
            // 检查是否有文件（这里假设文件表有 folder_id 字段）
            // 如果 file_uploads 表有 folder_id 字段，可以取消注释下面的代码
            // if (\App\Models\FileUpload::where('folder_id', $id)->count() > 0) {
            //     throw new \Exception('该文件夹下存在文件，无法删除');
            // }
            
            // 更新父文件夹的子文件夹数量
            if ($folder->parent_id) {
                Folder::where('id', $folder->parent_id)->decrement('subfolders_count');
            }
            
            // 删除文件夹
            $folder->delete();
            
            DB::commit();
            
            Log::info('文件夹删除成功', [
                'folder_id' => $id
            ]);
            
            return true;
            
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('文件夹删除失败', [
                'error' => $e->getMessage(),
                'folder_id' => $id
            ]);
            throw $e;
        }
    }
    
    /**
     * 检查是否是后代文件夹
     */
    private function isDescendant(int $parentId, int $childId): bool
    {
        $current = Folder::find($parentId);
        
        while ($current) {
            if ($current->parent_id == $childId) {
                return true;
            }
            $current = $current->parent;
        }
        
        return false;
    }
    
    /**
     * 更新子文件夹的路径
     */
    private function updateChildrenPaths(int $parentId, string $parentPath): void
    {
        $children = Folder::where('parent_id', $parentId)->get();
        
        foreach ($children as $child) {
            $newPath = $parentPath . '/' . $child->name;
            $child->update(['path' => $newPath]);
            
            // 递归更新子文件夹的路径
            $this->updateChildrenPaths($child->id, $newPath);
        }
    }
}

