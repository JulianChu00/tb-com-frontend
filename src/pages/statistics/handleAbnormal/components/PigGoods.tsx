import { compare2Obj } from '@/utils/utils';
import { Form, Col, Select, InputNumber, Input, Row } from 'antd';
import { isEmpty } from 'lodash';
import { useState, useEffect } from 'react';

const PigGoods = ({ readOnly, allPigType, goodItem = {}, updateItem }: any) => {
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
              goodsNumber: updateItem?.goodsNumber,
              goodsAvgWeight: updateItem?.goodsAvgWeight,
              deathQuantity: updateItem?.deathQuantity,
              lackQuantity: updateItem?.lackQuantity,
              remark: updateItem?.remark,
            }
          : undefined
      }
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
              disabled={readOnly}
              showSearch
              placeholder="请选择"
              options={allPigType}
              fieldNames={{ label: 'dictLabel', value: 'dictValue' }}
              style={{ width: '100%' }}
            />
          </Form.Item>
        </Col>

        <Col className="border-row" span={8}>
          <div>猪只数量（头数）</div>
        </Col>
        <Col className="border-row" span={8}>
          <div>{goodItem?.goodsNumber || '-'}</div>
        </Col>
        <Col className="border-row" span={8}>
          <Form.Item
            name="goodsNumber"
            className={
              Object.prototype.hasOwnProperty.call(diffObj, 'goodsNumber') ? 'diffKey' : ''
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
          <div>猪只均重（KG）</div>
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
              style={{ width: '100%' }}
              min={0}
              placeholder="请输入"
              disabled={readOnly}
            />
          </Form.Item>
        </Col>

        <Col className="border-row" span={8}>
          <div>死亡数（头）</div>
        </Col>
        <Col className="border-row" span={8}>
          <div>{goodItem?.deathQuantity || '-'}</div>
        </Col>
        <Col className="border-row" span={8}>
          <Form.Item
            name="deathQuantity"
            className={
              Object.prototype.hasOwnProperty.call(diffObj, 'deathQuantity') ? 'diffKey' : ''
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
          <div>缺少数（头）</div>
        </Col>
        <Col className="border-row" span={8}>
          <div>{goodItem?.lackQuantity || '-'}</div>
        </Col>
        <Col className="border-row" span={8}>
          <Form.Item
            name="lackQuantity"
            className={
              Object.prototype.hasOwnProperty.call(diffObj, 'lackQuantity') ? 'diffKey' : ''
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
            <Input placeholder="请输入" style={{ width: '100%' }} disabled={readOnly} />
          </Form.Item>
        </Col>
      </Row>
    </Form>
  );
};
export default PigGoods;
