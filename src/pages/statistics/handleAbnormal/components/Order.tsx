import { compare2Obj } from '@/utils/utils';
import { Collapse, Row, Col, Form, Select, Cascader, DatePicker, Input } from 'antd';
import { isEmpty } from 'lodash';
import { useState, useEffect } from 'react';
import FeedGoods from './FeedGoods';
import PigGoods from './PigGoods';
const { Panel } = Collapse;

const Order = ({
  orderTypeOption,
  allLevelLoadingFactory,
  allRegions,
  allCompany,
  allPigType,
  allFeedType,
  detail,
  setUnloadingFarm,
  setLoadingFarm,
  readOnly,
  updateDetail,
}: any) => {
  const [diffObj, setDiffObj] = useState({}); // 区别字段
  useEffect(() => {
    if (!isEmpty(updateDetail)) {
      const compareObj = compare2Obj(detail?.orderInfo, updateDetail?.orderInfo);
      setDiffObj(compareObj);
    }
  }, [detail, updateDetail]);
  const goodsProps = {
    allPigType,
    allFeedType,
    readOnly,
  };
  // 选择装货场
  const changeLoadingFarm = (option: any) => {
    const currentFarm: any = option?.slice(-1)?.[0];
    setLoadingFarm(currentFarm);
  };
  // 选择卸货场
  const changeUnloadingFarm = (option: any) => {
    const currentFarm: any = option?.slice(-1)?.[0];
    setUnloadingFarm(currentFarm);
  };
  return (
    <>
      <Collapse
        expandIconPosition="end"
        defaultActiveKey={['1', '2']}
        className="site-collapse-custom-collapse"
      >
        <Panel
          header={
            <Row>
              <Col className="border-row title-row" span={8}>
                <div>允许修改项</div>
              </Col>
              <Col className="border-row title-row" span={8}>
                <div>当前值</div>
              </Col>
              <Col className="border-row title-row" span={8}>
                <div>修改值</div>
              </Col>
            </Row>
          }
          key="1"
          className="site-collapse-custom-panel"
        >
          <Row gutter={[0, 0]} className="grid-row">
            <Col className="border-row" span={8}>
              <div>业务类型</div>
            </Col>
            <Col className="border-row" span={8}>
              <div>{detail?.orderInfo?.orderTypeDesc || '-'}</div>
            </Col>
            <Col className="border-row" span={8}>
              <Form.Item
                name="orderType"
                className={
                  Object.prototype.hasOwnProperty.call(diffObj, 'orderType') ? 'diffKey' : ''
                }
              >
                <Select
                  showSearch
                  disabled={readOnly}
                  placeholder="请选择"
                  allowClear
                  options={orderTypeOption}
                  fieldNames={{ label: 'dictLabel', value: 'dictValue' }}
                  filterOption={(input, option: any) =>
                    (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                  }
                />
              </Form.Item>
            </Col>

            <Col className="border-row" span={8}>
              <div>装货场</div>
            </Col>
            <Col className="border-row" span={8}>
              <div>
                {detail?.orderInfo?.loadingFarmDesc || detail?.orderInfo?.loadingFarm || '-'}
              </div>
            </Col>
            <Col className="border-row" span={8}>
              <Form.Item
                name="loadingFarm"
                className={
                  Object.prototype.hasOwnProperty.call(diffObj, 'loadingFarm') ? 'diffKey' : ''
                }
              >
                <Cascader
                  style={{ width: '100%' }}
                  disabled={readOnly}
                  options={allLevelLoadingFactory}
                  onChange={(value, option) => changeLoadingFarm(option)}
                  placeholder="选择或模糊搜索"
                  showSearch
                  changeOnSelect
                  expandTrigger="hover"
                />
              </Form.Item>
            </Col>

            <Col className="border-row" span={8}>
              <div>卸货场</div>
            </Col>
            <Col className="border-row" span={8}>
              <div>
                {detail?.orderInfo?.unloadingFarmDesc || detail?.orderInfo?.unloadingFarm || '-'}
              </div>
            </Col>
            <Col className="border-row" span={8}>
              <Form.Item
                name="unloadingFarm"
                className={
                  Object.prototype.hasOwnProperty.call(diffObj, 'unloadingFarm') ? 'diffKey' : ''
                }
              >
                <Cascader
                  style={{ width: '100%' }}
                  disabled={readOnly}
                  options={allLevelLoadingFactory}
                  onChange={(value, option) => changeUnloadingFarm(option)}
                  placeholder="选择或模糊搜索"
                  showSearch
                  changeOnSelect
                  expandTrigger="hover"
                />
              </Form.Item>
            </Col>

            <Col className="border-row" span={8}>
              <div>装货时间</div>
            </Col>
            <Col className="border-row" span={8}>
              <div>{detail?.orderInfo?.loadingTime || '-'}</div>
            </Col>
            <Col className="border-row" span={8}>
              <Form.Item
                name="loadingTime"
                className={
                  Object.prototype.hasOwnProperty.call(diffObj, 'loadingTime') ? 'diffKey' : ''
                }
              >
                <DatePicker
                  id="loadingTime"
                  disabled={readOnly}
                  style={{ width: '100%' }}
                  showTime={true}
                />
              </Form.Item>
            </Col>

            <Col className="border-row" span={8}>
              <div>订单运费归属</div>
            </Col>
            <Col className="border-row" span={8}>
              <div>{detail?.orderInfo?.freightAttribution || '-'}</div>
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
              <div>归属大区</div>
            </Col>
            <Col className="border-row" span={8}>
              <div>{detail?.orderInfo?.deptName || '-'}</div>
            </Col>
            <Col className="border-row" span={8}>
              <Form.Item
                name="deptNo"
                className={Object.prototype.hasOwnProperty.call(diffObj, 'deptNo') ? 'diffKey' : ''}
              >
                <Select
                  disabled={readOnly}
                  showSearch
                  placeholder="请选择"
                  allowClear
                  options={allRegions}
                  filterOption={(input, option: any) =>
                    (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                  }
                />
              </Form.Item>
            </Col>

            <Col className="border-row" span={8}>
              <div>备注说明（订单）</div>
            </Col>
            <Col className="border-row" span={8}>
              <div>{detail?.orderInfo?.remark || '-'}</div>
            </Col>
            <Col className="border-row" span={8}>
              <Form.Item
                name="remark"
                className={Object.prototype.hasOwnProperty.call(diffObj, 'remark') ? 'diffKey' : ''}
              >
                <Input placeholder="请输入" disabled={readOnly} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>
        </Panel>
        <Panel
          header={
            <Row>
              <Col className="border-row title-row" span={24}>
                <div style={{ textAlign: 'center' }}>订单货物</div>
              </Col>
            </Row>
          }
          key="2"
          className="site-collapse-custom-panel"
        >
          {detail?.orderGoods?.map((val: any) => {
            return detail?.orderInfo?.orderType == '1' ? (
              <FeedGoods
                key={val.id}
                goodItem={val}
                updateItem={updateDetail?.orderGoods?.find((it) => it.id == val.id)}
                {...goodsProps}
              />
            ) : (
              <PigGoods
                key={val.id}
                goodItem={val}
                updateItem={updateDetail?.orderGoods?.find((it) => it.id == val.id)}
                {...goodsProps}
              />
            );
          })}
        </Panel>
      </Collapse>
      <div style={{ color: 'red', marginTop: 10 }}>
        注意：对需要处理的进行修改，订单的基础信息修改会将对应的运输单中的基础信息也同步更新，如果一个订单有多个运输单，则全部会进行更新！！！
      </div>
      <div style={{ color: 'red', marginTop: 10 }}>
        *特别提醒：若修改业务类型，则订单及关联运输单编号不变，主要是因为与通威等外部系统和交互，若变动会导致单据对不上！！！
      </div>
    </>
  );
};
export default Order;
