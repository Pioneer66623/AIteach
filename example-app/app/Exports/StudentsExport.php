<?php

namespace App\Exports;

use Maatwebsite\Excel\Concerns\FromArray;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithTitle;

class StudentsExport implements FromArray, WithHeadings, WithTitle
{
    protected $data;

    public function __construct(array $data)
    {
        $this->data = $data;
    }

    /**
     * 返回要导出的数据数组
     *
     * @return array
     */
    public function array(): array
    {
        // 移除表头，只返回数据行
        return array_slice($this->data, 1);
    }

    /**
     * 返回表头
     *
     * @return array
     */
    public function headings(): array
    {
        // 返回第一行作为表头
        return $this->data[0] ?? [];
    }

    /**
     * 返回工作表标题
     *
     * @return string
     */
    public function title(): string
    {
        return '学生信息';
    }
}

