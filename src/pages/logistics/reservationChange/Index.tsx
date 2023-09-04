/*
 * @fileTile:
 * @Description: 预订单变动记录
 * @Autor: zsf
 * @Date: 2023-07-25 16:38:10
 * @LastEditTime: 2023-08-11 15:18:25
 */

import React, { useState, useRef, useEffect } from 'react';
import { Button, message, Tag } from 'antd';

import { GridContent } from '@ant-design/pro-layout';
import ProTable, { ActionType, ProFormInstance } from '@ant-design/pro-table';
import { DATE_RANGE, PAGE_PROPS, fileTypeList, logisticsOrderStatusList } from '@/utils/common';
import { getFormatDate, exportData, getCurrentDate } from '@/utils/utils';
import { getFileList, preOrderChangeList } from '@/services/Logistics';
import { Users, selectAllUserUndownDept } from '@/services/System';
import { useModel } from 'umi';
import { LoadingG } from '@/components/Loading';
import moment from 'moment';
import styles from '@/pages/commonStyle.less';
import ChangeRecords from './components/ChangeRecords';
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
  const formRef = useRef<ProFormInstance>(); //表格表单

  // 表格loading
  const [loading, setLoading] = useState(false);
  const [exportLoading, setExportLoading] = useState(false); //导出loading
  const [abnormalModalVisible, setAbnormalModalVisible] = useState(false); //异常数据弹窗
  const [selectItem, setSelectItem] = useState({}); //查看单个数据
  const [userList, setUserList] = useState({}); //查看用户列表
  const [orderTypeList, setOrderTypeList] = useState([]); //业务类型下拉
  const [changeVisible, setChangeVisible] = useState(false); //变动记录弹窗
  const [orderNo, setOrderNo] = useState(''); //变动记录订单号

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
  const getQueryParams = () => {
    const formParams = formRef?.current?.getFieldsValue();
    const { current, pageSize, createTime, orderStatus, ...rest } = formParams;
    const newParams = {
      ...rest,
      orderStatus: orderStatus === '0' ? '' : orderStatus,
      pageNum: current,
      pageSize,
      startDate: createTime && createTime.length ? createTime[0] : '',
      endDate: createTime && createTime.length ? createTime[1] : '',
    };
    return newParams;
  };
  const downLoadData = () => {
    setExportLoading(true);
    const queryParams = getQueryParams();
    queryParams.pageSize = 99999999;
    queryParams.pageNum = 1;
    exportData(
      '/logistics/preOrderChange/export',
      { ...queryParams },
      setExportLoading,
      `预订单变动记录-${getCurrentDate('MMDD')}.xlsx`,
    );
  };
  const columns = [
    // {
    //   title: '文件名/编号',
    //   ellipsis: true,
    //   dataIndex: 'uniqueId',
    //   width: 200,
    //   search: false,
    //   renderText: (text: any, record: any) => {
    //     return record.preOrderFlag == 1 ? null : (
    //       <span
    //         style={{
    //           color: record.preOrderFlag == 1 && record.changeStatus == 1 ? 'red' : 'inherit',
    //         }}
    //       >
    //         {text || '-'}
    //       </span>
    //     );
    //   },
    // },
    {
      title: '订单编号',
      ellipsis: true,
      dataIndex: 'orderNo',
      width: 200,
      order: 5,
    },
    {
      title: '业务类型',
      width: 100,
      ellipsis: true,
      dataIndex: 'orderTypeDesc',
      key: 'orderType',
      valueType: 'select',
      valueEnum: formatDictData(orderTypeList),
      order: 3,
    },
    {
      title: '变动内容(最近一次变动记录)',
      width: 200,
      search: false,
      ellipsis: true,
      dataIndex: 'content',
      render: (text: string, record: any) => {
        return (
          <span
            className={styles.operateText}
            onClick={() => {
              handleShowRecord(record);
            }}
          >
            {record.content}
          </span>
        );
      },
    },
    {
      title: '原因',
      width: 200,
      ellipsis: true,
      dataIndex: 'reason',
      search: false,
    },
    {
      title: '预订单创建人',
      ellipsis: true,
      width: 120,
      order: 4,
      dataIndex: 'createBy',
    },
    {
      title: '订单调度员',
      ellipsis: true,
      width: 150,
      dataIndex: 'dispatcherName',
      search: false,
    },
    {
      title: '预订单创建时间',
      ellipsis: true,
      width: 150,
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
      title: '订单调度时间',
      search: false,
      ellipsis: true,
      width: 100,
      dataIndex: 'dispatcherDate',
    },
    {
      title: '订单状态',
      ellipsis: true,
      width: 100,
      dataIndex: 'orderStatusDesc',
      key: 'orderStatus',
      valueType: 'select',
      valueEnum: logisticsOrderStatusList,
      initialValue: '0',
      order: 2,
      renderText: (text: string, record: any) => {
        return <span>{record.orderStatusDesc}</span>;
      },
    },
  ];

  const handleShowRecord = (record: any) => {
    setOrderNo(record.orderNo);
    setChangeVisible(true);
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
  const changeProps = {
    changeVisible,
    orderNo,
    setChangeVisible,
  };
  return (
    <GridContent>
      {changeVisible ? <ChangeRecords {...changeProps} /> : ''}
      <LoadingG show={exportLoading} />
      <ProTable
        formRef={formRef}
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
          labelWidth:120
        }}
        toolBarRender={() => [
          <Button
            key="export"
            type="primary"
            disabled={exportLoading}
            loading={exportLoading}
            onClick={() => {
              downLoadData();
            }}
          >
            导出
          </Button>,
        ]}
        pagination={{ ...PAGE_PROPS }}

        request={(params, sorter) => {
          setLoading(true);
          const { current, pageSize, createTime, orderStatus, ...rest } = params;
          const newParams = {
            ...rest,
            orderStatus: orderStatus === '0' ? '' : orderStatus,
            pageNum: current,
            pageSize,
            startDate: createTime && createTime.length ? createTime[0] : '',
            endDate: createTime && createTime.length ? createTime[1] : '',
          };
          delete params.current;
          return preOrderChangeList(newParams);
        }}
      ></ProTable>
    </GridContent>
  );
}
