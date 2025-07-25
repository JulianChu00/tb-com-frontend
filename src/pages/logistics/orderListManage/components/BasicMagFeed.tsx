/*
 * @fileTile: 调度信息-基础信息
 * @Description:
 * @Autor: zsf
 * @Date: 2022-07-14 10:41:31
 * @LastEditTime: 2024-12-25 10:42:39
 */
import React, { Fragment, useState } from 'react';
import { message } from 'antd';
import type { Moment } from 'moment';
import { selectByFarmCode } from '@/services/Common';
import OrderHeaderTypeFeed from './OrderHeaderTypeFeed';
import BasicMsgInputFeed from './BasicMsgInputFeed';
import { getFarmerContactPerson } from '@/services/Logistics';
interface BasicMagProps {
  detailInfo: object;
  fromCreate: boolean;
  updateData: (value: any, key: string) => void;
}
const BasicMag: React.FC<BasicMagProps> = (props: any) => {
  const {
    detailInfo,
    updateData,
    editable,
    from,
    specialRoles,
    getLoadingFarmOptions,
    getUnloadingFarmOptions,
    allLevelLoadingFactory,
    orderStatusObj,
    fromCreate,
    userOptions,
    updateOrderDetail,
  } = props;
  const { orderInfo = {}, transportOrderInfo = {} } = detailInfo;
  const { orderType = null } = orderInfo;
  // const [allLevelLoadingFactory, setAllLevelLoadingFactory] = useState([]); // 所有装卸货场数据
  const [unloadingLabel, setUnloadingLabel] = useState('1');
  const [initCompany, setInitCompany] = useState<any>({}); // 根据装卸货场查询到的运费归属公司
  const [tooltipBoxVisible, setTooltipBoxVisible] = useState(false);
  const [tooltipVisible, setTooltipVisible] = useState(true);
  const inputOnChange = async (value: any, key: string) => {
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
    } else if (key === 'loadingTime') {
      // 新建订单页面 默认卸货日期=装货日期
      const obj = { ...orderInfo, [key]: value, unloadingTime: value };
      updateData(obj, 'orderInfo');
    } else {
      const obj = { ...orderInfo, [key]: value };
      updateData(obj, 'orderInfo');
    }
  };
  const inputTransportOrderInfo = async (value: string | Moment | null | object, key: string) => {
    const obj = { ...transportOrderInfo, [key]: value };
    updateData(obj, 'transportOrderInfo');
  };
  // const getLoadingFarmOptions = (options) => {
  //   console.log(options);
  // };
  // const getUnloadingFarmOptions = (options) => {
  //   console.log(options);
  // };
  // 选择装货场
  const changeLoadingFarm = async (option: any) => {
    if (!option) {
      updateData(
        {
          ...orderInfo,
          loadingFarmId: '',
          loadingFarm: '',
          loadingFarmDesc: '',
        },
        'orderInfo',
      );
      return;
    }
    const currentFarm: any = option?.slice(-1)?.[0];
    const isAdd = currentFarm?.value?.includes('_add');
    // 2023-11-16 校验取消
    // const isAdd = !!currentFarm?.value?.includes('_add');
    // if (isAdd) {
    //   if (currentFarm?.label === orderInfo.unloadingFarm) {
    //     message.error('装货场与卸货场不能一致');
    //     return;
    //   }
    // } else {
    //   if (
    //     currentFarm &&
    //     currentFarm?.value !== '-1' &&
    //     currentFarm?.value === orderInfo.unloadingFarmId
    //   ) {
    //     message.error('装货场与卸货场不能一致');
    //     return;
    //   }
    // }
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
        updateData(
          {
            ...orderInfo,
            loadingFarmId: currentFarm?.value,
            loadingFarm: currentFarm?.label,
            freightAttributionId: result?.depId,
            freightAttribution: result?.depName,
            loadingFarmDesc: isAdd
              ? currentFarm?.label
              : option?.reduce((a: any, b: any) => {
                  return a + (a ? '/' : '') + b.label;
                }, ''),
          },
          'orderInfo',
        );
      } catch (err) {
        console.log(err);
      }
    } else {
      updateData(
        {
          ...orderInfo,
          loadingFarmId: currentFarm?.value,
          loadingFarm: currentFarm?.label,
          loadingFarmDesc: isAdd
            ? currentFarm?.label
            : option?.reduce((a: any, b: any) => {
                return a + (a ? '/' : '') + b.label;
              }, ''),
        },
        'orderInfo',
      );
    }
  };
  // 选择卸货场
  const changeUnLoadingFarm = async (option: any) => {
    if (!option) {
      updateData(
        {
          ...orderInfo,
          unloadingFarmId: '',
          unloadingFarm: '',
          unloadingFarmDesc: '',
        },
        'orderInfo',
      );
      return;
    }
    const currentFarm: any = option?.slice(-1)?.[0];
    const isAdd = currentFarm?.value?.includes('_add');

    const desc = currentFarm.desc;
    const deptName = desc ? desc.split('/')[0] : '';
    const farmer = desc ? desc.split('/')[1] : '';
    // 根据卸货场查收货人
    let res: any = await getFarmerContactPerson({
      deptName,
      farmer,
    });
    let unloadingPointContact =
      res.code === 200 && res.data && res.data.length ? res.data[0].farmer : '';
    let unloadingPointTelephone =
      res.code === 200 && res.data && res.data.length ? res.data[0].farmerPhone : '';
    // 2023-11-16 校验取消
    // const isAdd = !!currentFarm?.value?.includes('_add');
    // if (isAdd) {
    //   if (currentFarm?.label === orderInfo.loadingFarm) {
    //     message.error('卸货场与装货场不能一致');
    //     return;
    //   }
    // } else {
    //   if (
    //     currentFarm &&
    //     currentFarm?.value !== '-1' &&
    //     currentFarm?.value === orderInfo.loadingFarmId
    //   ) {
    //     message.error('卸货场与装货场不能一致');
    //     return;
    //   }
    // }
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
        updateData(
          {
            ...orderInfo,
            unloadingPointContact,
            unloadingPointTelephone,
            unloadingFarmId: currentFarm?.value,
            unloadingFarm: currentFarm?.label,
            freightAttributionId: result?.depId,
            freightAttribution: result?.depName,
            unloadingFarmDesc: isAdd
              ? currentFarm?.label
              : option?.reduce((a: any, b: any) => {
                  return a + (a ? '/' : '') + b.label;
                }, ''),
          },
          'orderInfo',
        );
      } catch (err) {
        console.log(err);
      }
    } else {
      updateData(
        {
          ...orderInfo,
          unloadingPointContact,
          unloadingPointTelephone,
          unloadingFarmId: currentFarm?.value,
          unloadingFarm: currentFarm?.label,
          unloadingFarmDesc: isAdd
            ? currentFarm?.label
            : option?.reduce((a: any, b: any) => {
                return a + (a ? '/' : '') + b.label;
              }, ''),
        },
        'orderInfo',
      );
    }
  };

  // select【运输单运费归属】获取freightAttribution
  const changeCompany = (value: any, allCompany: any) => {
    const flag = initCompany?.depId !== value;
    setTooltipBoxVisible(flag);
    setTooltipVisible(flag);
    const currentOption: any = allCompany.find((item: any) => {
      return item.depId === value;
    });
    updateData(
      {
        ...orderInfo,
        freightAttributionId: value,
        freightAttribution: currentOption?.depName,
      },
      'orderInfo',
    );
  };
  const changeSupplementReason = (value: any, supplementReasonOptions: any) => {
    // const flag = initCompany?.depId !== value;
    // setTooltipBoxVisible(flag);
    // setTooltipVisible(flag);
    const currentOption: any = supplementReasonOptions.find((item: any) => {
      return item.dictValue == value;
    });
    updateData(
      {
        ...orderInfo,
        supplementReason: value,
        supplementReasonDesc: currentOption?.dictLabel,
      },
      'orderInfo',
    );
  };

  // 切换归属大区
  const changeBelongRegionId = (v: any, allRegions: any) => {
    const currentRegion: any =
      allRegions.find((item: any) => {
        return item.deptId == v;
      }) || {};
    if (['orderList', 'auditManage'].includes(from)) {
      updateData(
        {
          ...orderInfo,
          belongRegionId: v,
          belongRegion: currentRegion?.deptName,
          deptNo: v,
          deptName: currentRegion?.deptName,
        },
        'orderInfo',
      );
    } else {
      // 当前大区责任人
      const currentRegionContact = userOptions.find(
        (it) => it.dictLabel == currentRegion?.deptName,
      );

      const obj = {
        orderInfo: {
          ...orderInfo,
          belongRegionId: v,
          belongRegion: currentRegion?.deptName,
          deptNo: v,
          deptName: currentRegion?.deptName,
        },
        transportOrderInfo: {
          ...transportOrderInfo,
          sapPerson: currentRegionContact?.dictValue,
          sapPersonCode: currentRegionContact?.remark,
          isSapPerson: true,
        },
      };
      updateOrderDetail(obj);
    }
  };
  // 基础信息输入
  const basicMsgInputProps = {
    editable,
    transportOrderInfo,
    orderInfo,
    getLoadingFarmOptions,
    changeLoadingFarm,
    changeUnLoadingFarm,
    getUnloadingFarmOptions,
    inputOnChange,
    tooltipBoxVisible,
    tooltipVisible,
    setTooltipVisible,
    changeCompany,
    changeSupplementReason,
    specialRoles,
    changeBelongRegionId,
    from,
    inputTransportOrderInfo,
    allLevelLoadingFactory,
    orderStatusObj,
    fromCreate,
  };
  return (
    <Fragment>
      <OrderHeaderTypeFeed
        editable={editable}
        from={from}
        orderInfo={orderInfo}
        inputOnChange={inputOnChange}
      />
      <BasicMsgInputFeed {...basicMsgInputProps} />
    </Fragment>
  );
};
BasicMag.defaultProps = {
  detailInfo: {},
};

export default BasicMag;
