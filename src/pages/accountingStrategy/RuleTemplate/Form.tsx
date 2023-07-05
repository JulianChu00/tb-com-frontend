import {
  ProFormSelect,
  ProFormText,
  ProFormDigit,
  ProFormUploadButton,
  ProForm,
  ProFormTextArea,
} from '@ant-design/pro-components';
import { Modal, Form, Input, Col, Row, Button, message, Spin, Select, Upload } from 'antd';
import React, { useEffect, useState } from 'react';
import _ from 'lodash';
import UploadImg from '@/components/Upload/UploadImg';
import { addDriver, getCompany, getDictData, updateDriver, uploadPictures } from '@/services/Basic';
// import styles from './driverManageStyle.less';
import { getBirth } from '@/utils/utils';
import { UploadOutlined } from '@ant-design/icons';
import { RcFile, UploadFile, UploadProps } from 'antd/es/upload/interface';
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
  // const [fileList, setFileList] = useState([]); // 已上传文件列表
  const [companyList, setCompanyList] = useState([]); // 所属公司列表
  const [value, setValue] = useState(editItem.birth);
  const [errStatus, setErrStatus] = useState('');
  const [useTypeErrText, setUseTypeErrText] = useState('');
  const [fileList, setFileList] = useState<UploadFile[]>([]);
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
    // setLoading(true);
    // if (type == 'update') {
    //   values.driverId = editItem.driverId;
    // }
    // const fnObj = {
    //   add: addDriver,
    //   update: updateDriver,
    // };
    // fnObj[type](values).then((res: any) => {
    //   setLoading(false);
    //   if (res.code == 200) {
    //     message.success('操作成功');
    //     setModalVisit(false);
    //     refreshData();
    //   } else {
    //     message.error(res.msg);
    //   }
    // });
  };
  const onFinishFailed = (values: any) => {
    // if (values.errorFields.some((val: any) => val.name[0] == 'userType')) {
    //   setErrStatus('error');
    //   setUseTypeErrText('请选择账号类型');
    // }
  };
  // useEffect(() => {
  //   if (pictureData) {
  //     const fileObj: any = {
  //       id: pictureData.id,
  //       name: pictureData.fileName,
  //       status: 'done',
  //       url: `${imgPath}logistics/fileUploadBase/preview?id=${pictureData.id}`,
  //     };
  //     setFileList([fileObj]);
  //     const { fileId, fileName, filePath, id } = pictureData;
  //     setPictureInfo({ fileId, fileName, filePath, id });
  //   } else {
  //     setFileList([]);
  //     setPictureInfo(null);
  //   }
  // }, [pictureData, imgPath]);
  // 附件上传
  const uploadFile = (file: any) => {
    const form = new FormData();
    form.append('file', file.file);
    uploadPictures(form)
      .then((res: any) => {
        console.log(file, fileList);
        const { uid, name } = file.file;
        if (res.code === 200) {
          setFileList([{ uid, name, status: 'done', url: res?.data?.filePath }]);
          // const transportOrderInfo = orderDetail.transportOrderInfo || {};
          // const obj = { ...transportOrderInfo, fileInfo: res.data };
          // updateData(obj, 'transportOrderInfo');
        } else {
          message.error(res.msg);
          setFileList([]);
        }
      })
      .catch((err: any) => {
        message.error(err);
      });
  };

  // 限制上传文件大小
  const beforeUpload = (file: RcFile) => {
    const isLt10M = file.size / 1024 < 10240;
    if (!isLt10M) {
      message.error('文件大小不超过10M!');
    }
    return isLt10M;
  };
  const uploadProps: UploadProps = {
    name: 'file',
    listType: 'text',
    showUploadList: true,
    maxCount: 1,
    onRemove: (file) => {
      const index = fileList.indexOf(file);
      const newFileList = fileList.slice();
      newFileList.splice(index, 1);
      setFileList(newFileList);
    },
    beforeUpload,
    accept: '.doc,.docx,.pdf,.ppt,.pptx,.jpeg,.png,.jpg,.gif',
    customRequest: uploadFile,
  };

  useEffect(() => {
    getCompany().then((res) => {
      setCompanyList(res || []);
    });
  }, []);
  return (
    <>
      <Modal
        title={type == 'add' ? '新增结算规则' : '编辑结算规则'}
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
            disabled={type == 'view'}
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
                <ProFormSelect
                  // request={() => getCompany()}
                  options={companyList}
                  name="companyId"
                  label="所属公司"
                  rules={[{ required: true, message: '请选择所属公司' }]}
                  fieldProps={{
                    showSearch: true,
                    onChange(val, option: any) {
                      setCompanyName(option?.label);
                    },
                  }}
                />
              </Col>

              <Col span={12}>
                <ProFormSelect
                  // request={() => getCompany()}
                  options={companyList}
                  name="companyId"
                  label="所属大区"
                  rules={[{ required: true, message: '请选择所属大区' }]}
                  fieldProps={{
                    showSearch: true,
                    onChange(val, option: any) {
                      setCompanyName(option?.label);
                    },
                  }}
                />
              </Col>
              <Col span={12}>
                <ProFormText
                  name="name"
                  label="结算对象"
                  placeholder="请输入"
                  fieldProps={{ maxLength: 20 }}
                  rules={[{ required: true }]}
                />
              </Col>
              <Col span={12}>
                <ProFormSelect
                  // request={() => getCompany()}
                  options={companyList}
                  name="companyId"
                  label="关联菜单"
                  rules={[{ required: true, message: '请选择关联菜单' }]}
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
              <Col span={18}>
                <ProFormUploadButton
                  name="pictureInfo"
                  label="猪只运输结算规则"
                  wrapperCol={{ span: 18 }}
                  labelAlign="right"
                  title="点击上传"
                  fieldProps={uploadProps}
                  fileList={fileList}
                  extra={<span>支持的扩展名：.doc,.docx,.pdf,.ppt,.pptx,.jpeg,.png,.jpg,.gif</span>}
                />
              </Col>
            </Row>
            <Row>
              <Col span={18}>
                <ProFormUploadButton
                  name="pictureInfo"
                  label="猪只运输结算规则"
                  wrapperCol={{ span: 18 }}
                  labelAlign="right"
                  title="点击上传"
                  fieldProps={uploadProps}
                  fileList={fileList}
                  extra={<span>支持的扩展名：.doc,.docx,.pdf,.ppt,.pptx,.jpeg,.png,.jpg,.gif</span>}
                />
              </Col>
            </Row>
            <Row>
              <Col span={18}>
                <ProFormTextArea
                  name="remark"
                  label="备注说明"
                  labelCol={{ span: 4 }}
                  wrapperCol={{ span: 20 }}
                  placeholder="请输入"
                  fieldProps={{
                    maxLength: 1000,
                    showCount: true,
                    autoSize: { minRows: 3, maxRows: 5 },
                  }}
                />
              </Col>
            </Row>
            {type !== 'view' ? (
              <div style={{ display: 'flex', justifyContent: 'center' }}>
                <Button
                  type="primary"
                  htmlType="submit"
                  loading={loading}
                  disabled={editItem.approvalStatus == '已删除'}
                  style={{ marginRight: 5 }}
                >
                  提审
                </Button>
                <Button style={{ marginLeft: 10 }} disabled={false} onClick={handleCancel}>
                  取消
                </Button>
              </div>
            ) : null}
          </Form>
          {type == 'view' ? (
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <Button style={{ marginLeft: 10 }} onClick={handleCancel}>
                关闭
              </Button>
            </div>
          ) : null}
        </Spin>
      </Modal>
    </>
  );
};
export default ModalForm;
