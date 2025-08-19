import React, { useState, useEffect } from 'react';
import styles from '../dispatchStyle.less';
import CustomCascader from '@/components/CascaderCustom';
import { queryAllCompany } from '@/services/Freight';
import { getOrderType } from '@/services/Logistics';
import { getAllLevelLoadingFactory, getOwnRoleRegionList } from '@/services/Common';
import { Checkbox, DatePicker, Input, Select, Tooltip } from 'antd';
import { getFormatDate, getMomentDate } from '@/utils/utils';
import { ExclamationCircleOutlined } from '@ant-design/icons';
const { Option } = Select;

export default function BasicMsgInput(props: any) {
  const {
    editable,
    orderInfo,
    transportOrderInfo,
    getLoadingFarmOptions,
    getUnloadingFarmOptions,
    tooltipBoxVisible,
    tooltipVisible,
    specialRoles,
    from,
    // 以下为方法
    changeLoadingFarm,
    changeUnLoadingFarm,
    inputOnChange,
    setTooltipVisible,
    changeCompany,
    changeSupplementReason,
    changeBelongRegionId,
    inputTransportOrderInfo,
    isOneToMultiUnload,
    allLevelLoadingFactory,
    orderStatusObj,
  } = props;
  const phoneReg = /^(13[0-9]|14[01456879]|15[0-35-9]|16[2567]|17[0-8]|18[0-9]|19[0-35-9])\d{8}$/;
  const { belongRegionId = null, carrierFlag, orderType } = orderInfo;
  // const [allLevelLoadingFactory, setAllLevelLoadingFactory] = useState([]); // 所有装卸货场数据
  const [allCompany, setAllCompany] = useState([]);
  const [supplementReasonOptions, setSupplementReasonOptions] = useState([]);
  const [allRegions, setAllRegions] = useState([]); // 所有归属大区
  const [loadingPhoneTip, setloadingPhoneTip] = useState('联系方式必填且格式正确');
  const [phoneTip, setPhoneTip] = useState('联系方式必填且格式正确');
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
  // const getAllFactory = () => {
  //   getAllLevelLoadingFactory().then((res: any) => {
  //     setAllLevelLoadingFactory(res.data || []);
  //   });
  // };
  // 获取当前登录人对应角色大区列表
  const getUserRegionList = () => {
    getOwnRoleRegionList().then((res: any) => {
      if (res.code == 200) {
        // const data: any = res.data || [];
        // data?.forEach((item: any) => {
        //   item.value = `${item.deptId}`;
        //   item.label = item.deptName;
        // });
        // setAllRegions(data);
        const data: any = res.data || [];
        const filteredData = data
          .filter((item: any) => item.deptName !== '天邦食品' && item.deptName !== '汉世伟集团')
          .map((item: any) => {
            return {
              ...item,
              value: `${item.deptId}`,
              label: item.deptName,
            };
          });
        setAllRegions(filteredData);

      }
    });
  };
  useEffect(() => {
    getCompanyOptions();
    // getAllFactory();
    getUserRegionList();
    getOrderType({dictType: 'feed_supplement_reason'}).then((res: any) => {
      if (res.code == 200) {
        setSupplementReasonOptions(res.rows);
      }
    });
  }, []);
  return (
    <div className={styles.basicMsgWarp}>
      <table className={styles.myTable}>
        <tbody>
          <tr>
            {(orderInfo.preOrderFlag == 1) ? '' : 
            <>
            <td>补录事由</td>
            <td>
              <Select
                disabled={!editable}
                showSearch
                value={orderInfo.supplementReason}
                placeholder="请选择"
                allowClear
                options={supplementReasonOptions}
                onChange={(e: any) => {
                  changeSupplementReason(e, supplementReasonOptions);
                }}
                fieldNames={{ label: 'dictLabel', value: 'dictValue' }}
                filterOption={(input, option: any) =>
                  (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                }
                className={styles.inputItem}
                status={!orderInfo.supplementReason ? 'error' : ''}
              />
            </td>
            </>}
            {(orderInfo.supplementReasonDesc && orderInfo.supplementReasonDesc.startsWith('其他')) ? <><td></td>
            <td>
              <Input
                disabled={!editable}
                title={orderInfo.supplementReasonContent}
                maxLength={50}
                value={orderInfo.supplementReasonContent}
                placeholder="请输入"
                onChange={(e) => {
                  inputOnChange(e.target.value, 'supplementReasonContent');
                }}
                className={styles.inputItem}
                status={!editable || orderInfo.supplementReasonContent ? '' : 'error'}
              />
            </td></> : ''}
            {(orderInfo.preOrderFlag == 1) ? '' : 
            <>
            <td>业务类型</td>
            <td>饲料运输单</td>
            </>}
          </tr>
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
                changeOnSelect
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
                changeOnSelect
                status={!editable || orderInfo.unloadingFarmId ? '' : 'error'}
                onChange={(value, option) => changeUnLoadingFarm(option)}
                getOptions={getUnloadingFarmOptions}
              />
            </td>
            <td>装货时间</td>
            <td>
              <DatePicker
                id="loadingTime"
                showTime={isOneToMultiUnload ? false : true}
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
          </tr>
          <tr>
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
            <td>卸货时间</td>
            <td>
              <DatePicker
                id="unloadingTime"
                showTime={isOneToMultiUnload ? false : true}
                disabled={!editable}
                value={getMomentDate(orderInfo.unloadingTime)}
                onChange={(e) => {
                  inputOnChange(getFormatDate(e), 'unloadingTime');
                }}
                className={styles.inputItem}
                status={!editable || orderInfo.unloadingTime ? '' : 'error'}
              />
            </td>

            <td>收货人姓名</td>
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
            <td>收货人联系方式</td>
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
                <Option value="2" key="2">
                  是
                </Option>
                <Option value="1" key="1">
                  否
                </Option>
              </Select>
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
          <tr>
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
            <td style={{ display: ['orderList', 'auditManage'].includes(from) ? 'none' : 'table-cell' }}>外部客户运输单</td>
            <td style={{ display: ['orderList', 'auditManage'].includes(from) ? 'none' : 'table-cell' }}>
              <Checkbox
                disabled={!specialRoles}
                checked={transportOrderInfo?.externalCustomerSwitch == '1' ? true : false}
                onChange={(e) => {
                  inputTransportOrderInfo(e.target.checked ? '1' : '0', 'externalCustomerSwitch');
                }}
              />
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
