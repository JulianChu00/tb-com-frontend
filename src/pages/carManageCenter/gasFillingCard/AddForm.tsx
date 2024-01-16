import React, { useState, useEffect } from 'react';
import { Modal, Form, Row, Col, Input, Select, Button, message, Upload, InputNumber } from 'antd';
import styles from '@/pages/commonStyle.less';
import { UploadOutlined } from '@ant-design/icons';
import { getDriverBindInfo } from '@/services/Basic';
import { addFuelCard, editFuelCard } from '@/services/CarCenter';

interface addFromProps {
  addFormVisible: boolean;
  editItem: any;
  setEditItem: (val: any) => void;
  setAddFormVisible: (val: boolean) => void;
  refreshData: () => void;
  allPlateNumber: any[];
  handleFormSubmit: (val: any, type: any) => void;
  actionType: string;
  refreshData: () => void;
}

const AddForm: React.FC<addFromProps> = (props) => {
  const [form] = Form.useForm();
  const {
    addFormVisible,
    setAddFormVisible,
    editItem,
    allPlateNumber,
    handleFormSubmit,
    actionType,
    refreshData,
  } = props;
  const [loading, setLoading] = useState(false);
  const [fileList, setFileList] = useState([]);
  const [saleCompanyOptions, setSaleCompanyOptions] = useState([]);
  const [fuelCardStateOptions, setFuelCardStateOptions] = useState([]);
  const [fuelMainAAcountOptions, setFuelMainAAcountOptions] = useState([]);
  const [file, setFile] = useState('');
  const [saleCompany, setSaleCompany] = useState({});
  const [cardState, setCardState] = useState({});
  const [carType, setCarType] = useState({});

  const handleCancel = () => {
    setLoading(false);
    form.resetFields(); // 清空表单
    setAddFormVisible(false);
  };
  // 获取字典
  const getListByDict = () => {
    const allDicts: any = JSON.parse(localStorage.getItem('allDicts') ?? '{}');
    const { fuel_sale_company = [], fuel_card_state = [], fuel_main_account = [] } = allDicts;
    setSaleCompanyOptions(fuel_sale_company);
    setFuelCardStateOptions(fuel_card_state);
    setFuelMainAAcountOptions(fuel_main_account);
  };
  useEffect(() => {
    getListByDict();
  }, []);
  useEffect(() => {
    const { saleCompanyCode, saleCompany, cardStateCode, cardState, carTypeCode, carType } =
      editItem?.[0] || {};
    setSaleCompany({ saleCompanyCode, saleCompany });
    setCardState({ cardStateCode, cardState });
    setCarType({ carTypeCode, carType });
  }, [editItem]);
  useEffect(() => {
    if (actionType == 'add') setCardState({ cardStateCode: '0', cardState: '正常' });
  }, [actionType]);
  const handleEditFuelCard = (formParams: any) => {
    setLoading(true);
    const params = {
      ...editItem[0],
      ...formParams,
    };
    editFuelCard(params)
      .then((res: any) => {
        if (res.code !== 200) {
          message.error(res.msg);
          return;
        }
        message.success('修改成功');
        setAddFormVisible(false);
        refreshData();
      })
      .catch((err) => {
        message.error(err);
      })
      .finally(() => {
        setLoading(false);
      });
  };
  const handleAddFuelCard = (formParams: any) => {
    setLoading(true);
    const params = {
      ...formParams,
    };
    addFuelCard(params)
      .then((res: any) => {
        if (res.code !== 200) {
          message.error(res.msg);
          return;
        }
        message.success('新增成功');
        setAddFormVisible(false);
        refreshData();
      })
      .catch((err) => {
        message.error(err);
      })
      .finally(() => {
        setLoading(false);
      });
  };
  const onFinish = (values: any) => {
    const params = { ...values, ...saleCompany, ...cardState, ...carType };
    if (actionType == 'edit') {
      handleEditFuelCard(params);
    } else {
      handleAddFuelCard(params);
    }
  };
  const normFile = (e: any) => {
    if (Array.isArray(e)) {
      return e;
    }
    return e?.fileList;
  };
  const options = {
    onRemove: (file: any) => {
      const index = fileList.indexOf(file);
      const newFileList = fileList.slice();
      newFileList.splice(index, 1);
      setFileList(newFileList);
      setFile('');
    },
    beforeUpload: (file) => {
      setFileList([file]);
      setFile(file);

      return false;
    },
    fileList,
    name: 'file',
    listType: 'text',
  };

  return (
    <Modal
      width={800}
      forceRender //关联form
      title={actionType == 'edit' ? '编辑' : '新增'}
      footer={null}
      destroyOnClose={true}
      visible={addFormVisible}
      onCancel={handleCancel}
    >
      <Form
        labelAlign="right"
        labelWrap
        form={form}
        initialValues={
          actionType == 'edit'
            ? {
                ...editItem?.[0],
                saleCompanyCode: String(editItem?.[0].saleCompanyCode),
                cardStateCode: String(editItem?.[0].cardStateCode),
              }
            : { cardStateCode: '0' }
        }
        onFinish={onFinish}
      >
        <Row>
          <Col span={12}>
            <Form.Item
              label="所属主卡"
              name="mainCardNo"
              labelCol={{ span: 6 }}
              wrapperCol={{ span: 18 }}
              rules={[{ required: true }]}
            >
              <Select
                options={fuelMainAAcountOptions}
                fieldNames={{ label: 'dictValue', value: 'dictValue' }}
                placeholder="请选择"
                allowClear
              />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="卡号"
              name="cardNo"
              labelCol={{ span: 6 }}
              wrapperCol={{ span: 18 }}
              rules={[{ pattern: /^[0-9]\d*$/, message: '请输入数字', required: true }]}
            >
              <InputNumber
                style={{ width: '100%' }}
                controls={false}
                precision={0}
                maxLength={100}
                placeholder="请输入"
              />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={12}>
            <Form.Item
              label="发售公司"
              name="saleCompanyCode"
              labelCol={{ span: 6 }}
              wrapperCol={{ span: 18 }}
              rules={[{ required: true }]}
            >
              <Select
                placeholder="请选择"
                options={saleCompanyOptions}
                fieldNames={{ label: 'dictLabel', value: 'dictValue' }}
                allowClear
                onChange={(val, option) => {
                  if (!option) {
                    setSaleCompany({});
                    return;
                  }
                  const { dictValue: saleCompanyCode, dictLabel: saleCompany } = option;
                  setSaleCompany({ saleCompanyCode, saleCompany });
                }}
              />
            </Form.Item>
          </Col>
          {/* 菜单没有图标 菜单1 目录0*/}
          <Col span={12}>
            <Form.Item
              label="绑定车辆"
              name="plateNumber"
              labelCol={{ span: 6 }}
              wrapperCol={{ span: 18 }}
              rules={[{ required: true }]}
            >
              <Select
                options={allPlateNumber}
                fieldNames={{ label: 'plateNumber', value: 'plateNumber' }}
                placeholder="请选择，支持模糊查询"
                allowClear
                showSearch
                onChange={(val, option) => {
                  if (!option) {
                    setCarType({});
                    return;
                  }
                  const { carTypeCode, carTypeDesc: carType } = option;
                  setCarType({ carTypeCode, carType });
                }}
              />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={12}>
            <Form.Item
              label="初始余额"
              name="initBalance"
              labelCol={{ span: 6 }}
              wrapperCol={{ span: 18 }}
              rules={[{ required: true }]}
            >
              <InputNumber
                style={{ width: '100%' }}
                controls={false}
                precision={2}
                placeholder="请输入金额，支持两位小数"
              />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="卡状态"
              name="cardStateCode"
              labelCol={{ span: 6 }}
              wrapperCol={{ span: 18 }}
              rules={[{ required: true }]}
            >
              <Select
                options={fuelCardStateOptions}
                fieldNames={{ label: 'dictLabel', value: 'dictValue' }}
                placeholder="请选择"
                allowClear
                onChange={(val, option) => {
                  if (!option) {
                    setCardState({});
                    return;
                  }
                  const { dictValue: cardStateCode, dictLabel: cardState } = option;
                  setCardState({ cardStateCode, cardState });
                }}
              />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={24} pull={0}>
            <Form.Item label="" name="remark" labelCol={{ span: 0 }} wrapperCol={{ span: 24 }}>
              <Input.TextArea
                style={{ width: '100%' }}
                maxLength={1000}
                showCount
                rows={4}
                placeholder="请输入备注，1000字以内"
                allowClear
              />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={24} pull={0}>
            <div style={{ marginBottom: 14 }}>
              上传附件（支持Excel，Word，Pdf，以及常规图片格式文件，不限个数，单个文件50M以内）
            </div>
          </Col>
        </Row>
        <Row>
          <Col span={21} pull={0}>
            <Form.Item
              getValueFromEvent={normFile}
              name="fileList"
              label=""
              labelCol={{ span: 6 }}
              wrapperCol={{ span: 18 }}
              valuePropName="fileList"
            >
              <Upload {...options}>
                <Button icon={<UploadOutlined />} size="small">
                  选择文件
                </Button>
              </Upload>
            </Form.Item>
          </Col>
        </Row>

        <div className={styles.flexBox}>
          <Button onClick={handleCancel} style={{ marginRight: 5 }}>
            取消
          </Button>
          <Button loading={loading} type="primary" htmlType="submit">
            保存
          </Button>
        </div>
      </Form>
    </Modal>
  );
};
export default AddForm;
