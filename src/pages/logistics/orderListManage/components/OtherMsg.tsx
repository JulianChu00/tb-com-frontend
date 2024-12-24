/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2022-07-14 15:10:49
 * @LastEditTime: 2024-12-24 16:23:48
 */
import { useRef, useState } from 'react';
import { Input, Divider, Select, Spin, Modal, Image, message, Space, Tag } from 'antd';
import type { InputRef } from 'antd';
import type { BaseSelectRef } from 'rc-select';
import styles from '../dispatchStyle.less';
import { getSapCostCenterList, getSapResponsiblePerson } from '@/services/Logistics';
import { InfoCircleOutlined } from '@ant-design/icons';
import { IMAGE_PATH } from '@/utils/common';
import { hasRole } from '@/utils/utils';
import _ from 'lodash';

let timeout: ReturnType<typeof setTimeout> | null;
let currentValue: string;
interface OptionType {
  label: string;
  value: string;
  labelInValue: string;
}
export default function OtherMsg(props: any) {
  const envHost = sessionStorage.getItem('host');
  const localCenterList = localStorage.getItem('localCenterList');
  let localCenterData = localCenterList ? JSON.parse(localCenterList) : [];

  const { detailInfo, updateData, editable, specialRoles, fromType, userOptions } = props;

  const transportOrderInfo = detailInfo.transportOrderInfo || {};
  const inputOnChange = (value: any, key: string) => {
    const obj = { ...transportOrderInfo, [key]: value };
    updateData(obj, 'transportOrderInfo');
  };
  const selectUser = (newValue: string, option: any) => {
    const { dictValue, remark } = option || {};
    const obj = {
      ...transportOrderInfo,
      sapPerson: dictValue,
      sapPersonCode: remark,
      isSapPerson: true,
    };
    updateData(obj, 'transportOrderInfo');
  };
  const inputRef = useRef<InputRef>(null);
  const selectRef = useRef<BaseSelectRef>(null);
  const [options, setOptions] = useState(localCenterData); //默认上次选择的
  const [fetching, setFetching] = useState(false);
  const [descOpen, setDescOpen] = useState(false);
  const [costModalOpen, setCostModalOpen] = useState(false);
  const fetch = (keyword: string, callback: any) => {
    if (timeout) {
      clearTimeout(timeout);
      timeout = null;
    }
    currentValue = keyword;
    const fake = () => {
      setFetching(true);
      getSapCostCenterList({
        carrierId: transportOrderInfo?.carrierId,
        likeKey: keyword,
      })
        .then((res: any) => {
          if (res.code == 200) {
            if (currentValue === keyword) {
              const newData = res.data?.map((val: any) => {
                return {
                  ...val,
                  labelInValue: val.costCenter + ' ' + val.costCenterCode,
                };
              });
              callback(newData || []);
            }
          } else {
            message.error(res.msg);
            callback([]);
          }
        })
        .finally(() => {
          setFetching(false);
        });
    };
    timeout = setTimeout(fake, 500);
  };
  const handleSearch = (query: string) => {
    if (query) {
      fetch(query, (dataList) => {
        setOptions(dataList);
        // setFetching(false);
      });
    } else {
      setOptions([]);
    }
  };

  const handleChange = (newValue: string, option: any) => {
    const { costCenter, costCenterCode, profitCenter, profitCenterCode } = option || {};
    const obj = {
      ...transportOrderInfo,
      costCenter,
      costCenterCode,
      profitCenter,
      profitCenterCode,
    };
    updateData(obj, 'transportOrderInfo');
    if (newValue === 'click') return;
    setLocalCenter(option);
  };
  const setLocalCenter = (option: any) => {
    const { costCenterCode } = option;
    const localCenterList = localStorage.getItem('localCenterList');
    let localCenterData = localCenterList ? JSON.parse(localCenterList) : [];
    // 判断costCenterCode是否在localCenterData中
    const index = localCenterData.findIndex((item: any) => {
      return item.costCenterCode === costCenterCode;
    });
    // 向数组localCenterData头部插入option
    if (index < 0) {
      localCenterData.unshift(option);
    }
    // 如果localCenterData长度超过三  只截取前三个
    localCenterData = localCenterData.slice(0, 3);
    localStorage.setItem('localCenterList', JSON.stringify(localCenterData));
  };
  const errorFiles = _.get(transportOrderInfo, 'errorFiles', '');

  const fetchUser = (keyword: string, callback: any) => {
    if (timeout) {
      clearTimeout(timeout);
      timeout = null;
    }
    currentValue = keyword;
    const fake = () => {
      setFetching(true);

      getSapResponsiblePerson({
        keywords: keyword,
      })
        .then((res: any) => {
          if (res.code == 200) {
            if (currentValue === keyword) {
              const newData = res.data?.map((val: any) => {
                return {
                  label: val.name,
                  value: val.code,
                  labelInValue: `${val.name}(${val.code})`,
                };
              });
              callback(newData || []);
            }
          } else {
            message.error(res.msg);
            callback([]);
          }
        })
        .finally(() => {
          setFetching(false);
        });
    };
    timeout = setTimeout(fake, 500);
  };
  const handleSearchName = (query: string) => {
    if (query) {
      fetchUser(query, (dataList: any) => {
        setUserOptions(dataList);
      });
    } else {
      setUserOptions([]);
    }
  };
  return (
    <>
      {/* 选择成本中心 */}
      <Modal
        title="选择成本中心"
        visible={costModalOpen}
        centered
        destroyOnClose
        width={900}
        onOk={() => setCostModalOpen(false)}
        onCancel={() => setCostModalOpen(false)}
      >
        <Select
          style={{ width: '100%' }}
          placeholder="支持模糊查询选择"
          showSearch
          labelInValue
          autoFocus
          ref={selectRef}
          allowClear={false}
          value={
            transportOrderInfo.costCenterCode
              ? {
                  value: transportOrderInfo.costCenterCode,
                  label: transportOrderInfo.costCenter + ' ' + transportOrderInfo.costCenterCode,
                }
              : { value: '', label: '' }
          }
          defaultActiveFirstOption={false}
          showArrow={false}
          filterOption={(input, option) =>
            (option?.labelInValue ?? '').toLowerCase().includes(input.toLowerCase())
          }
          status={!transportOrderInfo.costCenterCode && !specialRoles ? 'error' : ''}
          onSearch={(value) => handleSearch(value)}
          onChange={handleChange}
          notFoundContent={fetching ? <Spin size="small" /> : null}
          fieldNames={{ label: 'labelInValue', value: 'costCenterCode' }}
          options={options}
        />
        {localCenterData.length > 0 ? (
          <div>
            <span>上次选择：</span>
            {localCenterData.map((item: any) => {
              return (
                <Tag
                  style={{ marginRight: 5, marginTop: 3, cursor: 'pointer' }}
                  onClick={() => {
                    handleChange('click', item);
                  }}
                >
                  {item.labelInValue}
                </Tag>
              );
            })}
          </div>
        ) : (
          ''
        )}
      </Modal>

      <Divider>其他记录</Divider>
      <div className={styles.otherMsgWarp}>
        <div className={styles.inputMsgBox}>
          <div className={styles.leftInputBox}>
            <div className={styles.costBox}>
              <div style={{ width: 100 }}>成本中心：</div>
              <Input
                disabled={
                  transportOrderInfo.status == '5' ||
                  transportOrderInfo.operationStatus == '2' ||
                  hasRole('zcnq')
                }
                placeholder="支持模糊查询选择"
                style={{ minWidth: 300, maxWidth: 650, width: '100%' }}
                // disabled={hasRole('zcnq')}
                readOnly
                ref={inputRef}
                onFocus={() => {
                  setCostModalOpen(true);
                  inputRef.current?.blur();
                  setTimeout(() => {
                    selectRef.current?.focus();
                  }, 0);
                }}
                value={
                  transportOrderInfo.costCenterCode
                    ? transportOrderInfo.costCenter + ' ' + transportOrderInfo.costCenterCode
                    : undefined
                }
              />
            </div>
            <div className={styles.tips}>
              <InfoCircleOutlined />
              <span style={{ marginLeft: 4 }}>请注意此处选择的信息是付款OA流程中的成本中心，</span>
              <a
                style={{ textDecoration: 'underline' }}
                onClick={(e) => {
                  e?.preventDefault();
                  setDescOpen(true);
                }}
              >
                点击查看说明
              </a>
            </div>
          </div>
          {fromType === 'coldTransportOrder' ? (
            ''
          ) : (
            <div className={styles.leftInputBox}>
              <div className={styles.costBox}>
                {/* 12月24日版本  根据产品需求：责任人从选择的归属大区自动带出 */}
                <div style={{ width: 75 }}>责任人：</div>
                <Select
                  style={{ minWidth: 300, maxWidth: 650, width: '100%' }}
                  placeholder="支持模糊查询选择"
                  showSearch
                  labelInValue
                  autoFocus
                  allowClear={false}
                  defaultActiveFirstOption={false}
                  showArrow={false}
                  filterOption={(input, option) =>
                    (option?.labelInValue ?? '').toLowerCase().includes(input.toLowerCase())
                  }
                  status={!transportOrderInfo.sapPersonCode && !specialRoles ? 'error' : ''}
                  onSearch={(value) => handleSearchName(value)}
                  onChange={selectUser}
                  notFoundContent={fetching ? <Spin size="small" /> : null}
                  fieldNames={{ label: 'dictValue', value: 'remark' }}
                  options={userOptions}
                  value={
                    transportOrderInfo.sapPersonCode
                      ? transportOrderInfo.sapPerson + '(' + transportOrderInfo.sapPersonCode + ')'
                      : undefined
                  }
                  // disabled={
                  //   transportOrderInfo.status == '5' ||
                  //   transportOrderInfo.operationStatus == '2' ||
                  //   hasRole('zcnq')
                  // }
                  disabled={true}
                />
              </div>
            </div>
          )}
        </div>
        <Input
          placeholder="驾驶员或调度员上传的运输记录信息，主要是一些异常或者需要报备的事情"
          disabled={
            transportOrderInfo.status == '5' ||
            transportOrderInfo.operationStatus == '2' ||
            hasRole('zcnq')
          }
          value={transportOrderInfo.transportInfo}
          onChange={(e) => {
            inputOnChange(e.target.value, 'transportInfo');
          }}
          style={{ marginBottom: 10 }}
        />
        {errorFiles ? (
          <Image.PreviewGroup>
            <Space wrap>
              {errorFiles.split(';')?.map((val: any) => {
                return (
                  <Image
                    key={val}
                    width={150}
                    height={150}
                    src={`${envHost}logistics/fileUploadBase/download?id=${val}`}
                  />
                );
              })}
            </Space>
          </Image.PreviewGroup>
        ) : (
          ''
        )}
      </div>
      {/* 成本中心提示说明弹窗 */}
      <Modal
        title="提示说明"
        width={600}
        visible={descOpen}
        footer={null}
        onCancel={() => setDescOpen(false)}
      >
        <p style={{ fontWeight: 600 }}>
          此处选择的成本中心，会自动后续带入到结算单和付款申请单中，提交OA后会在以下区域显示
        </p>
        <Image width={'100%'} src={`${IMAGE_PATH}/cost_center_desc.png`} />
      </Modal>
    </>
  );
}
