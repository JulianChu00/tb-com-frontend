/*
 * @fileTile: 角色管理
 * @Description:
 * @Autor: zsf
 * @Date: 2022-07-13 09:49:08
 * @LastEditTime: 2023-05-12 14:55:22
 */

import React, { useState, useRef, useEffect } from 'react';
import { Button, message } from 'antd';
import { history, useActivate } from 'umi';
import { GridContent } from '@ant-design/pro-layout';
import type { ActionType } from '@ant-design/pro-table';
import ProTable from '@ant-design/pro-table';
import { orderTypeList } from '@/utils/common';
import { getOwnRoleRegionList } from '@/services/Common';
import { getModelFile, getOrderList } from '@/services/Logistics';

import UploadFileModal from '@/components/Upload/UploadFileModal';
import { downloadUrl, exportData, getFormatDate, getCurrentDate } from '@/utils/utils';
import { ProFormInstance } from '@ant-design/pro-components';
import moment from 'moment';

export default function OrderListManage() {
  const ref = useRef<ActionType>();
  const formRef = useRef<ProFormInstance>(); //表格表单
  const toOrderDetail = ({ orderNo }) => {
    sessionStorage.setItem('alive', '1');
    history.push({
      pathname: '/logistics/order/dispatch',
      query: { orderNo, from: 'orderList' },
    });
  };
  // 格式化数据成valueEnum格式
  const formatDept = (deptList: Array<[]>) => {
    const result = {};
    deptList.forEach((item: any) => {
      result[item.deptId] = item.deptName;
    });
    return result;
  };
  // 获取当前登录人对应角色大区列表
  const getUserRegionList = () => {
    getOwnRoleRegionList().then((res: any) => {
      if (res.code == 200) {
        setDeptList(res.data);
      }
    });
  };
  // 重置列表
  const reset = () => {
    ref?.current?.reset();
  };
  // 缓存组件激活时触发
  useActivate(() => {
    console.log('active');
    if (!sessionStorage.getItem('alive')) reset();
    getUserRegionList();
  });
  useEffect(() => {
    getUserRegionList();
  }, []);
  const [deptList, setDeptList] = useState([]); //组织&部门列表
  const [queryParams, setQueryParams] = useState({}); //查询参数
  const [exportLoading, setExportLoading] = useState(false); //导出loading
  const [downLoading, setDownLoading] = useState(false); //下载模板loading
  const [deptNo, setDeptNo] = useState(''); //导出loading

  const columns = [
    {
      title: '运输单号',
      ellipsis: true,
      align: 'center',
      dataIndex: 'fileName',
      hideInTable: true,
      order: 6,
    },
    {
      title: '车牌号',
      ellipsis: true,
      dataIndex: 'fileName',
      width: 150,
      order: 5,
    },
    {
      title: '司机姓名',
      width: 100,
      ellipsis: true,
      dataIndex: 'orderNo',
      order: 3,
    },
    {
      title: '联系方式',
      width: 100,
      ellipsis: true,
      dataIndex: 'orderType',
      order: 2,
    },
    {
      title: '异常说明',
      width: 300,
      ellipsis: true,
      search: false,
      dataIndex: 'loadingPlace',
    },
    {
      title: '创建时间',
      width: 150,
      ellipsis: true,
      order: 1,
      dataIndex: 'createTime',
      valueType: 'dateRange',
      initialValue: [moment().format('YYYY-MM') + '-01', moment().format('YYYY-MM-DD')],
      render: (text: any, record: any) => {
        return <span>{getFormatDate(record.createTime)}</span>;
      },
    },
    {
      title: '处理状态',
      width: 100,
      ellipsis: true,
      dataIndex: 'loadingPointContact',
      valueType: 'select',
      order: 4,
      valueEnum: {
        all: {
          text: '全部',
        },
        '0': {
          text: '未处理',
        },
        '1': {
          text: '已处理',
        },
      },
    },
    {
      title: '处理人',
      width: 100,
      ellipsis: true,
      search: false,
      dataIndex: 'unloadingPlace',
    },

    {
      title: '操作',
      width: 100,
      align: 'center',
      dataIndex: 'actionMan',
      fixed: 'right',
      search: false,
      render: (text: string, record: any) => {
        return (
          <div>
            {record.dataStatus == 1 || !record.dataStatus ? (
              <Button
                type="link"
                onClick={() => {
                  toOrderDetail(record);
                }}
              >
                异常处理
              </Button>
            ) : (
              <Button
                type="link"
                onClick={() => {
                  toOrderDetail(record);
                }}
              >
                查看处理结果
              </Button>
            )}
          </div>
        );
      },
    },
  ];

  // 表格loading
  const [useLoading, setLoading] = useState(false);
  const [uploadModalVisible, setUploadModalVisible] = useState(false); //上传文件弹窗
  const [uploadFile, setUploadFile] = useState(null);

  // 刷新列表
  const refreshData = () => {
    ref?.current?.reload(); // 刷新表格数据
  };
  const onChange = (file: any) => {
    setUploadFile(file);
  };
  const onConfirmUpload = () => {
    setUploadModalVisible(false);
    refreshData();
  };
  const downLoadData = () => {
    setExportLoading(true);
    queryParams.pageSize = 99999999;
    exportData(
      '/logistics/order/exportList',
      { ...queryParams },
      setExportLoading,
      `订单数据-${getCurrentDate('MMDD')}-${orderTypeList[queryParams.orderType ?? '0']}.xlsx`,
    );
  };
  const downloadModelFile = () => {
    setDownLoading(true);
    getModelFile({ configKey: 'sys.schedule.excel' })
      .then((res: any) => {
        setDownLoading(false);
        if (res.code !== 200) {
          message.error(res.msg);
          return;
        }
        downloadUrl(res.msg, '');
      })
      .catch((err) => {
        setDownLoading(false);
        message.error(err);
      });
  };
  const uploadProps = {
    uploadModalVisible,
    setUploadModalVisible,
    onChange,
    onConfirmUpload,
    accept: '.xls, .xlsx',
    value: uploadFile,
    showFooter: false,
    isOrder: true, //
    downloadModelFile,
  };
  return (
    <GridContent>
      {uploadModalVisible ? <UploadFileModal {...uploadProps} /> : ''}
      <ProTable
        columns={columns}
        loading={useLoading}
        actionRef={ref}
        formRef={formRef}
        options={false}
        tableAlertRender={false}
        rowKey="id"
        postData={(item) => {
          setLoading(false);
          return item;
        }}
        search={{
          defaultCollapsed: false,
          span: {
            xs: 24,
            sm: 24,
            md: 12,
            lg: 8,
            xl: 6,
            xxl: 6,
          },
        }}
        pagination={{ defaultPageSize: 20, size: 'small' }}
        request={(params) => {
          setLoading(true);
          const formParams = { ...formRef.current.getFieldsValue() };
          if (formParams.createTime) {
            formParams.startTime =
              getFormatDate(formParams.createTime[0], 'YYYY-MM-DD') + ' 00:00:00';
            formParams.endTime =
              getFormatDate(formParams.createTime[1], 'YYYY-MM-DD') + ' 23:59:59';
          }
          if (formParams.orderType == 0) delete formParams.orderType;

          if (formParams.dataStatus == 0) delete formParams.dataStatus;

          if (formParams.orderStatus == 0) delete formParams.orderStatus;

          if (formParams.urgentStatus == 0) delete formParams.urgentStatus;

          formParams.pageNum = params.current ? params.current : 0;
          formParams.pageSize = params.pageSize ? params.pageSize : 10;
          deptNo && (formParams.deptNo = deptNo);
          formParams.createBy && (formParams.createBy = formParams.createBy.trim());
          formParams.fileName && (formParams.fileName = formParams.fileName.trim());
          formParams.orderNo && (formParams.orderNo = formParams.orderNo.trim());
          // delete params.current;
          delete formParams.createTime;
          setQueryParams(formParams);

          return getOrderList(formParams);
        }}
      />
    </GridContent>
  );
}
