/*
 * @fileTile: 冷链-订单列表
 * @Description:
 * @Autor: zsf
 * @Date: 2022-07-23 10:39:38
 * @LastEditTime: 2022-09-29 09:51:18
 */

import React, { useState, useRef, useEffect } from 'react';
import { Button, message } from 'antd';
import { history, useActivate } from 'umi';
import type { ProColumns, ProFormInstance } from '@ant-design/pro-components';
import { GridContent } from '@ant-design/pro-layout';
import type { ActionType } from '@ant-design/pro-table';
import ProTable from '@ant-design/pro-table';
import { logisticsOrderStatusList, orderStatusList, urgentStatusList } from '@/utils/common';
import { getOrderColdList, getModelFile } from '@/services/Logistics';
import { getDictDataList, getOwnRoleRegionList } from '@/services/Common';

import OrganizationTreeSelect from '@/components/organization/OrganizationTreeSelect';
import UploadFileModal from '@/components/Upload/UploadFileModal';
import { downloadUrl, exportData, getFormatDate, getCurrentDate } from '@/utils/utils';
import moment from 'moment';

export default function ColdOrderListManage() {
  const formRef = useRef<ProFormInstance>(); //表格表单
  const [queryParams, setQueryParams] = useState({}); //查询参数
  const [exportLoading, setExportLoading] = useState(false); //导出loading
  const [deptNo, setDeptNo] = useState(''); //导出loading
  const [dictData, setDictData] = useState({}); //订单类型
  const [deptList, setDeptList] = useState([]); //组织&部门列表

  // 缓存组件激活时触发
  useActivate(() => {
    if (!sessionStorage.getItem('alive')) reset();
    getUserRegionList();
  });
  // 获取冷链订单类型
  const queryDictData = () => {
    getDictDataList({ dictType: 'sales_order_type' }).then((res: any) => {
      if (res.code === 200) {
        let newUser = {};
        const defaultUser = {
          '0': '全部',
        };
        res.rows.map((item: any) => {
          newUser[item.dictValue] = {
            text: `${item.dictLabel}`,
          };
        });
        setDictData({ ...defaultUser, ...newUser });
      } else {
        setDictData({});
      }
    });
  };
  // 格式化数据成valueEnum格式
  const formatDept = (deptList:Array<[]>)=>{
    const result = {}
    deptList.forEach((item:any)=>{
      result[item.deptId] = item.deptName
    })
    return result
  }
  // 获取当前登录人对应角色大区列表
  const getUserRegionList = () => {
    getOwnRoleRegionList().then((res:any)=>{
      if(res.code==200){
        setDeptList(res.data)
      }
    })
  };
  useEffect(() => {
    queryDictData();
    getUserRegionList()
  }, []);
  const columns = [
    {
      title: '文件名',
      ellipsis: true,
      align: 'center',
      dataIndex: 'fileName',
      width: 200,
    },
    {
      title: '订单编号',
      width: 200,
      ellipsis: true,
      align: 'center',
      dataIndex: 'orderNo',
    },

    {
      title: '订单类型',
      width: 150,
      ellipsis: true,
      dataIndex: 'salesOrderType',
      align: 'center',
      valueType: 'select',
      valueEnum: dictData,
      initialValue: '0',
    },
    {
      title: '订单发起部门',
      width: 150,
      ellipsis: true,
      align: 'center',
      hideInTable: true,
      dataIndex: 'deptNo',
      formItemProps: { label: '组织&部门' },
      valueType: 'select',
      valueEnum: formatDept(deptList),
      /* renderFormItem: () => {
        return (
          <OrganizationTreeSelect
            showSearch={true}
            onChange={(val: []) => {
              setDeptNo(val?.[0]?.id);
            }}
          />
        );
      }, */
    },
    {
      title: '创建时间',
      width: 150,
      ellipsis: true,
      align: 'center',
      dataIndex: 'createTime',
      valueType: 'dateRange',
      initialValue: [moment().format('YYYY-MM') + '-01', moment().format('YYYY-MM-DD')],
      render: (text: any, record: any) => {
        return <span>{record.createTime}</span>;
      },
    },
    {
      title: '靠台时间',
      width: 150,
      ellipsis: true,
      align: 'center',
      dataIndex: 'abutmentTime',
      valueType: 'dateRange',
      // initialValue: [moment().format('YYYY-MM') + '-01', moment().format('YYYY-MM-DD')],
      render: (text: any, record: any) => {
        return <span>{record.abutmentTime}</span>;
      },
    },
    {
      title: '装货地点',
      width: 150,
      ellipsis: true,
      search: false,
      align: 'center',
      dataIndex: 'loadingPlace',
    },

    {
      title: '是否加急',
      ellipsis: true,
      width: 100,
      align: 'center',
      search: false,
      dataIndex: 'urgentStatus',
      valueType: 'select',
      valueEnum: urgentStatusList,
      initialValue: '0',
      render: (text: string, record: any) => {
        return (
          <span style={{ color: record.urgentStatus == 2 ? 'rgb(236,27,19)' : '' }}>
            {record.urgentStatus == 1 ? '否' : '是'}
          </span>
        );
      },
    },

    {
      title: '创建人',
      ellipsis: true,
      width: 200,
      align: 'center',
      dataIndex: 'dispatcherName',
      renderText: (text: any, record: any) => {
        return (
          <span>
            {(record.dispatcherName || '') +
              (record.dispatcherName && record.dispatcher ? '/' : '') +
              (record.dispatcher || '')}
          </span>
        );
      },
    },

    /*     {
      title: '创建时间',
      search: false,
      ellipsis: true,
      width: 150,
      align: 'center',
      dataIndex: 'createTime',
      valueType: 'dateTimeRange',
      render: (text: any, record: any) => {
        return <span>{getFormatDate(record.createTime)}</span>;
      },
    }, */

    {
      title: '数据状态',
      ellipsis: true,
      width: 100,
      align: 'center',
      dataIndex: 'dataStatus',
      valueType: 'select',
      valueEnum: orderStatusList,
      initialValue: '0',
      renderText: (text: string) => {
        return text == '2' ? (
          <a style={{ color: 'rgb(236,27,19)' }}>{orderStatusList[text]}</a>
        ) : (
          <span>{orderStatusList[text]}</span>
        );
      },
    },
    {
      title: '订单状态',
      ellipsis: true,
      width: 150,
      align: 'center',
      dataIndex: 'orderStatus',
      valueType: 'select',
      valueEnum: logisticsOrderStatusList,
      initialValue: '0',
      renderText: (text: string) => {
        return text == '1' ? (
          // <Tag color="rgb(58,184,76)">{logisticsOrderStatusList[text]}</Tag>
          <div style={{ backgroundColor: 'rgb(58,184,76)', color: '#fff' }}>
            {logisticsOrderStatusList[text]}
          </div>
        ) : (
          <span>{logisticsOrderStatusList[text]}</span>
        );
      },
    },
    {
      title: '操作',
      width: 200,
      align: 'center',
      dataIndex: 'actionMan',
      key: 'actionMan',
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
                订单&调度信息
              </Button>
            ) : (
              <Button
                type="link"
                onClick={() => {
                  toOrderDetail(record);
                }}
              >
                修改异常
              </Button>
            )}
          </div>
        );
      },
    },
  ];

  const ref = useRef<ActionType>();
  // 表格loading
  const [useLoading, setLoading] = useState(false);
  const [uploadModalVisible, setUploadModalVisible] = useState(false); //上传文件弹窗
  const [uploadFile, setUploadFile] = useState(null);
  const [downLoading, setDownLoading] = useState(false); //下载模板loading
  const toOrderDetail = ({ orderNo }) => {
    sessionStorage.setItem('alive', '1');
    history.push({
      pathname: '/logistics/coldOrder/coldDispatch',
      query: { orderNo },
    });
  };
  // 刷新列表
  const refreshData = () => {
    ref?.current?.reload(); // 刷新表格数据
  };
  // 重置列表
  const reset = () => {
    ref?.current?.reset();
  };
  const onChange = (file: any) => {
    setUploadFile(file);
  };
  const onConfirmUpload = () => {
    setUploadModalVisible(false);
    refreshData();
  };
  // 下载模板文件
  const downloadModelFile = () => {
    setDownLoading(true);
    getModelFile({ configKey: 'sys.schedule.excelcold' })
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
  // 获取输入参数-查询/导出
  const getQueryParams = (params: any) => {
    let new_params = { ...params };
    if (new_params.createTime) {
      new_params.startTime = new_params.createTime[0]
        ? moment(new_params.createTime[0]).format('YYYY-MM-DD') + ' 00:00:00'
        : '';
      new_params.endTime = new_params.createTime[1]
        ? moment(new_params.createTime[1]).format('YYYY-MM-DD') + ' 23:59:59'
        : '';
    }
    if (new_params.abutmentTime) {
      new_params.abutmentStartTime = new_params.abutmentTime[0]
        ? moment(new_params.abutmentTime[0]).format('YYYY-MM-DD') + ' 00:00:00'
        : '';
      new_params.abutmentEndTime = new_params.abutmentTime[1]
        ? moment(new_params.abutmentTime[1]).format('YYYY-MM-DD') + ' 23:59:59'
        : '';
    }
    new_params.orderType = 4;
    if (new_params.salesOrderType == 0) delete new_params.salesOrderType;
    if (new_params.dataStatus == 0) delete new_params.dataStatus;
    if (new_params.orderStatus == 0) delete new_params.orderStatus;

    deptNo && (new_params.deptNo = deptNo);
    new_params.dispatcher && (new_params.dispatcher = new_params.dispatcher.trim());
    new_params.fileName && (new_params.fileName = new_params.fileName.trim());
    new_params.orderNo && (new_params.orderNo = new_params.orderNo.trim());
    delete new_params.current;
    delete new_params.abutmentTime;
    delete new_params.createTime;
    return new_params;
  };
  const downLoadData = () => {
    setExportLoading(true);
    if (formRef.current) {
      let params = formRef.current.getFieldsValue();
      let new_params = getQueryParams(params);
      new_params.pageNum = 1;
      new_params.pageSize = 99999999;

      exportData(
        '/logistics/orderCold/exportList',
        { ...new_params },
        setExportLoading,
        `冷链订单数据-${getCurrentDate('MMDD')}-${new_params.salesOrderType ?? '全部'}.xlsx`,
      );
    }
  };
  const uploadProps = {
    uploadModalVisible,
    setUploadModalVisible,
    onChange,
    onConfirmUpload,
    downloadModelFile,
    accept: '.xls, .xlsx',
    value: uploadFile,
    showFooter: false,
    isOrder: true, //
    isColdOrder: true, //是否冷链订单
  };
  return (
    <GridContent>
      {uploadModalVisible ? <UploadFileModal {...uploadProps} /> : ''}
      <ProTable
        formRef={formRef}
        columns={columns}
        loading={useLoading}
        actionRef={ref}
        options={false}
        tableAlertRender={false}
        rowKey="id"
        postData={(item) => {
          setLoading(false);
          return item;
        }}
        pagination={{ defaultPageSize: 20, size: 'small' }}
        scroll={{ x: 1200 }}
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
        toolBarRender={() => [
          <Button
            key="import"
            type="primary"
            onClick={() => {
              setUploadModalVisible(true);
            }}
          >
            导入
          </Button>,
          <Button
            key="export"
            type="primary"
            onClick={() => {
              downLoadData();
            }}
            loading={exportLoading}
            disabled={exportLoading}
          >
            导出
          </Button>,
          <Button key="download" loading={downLoading} onClick={downloadModelFile}>
            下载模板文件
          </Button>,
        ]}
        params={{ orderType: 4 }}
        request={(params) => {
          setLoading(true);
          const formParams = formRef.current?.getFieldsValue();
          const new_params = getQueryParams(formParams);
          new_params.pageNum = params.current ? params.current : 0;
          new_params.pageSize = params.pageSize ? params.pageSize : 10;

          return getOrderColdList(new_params);
        }}
      />
    </GridContent>
  );
}
