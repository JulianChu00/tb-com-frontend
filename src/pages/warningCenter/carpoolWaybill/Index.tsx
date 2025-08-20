import React, { useState, useRef, useEffect } from 'react';
import { Button, message, Popconfirm } from 'antd';
import { GridContent } from '@ant-design/pro-layout';
import type { ActionType } from '@ant-design/pro-table';
import ProTable from '@ant-design/pro-table';
import { PAGE_PROPS, DATE_RANGE } from '@/utils/common';
import { getFormatDate, exportData, getCurrentDate } from '@/utils/utils';
import { getTransportCarSharingList, cancelTransportCarSharingApi } from '@/services/Logistics';
import moment from 'moment';
// import { useModel } from 'umi';

import AbnormalDataModal from './components/AbnormalDataModal';
import { LoadingG } from '@/components/Loading';
export default function CarpoolWaybill(props: any) {
  // const { initialState } = useModel('@@initialState');
  // const currentUser = initialState?.currentUser?.user;

  const ref = useRef<ActionType>();
  // 表格loading
  const [queryParams, setQueryParams] = useState<any>({}); //查询参数
  const [loading, setLoading] = useState(false);
  const [exportLoading, setExportLoading] = useState(false); //导出loading
  const [abnormalModalVisible, setAbnormalModalVisible] = useState(false); //异常数据弹窗
  const [selectItem, setSelectItem] = useState({}); //查看单个数据
  const [fileUploadType, setFileUploadType] = useState([]); //文件类型

  const columns = [
    {
      title: '序号',
      dataIndex: 'index', // 这里不实际使用 dataIndex，只是为了示意
      key: 'index',
      width: 60,
      search: false,
      render: (_: any, record: any, index: any) => index + 1, // 使用 index 来生成序号
    },
    {
      title: '运单号',
      ellipsis: true,
      dataIndex: 'transportOrderNo',
      key: 'transportOrderNo',
      width: 260,
      align: 'center',
    },
    {
      title: '装货场',
      width: 260,
      ellipsis: true,
      dataIndex: 'loadingFarm',
      key: 'loadingFarm',
      align: 'center',
      // renderText: (text: string, record: any) => {
      //   return <span>{record.fileTypeTxt}</span>;
      // },
    },
    {
      title: '卸货场',
      width: 260,
      search: false,
      ellipsis: true,
      align: 'center',
      dataIndex: 'unloadingFarm',
    },
    {
      title: '车牌号',
      width: 100,
      ellipsis: true,
      dataIndex: 'carNo',
      key: 'carNo',
      align: 'center',
    },
    {
      title: '驾驶员-联系方式',
      ellipsis: true,
      width: 120,
      dataIndex: 'driverPhone',
      align: 'center',
      search: false,
    },
    {
      title: '当前运单状态',
      ellipsis: true,
      width: 120,
      dataIndex: 'transportStatus',
      key: 'transportStatus',
      align: 'center',
      valueType: 'select',
      fieldProps: {
        // showSearch: true,
        options: [
          { value: 1, label: '司机待接单' },
          { value: 2, label: '司机待发车' },
          { value: 3, label: '运输进行中' },
          { value: 4, label: '运输已完成' },
          { value: 5, label: '订单已取消' },
          { value: 6, label: '订单已失效' },
        ],
        fieldNames: {
          allowClear: true,
          // label: 'dictLabel',
          // value: 'dictValue',
        },
        // filterOption: (input: any, option: any) =>
        //   (option?.dictLabel ?? '').toLowerCase().includes(input.toLowerCase()),
      },
      renderText: (text: any, record: any) => {
        // 司机待接单_1", "司机待发车_2", "运输进行中_3", "运输已完成_4", "订单已取消_5", "订单已失效_6"
        if (text == 1) {
          return '司机待接单';
        } else if (text == 2) {
          return '司机待发车';
        } else if (text == 3) {
          return '运输进行中';
        } else if (text == 4) {
          return '运输已完成';
        } else if (text == 5) {
          return '订单已取消';
        } else if (text == 6) {
          return '订单已失效';
        }
        // return <span>{record.fileTypeTxt}</span>;
      },
    },
    {
      title: '拼车任务单号',
      ellipsis: true,
      width: 200,
      align: 'center',
      dataIndex: 'carSharingOrderNo',
      key: 'carSharingOrderNo',
    },
    {
      title: '拼车任务起点',
      search: false,
      ellipsis: true,
      width: 260,
      align: 'center',
      dataIndex: 'carSharingStartPoint',
    },
    {
      title: '拼车任务卸货点',
      search: false,
      ellipsis: true,
      width: 260,
      align: 'center',
      dataIndex: 'carSharingEndPoint',
    },
    // {
    //   title: '创建时间',
    //   ellipsis: true,
    //   width: 100,
    //   dataIndex: 'createTime',
    //   key: 'createTime',
    //   valueType: 'dateRange',
    //   // valueEnum: orderStatusList,
    //   align: 'center',
    //   // renderText: (text: number, record: any) => {
    //   //   const colorData = {
    //   //     1: '#87d068',
    //   //     2: '#f50',
    //   //   };
    //   //   return <Tag color={colorData[text]}>{record.fileStatusTxt}</Tag>;
    //   // },
    // },
    // {
    //   title: '创建时间',
    //   search: false,
    //   ellipsis: false,
    //   width: 160,
    //   align: 'center',
    //   fieldProps: {
    //     ranges: { ...DATE_RANGE },
    //   },
    //   dataIndex: 'createTime',
    //   key: 'createTime',
    //   valueType: 'dateRange',
    //   initialValue: [
    //     moment().startOf('month').subtract(3, 'days').format('YYYY-MM-DD'),
    //     moment().format('YYYY-MM-DD'),
    //   ],
    //   render: (text: any, record: any) => {
    //     return moment(text).format('YYYY-MM-DD HH:mm:ss'); // 输出 "2023-04-01 12:30:00"
    //   },
    // },
    {
      title: '创建时间',
      width: 160,
      ellipsis: true,
      dataIndex: 'createTime',
      key: 'createTime',
      align: 'center',
      valueType: 'dateRange',
      initialValue: [
        moment().format('YYYY-MM-DD'),
        moment().format('YYYY-MM-DD'),
      ],
      render: (text: any, record: any) => {
        return <span>{getFormatDate(record.createTime)}</span>;
      },
    },
    {
      title: '创建人',
      search: false,
      ellipsis: true,
      align: 'center',
      width: 100,
      dataIndex: 'createPerson',
      // renderText: (text: string, record: any) => {
      //   const { fileStatus } = record;
      //   if (fileStatus !== 1) {
      //     return (
      //       <span
      //         style={{ textDecorationLine: 'underline', cursor: 'pointer' }}
      //         onClick={() => {
      //           handleCheckFile(record);
      //         }}
      //       >
      //         查看异常数据
      //       </span>
      //     );
      //   }
      // },
    },
    {
      title: '拼车状态',
      search: false,
      ellipsis: true,
      align: 'center',
      width: 100,
      dataIndex: 'status',
      renderText: (text: any, record: any) => {
        // 司机待接单_1", "司机待发车_2", "运输进行中_3", "运输已完成_4", "订单已取消_5", "订单已失效_6"
            // @Excel(name = "拼车状态", replace = {"已拼车_0", "已取消_1"}, width = 15)
        if (text == 0) {
          return '已拼车';
        } else if (text == 1) {
          return '已取消';
        }
        // return <span>{record.fileTypeTxt}</span>;
      },
      // renderText: (text: string, record: any) => {
      //   const { fileStatus } = record;
      //   if (fileStatus !== 1) {
      //     return (
      //       <span
      //         style={{ textDecorationLine: 'underline', cursor: 'pointer' }}
      //         onClick={() => {
      //           handleCheckFile(record);
      //         }}
      //       >
      //         查看异常数据
      //       </span>
      //     );
      //   }
      // },
    },
    {
      title:'同步状态',
      search: false,
      ellipsis: true,
      align: 'center',
      width: 100,
      dataIndex: 'syncStatus',

      renderText:(text:any) => {
        if (text == 0) {
          return '未同步';
        } else if (text == 1) {
          return '已同步';
        }
      }
    },
    {
      title: '操作',
      width: 120,
      dataIndex: 'actionMan',
      key: 'action',
      fixed: 'right',
      align: 'center',
      search: false,
      render: (text: string, record: any) => {
        return (
          (record.status == 0 && ['1', '2', '3'].includes('' + record.transportStatus)) ? <div>
            {/* <Button
              type="link"
              onClick={() => {
                handleExportSourceFile(record.filePath, record.fileName);
              }}
            >
              取消拼车
            </Button> */}
            <Popconfirm
              title="是否确定取消拼车？"
              onConfirm={() => {
                cancelTransportCarSharingApi({ transportOrderNo: record.transportOrderNo }).then((res: any) => {
                  if (res.code == 200) {
                    message.success('取消拼车成功');
                    refreshData();
                  }
                })
              }}
              okText="确定"
              cancelText="取消"
            >
              <a href="#">取消拼车</a>
            </Popconfirm>
          </div> : null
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
    // getListByDict();
  }, []);
  // // 源文件/下载
  // const handleExportSourceFile = (filePath: string, fileName: string) => {
  //   setExportLoading(true);
  //   const params = {
  //     fileName: fileName,
  //     url: encodeURI(filePath),
  //   };
  //   exportData('/logistics/download/excel', params, setExportLoading, `${fileName}`);
  // };
  const downLoadData = () => {
    // if (errMsg) {
    //   message.error(errMsg);
    //   return;
    // }
    setExportLoading(true);
    queryParams.pageSize = 99999999;
    let params = queryParams;
    // if (selectedRowKeys && selectedRowKeys.length) {
    //   params = {
    //     ids: selectedRowKeys.join(','),
    //   };
    // }
    const currentTime = moment().format('YYYYMMDDHHmmss')

    exportData(
      '/logistics/transportCarSharing/exportList',
      { ...params },
      setExportLoading,
      `拼车运单-${currentTime}.xlsx`,
    );
  };
  // // 导出
  // const handleExport = (record: any) => {
  //   setExportLoading(true);
  //   const { id, fileStatus, fileName, fileType } = record;
  //   const params = {
  //     fileUploadId: id,
  //     dataStatus: fileStatus,
  //     fileName: fileName,
  //   };
  //   if (fileType === 1) {
  //     exportData(
  //       '/logistics/fileUpload/exportFileByParams',
  //       params,
  //       setExportLoading,
  //       `${fileName}.xls`,
  //     );
  //   } else {
  //     // fileType 2:冷链订单

  //     exportData(
  //       '/logistics/coldChain/download',
  //       {
  //         fileId: id,
  //         fileName: fileName,
  //       },
  //       setExportLoading,
  //       `${fileName}.xls`,
  //     );
  //   }
  // };
  // // 查看单个文件
  // const handleCheckFile = (record: any) => {
  //   setSelectItem(record);
  //   setAbnormalModalVisible(true);
  // };

  // 新增/编辑弹窗参数
  const abnormalModalProps = {
    abnormalModalVisible,
    selectItem,
    setAbnormalModalVisible,
  };
  //   // 重置列表
  // const reset = () => {
  //   setLoadingFarm([]);
  //   setExpandedRowKeys([]);
  //   setUnloadingFarm([]);
  //   ref?.current?.reset();
  // };
  // 刷新列表
  const refreshData = () => {
    ref?.current?.reload(); // 刷新表格数据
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
        // postData={(item) => {
        //   setLoading(false);
        //   return item;
        // }}
        postData={(data) => {
          setLoading(false);
          return data;
        }}
        pagination={{ ...PAGE_PROPS }}
        scroll={{ x: 1200 }}
        search={{
          defaultCollapsed: false, //默认是否关闭 false:默认展开
          labelWidth: 100,
        }}
        toolBarRender={() => [
          // <Button key="add" type="primary" disabled={hasRole('zcnq')} onClick={toCreateFeedOrder}>
          //   新增饲料订单申请
          // </Button>,
          // <Button
          //   key="specil"
          //   style={{ background: '#87d068', color: '#fff' }}
          //   onClick={toSpecialOrder}
          // >
          //   特殊订单
          // </Button>,
          // <Button key="add" type="primary" disabled={hasRole('zcnq')} onClick={toCreateOrder}>
          //   新增猪只订单
          // </Button>,
          // <Button
          //   key="delete"
          //   type="primary"
          //   disabled={isDelDisabled || hasRole('zcnq')}
          //   loading={delLoading}
          //   onClick={() => setDelModal(true)}
          // >
          //   异常数据删除
          // </Button>,
          // <Button
          //   key="cancel"
          //   type="primary"
          //   disabled={isCancelDisabled}
          //   loading={cancelLoading}
          //   onClick={() => setCancelModal(true)}
          // >
          //   取消订单
          // </Button>,
          // <Button
          //   key="import"
          //   type="primary"
          //   disabled={hasRole('zcnq')}
          //   onClick={() => {
          //     setUploadModalVisible(true);
          //   }}
          // >
          //   导入
          // </Button>,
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
          </Button>
          // <Button key="downLoad" loading={downLoading} onClick={downloadModelFile}>
          //   下载模板文件
          // </Button>,
          // <Tooltip title="自定义列" key="setting">
          //   <Popconfirm
          //     icon={<></>}
          //     placement="bottomRight"
          //     showCancel={false}
          //     title={
          //       <Transfer
          //         dataSource={orderDisplayColumns}
          //         listStyle={{ height: 350, width: 200 }}
          //         titles={['显示列', '隐藏列']}
          //         targetKeys={targetKeys}
          //         onChange={onTransferChange}
          //         render={(item) => item.title}
          //       />
          //     }
          //   >
          //     <Button type="link" size="large" icon={<SettingOutlined />} />
          //   </Popconfirm>
          // </Tooltip>,
        ]}
        request={(params) => {
          setLoading(true);
          // const { deptId } = currentUser;
          // params.fileName && (params.fileName = params.fileName.trim());
          const {
            transportOrderNo,
            loadingFarm,
            carNo,
            transportStatus,
            carSharingOrderNo,
            createTime,
            current,
            pageSize,
          } = params;
          const newParams = {
            transportOrderNo,
            loadingFarm,
            carNo,
            transportStatus,
            carSharingOrderNo,
            startTime: (createTime && createTime.length) ? createTime[0] + ' 00:00:00' : '',
            endTime: (createTime && createTime.length) ? createTime[1] + ' 23:59:59' : '',
            pageNum: current,
            pageSize,
            // deptId,
          };
          delete params.current;
          setQueryParams(newParams)
          return getTransportCarSharingList(newParams);
        }}
      />
    </GridContent>
  );
}
