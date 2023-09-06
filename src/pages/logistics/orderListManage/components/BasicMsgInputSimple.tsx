import React, { useState, useEffect } from 'react';
import styles from '../dispatchStyle.less';
import CustomCascader from '@/components/CascaderCustom';
import { queryAllCompany } from '@/services/Freight';
import { getAllLevelLoadingFactory, getOwnRoleRegionList } from '@/services/Common';
import { Checkbox, DatePicker, Input, Select, Tooltip } from 'antd';
import { getFormatDate, getMomentDate } from '@/utils/utils';
import { ExclamationCircleOutlined } from '@ant-design/icons';
const { Option } = Select;

export default function BasicMsgInput(props: any) {
  const {
    editable,
    orderInfo,
    getLoadingFarmOptions,
    getUnloadingFarmOptions,
    tooltipBoxVisible,
    tooltipVisible,
    specialRoles,
    // 以下为方法
    changeLoadingFarm,
    changeUnLoadingFarm,
    setTooltipVisible,
    changeCompany,
    changeBelongRegionId,
  } = props;
  const { belongRegionId = null } = orderInfo;
  const [allLevelLoadingFactory, setAllLevelLoadingFactory] = useState([]); // 所有装卸货场数据
  const [allCompany, setAllCompany] = useState([]);
  const [allRegions, setAllRegions] = useState([]); // 所有归属大区
  const [currentInfo, setCurrentInfo] = useState({}); //当前操作的运输信息
  // 获取运费归属下拉
  const getCompanyOptions = () => {
    queryAllCompany().then((res: any) => {
      if (res.code == 200) {
        setAllCompany(res.data);
      }
    });
  };
  // 获取所有装卸货厂
  const getAllFactory = () => {
    getAllLevelLoadingFactory().then((res: any) => {
      setAllLevelLoadingFactory(res.data || []);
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
  useEffect(() => {
    getCompanyOptions();
    getAllFactory();
    getUserRegionList();
  }, []);
  return (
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
          </tr>
          <tr>
            <td>
              订单运费归属
              {tooltipBoxVisible && currentInfo?.id === orderInfo.id ? (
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
                  setCurrentInfo(orderInfo);
                  changeCompany(e, allCompany);
                }}
                className={styles.inputItem}
                status={!editable || orderInfo.freightAttributionId ? '' : 'error'}
              />
            </td>
            <td style={{ display: specialRoles ? 'table-cell' : 'none' }}>归属大区</td>
            <td style={{ display: specialRoles ? 'table-cell' : 'none' }}>
              <Select
                showSearch
                value={belongRegionId}
                placeholder="请选择"
                allowClear
                options={allRegions}
                onChange={(e: any) => {
                  changeBelongRegionId(e, allRegions);
                }}
                filterOption={(input, option: any) =>
                  (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                }
                className={styles.inputItem}
                status={!belongRegionId && specialRoles ? 'error' : ''}
              />
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
