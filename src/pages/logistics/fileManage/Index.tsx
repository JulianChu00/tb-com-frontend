/*
 * @fileTile: 角色管理
 * @Description:
 * @Autor: zsf
 * @Date: 2022-07-13 09:49:08
 * @LastEditTime: 2022-09-29 09:48:01
 */

import React, { useState, useRef, useEffect } from 'react';
import { Button, message, Tag } from 'antd';
import { GridContent } from '@ant-design/pro-layout';
import ProTable, { ActionType } from '@ant-design/pro-table';
import { fileTypeList, orderStatusList } from '@/utils/common';
import { getFormatDate, exportData, downloadUrl } from '@/utils/utils';
import { getFileList } from '@/services/Logistics';
import { Users, selectAllUserUndownDept } from '@/services/System';
import { useModel } from 'umi';

import AbnormalDataModal from './components/AbnormalDataModal';
import { LoadingG } from '@/components/Loading';
interface UserListType {
  userId: string;
  userName: string;
}
export default function FileManage(props: any) {
  const { initialState } = useModel('@@initialState');
  const currentUser = initialState?.currentUser?.user;

  const ref = useRef<ActionType>();
  // 表格loading
  const [loading, setLoading] = useState(false);
  const [exportLoading, setExportLoading] = useState(false); //导出loading
  const [abnormalModalVisible, setAbnormalModalVisible] = useState(false); //异常数据弹窗
  const [selectItem, setSelectItem] = useState({}); //查看单个数据
  const [userList, setUserList] = useState({}); //查看用户列表

  useEffect(() => {
    queryUserList();
  }, []);
  // 查询用户信息
  const queryUserList = () => {
    selectAllUserUndownDept({ userId: '' }).then((res: any) => {
      if (res.code === 200) {
        const defaultUser = {
          '0': '全部',
        };
        let newUser = {};
        res.sysUserList.map((item: any) => {
          newUser[item.userId] = {
            ...item,
            text: `${item.nickName}-${item.userName}`,
          };
        });
        setUserList({ ...defaultUser, ...newUser });
      } else {
        setUserList([]);
      }
    });
  };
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
      valueEnum: fileTypeList,
      initialValue: '0',
      align: 'center',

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
      dataIndex: 'fileCreateId',
      valueType: 'select',
      valueEnum: userList,
      initialValue: '0',
      align: 'center',
      hideInTable: true,
      fieldProps: {
        showSearch: true,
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
        scroll={{ x: 1200 }}
        search={{
          defaultCollapsed: false, //默认是否关闭 false:默认展开
        }}
        request={(params, sorter) => {
          setLoading(true);
          const { deptId, userId } = currentUser;
          params.fileName && (params.fileName = params.fileName.trim());
          const {
            fileName,
            current,
            pageSize,
            fileCreateTime,
            fileType,
            fileCreateId,
            fileStatus,
          } = params;
          const selectUser = userList[fileCreateId];
          const newParams = {
            pageNum: current,
            pageSize,
            fileName,
            fileType: Number(fileType) ? fileType : '',
            fileStatus: Number(fileStatus) ? fileStatus : '',
            fileCreateDateStart: fileCreateTime && fileCreateTime.length ? fileCreateTime[0] : '',
            fileCreateDateEnd: fileCreateTime && fileCreateTime.length ? fileCreateTime[1] : '',

            fileCreateId: fileCreateId === '0' ? '' : fileCreateId,
            deptId: fileCreateId === '0' ? deptId : selectUser?.deptId,
          };
          delete params.current;
          return getFileList(newParams);
        }}
      ></ProTable>
    </GridContent>
  );
}
