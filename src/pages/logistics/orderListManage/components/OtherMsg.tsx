/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2022-07-14 15:10:49
 * @LastEditTime: 2022-07-14 15:13:47
 */
import { useEffect, useState } from 'react';
import { Input, Divider, Select, Spin, Modal, Image, message } from 'antd';
import styles from '../dispatchStyle.less';
import { getSapCostCenterList } from '@/services/Logistics';
import { InfoCircleOutlined } from '@ant-design/icons';
import { IMAGE_PATH } from '@/utils/common';

let timeout: ReturnType<typeof setTimeout> | null;
let currentValue: string;
export default function OtherMsg(props: any) {
  const { detailInfo, updateData, editable, specialRoles } = props;
  const transportOrderInfo = detailInfo.transportOrderInfo || {};
  const inputOnChange = (value: any, key: string) => {
    const obj = { ...transportOrderInfo, [key]: value };
    updateData(obj, 'transportOrderInfo');
  };
  const [options, setOptions] = useState([]);
  const [fetching, setFetching] = useState(false);
  const [descOpen, setDescOpen] = useState(false);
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
                  labelInValue: val.costCenterCode + ' ' + val.costCenter,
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
  // useEffect(() => {
  //   if (transportOrderInfo?.carrierId) {
  //     fetch('', (dataList) => {
  //       setOptions(dataList);
  //       setFetching(false);
  //     });
  //   }
  //   return () => {};
  // }, [transportOrderInfo.carrierId]);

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
  return (
    <>
      <Divider>其他记录</Divider>
      <div className={styles.otherMsgWarp}>
        <div className={styles.costBox}>
          <span>成本中心：</span>
          <Select
            style={{ minWidth: 300, maxWidth: 600, width: '100%' }}
            placeholder="支持模糊查询选择"
            showSearch
            allowClear
            labelInValue
            value={
              transportOrderInfo.costCenterCode
                ? {
                    value: transportOrderInfo.costCenterCode,
                    label: transportOrderInfo.costCenterCode + ' ' + transportOrderInfo.costCenter,
                  }
                : null
            }
            defaultActiveFirstOption={false}
            showArrow={false}
            filterOption={(input, option) =>
              (option?.labelInValue ?? '').toLowerCase().includes(input.toLowerCase())
            }
            status={!transportOrderInfo.costCenterCode && !specialRoles ? 'error' : ''}
            // onDropdownVisibleChange={(open) => handleSearch(open)}
            onSearch={(query) => handleSearch(query)}
            onChange={handleChange}
            notFoundContent={fetching ? <Spin size="small" /> : null}
            fieldNames={{ label: 'labelInValue', value: 'costCenterCode' }}
            options={options}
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
          disabled={transportOrderInfo.status == '5' || transportOrderInfo.operationStatus == '2'}
          value={transportOrderInfo.transportInfo}
          onChange={(e) => {
            inputOnChange(e.target.value, 'transportInfo');
          }}
        />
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
