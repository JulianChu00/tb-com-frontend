import { ProFormSelect, ProFormText, ProFormDigit } from '@ant-design/pro-components';
import { Modal, Form, Input, Col, Row, Button, message, Spin } from 'antd';
import { useEffect, useState } from 'react';
import UploadImg from '@/components/Upload/UploadImg';
import type { RcFile, UploadProps } from 'antd/es/upload';
import type { UploadFile } from 'antd/es/upload/interface';
import { addDriver, getCompany, getDictData, updateDriver, uploadPictures } from '@/services/Basic';
import styles from './transportOrderStyle.less';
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
  drivertypes: any[];
  type: string;
  imgPath: string;
  setModalVisit: (val: boolean) => void;
  refreshData: () => void;
}
const ModalForm: React.FC<modalFormProps> = (props) => {
  const { refreshData, modalVisit, setModalVisit, editItem, drivertypes, type, imgPath } = props;
  const [loading, setLoading] = useState(false); //点击父/母系品种
  const [companyName, setCompanyName] = useState(''); // 所属公司名称
  const [countName, setcountName] = useState(''); // 账号类型名称
  const [pictureInfo, setPictureInfo] = useState({}); // 上传后的文件信息
  const [fileList, setFileList] = useState([]); // 已上传文件列表

  const handleCancel = () => {
    setModalVisit(false);
  };
  const onChange = (val: any = {}) => {
    console.log(val);
    const { fileId, fileName, filePath } = val;
    setPictureInfo({ fileId, fileName, filePath, id: editItem?.pictureInfo?.id });
  };
  const onFinish = (values: any) => {
    setLoading(true);
    values.company = companyName;
    values.userTypeValue = countName;
    values.pictureInfo = pictureInfo;
    console.log(values);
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

  useEffect(() => {
    console.log(editItem);
    if (editItem.pictureInfo) {
      const fileObj: any = {
        id: editItem.pictureInfo.id,
        name: editItem.pictureInfo.fileName,
        status: 'done',
        url: `${imgPath}logistics/fileUploadBase/preview?id=${editItem.pictureInfo.id}`,
      };
      setFileList([fileObj]);
      const { fileId, fileName, filePath, id } = editItem.pictureInfo;
      setPictureInfo({ fileId, fileName, filePath, id });
    } else {
      setFileList([]);
      setPictureInfo({});
    }
  }, [editItem, editItem.driverId, imgPath]);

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
        <Spin spinning={loading} tip="加载中">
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
                <UploadImg onChange={onChange} fileList={fileList} setFileList={setFileList} />
              </Col>
              <Col span={12}>
                <ProFormSelect
                  options={drivertypes}
                  className={styles.userType}
                  fieldProps={{
                    onChange(val, option: any) {
                      setcountName(option?.label);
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
        </Spin>
      </Modal>
    </>
  );
};
export default ModalForm;
