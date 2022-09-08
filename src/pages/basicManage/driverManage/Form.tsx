import { AffiliationList, orderTypeList } from '@/utils/common';
import { ProFormSelect, ProFormText, ProFormDigit } from '@ant-design/pro-components';
import { Modal, Form, Input, Col, Row, Button, message } from 'antd';
import { useEffect, useState } from 'react';
import { useModel } from 'umi';
import UploadImg from '@/components/Upload/UploadImg';
import type { RcFile, UploadProps } from 'antd/es/upload';
import type { UploadFile } from 'antd/es/upload/interface';
import { addDriver, getCompany, getDictData, uploadPictures } from '@/services/Basic';
import styles from './transportOrderStyle.less';
interface modalFormProps {
  modalVisit: boolean;
  editItem: object;
  drivertypes: any[];
  setModalVisit: (val: boolean) => void;
  refreshData: () => void;
}
const ModalForm: React.FC<modalFormProps> = (props) => {
  const { refreshData, modalVisit, setModalVisit, editItem, drivertypes } = props;
  const [loading, setLoading] = useState(false); //点击父/母系品种
  const [companyName, setCompanyName] = useState(''); // 所属公司名称
  const [countName, setcountName] = useState(''); // 账号类型名称
  const [pictureInfo, setPictureInfo] = useState({}); // 照片
  const { initialState } = useModel('@@initialState');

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
    addDriver(values).then((res) => {
      if (res.code == 200) {
        message.success('操作成功');
        setModalVisit(false);
      }
    });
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
        onCancel={handleCancel}
      >
        <Form
          labelCol={{ span: 6 }}
          wrapperCol={{ span: 16 }}
          size="middle"
          labelAlign="right"
          labelWrap={true}
          initialValues={{
            ...editItem,
          }}
          onFinish={onFinish}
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
                className={styles.userType}
                fieldProps={{
                  onChange(val, option: any) {
                    setcountName(option.label);
                  },
                }}
                name="userType"
                label="账号类型"
              />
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
