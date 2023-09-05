/*
 * @fileTile: 调度信息查看
 * @Description:
 * @Autor: zsf
 * @Date: 2022-07-14 11:26:58
 * @LastEditTime: 2023-09-05 09:48:56
 */

import { Table, Checkbox, Button, message, Popconfirm } from 'antd';
import styles from '../../dispatchStyle.less';
import CustomCascader from '@/components/CascaderCustom';
import { cloneDeep } from 'lodash';
import { MAX_NODE_LIMIT } from '@/utils/common';
import { getNewOneToMultiUnloadObj } from '../../utils';

const displayRender = (labels: string[]) => {
  const label = labels?.[labels?.length - 1];
  return <span>{label}</span>;
};
export default function DispatchTableDetail(props: any) {
  const {
    updateOrderDetail,
    detailInfo,
    updateData,
    editable,
    orderStatusObj,
    allLevelLoadingFactory,
  } = props;
  const {
    orderNode = [],
    orderInfo = {},
    orderVehicle = [],
    oneToMultiUnloadList = [],
    isOneToMultiUnload,
  } = detailInfo || {};
  const isPigOrder = ['2', '3', '5'].includes(orderInfo.orderType); // 生猪类订单
  const isRequired =
    isPigOrder &&
    orderVehicle.some((val: { carAttributeCode: string }) => val.carAttributeCode == '2'); // 生猪类运输订单且是天邦自营车辆需做必填校验
  if (Object.keys(orderStatusObj || {}).length > 0) {
    orderNode.forEach((ele: any) => {
      if (
        ele.nodeRequired == '1' &&
        (orderStatusObj.dataStatus == '2' ||
          (['1', '4'].includes(orderStatusObj.orderStatus) &&
            ele.addressRequired === null &&
            ele.attachmentRequired === null &&
            ele.mileageRequired === null &&
            ele.timeRequired === null &&
            ele.orderGoodsRequired === null))
      ) {
        ele.addressRequired = 1;
        ele.attachmentRequired = 1;
        ele.mileageRequired = 1;
        ele.timeRequired = 1;
        if (['4', '5'].includes(ele.orderNodeCode)) {
          ele.orderGoodsRequired = 1;
        }
      }
    });
  }
  const dataSource = orderNode;

  const checkboxOnChange = (value: boolean, id: any, key: string) => {
    const newData = cloneDeep(dataSource);
    const index = newData.findIndex((item: any) => id === item.id);
    const item = newData[index];
    newData.splice(index, 1, {
      ...item,
      ...{ ...item, [key]: value ? '1' : '0' },
    });
    updateData(newData, 'orderNode');
  };
  // 新增节点
  const addNewCell = (row: any) => {
    const nodeCount = dataSource.reduce((a: number, b: any) => {
      let sum = a;
      if (b.nodeType === row.nodeType) sum++;
      return sum;
    }, 0);
    if (nodeCount >= MAX_NODE_LIMIT) {
      message.error(`新增装/卸货点不超过${MAX_NODE_LIMIT}个!`);
      return;
    }
    const { orderNodeName } = row;
    const rowData = {
      ...row,
      orderNodeName: '',
      orderNodeCode: '',
      id: orderNodeName + '_add_' + Date.now(),
      nodeType: orderNodeName === '装货点' ? '1' : '2',
    };
    const newData = cloneDeep(dataSource);
    const nodeName = orderNodeName === '装货点' ? '卸货点' : '终点';
    const index = newData.findIndex((item: any) => nodeName === item.orderNodeName);
    newData.splice(index, 0, rowData);
    updateData(newData, 'orderNode');
    // 开启了一车多卸
    if (isOneToMultiUnload && row.nodeType == 2) {
      const basicMsg = getNewOneToMultiUnloadObj(orderInfo);
      updateOrderDetail({
        orderNode: newData,
        oneToMultiUnloadList: [...oneToMultiUnloadList, basicMsg],
      });
    }
  };
  // 删除节点
  const deleteNewCell = (index: number) => {
    const newData = cloneDeep(dataSource);
    newData.splice(index, 1);
    updateData(newData, 'orderNode');

    // TODO:如果是一车多卸勾选了  删除最后一个
    // const new_oneToMultiUnloadList = cloneDeep(oneToMultiUnloadList);
    // new_oneToMultiUnloadList.splice(oneToMultiUnloadList.length - 1, 1);
    // updateOrderDetail({
    //   orderNode: newData,
    //   oneToMultiUnloadList:new_oneToMultiUnloadList,
    // });
  };
  // 选择装货点/卸货点
  const changeLoadingFarm = async (option: any, index: number) => {
    const newData = cloneDeep(dataSource);
    if (!option) {
      newData.splice(index, 1, {
        ...newData[index],
        orderNodeName: '',
        orderNodeCode: '',
      });
      updateData(newData, 'orderNode');
      return;
    }
    const currentFarm: any = option?.slice(-1)?.[0];
    const repeatFlag = newData.some((val: any) => val.orderNodeName === currentFarm?.label);
    if (repeatFlag) {
      message.error('该场已被使用，请确认');
      return;
    }
    newData.splice(index, 1, {
      ...newData[index],
      orderNodeName: currentFarm?.label,
      orderNodeCode: currentFarm?.value,
    });
    updateData(newData, 'orderNode');
  };
  const columns = [
    {
      title: '序号',
      dataIndex: 'orderNodeSort',
      key: 'orderNodeSort',
      align: 'center',
      render: (text: any, record: any, index: any) => {
        return <span>{index + 1}</span>;
      },
    },
    {
      title: '运输节点',
      dataIndex: '',
      name: '',
      align: 'center',
      width: 300,
      render: (text: any, record: any, index: any) => {
        if (
          ['起点', '采样点', '洗消点', '装货点', '卸货点', '终点'].includes(record.orderNodeName)
        ) {
          return <span>{record.orderNodeName}</span>;
        } else {
          let nodeName, idx;
          const loadingIndex = dataSource.findIndex((val: any) => val.orderNodeName === '装货点');
          const unloadingIndex = dataSource.findIndex((val: any) => val.orderNodeName === '卸货点');
          if (index > loadingIndex && index < unloadingIndex) {
            nodeName = '装货点';
            idx = index - loadingIndex + 1;
          } else if (index > unloadingIndex) {
            nodeName = '卸货点';
            idx = index - unloadingIndex + 1;
          }
          return (
            <div
              style={{
                display: 'flex',
                width: '100%',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <span>{`${nodeName}${idx}—`}</span>
              <CustomCascader
                disabled={!(editable && ['1', '4'].includes(orderStatusObj.orderStatus))}
                newValue={{ label: record.orderNodeName, value: record.orderNodeCode }}
                options={allLevelLoadingFactory}
                placeholder="请选择或模糊搜索"
                addplaceholder="手动录入选项"
                displayRender={displayRender}
                status={!editable || record.orderNodeCode ? '' : 'error'}
                onChange={(value, option) => changeLoadingFarm(option, index)}
              />
            </div>
          );
        }
      },
    },
    {
      title: '时间',
      dataIndex: 'timeRequired',
      key: 'timeRequired',
      align: 'center',
      render: (text: any, record: any) => {
        return (
          <Checkbox
            disabled={!editable}
            defaultChecked={text}
            className={
              isRequired &&
              ['起点', '终点'].includes(record.orderNodeName) &&
              record.timeRequired != '1'
                ? styles.nodeRequired
                : ''
            }
            onChange={(e) => {
              checkboxOnChange(e.target.checked, record.id, 'timeRequired');
            }}
          />
        );
      },
    },
    {
      title: '地点',
      dataIndex: 'addressRequired',
      key: 'addressRequired',
      align: 'center',
      render: (text: any, record: any) => {
        return (
          <Checkbox
            disabled={!editable}
            defaultChecked={text}
            className={
              isRequired &&
              ['起点', '终点'].includes(record.orderNodeName) &&
              record.addressRequired != '1'
                ? styles.nodeRequired
                : ''
            }
            onChange={(e) => {
              checkboxOnChange(e.target.checked, record.id, 'addressRequired');
            }}
          />
        );
      },
    },
    {
      title: '里程',
      dataIndex: 'mileageRequired',
      key: 'mileageRequired',
      align: 'center',
      render: (text: any, record: any) => {
        return (
          <Checkbox
            disabled={!editable}
            defaultChecked={text}
            className={
              isRequired &&
              ['起点', '终点'].includes(record.orderNodeName) &&
              record.mileageRequired != '1'
                ? styles.nodeRequired
                : ''
            }
            onChange={(e) => {
              checkboxOnChange(e.target.checked, record.id, 'mileageRequired');
            }}
          />
        );
      },
    },
    {
      title: '货物信息',
      dataIndex: 'orderGoodsRequired',
      key: 'orderGoodsRequired',
      align: 'center',
      render: (text: any, record: any) => {
        return (
          <Checkbox
            disabled={!editable}
            defaultChecked={text}
            onChange={(e) => {
              checkboxOnChange(e.target.checked, record.id, 'orderGoodsRequired');
            }}
          />
        );
      },
    },
    {
      title: '附件/图片组',
      dataIndex: 'attachmentRequired',
      key: 'attachmentRequired',
      align: 'center',
      render: (text: any, record: any) => {
        return (
          <Checkbox
            disabled={!editable}
            defaultChecked={text}
            onChange={(e) => {
              checkboxOnChange(e.target.checked, record.id, 'attachmentRequired');
            }}
          />
        );
      },
    },
    {
      title: '操作',
      dataIndex: 'bbb',
      align: 'center',
      width: 100,
      fixed: 'right',
      render: (text: any, record: any, index: number) => {
        if (['装货点', '卸货点'].includes(record.orderNodeName)) {
          return (
            <>
              {editable && ['1', '4'].includes(orderStatusObj.orderStatus) ? (
                <Button
                  type="link"
                  disabled={!(editable && ['1', '4'].includes(orderStatusObj.orderStatus))}
                  onClick={() => addNewCell(record)}
                >
                  新增
                </Button>
              ) : null}
            </>
          );
        } else if (['起点', '采样点', '洗消点', '终点'].includes(record.orderNodeName)) {
          return <></>;
        } else {
          return (
            <>
              {editable && ['1', '4'].includes(orderStatusObj.orderStatus) ? (
                <Popconfirm title="确定删除吗?" onConfirm={() => deleteNewCell(index)}>
                  <Button type="link" danger>
                    删除
                  </Button>
                </Popconfirm>
              ) : null}
            </>
          );
        }
      },
    },
  ];
  return (
    <Table
      style={{ marginTop: 24 }}
      rowKey="id"
      dataSource={dataSource}
      columns={columns}
      pagination={false}
      size="small"
      bordered
    />
  );
}
