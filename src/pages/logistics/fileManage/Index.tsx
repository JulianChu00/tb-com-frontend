/*
 * @fileTile: 角色管理
 * @Description:
 * @Autor: zsf
 * @Date: 2022-07-13 09:49:08
 * @LastEditTime: 2024-01-23 10:02:24
 */

import React, { useState, useRef, useEffect } from 'react';
import { Button, message, Tag } from 'antd';
import { GridContent } from '@ant-design/pro-layout';
import type { ActionType } from '@ant-design/pro-table';
import ProTable from '@ant-design/pro-table';
import { fileTypeList, orderStatusList, PAGE_PROPS } from '@/utils/common';
import { getFormatDate, exportData } from '@/utils/utils';
import { getFileList } from '@/services/Logistics';
import { useModel } from 'umi';

import AbnormalDataModal from './components/AbnormalDataModal';
import { LoadingG } from '@/components/Loading';
export default function FileManage(props: any) {
  const { initialState } = useModel('@@initialState');
  const currentUser = initialState?.currentUser?.user;

  const ref = useRef<ActionType>();
  // 表格loading
  const [loading, setLoading] = useState(false);
  const [exportLoading, setExportLoading] = useState(false); //导出loading
  const [abnormalModalVisible, setAbnormalModalVisible] = useState(false); //异常数据弹窗
  const [selectItem, setSelectItem] = useState({}); //查看单个数据
  const [fileUploadType, setFileUploadType] = useState([]); //文件类型

  const columns = [
    {
      title: '文件名称',
      ellipsis: true,
      dataIndex: 'fileName',
      width: 200,
      align: 'center',
    },
    {
      title: '文件类型',
      width: 100,
      ellipsis: true,
      dataIndex: 'fileType',
      valueType: 'select',
      align: 'center',
      fieldProps: {
        showSearch: true,
        options: fileUploadType,
        fieldNames: {
          allowClear: true,
          label: 'dictLabel',
          value: 'dictValue',
        },
        filterOption: (input, option) =>
          (option?.dictLabel ?? '').toLowerCase().includes(input.toLowerCase()),
      },

      renderText: (text: string, record: any) => {
        return <span>{record.fileTypeTxt}</span>;
      },
    },
    {
      title: '文件路径',
      width: 200,
      search: false,
      ellipsis: true,
      align: 'center',
      dataIndex: 'filePath',
    },
    {
      title: '创建时间',
      width: 200,
      ellipsis: true,
      dataIndex: 'fileCreateTime',
      align: 'center',
      valueType: 'dateRange',
      render: (text: any, record: any) => {
        return <span>{getFormatDate(record.fileCreateTime)}</span>;
      },
    },
    {
      title: '创建人',
      ellipsis: true,
      width: 150,
      dataIndex: 'fileCreateName',
      align: 'center',
      search: false,
    },
    {
      title: '创建人',
      ellipsis: true,
      width: 150,
      dataIndex: 'searchValue',
      key: 'searchValue',
      align: 'center',
      hideInTable: true,
      fieldProps: {
        placeholder: '姓名或工号模糊搜索',
      },
    },
    {
      title: '工号',
      search: false,
      ellipsis: true,
      width: 100,
      align: 'center',
      dataIndex: 'employeeNo',
    },
    {
      title: '所属组织',
      search: false,
      ellipsis: true,
      width: 100,
      align: 'center',
      dataIndex: 'employeeOrg',
    },
    {
      title: '状态',
      ellipsis: true,
      width: 100,
      dataIndex: 'fileStatus',
      valueType: 'radio',
      valueEnum: orderStatusList,
      align: 'center',
      initialValue: '0',
      renderText: (text: number, record: any) => {
        const colorData = {
          1: '#87d068',
          2: '#f50',
        };
        return <Tag color={colorData[text]}>{record.fileStatusTxt}</Tag>;
      },
    },
    {
      title: '查看异常',
      search: false,
      ellipsis: true,
      align: 'center',
      width: 100,
      dataIndex: 'orderTotalNumber',
      renderText: (text: string, record: any) => {
        const { fileStatus } = record;
        if (fileStatus !== 1) {
          return (
            <span
              style={{ textDecorationLine: 'underline', cursor: 'pointer' }}
              onClick={() => {
                handleCheckFile(record);
              }}
            >
              查看异常数据
            </span>
          );
        }
      },
    },

    {
      title: '操作',
      width: 200,
      dataIndex: 'actionMan',
      key: 'action',
      fixed: 'right',
      align: 'center',
      search: false,
      render: (text: string, record: any) => {
        const { fileStatus, filePath } = record;
        return (
          <div>
            <Button
              type="link"
              onClick={() => {
                handleExportSourceFile(record.filePath, record.fileName);
              }}
            >
              源文件
            </Button>
            {fileStatus === 1 ? (
              <Button
                type="link"
                onClick={() => {
                  handleExport(record);
                }}
              >
                导出
              </Button>
            ) : (
              <Button
                type="link"
                onClick={() => {
                  if (!record.fileAbnormalPath) {
                    message.warning('暂无下载数据');
                    return;
                  }
                  handleExportSourceFile(record.fileAbnormalPath, `${record.fileName}_error`);

                  // handleExport(record);
                }}
              >
                下载
              </Button>
            )}
          </div>
        );
      },
    },
  ];

  // 获取字典
  const getListByDict = () => {
    const allDicts: any = JSON.parse(localStorage.getItem('allDicts') ?? '{}');
    const { file_upload_type = [] } = allDicts;
    setFileUploadType(file_upload_type);
  };
  useEffect(() => {
    getListByDict();
  }, []);
  // 源文件/下载
  const handleExportSourceFile = (filePath: string, fileName: string) => {
    setExportLoading(true);
    const params = {
      fileName: fileName,
      url: encodeURI(filePath),
    };
    exportData('/logistics/download/excel', params, setExportLoading, `${fileName}.xls`);
  };
  // 导出
  const handleExport = (record: any) => {
    setExportLoading(true);
    const { id, fileStatus, fileName, fileType } = record;
    const params = {
      fileUploadId: id,
      dataStatus: fileStatus,
      fileName: fileName,
    };
    if (fileType === 1) {
      exportData(
        '/logistics/fileUpload/exportFileByParams',
        params,
        setExportLoading,
        `${fileName}.xls`,
      );
    } else {
      // fileType 2:冷链订单

      exportData(
        '/logistics/coldChain/download',
        {
          fileId: id,
          fileName: fileName,
        },
        setExportLoading,
        `${fileName}.xls`,
      );
    }
  };
  // 查看单个文件
  const handleCheckFile = (record: any) => {
    setSelectItem(record);
    setAbnormalModalVisible(true);
  };

  // 新增/编辑弹窗参数
  const abnormalModalProps = {
    abnormalModalVisible,
    selectItem,
    setAbnormalModalVisible,
  };

  return (
    <GridContent>
      {abnormalModalVisible ? <AbnormalDataModal {...abnormalModalProps} /> : ''}
      <LoadingG show={exportLoading} />
      <ProTable
        columns={columns}
        loading={loading}
        actionRef={ref}
        options={false}
        tableAlertRender={false}
        rowKey="id"
        postData={(item) => {
          setLoading(false);
          return item;
        }}
        pagination={{ ...PAGE_PROPS }}
        scroll={{ x: 1200 }}
        search={{
          defaultCollapsed: false, //默认是否关闭 false:默认展开
        }}
        request={(params) => {
          setLoading(true);
          const { deptId } = currentUser;
          params.fileName && (params.fileName = params.fileName.trim());
          const { fileName, current, pageSize, fileCreateTime, fileType, fileStatus, searchValue } =
            params;
          const newParams = {
            pageNum: current,
            pageSize,
            fileName,
            fileType: Number(fileType) ? fileType : '',
            fileStatus: Number(fileStatus) ? fileStatus : '',
            fileCreateDateStart: fileCreateTime && fileCreateTime.length ? fileCreateTime[0] : '',
            fileCreateDateEnd: fileCreateTime && fileCreateTime.length ? fileCreateTime[1] : '',
            searchValue,
            deptId,
          };
          delete params.current;
          return getFileList(newParams);
        }}
      />
    </GridContent>
  );
}
