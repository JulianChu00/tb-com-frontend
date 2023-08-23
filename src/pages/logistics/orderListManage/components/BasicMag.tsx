/*
 * @fileTile: 调度信息-基础信息
 * @Description:
 * @Autor: zsf
 * @Date: 2022-07-14 10:41:31
 * @LastEditTime: 2023-03-31 09:16:55
 */
import React, { Fragment, useState, useEffect } from 'react';
import { getFormatDate, getMomentDate } from '@/utils/utils';
import { Divider, Input, DatePicker, Select, message, Tooltip, Checkbox } from 'antd';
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
    component,
    specialRoles,
    getLoadingFarmOptions,
    getUnloadingFarmOptions,
  } = props;
  const { orderInfo = {}, transportOrderInfo = {} } = detailInfo;
  const { orderType = null } = orderInfo;
  const { belongRegionId = null } = orderInfo;
  const [loadingPhoneTip, setloadingPhoneTip] = useState('联系方式必填且格式正确');
  const [phoneTip, setPhoneTip] = useState('联系方式必填且格式正确');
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
  const toOrderDetail = () => {
    history.push({
      pathname: '/logistics/order/dispatch',
      query: { orderNo: orderInfo.orderNo, from: 'orderList' },
    });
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
    console.log(option);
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
  return (
    <Fragment>
      <Divider>
        <div id="baseMode" style={{ display: 'flex', alignItems: 'center' }}>
          {from == 'orderList' ? (
            <div>订单编号：{orderInfo.orderNo || '--'}</div>
          ) : (
            <div>
              订单编号：
              <span
                style={{
                  color: 'rgb(44, 101, 247)',
                  textDecoration: 'underline',
                  cursor: 'pointer',
                }}
                onClick={toOrderDetail}
              >
                {orderInfo.orderNo}
              </span>
            </div>
          )}
          <div style={{ display: from == 'orderList' ? 'block' : 'none' }}>
            <span style={{ marginLeft: 8 }}>业务类型：</span>
            <span>
              <Select
                disabled={orderInfo?.orderNo}
                value={orderType}
                placeholder="请选择业务类型"
                style={{ width: 160 }}
                className={`${styles.inputItem} ${!editable || orderType ? '' : styles.error}`}
                allowClear
                onChange={(e, option) => {
                  inputOnChange(option, 'orderType');
                }}
              >
                <Option value="1">饲料运输订单</Option>
                <Option value="2">生猪运输订单</Option>
                <Option value="3">肥猪送宰订单</Option>
                <Option value="5">肥猪二次育肥订单</Option>
              </Select>
              {/* <div
                style={{
                  fontSize: 10,
                  color: '#ff4d4f',
                  textAlign: 'center',
                  display: !editable || orderType ? 'none' : 'block',
                }}
              >
                业务类型必填
              </div> */}
            </span>
          </div>
        </div>
      </Divider>
      <div className={styles.basicMsgWarp}>
        <table className={styles.myTable}>
          <tbody>
            <tr>
              <td>装货场</td>
              <td>
                <CustomCascader
                  style={{ minWidth: 120 }}
                  className={styles.inputItem}
                  disabled={!editable}
                  newValue={{ label: orderInfo.loadingFarm, value: orderInfo.loadingFarmId }}
                  options={allLevelLoadingFactory}
                  placeholder="请选择或模糊搜索"
                  addplaceholder="手动录入选项"
                  status={!editable || orderInfo.loadingFarmId ? '' : 'error'}
                  onChange={(value, option) => changeLoadingFarm(option)}
                  getOptions={getLoadingFarmOptions}
                />
              </td>
              <td>卸货场</td>
              {/* <td>
                <Select
                  value={unloadingLabel}
                  style={{ width: 120 }}
                  onChange={handleChangeLabel}
                  bordered={false}
                  disabled={!editable}
                  options={[
                    {
                      value: '1',
                      label: '卸货场',
                    },
                    {
                      value: '2',
                      label: '中转场',
                    },
                  ]}
                />
              </td> */}
              <td>
                <CustomCascader
                  style={{ minWidth: 120 }}
                  className={styles.inputItem}
                  disabled={!editable}
                  newValue={{ label: orderInfo.unloadingFarm, value: orderInfo.unloadingFarmId }}
                  options={allLevelLoadingFactory}
                  placeholder="请选择或模糊搜索"
                  addplaceholder="手动录入选项"
                  status={!editable || orderInfo.unloadingFarmId ? '' : 'error'}
                  onChange={(value, option) => changeUnLoadingFarm(option)}
                  getOptions={getUnloadingFarmOptions}
                />
              </td>
              <td>装货时间</td>
              <td>
                <DatePicker
                  id="loadingTime"
                  showTime
                  disabled={!editable}
                  value={getMomentDate(orderInfo.loadingTime)}
                  onChange={(e) => {
                    inputOnChange(getFormatDate(e), 'loadingTime');
                  }}
                  className={styles.inputItem}
                  status={!editable || orderInfo.loadingTime ? '' : 'error'}
                />
              </td>
              <td>装货地点</td>
              <td>
                <Input
                  disabled={!editable}
                  title={orderInfo.loadingPlace}
                  maxLength={50}
                  value={orderInfo.loadingPlace}
                  placeholder="请输入"
                  onChange={(e) => {
                    inputOnChange(e.target.value, 'loadingPlace');
                  }}
                  className={styles.inputItem}
                  status={!editable || orderInfo.loadingPlace ? '' : 'error'}
                />
              </td>
            </tr>
            <tr>
              <td>装货点联系人</td>
              <td>
                <Input
                  disabled={!editable}
                  maxLength={50}
                  title={orderInfo.loadingPointContact}
                  value={orderInfo.loadingPointContact}
                  placeholder="请输入"
                  onChange={(e) => {
                    inputOnChange(e.target.value, 'loadingPointContact');
                  }}
                  className={styles.inputItem}
                  status={!editable || orderInfo.loadingPointContact ? '' : 'error'}
                />
              </td>
              <td>装货点联系方式</td>
              <td>
                <Input
                  disabled={!editable}
                  maxLength={50}
                  value={orderInfo.loadingPointTelephone}
                  placeholder="请输入"
                  onChange={(e) => {
                    if (!e.target.value || phoneReg.test(e.target.value)) {
                      setloadingPhoneTip('联系方式必填');
                    } else {
                      setloadingPhoneTip('只支持手机号码格式输入');
                    }
                    inputOnChange(e.target.value, 'loadingPointTelephone');
                  }}
                  className={styles.inputItem}
                  status={
                    !editable ||
                    (orderInfo.loadingPointTelephone &&
                      phoneReg.test(orderInfo.loadingPointTelephone))
                      ? ''
                      : 'error'
                  }
                />
              </td>
              <td>卸货地点</td>
              <td>
                <Input
                  disabled={!editable}
                  maxLength={50}
                  title={orderInfo.unloadingPlace}
                  value={orderInfo.unloadingPlace}
                  placeholder="请输入"
                  onChange={(e) => {
                    inputOnChange(e.target.value, 'unloadingPlace');
                  }}
                  className={styles.inputItem}
                  status={!editable || orderInfo.unloadingPlace ? '' : 'error'}
                />
              </td>
              <td>卸货点联系人</td>
              <td>
                <Input
                  disabled={!editable}
                  maxLength={50}
                  title={orderInfo.unloadingPointContact}
                  value={orderInfo.unloadingPointContact}
                  placeholder="请输入"
                  onChange={(e) => {
                    inputOnChange(e.target.value, 'unloadingPointContact');
                  }}
                  className={styles.inputItem}
                  status={!editable || orderInfo.unloadingPointContact ? '' : 'error'}
                />
              </td>
            </tr>
            <tr>
              <td>卸货点联系方式</td>
              <td>
                <Input
                  disabled={!editable}
                  maxLength={50}
                  value={orderInfo.unloadingPointTelephone}
                  placeholder="请输入"
                  onChange={(e) => {
                    if (!e.target.value || phoneReg.test(e.target.value)) {
                      setPhoneTip('联系方式必填');
                    } else {
                      setPhoneTip('只支持手机号码格式输入');
                    }
                    inputOnChange(e.target.value, 'unloadingPointTelephone');
                  }}
                  className={styles.inputItem}
                  status={
                    !editable ||
                    (orderInfo.unloadingPointTelephone &&
                      phoneReg.test(orderInfo.unloadingPointTelephone))
                      ? ''
                      : 'error'
                  }
                />
              </td>
              <td>
                订单运费归属
                {tooltipBoxVisible ? (
                  <Tooltip
                    visible={tooltipVisible}
                    title={() => {
                      return (
                        <>
                          <span>
                            您选择的运费归属公司与装/卸货场对应的归属公司不一致，请检查确认！
                            如已确认，请忽略该提示！
                          </span>
                          <span style={{ color: '#e21717' }}>(点击红色感叹号关闭浮窗)</span>
                        </>
                      );
                    }}
                  >
                    <ExclamationCircleOutlined
                      style={{ color: '#e21717', marginLeft: 4 }}
                      onClick={() => setTooltipVisible(!tooltipVisible)}
                    />
                  </Tooltip>
                ) : null}
              </td>
              <td>
                <Select
                  showSearch
                  disabled={!editable}
                  placeholder=" 请选择或模糊搜索"
                  value={orderInfo.freightAttributionId}
                  options={allCompany}
                  allowClear
                  fieldNames={{ label: 'depName', value: 'depId' }}
                  filterOption={(input, option: any) => {
                    return option?.depName?.toLowerCase().includes(input.toLowerCase());
                  }}
                  onChange={(e) => {
                    changeCompany(e);
                  }}
                  className={styles.inputItem}
                  status={!editable || orderInfo.freightAttributionId ? '' : 'error'}
                />
              </td>
              <td>创建人</td>
              <td>
                <Input
                  disabled
                  maxLength={50}
                  value={
                    (orderInfo.dispatcherName || '') +
                    (orderInfo.dispatcherName && orderInfo.dispatcher ? '/' : '') +
                    (orderInfo.dispatcher || '')
                  }
                  placeholder="请输入"
                  className={styles.inputItem}
                />
              </td>
              <td>创建时间</td>
              <td>
                <DatePicker
                  showTime
                  disabled
                  value={getMomentDate(orderInfo.createTime)}
                  className={styles.inputItem}
                />
              </td>
            </tr>
            <tr>
              <td>是否加急</td>
              <td>
                <Select
                  disabled={!editable}
                  value={orderInfo.urgentStatus}
                  className={styles.inputItem}
                  status={!editable || orderInfo.urgentStatus ? '' : 'error'}
                  onChange={(e) => {
                    inputOnChange(e, 'urgentStatus');
                  }}
                  allowClear
                >
                  <Option value="2">是</Option>
                  <Option value="1">否</Option>
                </Select>
              </td>
              <td style={{ display: specialRoles ? 'table-cell' : 'none' }}>归属大区</td>
              <td style={{ display: specialRoles ? 'table-cell' : 'none' }}>
                <Select
                  showSearch
                  value={belongRegionId}
                  placeholder="请选择"
                  allowClear
                  options={allRegions}
                  onChange={changeBelongRegionId}
                  filterOption={(input, option: any) =>
                    (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                  }
                  className={styles.inputItem}
                  status={!belongRegionId && specialRoles ? 'error' : ''}
                />
              </td>
              <td style={{ display: from == 'orderList' ? 'none' : 'table-cell' }}>
                外部客户运输单
              </td>
              <td style={{ display: from == 'orderList' ? 'none' : 'table-cell' }}>
                <Checkbox
                  disabled={!specialRoles}
                  checked={transportOrderInfo.externalCustomerSwitch == '1' ? true : false}
                  onChange={(e) => {
                    inputTransportOrderInfo(e.target.checked ? '1' : '0', 'externalCustomerSwitch');
                  }}
                />
              </td>

              <td>备注说明</td>
              <td>
                <Input
                  disabled={!editable}
                  maxLength={1000}
                  title={orderInfo.remark}
                  value={orderInfo.remark}
                  placeholder={editable ? '请输入' : ''}
                  onChange={(e) => {
                    inputOnChange(e.target.value, 'remark');
                  }}
                  className={styles.inputItem}
                />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </Fragment>
  );
};
BasicMag.defaultProps = {
  detailInfo: {},
};

export default BasicMag;
