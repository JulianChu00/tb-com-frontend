/*
 * @fileTile: 调度信息-基础信息
 * @Description:
 * @Autor: zsf
 * @Date: 2022-07-14 10:41:31
 * @LastEditTime: 2023-09-04 11:42:01
 */
import React, { Fragment, useState, useEffect } from 'react';
import { getFormatDate, getMomentDate } from '@/utils/utils';
import { Input, DatePicker, Select, message, Tooltip, Checkbox } from 'antd';
import styles from '../dispatchStyle.less';
import type { Moment } from 'moment';
import { history } from 'umi';
import { queryAllCompany } from '@/services/Freight';
import { getAllL3DeptList } from '@/services/System';
import CustomCascader from '@/components/CascaderCustom';
import {
  getAllLevelLoadingFactory,
  getOwnRoleRegionList,
  selectByFarmCode,
} from '@/services/Common';
import { ExclamationCircleOutlined } from '@ant-design/icons';
import OrderHeaderType from './OrderHeaderType';
import BasicMsgInput from './BasicMsgInput';
const { Option } = Select;
interface BasicMagProps {
  detailInfo: object;
  updateData: (value: any, key: string) => void;
}
const BasicMag: React.FC<BasicMagProps> = (props: any) => {
  const [allCompany, setAllCompany] = useState([]);
  const {
    detailInfo,
    updateData,
    editable,
    from,
    specialRoles,
    getLoadingFarmOptions,
    getUnloadingFarmOptions,
  } = props;
  const { orderInfo = {}, transportOrderInfo = {} } = detailInfo;
  const { orderType = null } = orderInfo;
  const [allLevelLoadingFactory, setAllLevelLoadingFactory] = useState([]); // 所有装卸货场数据
  const [unloadingLabel, setUnloadingLabel] = useState('1');
  const [allRegions, setAllRegions] = useState([]); // 所有归属大区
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
    } else {
      const obj = { ...orderInfo, [key]: value };
      updateData(obj, 'orderInfo');
    }
  };
  const inputTransportOrderInfo = async (value: string | Moment | null | object, key: string) => {
    const obj = { ...transportOrderInfo, [key]: value };
    updateData(obj, 'transportOrderInfo');
  };
  const phoneReg = /^(13[0-9]|14[01456879]|15[0-35-9]|16[2567]|17[0-8]|18[0-9]|19[0-35-9])\d{8}$/;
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
        updateData(
          {
            ...orderInfo,
            loadingFarmId: currentFarm?.value,
            loadingFarm: currentFarm?.label,
            freightAttributionId: result?.depId,
            freightAttribution: result?.depName,
            loadingFarmDesc: option?.reduce((a: any, b: any) => {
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
          loadingFarmDesc: option?.reduce((a: any, b: any) => {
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
        updateData(
          {
            ...orderInfo,
            unloadingFarmId: currentFarm?.value,
            unloadingFarm: currentFarm?.label,
            freightAttributionId: result?.depId,
            freightAttribution: result?.depName,
            unloadingFarmDesc: option?.reduce((a: any, b: any) => {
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
          unloadingFarmId: currentFarm?.value,
          unloadingFarm: currentFarm?.label,
          unloadingFarmDesc: option?.reduce((a: any, b: any) => {
            return a + (a ? '/' : '') + b.label;
          }, ''),
        },
        'orderInfo',
      );
    }
  };

  // 获取运费归属下拉
  const getCompanyOptions = () => {
    queryAllCompany().then((res: any) => {
      if (res.code == 200) {
        setAllCompany(res.data);
      }
    });
  };
  // 获取所有归属大区
  const getAllRegions = () => {
    getAllL3DeptList().then((res: any) => {
      if (res.code === 200) {
        const data: any = res.data;
        data.forEach((item: any) => {
          item.value = `${item.deptId}`;
          item.label = item.deptName;
        });
        setAllRegions(data);
      } else {
        setAllRegions([]);
      }
    });
  };
  // 获取当前登录人对应角色大区列表
  const getUserRegionList = () => {
    getOwnRoleRegionList().then((res: any) => {
      if (res.code == 200) {
        const data: any = res.data;
        const newObj = data.concat([{ deptId: '-1', deptName: '外部客户' }]);
        newObj.forEach((item: any) => {
          item.value = `${item.deptId}`;
          item.label = item.deptName;
        });
        setAllRegions(newObj);
      }
    });
  };
  // select【运输单运费归属】获取freightAttribution
  const changeCompany = (value: any) => {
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
  // 切换卸货场/中转场
  const handleChangeLabel = (val: any) => {
    setUnloadingLabel(val);
    // updateData(
    //   {
    //     ...orderInfo,
    //     unloadingFarmId: '-1',
    //   },
    //   'orderInfo',
    // );
  };
  // 切换归属大区
  const changeBelongRegionId = (v: any) => {
    const currentRegion: any = allRegions.find((item: any) => {
      return item.deptId == v;
    });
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
  };
  // 获取所有装卸货厂
  const getAllFactory = () => {
    getAllLevelLoadingFactory().then((res: any) => {
      setAllLevelLoadingFactory(res.data || []);
    });
  };
  useEffect(() => {
    getCompanyOptions();
    getAllFactory();
    // if (unloadingFarmId === '-1') {
    //   setUnloadingLabel('2');
    // }
    // getAllRegions();
    getUserRegionList();
  }, []);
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
    specialRoles,
    changeBelongRegionId,
    from,
    inputTransportOrderInfo,
  };
  return (
    <Fragment>
      <OrderHeaderType
        editable={editable}
        from={from}
        orderInfo={orderInfo}
        inputOnChange={inputOnChange}
      />
      <BasicMsgInput {...basicMsgInputProps} />
    </Fragment>
  );
};
BasicMag.defaultProps = {
  detailInfo: {},
};

export default BasicMag;
