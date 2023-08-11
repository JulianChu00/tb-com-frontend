/*
 * @fileTile: 角色管理
 * @Description:
 * @Autor: zsf
 * @Date: 2022-07-13 09:49:08
 * @LastEditTime: 2023-08-11 15:18:01
 */

import React, { useState, useRef } from 'react';
import { Button, message } from 'antd';
import { useActivate } from 'umi';
import { GridContent } from '@ant-design/pro-layout';
import type { ActionType } from '@ant-design/pro-table';
import ProTable from '@ant-design/pro-table';
import { mileagePageList } from '@/services/Logistics';

import { getFormatDate, openNewRoute } from '@/utils/utils';
import { ProFormInstance } from '@ant-design/pro-components';
import moment from 'moment';
import AbnormalModal from '@/components/OrderDialog/AbnormalModal';
import { PAGE_PROPS } from '@/utils/common';
export default function OrderListManage() {
  const ref = useRef<ActionType>();
  const formRef = useRef<ProFormInstance>(); //表格表单
  const toOrderDetail = (record: any) => {
    setAbnormalModalVisible(true);
    setSelectItem({
      ...record,
    });
  };
  const [abnormalModalVisible, setAbnormalModalVisible] = useState(false);
  const [selectItem, setSelectItem] = useState({});
  // 重置列表
  const reset = () => {
    ref?.current?.reset();
  };
  // 点击运输单号 跳转运输单详情页
  const goToTransportOrderDetail = (orderNo: string) => {
    if (!orderNo) return;
    openNewRoute(`/#/logistics/transportOrder/transportOrderDetail?transportOrderNo=${orderNo}`);
  };
  // 缓存组件激活时触发
  useActivate(() => {
    if (!sessionStorage.getItem('alive')) reset();
  });
  // 表格loading
  const [useLoading, setLoading] = useState(false);
  const columns = [
    {
      title: '运输单号',
      ellipsis: true,
      align: 'center',
      dataIndex: 'transportOrderNo',
      key: 'transportOrderNo',
      hideInTable: true,
      order: 6,
    },
    {
      title: '车牌号',
      ellipsis: true,
      dataIndex: 'carNo',
      key: 'carNo',
      width: 100,
      order: 5,
      align: 'center',
    },
    {
      title: '司机姓名',
      width: 100,
      ellipsis: true,
      dataIndex: 'driverName',
      key: 'driverName',
      order: 3,
      align: 'center',
    },
    {
      title: '联系方式',
      width: 100,
      ellipsis: true,
      dataIndex: 'driverPhone',
      key: 'driverPhone',
      order: 2,
      align: 'center',
    },
    {
      title: '异常说明',
      width: 350,
      ellipsis: false,
      search: false,
      align: 'center',
      dataIndex: 'description',
      renderText: (text: string, record: any) => {
        // contrastType: 0
        // contrastTypeStr: "上一单"
        const {contrastType,currentTransportOrderNo,contrastTransportOrderNo}=record
        const startPoint=!contrastType?currentTransportOrderNo:contrastTransportOrderNo;
        const endPoint=!contrastType?contrastTransportOrderNo:currentTransportOrderNo;
        return (
          <>
            <span
              onClick={() => {
                goToTransportOrderDetail(startPoint);
              }}
              style={{ color: '#1890ff', cursor: 'pointer' }}
            >
              【{startPoint}】
            </span>
            <span>的起点里程与</span>
            <span
              onClick={() => {
                goToTransportOrderDetail(endPoint);
              }}
              style={{ color: '#1890ff', cursor: 'pointer' }}
            >
              【{endPoint}】
            </span>
            <span>的终点里程相差{record?.diffMileage || 0}KM</span>
          </>
        );
      },
    },
    {
      title: '创建时间',
      width: 150,
      ellipsis: true,
      order: 1,
      align: 'center',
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
      dataIndex: 'handleStatusStr',
      key: 'handleStatus',
      valueType: 'select',
      order: 4,
      align: 'center',
      initialValue: 'all',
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
      dataIndex: 'handlerName',
      align: 'center',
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
            {record.handleStatus == 0 ? (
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

  // 刷新列表
  const refreshData = () => {
    ref?.current?.reload(); // 刷新表格数据
  };
  const abnormalModalProps = {
    visible: abnormalModalVisible,
    setVisible: setAbnormalModalVisible,
    data: selectItem,
    onClose: selectItem?.handleStatus !== 1 ? refreshData : null,
  };

  return (
    <GridContent>
      {abnormalModalVisible ? <AbnormalModal {...abnormalModalProps} /> : ''}
      <ProTable
        columns={columns}
        loading={useLoading}
        actionRef={ref}
        formRef={formRef}
        options={false}
        tableAlertRender={false}
        rowKey="id"
        scroll={{ x: 1200 }}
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
        pagination={{ ...PAGE_PROPS }}

        request={(params) => {
          setLoading(true);
          const { current, createTime, handleStatus, ...rest } = params;
          const filterParams = {
            ...rest,
            pageNum: current,
            createTimeBegin: createTime?.[0] ? createTime?.[0] + ' 00:00:00' : '',
            createTimeEnd: createTime?.[1] ? createTime?.[1] + ' 23:59:59' : '',
            handleStatus: handleStatus === 'all' ? '' : handleStatus,
          };
          console.log(filterParams, 'filterParams');
          // setQueryParams(formParams);

          return mileagePageList(filterParams);
        }}
      />
    </GridContent>
  );
}
