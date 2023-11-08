import { compare2Obj } from '@/utils/utils';
import { Form, Row, Col, Select, InputNumber, Input } from 'antd';
import { isEmpty } from 'lodash';
import { useEffect, useState } from 'react';

const FeedGoods = ({ readOnly, allFeedType, goodItem = {}, updateItem }: any) => {
  const [diffObj, setDiffObj] = useState({}); // 区别字段
  useEffect(() => {
    if (!isEmpty(updateItem)) {
      const compareObj = compare2Obj(goodItem, updateItem);
      setDiffObj(compareObj);
    }
  }, [goodItem, updateItem]);

  return (
    <Form
      name={`form_goods_${goodItem.id}`}
      initialValues={
        !isEmpty(updateItem)
          ? {
              goodsType: updateItem?.goodsType,
              goodsAvgWeight: updateItem?.goodsAvgWeight,
              lossQuantity: updateItem?.lossQuantity,
              remark: updateItem?.remark,
            }
          : undefined
      }
      style={{ marginTop: 20 }}
    >
      <Row gutter={[0, 0]} className="grid-row">
        <Col className="border-row" span={8}>
          <div>货物名称/类型</div>
        </Col>
        <Col className="border-row" span={8}>
          <div>{goodItem?.goodsType || '-'}</div>
        </Col>
        <Col className="border-row" span={8}>
          <Form.Item
            name="goodsType"
            className={Object.prototype.hasOwnProperty.call(diffObj, 'goodsType') ? 'diffKey' : ''}
          >
            <Select
              showSearch
              disabled={readOnly}
              placeholder="请选择"
              options={allFeedType}
              fieldNames={{ label: 'dictLabel', value: 'dictValue' }}
              style={{ width: '100%' }}
            />
          </Form.Item>
        </Col>
        <Col className="border-row" span={8}>
          <div>饲料重量（KG）</div>
        </Col>
        <Col className="border-row" span={8}>
          <div>{goodItem?.goodsAvgWeight || '-'}</div>
        </Col>
        <Col className="border-row" span={8}>
          <Form.Item
            name="goodsAvgWeight"
            className={
              Object.prototype.hasOwnProperty.call(diffObj, 'goodsAvgWeight') ? 'diffKey' : ''
            }
          >
            <InputNumber
              disabled={readOnly}
              style={{ width: '100%' }}
              min={0}
              placeholder="请输入"
            />
          </Form.Item>
        </Col>
        <Col className="border-row" span={8}>
          <div>耗损数</div>
        </Col>
        <Col className="border-row" span={8}>
          <div>{goodItem?.lossQuantity || '-'}</div>
        </Col>
        <Col className="border-row" span={8}>
          <Form.Item
            name="lossQuantity"
            className={
              Object.prototype.hasOwnProperty.call(diffObj, 'lossQuantity') ? 'diffKey' : ''
            }
          >
            <InputNumber
              disabled={readOnly}
              style={{ width: '100%' }}
              min={0}
              placeholder="请输入"
            />
          </Form.Item>
        </Col>
        <Col className="border-row" span={8}>
          <div>备注说明（货物）</div>
        </Col>
        <Col className="border-row" span={8}>
          <div>{goodItem?.remark || '-'}</div>
        </Col>
        <Col className="border-row" span={8}>
          <Form.Item
            name="remark"
            className={Object.prototype.hasOwnProperty.call(diffObj, 'remark') ? 'diffKey' : ''}
          >
            <Input disabled={readOnly} style={{ width: '100%' }} placeholder="请输入" />
          </Form.Item>
        </Col>
      </Row>
    </Form>
  );
};
export default FeedGoods;
