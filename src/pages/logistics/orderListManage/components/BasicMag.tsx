/*
 * @fileTile: 调度信息-基础信息
 * @Description:
 * @Autor: zsf
 * @Date: 2022-07-14 10:41:31
 * @LastEditTime: 2022-12-29 14:58:43
 */
import React, { Fragment, useState, useEffect } from 'react';
import { getFormatDate, getMomentDate } from '@/utils/utils';
import { Divider, Input, DatePicker, Select, message } from 'antd';
import styles from '../dispatchStyle.less';
import type { Moment } from 'moment';
import { history } from 'umi';
import { getAllFeedUnit, getAllFeedFarm } from '@/services/Logistics';
import { queryAllCompany } from '@/services/Freight';
import { getAllL3DeptList } from '@/services/System';
import CustomCascader from '@/components/CascaderCustom';
import { getAllLevelLoadingFactory } from '@/services/Common';
const { Option } = Select;
interface BasicMagProps {
  detailInfo: object;
  updateData: (value: any, key: string) => void;
  allTZType: [];
}
// const getValueArr = (factoryArr: any[], farmId: string) => {
//   let newArr = [];
//   const transformArr = (arr,parentNode) => {
//     arr.forEach(val => {
//        if (val.children && val.children.length) {
//          val.children.forEach(el => {
//            el.parentName = val.label;
//            el.parentCode = val.value;
//         })
//         return transformArr(val.children, val);

//       } else {
//         if (val.value === farmId) {
//           return newArr.push(val);
//         }
//       }
//     })
//   }
//   transformArr(factoryArr, factoryArr);
//   return factoryArr.reduce((acc, cur) => {
//     if (cur.visible) {
//       acc.push(cur.prop);
//       return acc;
//     }
//   },[])
// }

const BasicMag: React.FC<BasicMagProps> = (props: any) => {
  console.log('basc=====================================');
  // 获取当前用户角色
  const userRoles = sessionStorage.getItem('userRoles');
  // 是否特殊角色-运输业务部调度专员 ysywbddzy-sz，ysywbddzy-sl
  const specialRoles = userRoles && (userRoles.includes('ysywbddzy') || userRoles.includes('zbgl'));
  const [allCompany, setAllCompany] = useState([]);
  const { detailInfo, updateData, editable, from, allTZType, component } = props;
  const { orderInfo = {}, transportOrderInfo = {} } = detailInfo;
  const { orderType, unloadingFarmId } = orderInfo;
  const { belongRegion, belongRegionId } = transportOrderInfo;
  const [loadingPhoneTip, setloadingPhoneTip] = useState('联系方式必填且格式正确');
  const [phoneTip, setPhoneTip] = useState('联系方式必填且格式正确');
  const [allLevelLoadingFactory, setAllLevelLoadingFactory] = useState([]); // 所有装卸货场数据
  const [allLoadingFarm, setAllLoadingFarm] = useState<any>([]); // 所有装货场
  const [allUnloadingFarm, setAllUnloadingFarm] = useState<any>([]); // 所有卸货场
  const [allTZFarm, setAllTZFarm] = useState([]); // 所有屠宰场
  const [unloadingLabel, setUnloadingLabel] = useState('1');
  const [allRegions, setAllRegions] = useState([]); // 所有归属大区

  const inputOnChange = (value: string | Moment | null | object, key: string) => {
    const obj = { ...orderInfo, [key]: value };
    updateData(obj, 'orderInfo');
  };
  const toOrderDetail = () => {
    history.push({
      pathname: '/logistics/order/dispatch',
      query: { orderNo: orderInfo.orderNo, from: 'orderList' },
    });
  };
  const phoneReg = /^(13[0-9]|14[01456879]|15[0-35-9]|16[2567]|17[0-8]|18[0-9]|19[0-35-9])\d{8}$/;
  // 选择装货场
  const changeLoadingFarm = (option, key) => {
    console.log('option=============>', option, option[option.length - 1]);
    const currentFarm: any = option[option.length - 1];
    if (currentFarm?.value === orderInfo.unloadingFarmId) {
      message.error('装货场与卸货场不能一致');
      return;
    }
    updateData(
      {
        ...orderInfo,
        loadingFarmId: currentFarm?.value.includes('_add') ? '-1' : currentFarm?.value,
        loadingFarm: currentFarm?.label,
      },
      'orderInfo',
    );
    console.log('orderInfo===========>', orderInfo);
  };
  // 选择卸货场
  const changeUnLoadingFarm = (option, key) => {
    // if (option) {
    const currentFarm: any = option[option.length - 1];
    // if (v < -1) {
    //   // 屠宰场
    //   const currentFarm: any = allTZFarm.find((item) => {
    //     return item.value === v;
    //   });
    //   updateData(
    //     {
    //       ...orderInfo,
    //       unloadingFarmId: v,
    //       unloadingFarm: currentFarm.label,
    //     },
    //     'orderInfo',
    //   );
    //   return;
    // }
    // const currentFarm: any = allUnloadingFarm.find((item) => {
    //   return item.value === v;
    // });
    if (currentFarm?.value === orderInfo.loadingFarmId) {
      message.error('卸货场与装货场不能一致');
      return;
    }
    updateData(
      {
        ...orderInfo,
        unloadingFarmId: currentFarm?.value.includes('_add') ? '-1' : currentFarm?.value,
        unloadingFarm: currentFarm?.label,
      },
      'orderInfo',
    );
    // } else {
    //   updateData(
    //     {
    //       ...orderInfo,
    //       unloadingFarmId: '-1',
    //       unloadingFarm: '',
    //     },
    //     'orderInfo',
    //   );
    // }
  };
  // 手动输入中转场
  const updateTransferYard = (v) => {
    updateData(
      {
        ...orderInfo,
        unloadingFarmId: '-1',
        unloadingFarm: v,
      },
      'orderInfo',
    );
  };
  // 获取所有装货场
  const getAllLoadingFarm = () => {
    getAllFeedFarm('').then((res: any) => {
      if (res.code == 200) {
        const newData = res.data.map((item: any) => {
          return {
            ...item,
            value: item.factoryCode,
            label: item.factoryName,
          };
        });
        setAllLoadingFarm(newData);
      }
    });
  };
  // 获取所有卸货场
  const getAllUnloadingFarm = () => {
    getAllFeedUnit({
      feedUnitName: '', // 可选
    }).then((res: any) => {
      if (res.code == 200) {
        const newData = res.data.map((item: any) => {
          return {
            ...item,
            value: item.departmentCode,
            label: item.departmentName,
          };
        });
        setAllUnloadingFarm(newData);
      }
    });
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
  // select【运输单运费归属】获取freightAttribution
  const changeCompany = (value: any) => {
    const currentOption = allCompany.find((item) => {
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
  const changeBelongRegionId = (v, key) => {
    const currentRegion: any = allRegions.find((item) => {
      return item.deptId == v;
    });
    updateData(
      {
        ...transportOrderInfo,
        belongRegionId: v,
        belongRegion: currentRegion?.deptName,
      },
      'transportOrderInfo',
    );
  };
  // 获取所有装卸货厂
  const getAllFactory = () => {
    getAllLevelLoadingFactory().then((res: any) => {
      console.log('res.data===============>', res.data);
      setAllLevelLoadingFactory(res.data || []);
    });
  };
  useEffect(() => {
    getCompanyOptions();
    // if (unloadingFarmId === '-1') {
    //   setUnloadingLabel('2');
    // }
    getAllRegions();
  }, []);
  useEffect(() => {
    getAllFactory();
  }, []);
  useEffect(() => {
    if (orderInfo?.loadingFarmId == '-1') {
      const item = {
        label: orderInfo?.loadingFarm,
        value: orderInfo?.loadingFarmId,
        children: [],
      };
      setAllLoadingFarm([...allLevelLoadingFactory, item]);
    } else {
      setAllLoadingFarm(allLevelLoadingFactory);
    }
    if (orderInfo?.unloadingFarmId == '-1') {
      const item = {
        label: orderInfo?.unloadingFarm,
        value: orderInfo?.unloadingFarmId,
        children: [],
      };
      setAllUnloadingFarm([...allLevelLoadingFactory, item]);
    } else {
      setAllUnloadingFarm(allLevelLoadingFactory);
    }
  }, [orderInfo, allLevelLoadingFactory]);

  return (
    <Fragment>
      <Divider>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          {from == 'orderList' ? (
            <div>订单编号：{orderInfo.orderNo}</div>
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
                disabled={true}
                value={orderType}
                style={{ width: 140 }}
                className={`${styles.inputItem} ${!editable || orderType ? '' : styles.error}`}
                allowClear
                onChange={(e) => {
                  inputOnChange(e, 'orderType');
                }}
              >
                <Option value="1">饲料运输订单</Option>
                <Option value="2">生猪运输订单</Option>
                <Option value="3">肥猪送宰订单</Option>
                <Option value="5">肥猪二次育肥订单</Option>
              </Select>
              <div
                style={{
                  fontSize: 10,
                  color: '#ff4d4f',
                  textAlign: 'center',
                  display: !editable || orderType ? 'none' : 'block',
                }}
              >
                业务类型必填
              </div>
            </span>
          </div>
        </div>
      </Divider>
      <div className={styles.basicMsgWarp}>
        <table className={styles.myTable}>
          <tr>
            <td>装货场</td>
            <td>
              {/* <Select
                showSearch
                disabled={!editable}
                value={orderInfo.loadingFarmId}
                allowClear
                options={orderType == '1' ? allLoadingFarm : allUnloadingFarm} //生猪订单下来和卸货场的保持一致
                onChange={(e) => {
                  changeLoadingFarm(e, 'loadingFarmInfo');
                }}
                filterOption={(input, option) =>
                  (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                }
                className={styles.inputItem}
                status={!editable || orderInfo.loadingFarmId ? '' : 'error'}
              /> */}
              <CustomCascader
                style={{ width: '100%' }}
                disabled={!editable}
                value={orderInfo.loadingFarmId}
                options={allLoadingFarm}
                placeholder="请选择或模糊搜索"
                addplaceholder="手动录入选项"
                status={!editable || orderInfo.loadingFarmId ? '' : 'error'}
                onChange={(value, option) => changeLoadingFarm(option, 'loadingFarmInfo')}
              />
            </td>
            <td>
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
            </td>
            <td>
              <CustomCascader
                style={{ width: '100%' }}
                disabled={!editable}
                value={orderInfo.unloadingFarmId}
                options={allUnloadingFarm}
                placeholder="请选择或模糊搜索"
                addplaceholder="手动录入选项"
                status={!editable || orderInfo.unloadingFarmId ? '' : 'error'}
                onChange={(value, option) => changeUnLoadingFarm(option, 'unloadingFarmInfo')}
              />
              {/* <Select
                showSearch
                disabled={!editable}
                value={orderInfo.unloadingFarmId}
                allowClear
                options={orderType === '3' ? allTZFarm : allUnloadingFarm}
                onChange={(e) => changeUnLoadingFarm(e, 'unloadingFarmInfo')}
                filterOption={(input, option) =>
                  (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                }
                className={styles.inputItem}
                status={!editable || orderInfo.unloadingFarmId ? '' : 'error'}
                style={{ display: unloadingLabel == '1' ? 'block' : 'none' }}
              />
              <Input
                maxLength={50}
                disabled={!editable}
                value={orderInfo.unloadingFarm}
                placeholder="限50字"
                onChange={(e) => {
                  // inputOnChange(e.target.value, 'unloadingFarm');
                  updateTransferYard(e.target.value);
                }}
                className={styles.inputItem}
                status={!editable || orderInfo.unloadingFarm ? '' : 'error'}
                style={{ display: unloadingLabel == '2' ? 'block' : 'none' }}
              /> */}
            </td>
            <td>装货时间</td>
            <td>
              <DatePicker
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
            <td>订单运费归属</td>
            <td>
              <Select
                showSearch
                disabled={!editable}
                value={orderInfo.freightAttributionId}
                options={allCompany}
                allowClear
                fieldNames={{ label: 'depName', value: 'depId' }}
                filterOption={(input, option) => {
                  return option?.['depName'].toLowerCase().includes(input.toLowerCase());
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
            <td style={{ display: component && specialRoles ? 'table-cell' : 'none' }}>归属大区</td>
            <td style={{ display: component && specialRoles ? 'table-cell' : 'none' }}>
              <Select
                showSearch
                value={belongRegionId}
                allowClear
                options={allRegions}
                onChange={(e) => {
                  changeBelongRegionId(e, 'belongRegionId');
                }}
                filterOption={(input, option) =>
                  (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                }
                className={styles.inputItem}
                status={!belongRegionId && specialRoles ? 'error' : ''}
              />
            </td>
            <td>备注说明</td>
            <td colSpan={3}>
              <Input
                disabled={!editable}
                maxLength={1000}
                value={orderInfo.remark}
                placeholder={editable ? '请输入' : ''}
                onChange={(e) => {
                  inputOnChange(e.target.value, 'remark');
                }}
                className={styles.inputItem}
              />
            </td>
          </tr>
        </table>
      </div>
    </Fragment>
  );
};
BasicMag.defaultProps = {
  detailInfo: {},
};

export default BasicMag;
