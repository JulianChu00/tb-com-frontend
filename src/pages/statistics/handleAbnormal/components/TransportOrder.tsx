import { Collapse, Row, Col } from 'antd';
import FeedGoods from './FeedGoods';
import MileageAndFee from './MileageAndFee';
import NodeInfo from './NodeInfo';
import PigGoods from './PigGoods';
const { Panel } = Collapse;

const TransportOrder = ({
  allCompany,
  allFeedType,
  allPigType,
  setCostCenter,
  orderTypeOption,
  detail,
  readOnly,
  updateDetail,
}: any) => {
  const goodsProps = {
    allPigType,
    allFeedType,
    readOnly,
  };
  const nodeProps = {
    readOnly,
    orderTypeOption,
    allPigType,
    allFeedType,
    orderType: detail?.transportOrderInfo?.orderType,
  };
  const mileageAndFeeProps = {
    transportOrderInfo: detail?.transportOrderInfo,
    mileageAndFeeInfo: detail?.mileageAndFeeInfo,
    setCostCenter,
    allCompany,
    readOnly,
    updateItem: updateDetail,
  };
  return (
    <>
      <Collapse
        expandIconPosition="end"
        defaultActiveKey={['1', '2', '3']}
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
          {detail?.nodeRequiredList?.map((val: any) => {
            return (
              <NodeInfo
                key={val.id}
                nodeItem={val}
                updateItem={updateDetail?.nodeRequiredList?.find((it) => it.id == val.id)}
                {...nodeProps}
              />
            );
          })}
        </Panel>

        <Panel
          header={
            <Row>
              <Col className="border-row title-row" span={24}>
                <div style={{ textAlign: 'center' }}>核对后货物</div>
              </Col>
            </Row>
          }
          key="2"
          className="site-collapse-custom-panel"
        >
          {detail?.transportGoodsList?.map((val: any) => {
            return detail?.transportOrderInfo?.orderType == '1' ? (
              <FeedGoods
                key={val.id}
                goodItem={val}
                updateItem={updateDetail?.transportGoodsList?.find((it) => it.id == val.id)}
                {...goodsProps}
              />
            ) : (
              <PigGoods
                key={val.id}
                goodItem={val}
                updateItem={updateDetail?.transportGoodsList?.find((it) => it.id == val.id)}
                {...goodsProps}
              />
            );
          })}
        </Panel>
        <Panel
          header={
            <Row>
              <Col className="border-row title-row" span={24}>
                <div style={{ textAlign: 'center' }}>里程（单位：KM）&费用（单位：元）信息</div>
              </Col>
            </Row>
          }
          key="3"
        >
          <MileageAndFee {...mileageAndFeeProps} />
        </Panel>
      </Collapse>
      <div style={{ color: 'red', marginTop: 10 }}>
        注意：运输单中从订单同步的数据，通过对订单进行处理。此处只会针对运输单中自有的数据异常进行处理申请，通过审批后自动生效！！！
      </div>
    </>
  );
};
export default TransportOrder;
