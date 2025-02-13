/*
 * @fileTile: 调度信息查看
 * @Description:饲料单子节点不可修改
 * @Autor: zsf
 * @Date: 2022-07-14 11:26:58
 * @LastEditTime: 2024-09-04 16:19:59
 */

import { Table, Checkbox, Button, message, Popconfirm } from 'antd';
import styles from '../../dispatchStyle.less';
import CustomCascader from '@/components/CascaderCustom';
import { cloneDeep } from 'lodash';
import { MAX_NODE_LIMIT } from '@/utils/common';
import { getNewOneToMultiUnloadObj } from '../../utils';
import { useState, useEffect } from 'react';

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
    specialOrderFlag,
  } = props;
  const {
    orderNode = [],
    orderInfo = {},
    orderVehicle = [],
    oneToMultiUnloadList = [],
    isOneToMultiUnload,
  } = detailInfo || {};
  const isPigOrder = ['2', '3', '5'].includes(orderInfo.orderType); // 生猪类订单
  const isRequired = orderVehicle.some(
    (val: { carAttributeCode: string }) => val.carAttributeCode == '2',
  ); // 是天邦自营车辆需做必填校验
  const [dataSource, setDataSource] = useState([]);

  useEffect(() => {
    if (!Object.keys(orderStatusObj || {}).length) return;
    if (isPigOrder) {
      const data = orderNode.map((ele: any) => {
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
          if (
            ['4', '5'].includes(ele.orderNodeCode) ||
            (orderInfo.orderType == '2' && ele.orderNodeCode == '3')
          ) {
            ele.orderGoodsRequired = 1;
          }
        }
        return {
          ...ele,
          checkAll:
            ele.timeRequired == 1 &&
            ele.addressRequired == 1 &&
            ele.mileageRequired == 1 &&
            ele.orderGoodsRequired == 1 &&
            ele.attachmentRequired == 1,
        };
      });
      setDataSource(data);
    } else {
      setDataSource(orderNode);
    }
  }, [orderInfo, orderNode, orderStatusObj]);
  const checkboxOnChange = (value: boolean, id: any, key: string) => {
    const newData = cloneDeep(dataSource);
    const index = newData.findIndex((item: any) => id === item.id);
    const item = newData[index];
    if (key === 'checkAll') {
      newData.splice(index, 1, {
        ...item,
        timeRequired: value ? '1' : '0',
        addressRequired: value ? '1' : '0',
        mileageRequired: value ? '1' : '0',
        orderGoodsRequired: value ? '1' : '0',
        attachmentRequired: value ? '1' : '0',
      });
    } else {
      newData.splice(index, 1, {
        ...item,
        ...{ ...item, [key]: value ? '1' : '0' },
      });
    }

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

    // 开启了一车多卸
    if (isOneToMultiUnload && row.nodeType == 2) {
      const basicMsg = getNewOneToMultiUnloadObj(orderInfo);
      updateOrderDetail({
        orderNode: newData,
        oneToMultiUnloadList: [...oneToMultiUnloadList, basicMsg],
      });
      return;
    }

    updateData(newData, 'orderNode');
  };
  // 删除节点
  const deleteNewCell = (index: number, row: any) => {
    const newData = cloneDeep(dataSource);
    newData.splice(index, 1);
    // 如果是一车多卸勾选了
    if (isOneToMultiUnload && row.nodeType == 2) {
      const unloadingFarmArr = dataSource.filter((it) => it.nodeType == 2);
      const currentRowIndex = unloadingFarmArr.findIndex((it) => it.id === row.id);
      const new_oneToMultiUnloadList = cloneDeep(oneToMultiUnloadList);
      new_oneToMultiUnloadList.splice(currentRowIndex, 1);
      updateOrderDetail({
        orderNode: newData,
        oneToMultiUnloadList: new_oneToMultiUnloadList,
      });
      return;
    }
    updateData(newData, 'orderNode');
  };
  // 选择装货点/卸货点
  const changeLoadingFarm = async (option: any, index: number, record: any) => {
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
    if (isOneToMultiUnload) {
      // 如果是一车多卸  选择了卸货点 需要回填到对应索引的运输信息的卸货场中
      // 找出所有卸货点
      const unLoadingFarmArr = dataSource.filter((it: any) => it.nodeType == 2);
      // 当前操作的是第几个卸货场
      const idx = unLoadingFarmArr.findIndex((it: any) => it.id === record.id);
      // 找出对应的运输信息
      const currentOrderInfo = oneToMultiUnloadList[idx];
      const new_oneToMultiUnloadList = oneToMultiUnloadList.map((it) => {
        if (it.id === currentOrderInfo.id) {
          return {
            ...it,
            transportOrder: {
              ...it.transportOrder,
              unloadingFarmId: currentFarm?.value,
              unloadingFarm: currentFarm?.label,
            },
          };
        } else {
          return { ...it };
        }
      });
      updateOrderDetail({
        orderNode: newData,
        oneToMultiUnloadList: new_oneToMultiUnloadList,
      });
      return;
    }
    updateData(newData, 'orderNode');
  };
  const columnsFeed = [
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
          // 找出所有装货点
          const loadingFarmArr = dataSource.filter((it) => it.nodeType == 1);
          // 找出所有卸货点
          const unLoadingFarmArr = dataSource.filter((it) => it.nodeType == 2);
          let nodeName, idx;
          const loadingIndex = dataSource.findIndex((val: any) => val.orderNodeName === '装货点');
          const unloadingIndex = dataSource.findIndex((val: any) => val.orderNodeName === '卸货点');
          if (index > loadingIndex && index < unloadingIndex) {
            nodeName = '装货点';
            // idx = index - loadingIndex + 1;
            // 在装货点中排第几个
            idx = loadingFarmArr.findIndex((it) => it.id === record.id);
          } else if (index > unloadingIndex) {
            nodeName = '卸货点';
            // idx = index - unloadingIndex + 1;
            // 在卸货点中排第几个
            idx = unLoadingFarmArr.findIndex((it) => it.id === record.id);
          }
          // 如果只有一个卸货点
          // if (unLoadingFarmArr.length === 1) {
          //   return <span>{record.orderNodeName}</span>;
          // }

          return (
            <div
              style={{
                display: 'flex',
                width: '100%',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <span>{idx ? `${nodeName}${idx}—` : `${nodeName}—`}</span>
              <CustomCascader
                disabled={!(editable && ['1', '4'].includes(orderStatusObj.orderStatus))}
                newValue={{ label: record.orderNodeName, value: record.orderNodeCode }}
                options={allLevelLoadingFactory}
                placeholder="请选择或模糊搜索"
                addplaceholder="手动录入选项"
                changeOnSelect
                displayRender={displayRender}
                status={!editable || record.orderNodeCode ? '' : 'error'}
                onChange={(value, option) => changeLoadingFarm(option, index, record)}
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
            disabled={!editable || !isPigOrder}
            checked={text == '1'}
            className={
              ((isRequired && ['起点', '终点'].includes(record.orderNodeName)) ||
                (orderInfo.orderType == '2' && record.orderNodeName === '洗消点')) &&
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
            disabled={!editable || !isPigOrder}
            checked={text == '1'}
            className={
              ((isRequired && ['起点', '终点'].includes(record.orderNodeName)) ||
                (orderInfo.orderType == '2' && record.orderNodeName === '洗消点')) &&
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
      title: '码表里程',
      dataIndex: 'mileageRequired',
      key: 'mileageRequired',
      align: 'center',
      render: (text: any, record: any) => {
        return (
          <Checkbox
            disabled={!editable || !isPigOrder}
            checked={text == '1'}
            className={
              ((isRequired && ['起点', '终点'].includes(record.orderNodeName)) ||
                (orderInfo.orderType == '2' && record.orderNodeName === '洗消点')) &&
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
            disabled={!editable || !isPigOrder}
            checked={text == '1'}
            className={
              orderInfo.orderType == '2' &&
              record.orderNodeName === '洗消点' &&
              record.orderGoodsRequired != '1'
                ? styles.nodeRequired
                : ''
            }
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
            disabled={!editable || !isPigOrder}
            checked={text == '1'}
            className={
              orderInfo.orderType == '2' &&
              record.orderNodeName === '洗消点' &&
              record.attachmentRequired != '1'
                ? styles.nodeRequired
                : ''
            }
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
        // 找出所有装货点
        const loadingFarmArr = dataSource.filter((it) => it.nodeType == 1);
        // 找出所有卸货点
        const unLoadingFarmArr = dataSource.filter((it) => it.nodeType == 2);
        // if (['装货点', '卸货点'].includes(record.orderNodeName)) {
        // d第一个装货点、卸货点能操作
        if (record.id === loadingFarmArr[0].id || record.id === unLoadingFarmArr[0].id) {
          return (
            <>
              {specialOrderFlag == 1 || (editable && ['1', '4'].includes(orderStatusObj.orderStatus) && isPigOrder) ? (
                <Button
                  type="link"
                  disabled={!(editable && ['1', '4'].includes(orderStatusObj.orderStatus)) && specialOrderFlag != 1}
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
              {specialOrderFlag == 1 || (editable && ['1', '4'].includes(orderStatusObj.orderStatus)) ? (
                <Popconfirm title="确定删除吗?" onConfirm={() => deleteNewCell(index, record)}>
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

  const columnsPig = [
    {
      title: '序号',
      dataIndex: 'orderNodeSort',
      key: 'orderNodeSort',
      align: 'center',
      width: 100,
      render: (text: any, record: any, index: any) => {
        return <span>{index + 1}</span>;
      },
    },
    {
      title: '全选',
      dataIndex: 'checkAll',
      key: 'checkAll',
      align: 'center',
      width: 100,
      render: (text: any, record: any, index: any) => {
        return (
          <Checkbox
            disabled={!editable}
            checked={text}
            onChange={(e) => {
              checkboxOnChange(e.target.checked, record.id, 'checkAll');
            }}
          />
        );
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
          // 找出所有装货点
          const loadingFarmArr = dataSource.filter((it) => it.nodeType == 1);
          // 找出所有卸货点
          const unLoadingFarmArr = dataSource.filter((it) => it.nodeType == 2);
          let nodeName, idx;
          const loadingIndex = dataSource.findIndex((val: any) => val.orderNodeName === '装货点');
          const unloadingIndex = dataSource.findIndex((val: any) => val.orderNodeName === '卸货点');
          if (index > loadingIndex && index < unloadingIndex) {
            nodeName = '装货点';
            // idx = index - loadingIndex + 1;
            // 在装货点中排第几个
            idx = loadingFarmArr.findIndex((it) => it.id === record.id);
          } else if (index > unloadingIndex) {
            nodeName = '卸货点';
            // idx = index - unloadingIndex + 1;
            // 在卸货点中排第几个
            idx = unLoadingFarmArr.findIndex((it) => it.id === record.id);
          }
          // 如果只有一个卸货点
          // if (unLoadingFarmArr.length === 1) {
          //   return <span>{record.orderNodeName}</span>;
          // }

          return (
            <div
              style={{
                display: 'flex',
                width: '100%',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <span>{idx ? `${nodeName}${idx}—` : `${nodeName}—`}</span>
              <CustomCascader
                disabled={!(editable && ['1', '4'].includes(orderStatusObj.orderStatus))}
                newValue={{ label: record.orderNodeName, value: record.orderNodeCode }}
                options={allLevelLoadingFactory}
                placeholder="请选择或模糊搜索"
                addplaceholder="手动录入选项"
                changeOnSelect
                displayRender={displayRender}
                status={!editable || record.orderNodeCode ? '' : 'error'}
                onChange={(value, option) => changeLoadingFarm(option, index, record)}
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
            disabled={!editable || !isPigOrder}
            checked={text == '1'}
            className={
              ((isRequired && ['起点', '终点'].includes(record.orderNodeName)) ||
                (orderInfo.orderType == '2' && record.orderNodeName === '洗消点')) &&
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
            disabled={!editable || !isPigOrder}
            checked={text == '1'}
            className={
              ((isRequired && ['起点', '终点'].includes(record.orderNodeName)) ||
                (orderInfo.orderType == '2' && record.orderNodeName === '洗消点')) &&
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
      title: '码表里程',
      dataIndex: 'mileageRequired',
      key: 'mileageRequired',
      align: 'center',
      render: (text: any, record: any) => {
        return (
          <Checkbox
            disabled={!editable || !isPigOrder}
            checked={text == '1'}
            className={
              ((isRequired && ['起点', '终点'].includes(record.orderNodeName)) ||
                (orderInfo.orderType == '2' && record.orderNodeName === '洗消点')) &&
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
            disabled={!editable || !isPigOrder}
            checked={text == '1'}
            className={
              orderInfo.orderType == '2' &&
              record.orderNodeName === '洗消点' &&
              record.orderGoodsRequired != '1'
                ? styles.nodeRequired
                : ''
            }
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
            disabled={!editable || !isPigOrder}
            checked={text == '1'}
            className={
              orderInfo.orderType == '2' &&
              record.orderNodeName === '洗消点' &&
              record.attachmentRequired != '1'
                ? styles.nodeRequired
                : ''
            }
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
        // 找出所有装货点
        const loadingFarmArr = dataSource.filter((it) => it.nodeType == 1);
        // 找出所有卸货点
        const unLoadingFarmArr = dataSource.filter((it) => it.nodeType == 2);
        // if (['装货点', '卸货点'].includes(record.orderNodeName)) {
        // d第一个装货点、卸货点能操作
        if (record.id === loadingFarmArr[0].id || record.id === unLoadingFarmArr[0].id) {
          return (
            <>
              {specialOrderFlag == 1 || (editable && ['1', '4'].includes(orderStatusObj.orderStatus) && isPigOrder) ? (
                <Button
                  type="link"
                  disabled={!(editable && ['1', '4'].includes(orderStatusObj.orderStatus)) && specialOrderFlag != 1}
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
              {specialOrderFlag == 1 || (editable && ['1', '4'].includes(orderStatusObj.orderStatus)) ? (
                <Popconfirm title="确定删除吗?" onConfirm={() => deleteNewCell(index, record)}>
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
      columns={isPigOrder ? columnsPig : columnsFeed}
      pagination={false}
      size="small"
      bordered
    />
  );
}
