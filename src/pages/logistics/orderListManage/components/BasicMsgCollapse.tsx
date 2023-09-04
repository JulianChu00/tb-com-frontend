/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2023-09-04 08:43:57
 * @LastEditTime: 2023-09-04 13:39:22
 */
import React, { useState, useRef, forwardRef, useImperativeHandle } from 'react';
import { Collapse, Form, Input, Button, message } from 'antd';
import styles from '../dispatchStyle.less';
import BasicMsgInput from './BasicMsgInput';
import { selectByFarmCode } from '@/services/Common';
const { Panel } = Collapse;
const data = [
  {
    id: '111',
    transportNo: '运输单1111',
    loadingFarmId: '',
    unloadingFarmId: '',
    externalCustomerSwitch: '1',
    orderGoods: [
      {
        goodsType: '',
        goodsNumber: '',
        goodsAvgWeight: '',
        deathQuantity: '',
        lackQuantity: '',
        remark: '',
        lossQuantity: '',
      },
    ],
  },
];
function BasicMsgCollapse(props: any, ref: any) {
  const {
    detailInfo,
    updateData,
    editable,
    from,
    specialRoles,
    getLoadingFarmOptions,
    getUnloadingFarmOptions,
  } = props;
  const [orderList, setOrderList] = useState(data);
  const [allLevelLoadingFactory, setAllLevelLoadingFactory] = useState([]); // 所有装卸货场数据
  const [unloadingLabel, setUnloadingLabel] = useState('1');
  const [allRegions, setAllRegions] = useState([]); // 所有归属大区
  const [initCompany, setInitCompany] = useState<any>({}); // 根据装卸货场查询到的运费归属公司
  const [tooltipBoxVisible, setTooltipBoxVisible] = useState(false);
  const [tooltipVisible, setTooltipVisible] = useState(true);

  const { transportOrderInfo = {}, oneToMultiUnloadList = [] } = detailInfo;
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
        }
      });
      updateData(currentOrderInfo, 'oneToMultiUnloadList');
    }
  };
  // 选择卸货场
  const changeUnLoadingFarm = async (option: any, orderInfo: any) => {
    const { orderType } = orderInfo;
    if (!option) {
      const currentOrderInfo = oneToMultiUnloadList.map((it: any) => {
        if (orderInfo.id === it.id) {
          return {
            ...it,
            unloadingFarmId: '',
            unloadingFarm: '',
            unloadingFarmDesc: '',
          };
        }
      });
      updateData(currentOrderInfo, 'oneToMultiUnloadList');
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
        const currentOrderInfo = oneToMultiUnloadList.map((it: any) => {
          if (orderInfo.id === it.id) {
            return {
              ...it,
              unloadingFarmId: currentFarm?.value,
              unloadingFarm: currentFarm?.label,
              freightAttributionId: result?.depId,
              freightAttribution: result?.depName,
              unloadingFarmDesc: option?.reduce((a: any, b: any) => {
                return a + (a ? '/' : '') + b.label;
              }, ''),
            };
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
            unloadingFarmId: currentFarm?.value,
            unloadingFarm: currentFarm?.label,
            unloadingFarmDesc: option?.reduce((a: any, b: any) => {
              return a + (a ? '/' : '') + b.label;
            }, ''),
          };
        }
      });
      updateData(currentOrderInfo, 'oneToMultiUnloadList');
    }
  };
  const inputOnChange = () => {};
  const changeCompany = () => {};
  const changeBelongRegionId = () => {};
  const inputTransportOrderInfo = () => {};
  return (
    <div className={styles.basicMsgWarp}>
      <Collapse defaultActiveKey={['111']}>
        {orderList.map((it) => {
          return (
            <Panel header={it.transportNo} key={it.id}>
              <BasicMsgInput
                editable={editable}
                transportOrderInfo={transportOrderInfo}
                orderInfo={it}
                getLoadingFarmOptions={getLoadingFarmOptions}
                getUnloadingFarmOptions={getUnloadingFarmOptions}
                changeLoadingFarm={(option: any) => {
                  changeLoadingFarm(option, it);
                }}
                changeUnLoadingFarm={(option: any) => {
                  changeUnLoadingFarm(option, it);
                }}
                inputOnChange={inputOnChange}
                tooltipBoxVisible={tooltipBoxVisible}
                tooltipVisible={tooltipVisible}
                setTooltipVisible={setTooltipVisible}
                changeCompany={changeCompany}
                changeBelongRegionId={changeBelongRegionId}
                specialRoles={specialRoles}
                from={from}
                inputTransportOrderInfo={inputTransportOrderInfo}
              />
            </Panel>
          );
        })}
      </Collapse>
    </div>
  );
}
export default forwardRef(BasicMsgCollapse);
