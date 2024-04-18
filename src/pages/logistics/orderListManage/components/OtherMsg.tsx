/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2022-07-14 15:10:49
 * @LastEditTime: 2024-04-17 15:06:34
 */
import { useRef, useState } from 'react';
import { Input, Divider, Select, Spin, Modal, Image, message, Space } from 'antd';
import type { InputRef } from 'antd';
import type { BaseSelectRef } from 'rc-select';
import styles from '../dispatchStyle.less';
import { getSapCostCenterList } from '@/services/Logistics';
import { InfoCircleOutlined } from '@ant-design/icons';
import { IMAGE_PATH } from '@/utils/common';
import { hasRole } from '@/utils/utils';
import _ from 'lodash';

let timeout: ReturnType<typeof setTimeout> | null;
let currentValue: string;
export default function OtherMsg(props: any) {
  const envHost = sessionStorage.getItem('host');

  const { detailInfo, updateData, editable, specialRoles } = props;
  const transportOrderInfo = detailInfo.transportOrderInfo || {};
  const inputOnChange = (value: any, key: string) => {
    const obj = { ...transportOrderInfo, [key]: value };
    updateData(obj, 'transportOrderInfo');
  };
  const inputRef = useRef<InputRef>(null);
  const selectRef = useRef<BaseSelectRef>(null);
  const [options, setOptions] = useState([]);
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
  };
  const errorFiles = _.get(transportOrderInfo, 'errorFiles', '');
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
          defaultValue={
            transportOrderInfo.costCenterCode
              ? {
                  value: transportOrderInfo.costCenterCode,
                  label: transportOrderInfo.costCenter + ' ' + transportOrderInfo.costCenterCode,
                }
              : null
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
      </Modal>

      <Divider>其他记录</Divider>
      <div className={styles.otherMsgWarp}>
        <div className={styles.costBox}>
          <span>成本中心：</span>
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
