import { AffiliationList, orderTypeList } from '@/utils/common';
import {
  ProForm,
  ProFormDateRangePicker,
  ProFormSelect,
  ProFormText,
  ProFormUploadButton,
  ProFormDigit,
} from '@ant-design/pro-components';
import { Modal, Form, Input, Col, Row, Button } from 'antd';
import { useEffect, useState } from 'react';
import UploadImg from '@/components/Upload/UploadImg';
import type { RcFile, UploadProps } from 'antd/es/upload';
import type { UploadFile } from 'antd/es/upload/interface';
import { addDriver, getCompany, getDictData, uploadPictures } from '@/services/Basic';
interface modalFormProps {
  modalVisit: boolean;
  setModalVisit: (val: boolean) => void;
  refreshData: () => void;
}
const ModalForm: React.FC<modalFormProps> = (props) => {
  const { refreshData, modalVisit, setModalVisit } = props;
  const [loading, setLoading] = useState(false); //点击父/母系品种
  const [companyName, setCompanyName] = useState(''); // 所属公司名称
  const [countName, setcountName] = useState(''); // 账号类型名称
  const [pictureInfo, setPictureInfo] = useState({}); // 照片

  const drivertypes = [
    {
      createBy: 'admin',
      createTime: '2022-09-06 08:06:18',
      cssClass: null,
      default: false,
      dictCode: 148,
      dictLabel: '驾驶员',
      dictSort: 1,
      dictType: 'sys_user_type',
      dictValue: '12',
      isDefault: 'N',
      listClass: 'default',
      params: {},
      remark: '102',
      searchValue: null,
      status: '0',
      updateBy: null,
      updateTime: null,
    },
    {
      createBy: 'admin',
      createTime: '2022-09-06 08:06:41',
      cssClass: null,
      default: false,
      dictCode: 149,
      dictLabel: '驾驶员(冷链)',
      dictSort: 2,
      dictType: 'sys_user_type',
      dictValue: '13',
      isDefault: 'N',
      listClass: 'default',
      params: {},
      remark: '354',
      searchValue: null,
      status: '0',
      updateBy: null,
      updateTime: null,
    },
  ].map((item) => {
    return {
      ...item,
      label: item.dictLabel,
      value: item.dictValue,
    };
  });
  const handleCancel = () => {
    setModalVisit(false);
    setLoading(false);
  };
  const onChange = (val) => {
    console.log(val);
    setPictureInfo(val);
  };
  const onFinish = (values: any) => {
    values.company = companyName;
    values.userTypeValue = countName;
    values.pictureInfo = pictureInfo;
    console.log('Success:', values);
    addDriver(values);
  };

  const onFinishFailed = (errorInfo: any) => {
    console.log('Failed:', errorInfo);
  };
  useEffect(() => {}, []);

  return (
    <>
      <Modal
        title="新增司机"
        closable={true}
        className="btn"
        destroyOnClose={true}
        centered={true}
        maskClosable={false}
        width="60%"
        visible={modalVisit}
        footer={null}
      >
        <Form
          labelCol={{ span: 6 }}
          wrapperCol={{ span: 16 }}
          size="middle"
          labelAlign="right"
          labelWrap={true}
          onFinish={onFinish}
          onFinishFailed={onFinishFailed}
        >
          <Row>
            <Col span={12}>
              <ProFormText
                name="name"
                label="姓名"
                placeholder="请输入"
                rules={[{ required: true }]}
              />
            </Col>
            <Col span={12}>
              <ProFormText
                name="phone"
                label="手机号"
                placeholder="请输入"
                rules={[
                  {
                    pattern: /^1(3|4|5|6|7|8|9)\d{9}$/,
                    message: '请输入正确格式手机号',
                  },
                  { required: true },
                ]}
              />
            </Col>
            <Col span={12}>
              <ProFormText
                name="idCard"
                label="身份证号"
                placeholder="请输入"
                rules={[{ required: true }]}
              />
            </Col>
            <Col span={12}>
              <ProFormText name="birth" disabled label="出生日期" placeholder="请输入" />
            </Col>
          </Row>
          <Row>
            <Col span={12}>
              <ProFormSelect
                valueEnum={orderTypeList}
                request={() => getCompany()}
                name="companyId"
                label="所属公司"
                rules={[{ required: true }]}
                fieldProps={{
                  onChange(val, option: any) {
                    setCompanyName(option.label);
                  },
                }}
              />
            </Col>
          </Row>
          <Row>
            <Col span={12}>
              <ProFormSelect
                request={() => getDictData({ dictType: 'business_type' })}
                name="businessTypeList"
                mode="multiple"
                label="服务业务类型"
              />
            </Col>
            <Col span={12}>
              <ProFormSelect
                request={() => getDictData({ dictType: 'driver_relations' })}
                name="relations"
                label="隶属关系"
              />
            </Col>
            <Col span={12}>
              <ProFormDigit
                fieldProps={{ precision: 2 }}
                name="driverTime"
                label="驾龄"
                placeholder="请输入"
              />
            </Col>
            <Col span={12}>
              <ProFormText name="place" label="籍贯" placeholder="请输入" />
            </Col>
            <Col span={12}>
              <UploadImg onChange={onChange} />
            </Col>
            <Col span={12}>
              <ProFormSelect
                options={drivertypes}
                fieldProps={{
                  onChange(val, option: any) {
                    setcountName(option.label);
                  },
                }}
                name="userType"
                label="账号类型"
              />
              <span style={{ fontSize: 12, marginLeft: 30, color: 'red' }}>
                *管理角色需要进行选择新增司机：冷链/非冷链
              </span>
            </Col>
          </Row>
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <Button type="primary" htmlType="submit" loading={loading} style={{ marginRight: 5 }}>
              确定
            </Button>
            <Button style={{ marginLeft: 10 }} onClick={handleCancel}>
              取消
            </Button>
          </div>
        </Form>
      </Modal>
    </>
  );
};
export default ModalForm;
