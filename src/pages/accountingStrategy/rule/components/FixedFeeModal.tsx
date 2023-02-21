import React, { useState, useEffect } from 'react';
import lodash from 'lodash';
import { Modal, Button, message, Table, Switch, Popconfirm } from 'antd';
// import ProTable from '@ant-design/pro-table';
import styles from '@/pages/commonStyle.less';
import { queryListByRuleCode, updateMainRowSwitchRules } from '@/services/Rules';
const { cloneDeep } = lodash;
interface modalProps {
  currentRow: object;
  fixedFeeModalVisible: boolean;
  setFixedFeeModalVisible: (val: boolean) => void;
}
const FixedFeeModal: React.FC<modalProps> = (props) => {
  const [feeSwitchparams, setFeeSwitchparams] = useState({});
  const [loading, setLoading] = useState(false);
  const [tableData, setTableData] = useState([]);
  const { fixedFeeModalVisible, setFixedFeeModalVisible, currentRow } = props;
  // 计费开关切换
  const billingSwitch = () => {
    updateMainRowSwitchRules(feeSwitchparams)
      .then((res: any) => {
        if (res.code !== 200) {
          message.error(res.msg);
          return;
        }
        const index = tableData.findIndex((val: any) => val.feeCode == feeSwitchparams.feeCode);
        const newTableData = cloneDeep(tableData);
        newTableData[index].enableFlag = feeSwitchparams.enableFlag;
        setTableData(newTableData);
      })
      .catch((err: any) => {
        message.error(err);
      });
  };
  const columns = [
    {
      title: '序号',
      dataIndex: '',
      key: '',
      width: 80,
      align: 'center',
      render: (text: string, record: any, index: number) => {
        return <span>{index + 1}</span>;
      },
    },
    {
      title: '固定费用计费项',
      dataIndex: 'feeName',
      key: 'feeName',
      width: 160,
      align: 'center',
    },
    {
      title: '解释说明',
      dataIndex: 'explainDesc',
      key: 'explainDesc',
      // width: 120,
      align: 'center',
    },
    {
      title: '单位',
      dataIndex: 'unit',
      key: 'unit',
      width: 100,
      align: 'center',
    },
    {
      title: '操作人',
      dataIndex: '',
      key: '',
      width: 120,
      align: 'center',
      render: (_, record: any) => {
        return <span>{record.updateBy || record.createBy}</span>;
      },
    },
    {
      title: '修改时间',
      dataIndex: '',
      key: '',
      width: 160,
      align: 'center',
      render: (_, record: any) => {
        return <span>{record.updateTime || record.createTime}</span>;
      },
    },
    {
      title: '操作',
      dataIndex: 'action',
      key: 'action',
      width: 100,
      align: 'center',
      render: (text: string, record: any) => {
        return (
          <Popconfirm
            title={`确定${Boolean(record.enableFlag) ? '关闭' : '开启'}吗?`}
            onConfirm={billingSwitch}
            okText="确定"
            cancelText="取消"
          >
            <Switch
              checkedChildren="开启"
              unCheckedChildren="关闭"
              checked={Boolean(record.enableFlag)}
              onClick={(checked) => {
                const { feeCode, ruleCode } = record;
                setFeeSwitchparams({
                  feeCode,
                  ruleCode,
                  enableFlag: checked ? 1 : 0,
                });
              }}
            />
          </Popconfirm>
        );
      },
    },
  ];

  const handleCancel = () => {
    setFixedFeeModalVisible(false);
  };
  // 查询详情
  const queryDetail = () => {
    setLoading(true);
    const { ruleCode } = currentRow;
    const params = {
      ruleCode,
    };
    queryListByRuleCode(params)
      .then((res: any) => {
        if (res.code == 200) {
          setTableData(res.data);
        }
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    queryDetail();
  }, []);
  return (
    <>
      <Modal
        width={'80%'}
        title="固定费用计费项（当前是单个固定费用的维护界面）"
        visible={fixedFeeModalVisible}
        onCancel={handleCancel}
        footer={null}
      >
        <p style={{ color: 'red', fontSize: '12px', marginTop: '10px' }}>
          *注意：此处仅支持删除，对于整体维护的固定费用项，若当前不需要计算的，关闭后，系统结算时将不考虑下表以外的计费项，请注意！！！
        </p>
        <Table
          className={styles.proTable}
          columns={columns}
          loading={loading}
          bordered
          rowKey="id"
          dataSource={tableData}
          pagination={false}
        />
      </Modal>
    </>
  );
};
export default FixedFeeModal;
