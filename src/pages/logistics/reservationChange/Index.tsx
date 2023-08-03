/*
 * @fileTile:
 * @Description: 预订单变动记录
 * @Autor: zsf
 * @Date: 2023-07-25 16:38:10
 * @LastEditTime: 2023-07-27 14:40:05
 */

import React, { useState, useRef, useEffect } from 'react';
import { Button, message, Tag } from 'antd';
import { GridContent } from '@ant-design/pro-layout';
import ProTable, { ActionType } from '@ant-design/pro-table';
import { DATE_RANGE, fileTypeList, logisticsOrderStatusList } from '@/utils/common';
import { getFormatDate, exportData, downloadUrl } from '@/utils/utils';
import { getFileList } from '@/services/Logistics';
import { Users, selectAllUserUndownDept } from '@/services/System';
import { useModel } from 'umi';
import { LoadingG } from '@/components/Loading';
import moment from 'moment';
import styles from '@/pages/commonStyle.less'
import ChangeRecords from './components/ChangeRecords'
// 格式化字典接口数据成valueEnum格式（对象格式）
function formatDictData(data: any) {
  const obj = {};
  for (let i = 0; i < data.length; i++) {
    obj[data[i].dictValue] = data[i].dictLabel;
  }
  return obj;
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
  const [orderTypeList, setOrderTypeList] = useState([]); //业务类型下拉
  const [changeVisible, setChangeVisible ] = useState(false); //变动记录弹窗

  useEffect(() => {
    queryUserList();
    getListByDict();
  }, []);
  // 获取字典
  const getListByDict = () => {
    const allDicts: any = JSON.parse(localStorage.getItem('allDicts') ?? '{}');
    const { order_type = [] } = allDicts;

    setOrderTypeList(order_type);
  };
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
      title: '文件名/数据唯一编号',
      ellipsis: true,
      dataIndex: 'fileName',
      width: 200,
      search: false,
    },
    {
      title: '订单编号',
      ellipsis: true,
      dataIndex: 'fileName',
      width: 200,
      order: 5,
    },
    {
      title: '业务类型',
      width: 100,
      ellipsis: true,
      dataIndex: 'fileType',
      valueType: 'select',
      valueEnum: formatDictData(orderTypeList),
      order: 3,
      renderText: (text: string, record: any) => {
        return <span>{record.fileTypeTxt}</span>;
      },
    },
    {
      title: '变动内容(最近一次变动记录)',
      width: 200,
      search: false,
      ellipsis: true,
      dataIndex: 'filePath',
      render: (text: string, record: any) => {
        return <span className={styles.operateText} onClick={()=>{handleShowRecord(record)}}>ssss</span>;
      },
    },
    {
      title: '原因',
      width: 200,
      ellipsis: true,
      dataIndex: 'fileCreateTime',
      search: false,
    },
    {
      title: '创建人',
      ellipsis: true,
      width: 150,
      order: 4,

      dataIndex: 'fileCreateName',
    },
    {
      title: '调度员',
      ellipsis: true,
      width: 150,
      dataIndex: 'fileCreateId',
      search: false,
    },
    {
      title: '创建时间',
      ellipsis: true,
      width: 100,
      align: 'center',
      dataIndex: 'createTime',
      valueType: 'dateRange',
      order: 1,
      fieldProps: {
        ranges: { ...DATE_RANGE },
      },
      initialValue: [moment().startOf('month'), moment(new Date())],
      render: (text: any, record: any) => {
        return <span>{getFormatDate(record.createTime)}</span>;
      },
    },
    {
      title: '调度时间',
      search: false,
      ellipsis: true,
      width: 100,
      align: 'center',
      dataIndex: 'employeeOrg',
    },
    {
      title: '订单状态',
      ellipsis: true,
      width: 100,
      dataIndex: 'orderStatus',
      valueType: 'select',
      valueEnum: logisticsOrderStatusList,
      initialValue: '0',
      order: 2,
      renderText: (text: string) => {
        return text == '1' ? (
          <div style={{ backgroundColor: 'rgb(58,184,76)', color: '#fff' }}>
            {logisticsOrderStatusList[text]}
          </div>
        ) : (
          <span>{logisticsOrderStatusList[text]}</span>
        );
      },
    },
  ];

  const handleShowRecord=(record:any)=>{
    setChangeVisible(true)
  }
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
  const changeProps={
    changeVisible, setChangeVisible
  }
  return (
    <GridContent>
      {
        changeVisible?<ChangeRecords {...changeProps}/>:''
      }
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
            deptId: 100,
          };
          delete params.current;
          return getFileList(newParams);
        }}
      ></ProTable>
    </GridContent>
  );
}
