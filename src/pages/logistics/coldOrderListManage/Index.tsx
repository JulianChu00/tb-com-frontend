/*
 * @fileTile: 冷链-订单列表
 * @Description: 
 * @Autor: zsf
 * @Date: 2022-07-23 10:39:38
 * @LastEditTime: 2022-08-02 14:07:27
 */

import React, { useState, useRef, useEffect } from 'react';
import { Button, message } from 'antd';
import { history } from 'umi';
import type { ProColumns, ProFormInstance } from '@ant-design/pro-components';
import { GridContent } from '@ant-design/pro-layout';
import type { ActionType } from '@ant-design/pro-table';
import ProTable from '@ant-design/pro-table';
import {
  logisticsOrderStatusList,
  orderStatusList,
  urgentStatusList,
} from '@/utils/common';
import { getOrderColdList,getModelFile } from '@/services/Logistics';
import { getDictDataList } from '@/services/Common';

import OrganizationTreeSelect from '@/components/organization/OrganizationTreeSelect';
import UploadFileModal from '@/components/Upload/UploadFileModal';
import { downloadUrl, exportData, getFormatDate,getCurrentDate } from '@/utils/utils';

export default function ColdOrderListManage() {
  const formRef = useRef<ProFormInstance>();//表格表单
  const [queryParams, setQueryParams] = useState({}); //查询参数
  const [exportLoading, setExportLoading] = useState(false); //导出loading
  const [deptNo, setDeptNo] = useState(''); //导出loading
  const [dictData, setDictData] = useState({}); //订单类型

  // 获取冷链订单类型
  const queryDictData=()=>{
    getDictDataList({dictType:'sales_order_type'}).then((res:any)=>{
      if(res.code===200){
        let newUser={}
        const defaultUser = {
          '0': '全部',
        };
        res.rows.map((item: any) => {
          newUser[item.dictValue] = {
            text: `${item.dictLabel}`,
          };
        });
        setDictData({...defaultUser,...newUser})
      }else{
        setDictData({})
      }
    })
  }
  useEffect(()=>{
    queryDictData()
  },[])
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
        renderFormItem: () => {
          return (
            <OrganizationTreeSelect
              showSearch={true}
              onChange={(val: []) => {
                console.log(val, '选择的组织');
                setDeptNo(val[0].id);
              }}
            />
          );
        },
      },
    {
      title: '靠台时间',
      width: 150,
      ellipsis: true,
      align: 'center',
      dataIndex: 'loadingPlace',
    },
    {
      title: '装货地点',
      width: 150,
      ellipsis: true,
      search: false,
      align: 'center',
      dataIndex: 'loadingTime',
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

    {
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
    },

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
    history.push({
      pathname: '/logistics/coldDispatch',
      query: { orderNo},
    });
  };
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
  const downLoadData = () => {
    setExportLoading(true);
    if (formRef.current) {
      let params=formRef.current.getFieldsValue();
      if (params.createTime) {
        params.startTime = params.createTime[0];
        params.endTime = params.createTime[1];
      }
      params.orderType=4
      if (params.salesOrderType == 0) delete params.salesOrderType;
      if (params.dataStatus == 0) delete params.dataStatus;
      if (params.orderStatus == 0) delete params.orderStatus;
      params.pageNum = 1;
      params.pageSize = 99999999;
      deptNo && (params.deptNo = deptNo);
      params.dispatcher && (params.dispatcher = params.dispatcher.trim());
      params.fileName && (params.fileName = params.fileName.trim());
      params.orderNo && (params.orderNo = params.orderNo.trim());
      delete params.current;
      delete params.createTime;
      exportData(
        '/logistics/orderCold/exportList',
        { ...params },
        setExportLoading,
        `冷链订单数据-${getCurrentDate('MMDD')}.xlsx`,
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
    isColdOrder:true//是否冷链订单
    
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
        scroll={{ y: document.documentElement.clientHeight - 480 }}
        search={{ defaultCollapsed: false }}
        toolBarRender={() => [
          <Button
            key='import'
            type="primary"
            onClick={() => {
              setUploadModalVisible(true);
            }}
          >
            导入
          </Button>,
          <Button
            key='export'
            type="primary"
            onClick={() => {
              downLoadData();
            }}
          >
            导出
          </Button>,
          <Button key='download' onClick={downloadModelFile}>
            下载模板文件
          </Button>,
        ]}
        request={(params) => {
          setLoading(true);
          if (params.createTime) {
            params.startTime = params.createTime[0];
            params.endTime = params.createTime[1];
          }
          params.orderType=4
       
          if (params.salesOrderType == 0) delete params.salesOrderType;


          if (params.dataStatus == 0) delete params.dataStatus;

          if (params.orderStatus == 0) delete params.orderStatus;

          // if (params.urgentStatus == 0) delete params.urgentStatus;

          params.pageNum = params.current ? params.current : 0;
          deptNo && (params.deptNo = deptNo);
          params.dispatcher && (params.dispatcher = params.dispatcher.trim());
          params.fileName && (params.fileName = params.fileName.trim());
          params.orderNo && (params.orderNo = params.orderNo.trim());
          delete params.current;
          delete params.createTime;
          setQueryParams(params);
          return getOrderColdList(params);
        }}
      />
    </GridContent>
  );
}
