import React, { useState, useEffect } from 'react';
import {
  Modal,
  Form,
  Row,
  Col,
  Input,
  Select,
  Button,
  message,
  Upload,
  InputNumber,
  DatePicker,
  Switch,
} from 'antd';
import styles from '@/pages/commonStyle.less';
import { UploadOutlined } from '@ant-design/icons';
import { DATE_RANGE } from '@/utils/common';
import { addEtcCard, editEtcCard, getEtcCardDetail, getEtcCardList } from '@/services/CarCenter';
import moment from 'moment';
import { isEmpty } from 'lodash';
const { RangePicker } = DatePicker;

interface addFromProps {
  addFormVisible: boolean;
  editItem: any;
  setEditItem: (val: any) => void;
  setAddFormVisible: (val: boolean) => void;
  refreshData: () => void;
  allPlateNumber: any[];
  actionType: string;
}

const AddForm: React.FC<addFromProps> = (props) => {
  const [form] = Form.useForm();
  const envHost = sessionStorage.getItem('host');
  const { addFormVisible, setAddFormVisible, editItem, allPlateNumber, actionType, refreshData } =
    props;
  const [loading, setLoading] = useState(false);
  const [fuelCardStateOptions, setFuelCardStateOptions] = useState([]);
  const [cardState, setCardState] = useState({});
  const [carType, setCarType] = useState({});
  const [switchChange, setSwitchChange] = useState(false);
  const [uploadedFileList, setUploadedFileList] = useState([]);
  // 关联卡号是否显示
  const [isShowCard, setIsShowCard] = useState(false);
  const [cardList, setCardList] = useState([]);

  const handleCancel = () => {
    setLoading(false);
    form.resetFields(); // 清空表单
    setAddFormVisible(false);
  };
  // 获取字典
  const getListByDict = () => {
    const allDicts: any = JSON.parse(localStorage.getItem('allDicts') ?? '{}');
    const { fuel_card_state = [] } = allDicts;
    setFuelCardStateOptions(fuel_card_state);
  };
  useEffect(() => {
    getListByDict();
  }, []);
  useEffect(() => {
    if (!isEmpty(editItem)) {
      const {
        cardStateCode,
        cardState,
        carTypeCode,
        carTypeDesc,
        longTermFlag,
        attachmentFileList,
      } = editItem;
      const file =
        attachmentFileList?.map((it) => {
          return {
            url: `${envHost}logistics/fileUploadBase/preview?id=${it.attachId}`,
            name: `${it.fileName}`,
            status: 'done',
            uid: it.attachId,
          };
        }) || [];
      setUploadedFileList(file);
      setCardState({ cardStateCode, cardState });
      setCarType({ carTypeCode, carTypeDesc });
      setSwitchChange(!!longTermFlag);
      const new_editItem = {
        ...editItem,
        cardStateCode: String(cardStateCode),
        validityPeriod: editItem?.validityPeriodStart
          ? [moment(editItem?.validityPeriodStart), moment(editItem?.validityPeriodEnd)]
          : undefined,
        longTermFlag: !!longTermFlag,
        fileList: file,
      };
      form.setFieldsValue({
        ...new_editItem,
      });
      const changeValues = { cardStateCode: new_editItem.cardStateCode };
      const allValues = { ...new_editItem };
      onValuesChange(changeValues, allValues, 'edit');
    }
    if (actionType == 'add') {
      form.setFieldsValue({ cardStateCode: '0' });
      setCardState({ cardStateCode: '0', cardState: '正常' });
    }
  }, [actionType, editItem, form]);
  // useEffect(() => {
  //   if (actionType == 'add') setCardState({ cardStateCode: '0', cardState: '正常' });
  // }, [actionType]);
  const handleEditFuelCard = (formParams: any) => {
    setLoading(true);
    const params = {
      ...editItem,
      ...formParams,
    };
    editEtcCard(params)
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
    addEtcCard(params)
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
    const { validityPeriod, fileList } = values;
    const attachmentIds = fileList
      ?.map((val: any) => val.response?.data?.[0]?.id || val.uid)
      ?.join(';');
    if (fileList?.length) delete values.fileList;
    if (validityPeriod?.length) {
      values.validityPeriodStart = values.validityPeriod[0].format('YYYY-MM-DD');
      values.validityPeriodEnd = values.validityPeriod[1].format('YYYY-MM-DD');
      delete values.validityPeriod;
    }
    values.longTermFlag = values.longTermFlag ? 1 : 0;
    const params = { ...values, ...cardState, ...carType, attachmentIds };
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
  const onValuesChange = (changedValues: any, allValues: any, type?: string) => {
    const { plateNumber, cardStateCode } = allValues;
    for (let key in changedValues) {
      if (['plateNumber', 'cardStateCode'].includes(key)) {
        // 选了卡继承  需要查询关联卡号
        if (cardStateCode && cardStateCode == 9) {
          setIsShowCard(true);
          queryCardList(plateNumber, type);
        } else {
          setIsShowCard(false);
          setCardList([]);
        }
      }
    }
  };
  // 查询关联卡号
  const queryCardList = (plateNumber: string, type?: string) => {
    if (!plateNumber) return;
    getEtcCardList({
      plateNumber,
      pageNum: 1,
      pageSize: 20,
    }).then((res: any) => {
      setCardList(res.data);
      form.setFieldsValue({
        extCardNo: type === 'edit' ? editItem.extCardNo : '',
      });
    });
  };
  const uploadOptions = {
    beforeUpload: (file) => {
      const isLt50M = file.size / 1024 / 1024 < 50;
      if (!isLt50M) {
        message.error('图片大小不超过50M!');
      }
      return isLt50M;
    },
    action: '/fileStorage/batchUploadFileId',
    name: 'files',
    listType: 'text',
    fileList: uploadedFileList,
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
        // initialValues={
        //   actionType == 'edit'
        //     ? {
        //         ...editItem,
        //         cardStateCode: String(editItem?.cardStateCode),
        //         validityPeriod: [
        //           moment(editItem?.validityPeriodStart),
        //           moment(editItem?.validityPeriodEnd),
        //         ],
        //         longTermFlag: !!editItem?.longTermFlag,
        //       }
        //     : { cardStateCode: '0' }
        // }
        onFinish={onFinish}
        onValuesChange={onValuesChange}
      >
        <Row>
          <Col span={12}>
            <Form.Item
              label="所属账号"
              name="mainCardNo"
              labelCol={{ span: 6 }}
              wrapperCol={{ span: 18 }}
            >
              <Select
                disabled={true}
                options={[{ value: '11', label: 'sss' }]}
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
                stringMode
                placeholder="请输入卡号，长度100以内"
              />
            </Form.Item>
          </Col>
        </Row>
        <Row>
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
                  const { carTypeCode, carTypeDesc } = option;
                  setCarType({ carTypeCode, carTypeDesc });
                }}
              />
            </Form.Item>
          </Col>
        </Row>
        {isShowCard ? (
          <Row>
            <Col span={12}>
              <Form.Item
                label="关联卡号"
                name="extCardNo"
                labelCol={{ span: 6 }}
                wrapperCol={{ span: 18 }}
                rules={[{ required: true }]}
              >
                <Select
                  placeholder="请选择"
                  options={cardList}
                  fieldNames={{ label: 'cardNo', value: 'cardNo' }}
                  allowClear={false}
                />
              </Form.Item>
            </Col>
          </Row>
        ) : (
          ''
        )}

        <Row>
          <Col span={12}>
            <Form.Item
              label="有效期"
              name="validityPeriod"
              labelCol={{ span: 6 }}
              wrapperCol={{ span: 18 }}
              rules={[{ required: true, message: '请选择有效期' }]}
            >
              <RangePicker
                style={{ width: '100%' }}
                ranges={{ ...DATE_RANGE }}
                disabled={[false, switchChange]}
                onChange={(date, dataString) => {
                  if (!dataString[0]) {
                    form.resetFields(['validityPeriod']);
                    return;
                  }
                  const longTermFlag = form.getFieldValue('longTermFlag');
                  if (longTermFlag) {
                    form.setFieldValue('validityPeriod', [
                      moment(dataString[0]),
                      moment(dataString[0]).add(99, 'y'),
                    ]);
                  }
                }}
              />
            </Form.Item>
          </Col>
          <Col span={12}>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <Form.Item
                label="长期有效"
                name="longTermFlag"
                valuePropName="checked"
                style={{ flex: 1, marginLeft: 26 }}
              >
                <Switch
                  checkedChildren="开启"
                  unCheckedChildren="关闭"
                  onChange={(check) => {
                    setSwitchChange(check);
                    const validityPeriod = form.getFieldValue('validityPeriod');
                    if (!check) return;
                    const start =
                      validityPeriod?.[0]?.format('YYYY-MM-DD') || moment().format('YYYY-MM-DD');
                    form.setFieldValue('validityPeriod', [
                      moment(start),
                      moment(start).add(99, 'y'),
                    ]);
                  }}
                />
              </Form.Item>
              <span style={{ color: 'red', margin: '0 0 24px 10px' }}>
                勾选长期有效，则有效期默认为99年
              </span>
            </div>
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
                placeholder="备注信息，1000字以内"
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
              <Upload {...uploadOptions}>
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
