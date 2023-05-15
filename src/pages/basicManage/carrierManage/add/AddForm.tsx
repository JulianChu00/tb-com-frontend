/*
 * @fileTile: 新增/编辑弹窗
 * @Description:
 * @Autor: zsf
 * @Date: 2022-02-09 08:58:41
 * @LastEditTime: 2023-04-20 14:42:56
 */
import React, { useState, useEffect } from 'react';
import moment from 'moment';
import {
  Switch,
  DatePicker,
  Modal,
  AutoComplete,
  Form,
  Row,
  Col,
  Input,
  message,
  Button,
  Select,
} from 'antd';

import { getCarrierListTotal } from '@/services/Basic';
import { carrierType } from '@/utils/common';

import styles from '@/pages/commonStyle.less';
import styles1 from '../carrierStyle.less';

import { ExclamationCircleOutlined } from '@ant-design/icons';
import UploadFile from '@/components/Upload/UploadFile';
import { addCarrier } from '@/services/Basic';
import { getModelFile } from '@/services/Logistics';
import RelationModal from './RelationModal';
import BankTable from './BankTable';
const { RangePicker } = DatePicker;
const { TextArea } = Input;
const { Option } = Select;
const currentDate = moment().format('YYYY-MM-DD');
interface addFromProps {
  addFormVisible: boolean;
  editItem: any;
  deptList: any;
  isAdmin: boolean;

  currentDeptList: any;
  setEditItem: (val: any) => void;
  handleEditConfirm: (val: any, type: string, callback?: any) => void;
  setAddFormVisible: (val: boolean) => void;
  refreshData: () => void;
  handleAddRelate: (val: string) => void;
}
const switchStyle = {
  position: 'absolute',
  top: 8,
  left: 170,
  color: 'red',
  fontSize: 12,
};
// 获取承运商下拉
const getCarrierType = () => {
  let arr = [];
  for (let key in carrierType) {
    arr.push({
      label: carrierType[key],
      value: key,
    });
  }
  return arr;
};
const AddForm: React.FC<addFromProps> = (props) => {
  const {
    handleEditConfirm,
    refreshData,
    addFormVisible,
    setAddFormVisible,
    editItem,
    deptList,
    currentDeptList,
    setEditItem,
    handleAddRelate,
    isAdmin,
  } = props;
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false); //点击父/母系品种
  const [imgPath, setImgPath] = useState(''); //图片预览地址
  const [carrierList, setCarrierList] = useState([]); //承运商列表
  const [options, setOptions] = useState([]); //承运商列表
  const [selectItem, setSelectItem] = useState({}); //选择的承运商

  const [relationVisible, setRelationVisible] = useState(false); //选择承运商关联大区
  const queryModelFile = () => {
    getModelFile({ configKey: 'sys.app.url' }).then((res: any) => {
      if (res.code === 200) {
        setImgPath(res.msg);
      }
    });
  };
  useEffect(() => {
    queryModelFile();
    queryCarrierList();
  }, []);
  const queryCarrierList = () => {
    getCarrierListTotal({ pageNum: 1, pageSize: 99999 }).then((res) => {
      if (res.success) {
        const data = res.data.map((it) => {
          return {
            ...it,
            label: it.carrierName,
            value: it.carrierName,
          };
        });
        setCarrierList(data);
      } else {
        setCarrierList([]);
      }
    });
  };
  const handleCancel = () => {
    setAddFormVisible(false);
    setEditItem({});
    setLoading(false);
  };

  const onFinish = (values: any) => {
    const { contractTime, registrationTime, contractStatus, ...restValues } = values;
    const params = {
      ...restValues,
      registrationTime: moment(registrationTime).format('YYYY-MM-DD'),
      contractStartTime: contractTime ? moment(contractTime[0]).format('YYYY-MM-DD') : '',
      contractEndTime: contractTime ? moment(contractTime[1]).format('YYYY-MM-DD') : '',
      contractStatus: contractStatus ? '0' : '1',
    };
    // 调度员角色  自动关联当前大区
    if (!isAdmin) {
      params.deptList = currentDeptList.map((it: any) => {
        return {
          id: it.deptId,
          label: it.deptName,
        };
      });
    }
    const { id } = editItem;

    if (currentDate > params.contractEndTime) {
      Modal.confirm({
        title: '提示',
        icon: <ExclamationCircleOutlined />,
        content: '当前合同截止时间已失效，请检查',
        okText: '确认',
        cancelText: '取消',
        okButtonProps: {
          loading: loading,
        },
        onOk: () => {
          submitData(id ? values : params);
        },
      });
      return;
    }
    submitData(id ? values : params);
  };

  const submitData = (params: any) => {
    const { id } = editItem;
    setLoading(true);

    if (id) {
      handleEditConfirm(params, 'edit', setLoading);
    } else {
      addCarrier(params).then((res: any) => {
        if (res.code === 200) {
          message.success('新增成功！');
          handleCancel();
          if (isAdmin) {
            handleAddRelate(res.data);
          } else {
            refreshData();
          }
        } else {
          message.error(res.msg || '新增失败');
        }
      });
    }
  };

  const onSearch = (text: string) => {
    const filterList = carrierList.filter((it: any) => it.carrierName.indexOf(text) > -1);
    setOptions(filterList);
  };
  const onSelect = (data: string) => {
    const item = carrierList.find((it: any) => it.carrierName === data) || {};
    setSelectItem(item);
    setRelationVisible(true);
  };
  const relationProps = {
    relationVisible,
    selectItem,
    deptList,
    currentDeptList,
    refreshData,
    setRelationVisible,
    isAdmin,
    onCancel: handleCancel,
  };
  return (
    <div>
      {relationVisible ? <RelationModal {...relationProps} /> : ''}
      <Modal
        width={1000}
        bodyStyle={{ height: 700, overflowY: 'auto' }}
        title={editItem && editItem.id ? '编辑承运商' : '新增承运商'}
        footer={null}
        destroyOnClose={true}
        visible={addFormVisible}
        onCancel={handleCancel}
      >
        <Form
          labelCol={{
            span: 6,
          }}
          wrapperCol={{
            span: 16,
          }}
          labelAlign="right"
          labelWrap
          initialValues={{
            ...editItem,
          }}
          form={form}
          onFinish={onFinish}
        >
          <Row className={styles1.addFormTitle}>
            <Col span={24}>基础信息</Col>
          </Row>
          <Row>
            <Col span={12}>
              <Form.Item
                label="SAP编码"
                name="carrierSapCode"
                rules={[
                  {
                    required: true,
                    // pattern: /^[0-9]{4,10}$/,
                    // message: '请输入4~10位数字',
                  },
                ]}
              >
                <Input disabled/>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="纳税人识别号/身份证号"
                name="idCard"
                rules={[
                  {
                    required: true,
                  },
                ]}
              >
                <Input maxLength={50} disabled/>
              </Form.Item>
            </Col>
          </Row>
          <Row>
            <Col span={12}>
              <Form.Item
                label="公司名称"
                name="carrierName"
                rules={[
                  {
                    required: true,
                  },
                  {
                    pattern: /^[\s\S]{0,50}$/g,
                    message: '请输入50字以内',
                  },
                ]}
              >
                {/* <Input maxLength={50} /> */}
                <AutoComplete
                  options={options}
                  onSearch={onSearch}
                  onSelect={onSelect}
                  placeholder="请输入公司名称"
                  disabled
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="法人代表"
                name="legalPerson"
                rules={[
                  {
                    required: true,
                  },
                ]}
              >
                <Input maxLength={50} disabled/>
              </Form.Item>
            </Col>
          </Row>
          <Row>
            <Col span={12}>
              <Form.Item
                label="承运商属性"
                name="carrierType"
                rules={[
                  {
                    required: true,
                  },
                ]}
              >
                <Select disabled>
                  {getCarrierType().map((it) => {
                    return (
                      <Option key={it.value} value={it.value}>
                        {it.label}
                      </Option>
                    );
                  })}
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="注册时间"
                name="registrationTime"
                rules={[
                  {
                    required: true,
                  },
                ]}
              >
                <DatePicker style={{ width: '100%' }} disabled/>
              </Form.Item>
            </Col>
          </Row>
          <Row>
            <Col span={12}>
              <Form.Item label="注册资金" name="registrationMoney">
                <Input maxLength={50} disabled/>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="公司地址"
                name="address"
                rules={[
                  {
                    required: true,
                  },
                ]}
              >
                <Input maxLength={50} disabled/>
              </Form.Item>
            </Col>
          </Row>
          <Row>
            <Col span={12}>
              <Form.Item
                label="联系电话"
                name="phone"
                rules={[
                  {
                    pattern: /^1(3|4|5|6|7|8|9)\d{9}$/,
                    message: '请输入正确格式手机号',
                  },
                  {
                    required: true,
                  },
                ]}
              >
                <Input disabled/>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="合作状态"
                name="contractStatus"
                valuePropName="checked"
                // rules={[
                //     {
                //         required: true,
                //     },
                // ]}
              >
                {/* 0 进行中  1 合作终止  */}
                <Switch disabled/>
              </Form.Item>
              <div style={switchStyle}>*合同有效期内为正常，超过有效期自动改为终止合作</div>
            </Col>
          </Row>

          <Row>
            <Col span={12}>
              <Form.Item
                label="公司资质"
                name="qualification"
                rules={[
                  {
                    required: true,
                  },
                ]}
              >
                <Input maxLength={50} disabled/>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="合同有效期"
                name="contractTime"
                rules={[
                  {
                    required: true,
                  },
                ]}
              >
                <RangePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>

          <BankTable {...editItem}/>

          <Row className={styles1.addFormTitle}>
            <Col span={24}>其他信息</Col>
          </Row>

          <Row>
            <Col span={12}>
              <Form.Item label="营业执照" name="businessLicense">
                <UploadFile imgPath={imgPath} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="道路运输许可证" name="transportPermit">
                <UploadFile imgPath={imgPath} />
              </Form.Item>
            </Col>
          </Row>

          <Row>
            <Col span={12}>
              <Form.Item label="备注" name="remark" className={styles.textarea}>
                <TextArea maxLength={1000} placeholder="备注（不超过1000字）" />
              </Form.Item>
            </Col>
          </Row>
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <Button type="primary" htmlType="submit" style={{ marginRight: 5 }}>
              保存
            </Button>
            {/* <Button type="primary" htmlType="submit" style={{ marginRight: 5 }}>保存&继续</Button> */}
            <Button onClick={handleCancel}>关闭</Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
};
export default AddForm;
