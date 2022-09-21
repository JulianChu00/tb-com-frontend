import { ProFormSelect, ProFormText, ProFormDigit } from '@ant-design/pro-components';
import { Modal, Form, Input, Col, Row, Button, message, Spin, Select } from 'antd';
import React, { useEffect, useState } from 'react';
import _ from 'lodash';
import UploadImg from '@/components/Upload/UploadImg';
import { addDriver, getCompany, getDictData, updateDriver, uploadPictures } from '@/services/Basic';
import styles from './driverManageStyle.less';
import { getBirth } from '@/utils/utils';
interface pictureInfoOptions {
  id?: number;
  fileName?: string;
  filePath?: string;
  fileId?: string;
}
interface editItemOptions {
  pictureInfo: pictureInfoOptions | null;
  driverId?: number;
}
interface modalFormProps {
  modalVisit: boolean;
  editItem: editItemOptions;
  pictureData: pictureInfoOptions;
  drivertypes: any[];
  type: string;
  imgPath: string;
  setModalVisit: (val: boolean) => void;
  refreshData: () => void;
}
const ModalForm: React.FC<modalFormProps> = (props) => {
  const [form] = Form.useForm();
  const {
    refreshData,
    modalVisit,
    setModalVisit,
    editItem,
    drivertypes,
    type,
    imgPath,
    pictureData,
  } = props;
  const [loading, setLoading] = useState(false); //点击父/母系品种
  const [companyName, setCompanyName] = useState(editItem.company); // 所属公司名称
  const [countName, setcountName] = useState(editItem.userTypeValue); // 账号类型名称
  const [pictureInfo, setPictureInfo] = useState(null); // 上传后的文件信息
  const [fileList, setFileList] = useState([]); // 已上传文件列表
  const [companyList, setCompanyList] = useState([]); // 所属公司列表
  const [value, setValue] = useState(editItem.birth);
  const [errStatus, setErrStatus] = useState('');
  const [useTypeErrText, setUseTypeErrText] = useState('');
  const { Option } = Select;

  const handleCancel = () => {
    form.resetFields();
    setModalVisit(false);
  };
  const onChange = (val: any = {}) => {
    const { fileId, fileName, filePath } = val;
    setPictureInfo({ fileId, fileName, filePath, id: editItem?.pictureInfo?.id });
  };
  const onFinish = (values: any) => {
    if (!values.userType || values.userType == '14') {
      setErrStatus('error');
      setUseTypeErrText('请选择非其他账号类型');
      return;
    }
    const userTypeValue = drivertypes;
    setLoading(true);
    values.company = companyName;
    values.userTypeValue = countName;
    values.pictureInfo = _.isEmpty(pictureInfo) ? null : pictureInfo;
    values.birth = value;
    if (type == 'update') {
      values.driverId = editItem.driverId;
    }
    const fnObj = {
      add: addDriver,
      update: updateDriver,
    };
    fnObj[type](values).then((res: any) => {
      setLoading(false);
      if (res.code == 200) {
        message.success('操作成功');
        setModalVisit(false);
        refreshData();
      } else {
        message.error(res.msg);
      }
    });
  };
  const onFinishFailed = (values: any) => {
    if (values.errorFields.some((val: any) => val.name[0] == 'userType')) {
      setErrStatus('error');
      setUseTypeErrText('请选择账号类型');
    }
  };
  useEffect(() => {
    if (pictureData) {
      const fileObj: any = {
        id: pictureData.id,
        name: pictureData.fileName,
        status: 'done',
        url: `${imgPath}logistics/fileUploadBase/preview?id=${pictureData.id}`,
      };
      setFileList([fileObj]);
      const { fileId, fileName, filePath, id } = pictureData;
      setPictureInfo({ fileId, fileName, filePath, id });
    } else {
      setFileList([]);
      setPictureInfo(null);
    }
  }, [pictureData, imgPath]);

  useEffect(() => {
    getCompany().then((res) => {
      setCompanyList(res || []);
    });
  }, []);
  return (
    <>
      <Modal
        title={type == 'add' ? '新增司机' : '查看编辑司机'}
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
        <Spin spinning={loading} tip="加载中">
          <Form
            form={form}
            labelCol={{ span: 6 }}
            wrapperCol={{ span: 16 }}
            size="middle"
            labelAlign="right"
            preserve={false}
            labelWrap={true}
            initialValues={{
              ...editItem,
            }}
            onFinish={onFinish}
            onFinishFailed={onFinishFailed}
          >
            <Row>
              <Col span={12}>
                <ProFormText
                  name="name"
                  label="姓名"
                  disabled={editItem.approvalStatus == '已删除'}
                  placeholder="请输入"
                  fieldProps={{ maxLength: 20 }}
                  rules={[{ required: true }]}
                />
              </Col>
              <Col span={12}>
                <ProFormText
                  name="phone"
                  label="手机号"
                  disabled={type !== 'add'}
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
                  disabled={editItem.approvalStatus == '已删除'}
                  placeholder="请输入"
                  rules={[
                    {
                      pattern: /(^\d{15}$)|(^\d{18}$)|(^\d{17}(\d|X|x)$)/,
                      message: '请输入正确格式身份证号',
                    },
                    { required: true },
                  ]}
                  fieldProps={{
                    onChange(e) {
                      if (/(^\d{15}$)|(^\d{18}$)|(^\d{17}(\d|X|x)$)/.test(e.target.value)) {
                        setValue(getBirth(e.target.value));
                      } else {
                        setValue('');
                      }
                    },
                  }}
                />
              </Col>
              <Col span={12}>
                <ProFormText
                  name="birth"
                  disabled
                  label="出生日期"
                  fieldProps={{ value: value }}
                  placeholder="根据身份证号自动带出"
                />
              </Col>
            </Row>
            <Row>
              <Col span={12}>
                <ProFormSelect
                  // request={() => getCompany()}
                  options={companyList}
                  name="companyId"
                  label="所属公司"
                  disabled={editItem.approvalStatus == '已删除'}
                  rules={[{ required: true, message: '请选择所属公司' }]}
                  fieldProps={{
                    showSearch: true,
                    onChange(val, option: any) {
                      setCompanyName(option?.label);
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
                  disabled={editItem.approvalStatus == '已删除'}
                />
              </Col>
              <Col span={12}>
                <ProFormSelect
                  request={() => getDictData({ dictType: 'driver_relations' })}
                  name="relations"
                  label="隶属关系"
                  disabled={editItem.approvalStatus == '已删除'}
                />
              </Col>
              <Col span={12}>
                <ProFormDigit
                  fieldProps={{ precision: 1, max: 99 }}
                  name="driverTime"
                  label="驾龄"
                  placeholder="请输入"
                  disabled={editItem.approvalStatus == '已删除'}
                />
              </Col>
              <Col span={12}>
                <ProFormText
                  name="place"
                  label="籍贯"
                  fieldProps={{ maxLength: 20 }}
                  disabled={editItem.approvalStatus == '已删除'}
                  placeholder="请输入"
                />
              </Col>
              <Col span={12}>
                <UploadImg
                  onChange={onChange}
                  fileList={fileList}
                  disabled={editItem.approvalStatus == '已删除'}
                  setFileList={setFileList}
                />
              </Col>
              <Col span={12}>
                <Form.Item
                  name="userType"
                  label="账号类型"
                  validateStatus={errStatus}
                  help={useTypeErrText}
                  rules={[{ required: true, message: '请选择账号类型' }]}
                >
                  <Select
                    className={styles.userType}
                    placeholder="请选择"
                    disabled={editItem.approvalStatus == '已删除'}
                    onChange={(val, option: any) => {
                      setcountName(option?.children);
                      val && setErrStatus('');
                      val && setUseTypeErrText('');
                    }}
                  >
                    {drivertypes.map((val) => {
                      return (
                        <Option key={val.value} value={val.value} disabled={val.value == '14'}>
                          {val.label}
                        </Option>
                      );
                    })}
                  </Select>
                </Form.Item>
              </Col>
            </Row>
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <Button
                type="primary"
                htmlType="submit"
                loading={loading}
                disabled={editItem.approvalStatus == '已删除'}
                style={{ marginRight: 5 }}
              >
                确定
              </Button>
              <Button style={{ marginLeft: 10 }} disabled={false} onClick={handleCancel}>
                取消
              </Button>
            </div>
          </Form>
        </Spin>
      </Modal>
    </>
  );
};
export default ModalForm;
