import React from 'react';
import { Row, Col, Modal } from 'antd';
export default function RuleModal(props: any) {
  const { ruleModalVisible, setRuleModalVisible } = props;
  const handleCancel = () => {
    setRuleModalVisible(false);
  };
  const dataList1 = [
    {
      region: '江苏大区',
      type: '饲料运输订单',
      remark: '2024年5月10日变更了合同，需要修改计费规则',
      list: [
        {
          before: 122,
          after: 20,
          name: '调车费',
        },
        {
          before: 45,
          after: 10,
          name: '空车费',
        },
      ],
      fileList: [
        {
          uid: '1',
          name: '合同.png',
          status: 'done',
          response: 'Server Error 500', // custom error message to show
          url: 'http://www.baidu.com/xxx.png',
        },
      ],
    },
    {
      region: '浙江大区',
      type: '生猪运输订单',
      remark: '2024年5月10日变更了合同，需要修改计费规则',
      list: [
        {
          before: 323,
          after: 35,
          name: '放空费',
        },
        {
          before: 34,
          after: 65,
          name: '空车费',
        },
      ],
      fileList: [
        {
          uid: '1',
          name: '变更合同.excel',
          status: 'done',
          response: 'Server Error 500', // custom error message to show
          url: 'http://www.baidu.com/xxx.png',
        },
      ],
    },
  ];
  const dataList2 = [
    {
      region: '江苏大区',
      type: '饲料运输订单',
      remark: '2024年5月10日变更了合同，需要修改计费规则',
      title: '里程运费结算规则详情（饲料运输）',
      fileList: [
        {
          uid: '1',
          name: '合同.png',
          status: 'done',
          response: 'Server Error 500', // custom error message to show
          url: 'http://www.baidu.com/xxx.png',
        },
      ],
      detailList: [
        {
          list: [
            {
              before: '盐城天邦饲料科技有限公司',
              after: '六和饲料（淮安）有限公司',
              name: '装货场',
            },
            {
              before: 85,
              after: 75,
              name: '参考运距',
            },
          ],
        },
        {
          list: [
            {
              before: '禾牧园育肥场',
              after: '吴成红',
              name: '卸货场',
            },
            {
              before: 34,
              after: 54,
              name: '结算价格',
            },
          ],
        },
      ],
    },
    {
      region: '山东大区',
      type: '生猪运输订单',
      remark: '2024年5月10日变更了合同，需要修改计费规则',
      title: '里程运费结算规则详情（生猪转运）',
      fileList: [
        {
          uid: '1',
          name: '合同.png',
          status: 'done',
          response: 'Server Error 500', // custom error message to show
          url: 'http://www.baidu.com/xxx.png',
        },
      ],
      detailList: [
        {
          list: [
            {
              before: '0-100',
              after: '22-200',
              name: '重车运输区间',
            },
            {
              before: 2600,
              after: 2700,
              name: '24小时1次',
            },
          ],
        },
        {
          list: [
            {
              before: 3200,
              after: 3300,
              name: '24小时2次',
            },
            {
              before: 34,
              after: 54,
              name: '结算价格',
            },
          ],
        },
      ],
    },
  ];

  return (
    <Modal
      title="审核内容详情"
      visible={ruleModalVisible}
      footer={null}
      onCancel={handleCancel}
      bodyStyle={{ maxHeight: 600, overflowY: 'auto' }}
    >
      {/* {dataList1.map((item) => {
        return (
          <div style={{ marginBottom: 12 }}>
            <div style={{ fontWeight: 'bold' }}>
              {item.region}-{item.type}
            </div>
            {item.list.map((it) => {
              return (
                <div>
                  {it.name}:【<span style={{ color: '#108ee9' }}>{it.before}</span>】改为 【
                  <span style={{ color: '#108ee9' }}>{it.after}</span>】
                </div>
              );
            })}
            <div>备注：{item.remark}</div>
            <div style={{ display: 'flex' }}>
              <span>附件：</span>
              <div>
                {item.fileList.map((it) => {
                  return (
                    <div
                      style={{ color: '#108ee9', cursor: 'pointer', textDecoration: 'underline' }}
                    >
                      {it.name}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        );
      })} */}
      <RuleDetail dataList={dataList2} />
    </Modal>
  );
}
function RuleDetail(props: any) {
  const { dataList } = props;
  return (
    <>
      {dataList.map((item: any) => {
        return (
          <div style={{ marginBottom: 12 }}>
            <div style={{ fontWeight: 'bold' }}>
              {item.region}-{item.type}({item.title})
            </div>
            {item.detailList.map((detail: any, index: number) => {
              return (
                <Row>
                  <Col span={3}>第{index + 1}项：</Col>
                  <Col span={21}>
                    {detail.list.map((it: any) => {
                      return (
                        <div>
                          {it.name}:【<span style={{ color: '#108ee9' }}>{it.before}</span>】改为 【
                          <span style={{ color: '#108ee9' }}>{it.after}</span>】
                        </div>
                      );
                    })}
                  </Col>
                </Row>
              );
            })}

            <div>备注：{item.remark}</div>
            <div style={{ display: 'flex' }}>
              <span>附件：</span>
              <div>
                {item.fileList.map((it) => {
                  return (
                    <div
                      style={{ color: '#108ee9', cursor: 'pointer', textDecoration: 'underline' }}
                    >
                      {it.name}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        );
      })}
    </>
  );
}
