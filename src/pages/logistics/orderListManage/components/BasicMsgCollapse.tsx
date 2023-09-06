/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2023-09-04 08:43:57
 * @LastEditTime: 2023-09-06 14:17:13
 */
import React, { useState, useEffect, forwardRef, useImperativeHandle } from 'react';
import { Collapse, Form, Input, Button, message } from 'antd';
import styles from '../dispatchStyle.less';
import BasicMsgInput from './BasicMsgInput';
import GoodsTable from './GoodsTable';
import { selectByFarmCode } from '@/services/Common';
import { DoubleRightOutlined } from '@ant-design/icons';
import OrderHeaderType from './OrderHeaderType';
const { Panel } = Collapse;

function BasicMsgCollapse(props: any, ref: any) {
  const {
    detailInfo,
    updateData,
    editable,
    from,
    specialRoles,
    getLoadingFarmOptions,
    getUnloadingFarmOptions,
    updateOrderDetail,
  } = props;
  const {
    orderInfo = {},
    oneToMultiUnloadList = [],
    transportOrderInfo = {},
    isOneToMultiUnload,
    orderNode,
  } = detailInfo;
  const [initCompany, setInitCompany] = useState<any>({}); // 根据装卸货场查询到的运费归属公司
  const [tooltipBoxVisible, setTooltipBoxVisible] = useState(false);
  const [tooltipVisible, setTooltipVisible] = useState(true);
  const [activeKey, setActiveKey] = useState<number | number[]>([]);
  useEffect(() => {
    const defaultActiveKey = oneToMultiUnloadList.map((it) => it.id);
    setActiveKey(defaultActiveKey);
  }, [oneToMultiUnloadList]);
  // 选择装货场
  const changeLoadingFarm = async (option: any, orderInfo: any) => {
    const { orderType } = orderInfo;
    if (!option) {
      const currentOrderInfo = oneToMultiUnloadList.map((it: any) => {
        if (orderInfo.id === it.id) {
          return {
            ...it,
            loadingFarmId: '',
            loadingFarm: '',
            loadingFarmDesc: '',
          };
        } else {
          return { ...it };
        }
      });
      updateData(currentOrderInfo, 'oneToMultiUnloadList');
      return;
    }
    const currentFarm: any = option?.slice(-1)?.[0];
    const isAdd = !!currentFarm?.value?.includes('_add');
    if (isAdd) {
      if (currentFarm?.label === orderInfo.unloadingFarm) {
        message.error('装货场与卸货场不能一致');
        return;
      }
    } else {
      if (
        currentFarm &&
        currentFarm?.value !== '-1' &&
        currentFarm?.value === orderInfo.unloadingFarmId
      ) {
        message.error('装货场与卸货场不能一致');
        return;
      }
    }
    // orderType == '3' 肥猪送宰订单根据装货场查询运费归属公司
    if (orderType == '3') {
      try {
        const { data } = await selectByFarmCode({
          farmCode: option && option.length === 3 ? option?.[1]?.value : currentFarm?.value,
        });
        const result = data?.[0] || {};
        setInitCompany(result);
        setTooltipBoxVisible(false);
        setTooltipVisible(false);
        const currentOrderInfo = oneToMultiUnloadList.map((it: any) => {
          if (orderInfo.id === it.id) {
            return {
              ...it,
              loadingFarmId: currentFarm?.value,
              loadingFarm: currentFarm?.label,
              freightAttributionId: result?.depId,
              freightAttribution: result?.depName,
              loadingFarmDesc: option?.reduce((a: any, b: any) => {
                return a + (a ? '/' : '') + b.label;
              }, ''),
            };
          } else {
            return { ...it };
          }
        });
        updateData(currentOrderInfo, 'oneToMultiUnloadList');
      } catch (err) {
        console.log(err);
      }
    } else {
      const currentOrderInfo = oneToMultiUnloadList.map((it: any) => {
        if (orderInfo.id === it.id) {
          return {
            ...it,
            loadingFarmId: currentFarm?.value,
            loadingFarm: currentFarm?.label,
            loadingFarmDesc: option?.reduce((a: any, b: any) => {
              return a + (a ? '/' : '') + b.label;
            }, ''),
          };
        } else {
          return { ...it };
        }
      });
      updateData(currentOrderInfo, 'oneToMultiUnloadList');
    }
  };
  // 选择卸货场
  const changeUnLoadingFarm = async (option: any, item: any, index: number) => {
    const orderInfo = item.transportOrder;
    const { orderType } = orderInfo;
    // 找出所有卸货点
    const unloadingFarmArr = orderNode.filter((it) => it.nodeType == 2);
    // 找出当前索引的卸货点
    const currentUnLoadNode = unloadingFarmArr[index];
    if (!option) {
      const currentOrderInfo = oneToMultiUnloadList.map((it: any) => {
        if (item.id === it.id) {
          return {
            ...it,
            transportOrder: {
              ...it.transportOrder,
              unloadingFarmId: '',
              unloadingFarm: '',
              unloadingFarmDesc: '',
            },
          };
        } else {
          return { ...it };
        }
      });
      // 更新节点信息
      const new_orderNode = orderNode.map((it) => {
        if (it.id === currentUnLoadNode.id) {
          return {
            ...it,
            orderNodeCode: '',
            orderNodeName: '',
          };
        } else {
          return { ...it };
        }
      });
      updateOrderDetail({
        oneToMultiUnloadList: currentOrderInfo,
        orderNode: new_orderNode,
      });
      return;
    }
    const currentFarm: any = option?.slice(-1)?.[0];
    const isAdd = !!currentFarm?.value?.includes('_add');
    if (isAdd) {
      if (currentFarm?.label === orderInfo.loadingFarm) {
        message.error('卸货场与装货场不能一致');
        return;
      }
    } else {
      if (
        currentFarm &&
        currentFarm?.value !== '-1' &&
        currentFarm?.value === orderInfo.loadingFarmId
      ) {
        message.error('卸货场与装货场不能一致');
        return;
      }
    }
    // orderType == '3' 非肥猪送宰订单根据卸货场查询运费归属公司
    if (orderType !== '3') {
      try {
        const { data } = await selectByFarmCode({
          farmCode: option && option.length === 3 ? option?.[1]?.value : currentFarm?.value,
        });
        const result = data?.[0] || {};
        setInitCompany(result);
        setTooltipBoxVisible(false);
        setTooltipVisible(false);
        console.log(oneToMultiUnloadList, 'oneToMultiUnloadList');
        console.log(item, 'item');
        const currentOrderInfo = oneToMultiUnloadList.map((it: any) => {
          if (item.id === it.id) {
            return {
              ...it,
              transportOrder: {
                ...it.transportOrder,
                unloadingFarmId: currentFarm?.value,
                unloadingFarm: currentFarm?.label,
                freightAttributionId: result?.depId,
                freightAttribution: result?.depName,
                unloadingFarmDesc: option?.reduce((a: any, b: any) => {
                  return a + (a ? '/' : '') + b.label;
                }, ''),
              },
            };
          } else {
            return { ...it };
          }
        });
        const new_orderNode = orderNode.map((it) => {
          if (it.id === currentUnLoadNode.id) {
            return {
              ...it,
              orderNodeCode: currentFarm?.value,
              orderNodeName: currentFarm?.label,
            };
          } else {
            return { ...it };
          }
        });

        updateOrderDetail({
          oneToMultiUnloadList: currentOrderInfo,
          orderNode: new_orderNode,
        });
      } catch (err) {
        console.log(err);
      }
    } else {
      const currentOrderInfo = oneToMultiUnloadList.map((it: any) => {
        if (item.id === it.id) {
          return {
            ...it,
            transportOrder: {
              ...it.transportOrder,
              unloadingFarmId: currentFarm?.value,
              unloadingFarm: currentFarm?.label,
              unloadingFarmDesc: option?.reduce((a: any, b: any) => {
                return a + (a ? '/' : '') + b.label;
              }, ''),
            },
          };
        } else {
          return { ...it };
        }
      });
      const new_orderNode = orderNode.map((it) => {
        if (it.id === currentUnLoadNode.id) {
          return {
            ...it,
            orderNodeCode: currentFarm?.value,
            orderNodeName: currentFarm?.label,
          };
        } else {
          return { ...it };
        }
      });
      updateOrderDetail({
        oneToMultiUnloadList: currentOrderInfo,
        orderNode: new_orderNode,
      });
    }
  };
  // 输入基础信息
  const inputOnChange = async (value: any, key: string, id: string | number) => {
    if (key == 'orderType') {
      const obj = { ...orderInfo, [key]: value?.value, orderTypeDesc: value?.children };
      // orderType == '3' 非肥猪送宰订单根据卸货场查询运费归属公司
      try {
        const { data } = await selectByFarmCode({
          farmCode: value !== '3' ? orderInfo?.unloadingFarmId : orderInfo?.loadingFarmId,
        });
        const result = data?.[0] || {};
        setInitCompany(result);
        setTooltipBoxVisible(false);
        setTooltipVisible(false);
        updateData(
          {
            ...obj,
            freightAttributionId: result?.depId,
            freightAttribution: result?.depName,
          },
          'orderInfo',
        );
      } catch (err) {
        console.log(err);
      }
    } else {
      const new_oneToMultiUnloadList = oneToMultiUnloadList.map((it) => {
        if (it.id === id) {
          return {
            ...it,
            transportOrder: {
              ...it.transportOrder,
              [key]: value,
            },
          };
        } else {
          return { ...it };
        }
      });
      updateData(new_oneToMultiUnloadList, 'oneToMultiUnloadList');
    }
  };
  // 选择运费归属
  const changeCompany = (value: any, allCompany: any, id: string | number) => {
    const flag = initCompany?.depId !== value;
    setTooltipBoxVisible(flag);
    setTooltipVisible(flag);
    const currentOption: any = allCompany.find((item: any) => {
      return item.depId === value;
    });
    const new_oneToMultiUnloadList = oneToMultiUnloadList.map((it) => {
      if (it.id === id) {
        return {
          ...it,
          transportOrder: {
            ...it.transportOrder,
            freightAttributionId: value,
            freightAttribution: currentOption?.depName,
          },
        };
      } else {
        return { ...it };
      }
    });
    updateData(new_oneToMultiUnloadList, 'oneToMultiUnloadList');
  };
  // 选择归属大区
  const changeBelongRegionId = (v: any, allRegions: any, id: string | number) => {
    const currentRegion: any = allRegions.find((item: any) => {
      return item.deptId == v;
    });
    const new_oneToMultiUnloadList = oneToMultiUnloadList.map((it) => {
      if (it.id === id) {
        return {
          ...it,
          transportOrder: {
            ...it.transportOrder,
            belongRegionId: v,
            belongRegion: currentRegion?.deptName,
            deptNo: v,
            deptName: currentRegion?.deptName,
          },
        };
      } else {
        return { ...it };
      }
    });
    updateData(new_oneToMultiUnloadList, 'oneToMultiUnloadList');
  };
  // 是否外部客户订单
  const inputTransportOrderInfo = (v: string, key: string) => {
    const obj = { ...transportOrderInfo, [key]: v };
    updateData(obj, 'transportOrderInfo');
  };
  // 切换面板
  const handleChangePanel = (key: number | number[]) => {
    setActiveKey(key);
  };
  const goodProps = {
    ...props,
    isCollapse: true,
  };
  console.log(oneToMultiUnloadList,'oneToMultiUnloadList')
  return (
    <>
      <div className={styles.basicMsgWarp}>
        <Collapse
          className={styles.collapseWarp}
          activeKey={activeKey}
          onChange={handleChangePanel}
          expandIconPosition="right"
          expandIcon={({ isActive }) => (
            <DoubleRightOutlined
              rotate={isActive ? 90 : 0}
              style={{ fontSize: 20, color: '#1890ff' }}
            />
          )}
        >
          {oneToMultiUnloadList.map((it: any, index: number) => {
            return (
              <Panel header={`运输信息${index + 1}`} key={it.id}>
                <BasicMsgInput
                  isOneToMultiUnload={isOneToMultiUnload}
                  editable={editable}
                  transportOrderInfo={transportOrderInfo}
                  orderInfo={it.transportOrder}
                  getLoadingFarmOptions={getLoadingFarmOptions}
                  getUnloadingFarmOptions={getUnloadingFarmOptions}
                  changeLoadingFarm={(option: any) => {
                    changeLoadingFarm(option, it.transportOrder);
                  }}
                  changeUnLoadingFarm={(option: any) => {
                    changeUnLoadingFarm(option, it, index);
                  }}
                  inputOnChange={(value: any, key: string) => {
                    inputOnChange(value, key, it.id);
                  }}
                  tooltipBoxVisible={tooltipBoxVisible}
                  tooltipVisible={tooltipVisible}
                  setTooltipVisible={setTooltipVisible}
                  changeCompany={(value: any, company: any) => {
                    changeCompany(value, company, it.id);
                  }}
                  changeBelongRegionId={(value: any, regions: any) => {
                    changeBelongRegionId(value, regions, it.id);
                  }}
                  specialRoles={specialRoles}
                  from={from}
                  inputTransportOrderInfo={inputTransportOrderInfo}
                />
                <GoodsTable {...goodProps} transportOrder={it} />
              </Panel>
            );
          })}
        </Collapse>
      </div>
    </>
  );
}
export default forwardRef(BasicMsgCollapse);
