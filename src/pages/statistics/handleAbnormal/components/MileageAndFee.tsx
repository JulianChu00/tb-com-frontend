import { getSapCostCenterList } from '@/services/Logistics';
import type { InputRef } from 'antd';
import { message, Form, Row, Col, Select, InputNumber, Input, Modal, Spin } from 'antd';
import { useEffect, useRef, useState } from 'react';
import type { BaseSelectRef } from 'rc-select';
import { isEmpty, merge } from 'lodash';
import { compare2Obj } from '@/utils/utils';

let timeout: ReturnType<typeof setTimeout> | null;
let currentValue: string;
const MileageAndFee = ({
  allCompany,
  readOnly,
  setCostCenter,
  transportOrderInfo = {},
  mileageAndFeeInfo = {},
  updateItem,
}: any) => {
  const [MileageAndFeeForm] = Form.useForm();
  const inputRef = useRef<InputRef>(null);
  const selectRef = useRef<BaseSelectRef>(null);
  const [options, setOptions] = useState([]);
  const [fetching, setFetching] = useState(false);
  const [costModalOpen, setCostModalOpen] = useState(false);
  const [seleCost, setSeleCost] = useState('');
  const [diffObj, setDiffObj] = useState({}); // 区别字段
  useEffect(() => {
    if (!isEmpty(updateItem)) {
      const compareObj1 = compare2Obj(transportOrderInfo, updateItem?.transportOrderInfo);
      const compareObj2 = compare2Obj(
        mileageAndFeeInfo?.journeyInfo,
        updateItem?.mileageAndFeeInfo?.journeyInfo,
      );
      const compareObj3 = compare2Obj(
        mileageAndFeeInfo?.freightInfo,
        updateItem?.mileageAndFeeInfo?.freightInfo,
      );
      const { nodeRemark: feeRemark } = compareObj3;
      setDiffObj(merge(compareObj1, compareObj2, feeRemark ? { feeRemark } : {}));
    }
  }, [
    mileageAndFeeInfo?.freightInfo,
    mileageAndFeeInfo?.journeyInfo,
    transportOrderInfo,
    updateItem,
  ]);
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
    MileageAndFeeForm?.setFieldValue('costCenter', costCenter);
    setCostCenter({ costCenter, costCenterCode, profitCenter, profitCenterCode });
    setSeleCost(costCenterCode);
  };
  return (
    <>
      <Form
        name="form_MileageAndFee"
        form={MileageAndFeeForm}
        initialValues={
          !isEmpty(updateItem)
            ? {
                freightAttributionId: updateItem?.transportOrderInfo?.freightAttributionId,
                fillInMileage: updateItem?.mileageAndFeeInfo?.journeyInfo?.fillInMileage,
                loadedVehicleMileage:
                  updateItem?.mileageAndFeeInfo?.journeyInfo?.loadedVehicleMileage,
                settlementMileage: updateItem?.mileageAndFeeInfo?.journeyInfo?.settlementMileage,
                navigationMileage: updateItem?.mileageAndFeeInfo?.journeyInfo?.navigationMileage,
                loadedVehicleNavigationMileage:
                  updateItem?.mileageAndFeeInfo?.journeyInfo?.loadedVehicleNavigationMileage,
                gpsFullMileage: updateItem?.mileageAndFeeInfo?.journeyInfo?.gpsFullMileage,
                gpsLoadedVehicleMileage:
                  updateItem?.mileageAndFeeInfo?.journeyInfo?.gpsLoadedVehicleMileage,
                costCenter: updateItem?.transportOrderInfo?.costCenter,
                nodeRemark: updateItem?.mileageAndFeeInfo?.journeyInfo?.nodeRemark,
                feeRemark: updateItem?.mileageAndFeeInfo?.freightInfo?.nodeRemark,
                transportInfo: updateItem?.transportOrderInfo?.transportInfo,
              }
            : undefined
        }
        style={{ marginTop: 20 }}
      >
        <Row gutter={[0, 0]} className="grid-row">
          <Col className="border-row" span={8}>
            <div>运输单运费归属</div>
          </Col>
          <Col className="border-row" span={8}>
            <div>{transportOrderInfo?.freightAttribution || '-'}</div>
          </Col>
          <Col className="border-row" span={8}>
            <Form.Item
              name="freightAttributionId"
              className={
                Object.prototype.hasOwnProperty.call(diffObj, 'freightAttributionId')
                  ? 'diffKey'
                  : ''
              }
            >
              <Select
                disabled={readOnly}
                showSearch
                placeholder=" 请选择或模糊搜索"
                options={allCompany}
                allowClear
                fieldNames={{ label: 'depName', value: 'depId' }}
                filterOption={(input, option: any) => {
                  return option?.depName?.toLowerCase().includes(input.toLowerCase());
                }}
              />
            </Form.Item>
          </Col>
          <Col className="border-row" span={8}>
            <div>全程里程</div>
          </Col>
          <Col className="border-row" span={8}>
            <div>{mileageAndFeeInfo?.journeyInfo?.fillInMileage || '-'}</div>
          </Col>
          <Col className="border-row" span={8}>
            <Form.Item
              name="fillInMileage"
              className={
                Object.prototype.hasOwnProperty.call(diffObj, 'fillInMileage') ? 'diffKey' : ''
              }
            >
              <InputNumber
                style={{ width: '100%' }}
                min={0}
                placeholder="请输入"
                disabled={readOnly}
              />
            </Form.Item>
          </Col>
          <Col className="border-row" span={8}>
            <div>重车里程</div>
          </Col>
          <Col className="border-row" span={8}>
            <div>{mileageAndFeeInfo?.journeyInfo?.loadedVehicleMileage || '-'}</div>
          </Col>
          <Col className="border-row" span={8}>
            <Form.Item
              name="loadedVehicleMileage"
              className={
                Object.prototype.hasOwnProperty.call(diffObj, 'loadedVehicleMileage')
                  ? 'diffKey'
                  : ''
              }
            >
              <InputNumber
                style={{ width: '100%' }}
                min={0}
                placeholder="请输入"
                disabled={readOnly}
              />
            </Form.Item>
          </Col>
          <Col className="border-row" span={8}>
            <div>结算里程</div>
          </Col>
          <Col className="border-row" span={8}>
            <div>{mileageAndFeeInfo?.journeyInfo?.settlementMileage || '-'}</div>
          </Col>
          <Col className="border-row" span={8}>
            <Form.Item
              name="settlementMileage"
              className={
                Object.prototype.hasOwnProperty.call(diffObj, 'settlementMileage') ? 'diffKey' : ''
              }
            >
              <InputNumber
                style={{ width: '100%' }}
                min={0}
                placeholder="请输入"
                disabled={readOnly}
              />
            </Form.Item>
          </Col>
          <Col className="border-row" span={8}>
            <div>全程导航里程</div>
          </Col>
          <Col className="border-row" span={8}>
            <div>{mileageAndFeeInfo?.journeyInfo?.navigationMileage || '-'}</div>
          </Col>
          <Col className="border-row" span={8}>
            <Form.Item
              name="navigationMileage"
              className={
                Object.prototype.hasOwnProperty.call(diffObj, 'navigationMileage') ? 'diffKey' : ''
              }
            >
              <InputNumber
                style={{ width: '100%' }}
                min={0}
                placeholder="请输入"
                disabled={readOnly}
              />
            </Form.Item>
          </Col>
          <Col className="border-row" span={8}>
            <div>重车导航里程</div>
          </Col>
          <Col className="border-row" span={8}>
            <div>{mileageAndFeeInfo?.journeyInfo?.loadedVehicleNavigationMileage || '-'}</div>
          </Col>
          <Col className="border-row" span={8}>
            <Form.Item
              name="loadedVehicleNavigationMileage"
              className={
                Object.prototype.hasOwnProperty.call(diffObj, 'loadedVehicleNavigationMileage')
                  ? 'diffKey'
                  : ''
              }
            >
              <InputNumber
                style={{ width: '100%' }}
                min={0}
                placeholder="请输入"
                disabled={readOnly}
              />
            </Form.Item>
          </Col>
          <Col className="border-row" span={8}>
            <div>GPS全程里程</div>
          </Col>
          <Col className="border-row" span={8}>
            <div>{mileageAndFeeInfo?.journeyInfo?.gpsFullMileage || '-'}</div>
          </Col>
          <Col className="border-row" span={8}>
            <Form.Item
              name="gpsFullMileage"
              className={
                Object.prototype.hasOwnProperty.call(diffObj, 'gpsFullMileage') ? 'diffKey' : ''
              }
            >
              <InputNumber
                style={{ width: '100%' }}
                min={0}
                placeholder="请输入"
                disabled={readOnly}
              />
            </Form.Item>
          </Col>
          <Col className="border-row" span={8}>
            <div>GPS重车里程</div>
          </Col>
          <Col className="border-row" span={8}>
            <div>{mileageAndFeeInfo?.journeyInfo?.gpsLoadedVehicleMileage || '-'}</div>
          </Col>
          <Col className="border-row" span={8}>
            <Form.Item
              name="gpsLoadedVehicleMileage"
              className={
                Object.prototype.hasOwnProperty.call(diffObj, 'gpsLoadedVehicleMileage')
                  ? 'diffKey'
                  : ''
              }
            >
              <InputNumber
                style={{ width: '100%' }}
                min={0}
                placeholder="请输入"
                disabled={readOnly}
              />
            </Form.Item>
          </Col>
          <Col className="border-row" span={8}>
            <div>成本中心</div>
          </Col>
          <Col className="border-row" span={8}>
            <div>{transportOrderInfo?.costCenter || '-'}</div>
          </Col>
          <Col className="border-row" span={8}>
            <Form.Item
              name="costCenter"
              className={
                Object.prototype.hasOwnProperty.call(diffObj, 'costCenter') ? 'diffKey' : ''
              }
            >
              <Input
                disabled={readOnly}
                title={updateItem?.transportOrderInfo?.costCenter || null}
                placeholder="支持模糊查询选择"
                style={{ width: '100%' }}
                readOnly
                ref={inputRef}
                onFocus={() => {
                  setCostModalOpen(true);
                  inputRef.current?.blur();
                  setTimeout(() => {
                    selectRef.current?.focus();
                  }, 0);
                }}
              />
            </Form.Item>
          </Col>
          <Col className="border-row" span={8}>
            <div>里程备注</div>
          </Col>
          <Col className="border-row" span={8}>
            <div>{mileageAndFeeInfo?.journeyInfo?.nodeRemark || '-'}</div>
          </Col>
          <Col className="border-row" span={8}>
            <Form.Item
              name="nodeRemark"
              className={
                Object.prototype.hasOwnProperty.call(diffObj, 'nodeRemark') ? 'diffKey' : ''
              }
            >
              <Input style={{ width: '100%' }} placeholder="请输入" disabled={readOnly} />
            </Form.Item>
          </Col>
          <Col className="border-row" span={8}>
            <div>费用备注</div>
          </Col>
          <Col className="border-row" span={8}>
            <div>{mileageAndFeeInfo?.freightInfo?.nodeRemark || '-'}</div>
          </Col>
          <Col className="border-row" span={8}>
            <Form.Item
              name="feeRemark"
              className={
                Object.prototype.hasOwnProperty.call(diffObj, 'feeRemark') ? 'diffKey' : ''
              }
            >
              <Input style={{ width: '100%' }} placeholder="请输入" disabled={readOnly} />
            </Form.Item>
          </Col>
          <Col className="border-row" span={8}>
            <div>运输单备注</div>
          </Col>
          <Col className="border-row" span={8}>
            <div>{transportOrderInfo?.transportInfo || '-'}</div>
          </Col>
          <Col className="border-row" span={8}>
            <Form.Item
              name="transportInfo"
              className={
                Object.prototype.hasOwnProperty.call(diffObj, 'transportInfo') ? 'diffKey' : ''
              }
            >
              <Input style={{ width: '100%' }} placeholder="请输入" disabled={readOnly} />
            </Form.Item>
          </Col>
        </Row>
      </Form>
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
          value={seleCost}
          showSearch
          labelInValue
          autoFocus
          ref={selectRef}
          allowClear={false}
          defaultActiveFirstOption={false}
          showArrow={false}
          filterOption={(input, option) =>
            (option?.labelInValue ?? '').toLowerCase().includes(input.toLowerCase())
          }
          onSearch={(value) => handleSearch(value)}
          onChange={handleChange}
          notFoundContent={fetching ? <Spin size="small" /> : null}
          fieldNames={{ label: 'labelInValue', value: 'costCenterCode' }}
          options={options}
        />
      </Modal>
    </>
  );
};
export default MileageAndFee;
