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
import { menus, menusList } from '@/utils/common';
import { saveSettleRuleFile, updateSettleRuleFile } from '@/services/Rules';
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
  editItem: any;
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
    deptList,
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
  const [pigFileList, setPigFileList] = useState<any>([]);
  const [feedFileList, setFeedFileList] = useState<any>([]);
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
    setLoading(true);
    const params = {
      ...values,
      id: editItem.id,
      belongRegion: companyName,
      feedFileInfo:
        feedFileList?.[0]?.res ||
        (Object.prototype.toString.call(values.feedFileInfo) == '[object Object]'
          ? values.feedFileInfo
          : null),
      pigFileInfo:
        pigFileList?.[0]?.res ||
        (Object.prototype.toString.call(values.pigFileInfo) == '[object Object]'
          ? values.pigFileInfo
          : null),
    };
    const fnObj = {
      add: saveSettleRuleFile,
      edit: updateSettleRuleFile,
    };
    fnObj[type](params)
      .then((res: any) => {
        if (res.code == 200) {
          message.success('操作成功');
          setModalVisit(false);
          refreshData();
        } else {
          message.error(res.msg);
        }
      })
      .finally(() => setLoading(false));
  };
  useEffect(() => {
    if (Object.keys(editItem).length) {
      const { feedFileInfo, pigFileInfo, belongRegion, feedFilePath, pigFilePath } = editItem;
      if (Object.keys(feedFileInfo || {}).length) {
        const feedFileObj: any = {
          uid: feedFileInfo.fileId,
          name: feedFileInfo.fileName,
          status: 'done',
          url: feedFilePath,
        };
        setFeedFileList([feedFileObj]);
      } else {
        setFeedFileList([]);
      }
      if (Object.keys(pigFileInfo || {}).length) {
        const pigFileObj: any = {
          uid: pigFileInfo.fileId,
          name: pigFileInfo.fileName,
          status: 'done',
          url: pigFilePath,
        };
        setPigFileList([pigFileObj]);
      } else {
        setPigFileList([]);
      }
      setCompanyName(belongRegion);
    } else {
      setPigFileList([]);
      setFeedFileList([]);
      setCompanyName('');
    }
  }, [editItem]);
  // 附件上传
  const uploadFile = (file: any, uploadType: string) => {
    const form = new FormData();
    form.append('file', file.file);
    uploadPictures(form)
      .then((res: any) => {
        const { uid, name } = file.file;
        if (res.code === 200) {
          if (uploadType == 'pig') {
            setPigFileList([
              { uid, name, status: 'done', url: res?.data?.localFilePath, res: res?.data },
            ]);
          } else if (uploadType == 'feed') {
            setFeedFileList([
              { uid, name, status: 'done', url: res?.data?.localFilePath, res: res?.data },
            ]);
          }
        } else {
          message.error(res.msg);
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
  const pigUploadProps: UploadProps = {
    name: 'file',
    listType: 'text',
    showUploadList: true,
    maxCount: 1,
    onRemove: (file) => {
      const index = pigFileList.indexOf(file);
      const newFileList = pigFileList.slice();
      newFileList.splice(index, 1);
      setPigFileList(newFileList);
    },
    beforeUpload,
    accept: '.doc,.docx,.pdf,.ppt,.pptx,.jpeg,.png,.jpg,.gif,.xls,.xlsx',
    customRequest: (file) => uploadFile(file, 'pig'),
  };
  const feedUploadProps: UploadProps = {
    name: 'file',
    listType: 'text',
    showUploadList: true,
    maxCount: 1,
    onRemove: (file) => {
      const index = feedFileList.indexOf(file);
      const newFileList = feedFileList.slice();
      newFileList.splice(index, 1);
      setFeedFileList(newFileList);
    },
    beforeUpload,
    accept: '.doc,.docx,.pdf,.ppt,.pptx,.jpeg,.png,.jpg,.gif,.xls,.xlsx',
    customRequest: (file) => uploadFile(file, 'feed'),
  };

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
          >
            <Row>
              <Col span={12}>
                <ProFormSelect
                  // request={() => getCompany()}
                  options={deptList}
                  name="belongRegionId"
                  label="所属大区"
                  rules={[{ required: true, message: '请选择所属大区' }]}
                  fieldProps={{
                    showSearch: true,
                    fieldNames: { label: 'deptName', value: 'deptId' },
                    onChange(val, option: any) {
                      setCompanyName(option?.label);
                    },
                  }}
                />
              </Col>
              <Col span={12}>
                <ProFormText
                  name="settleObject"
                  label="结算对象"
                  placeholder="请输入"
                  fieldProps={{ maxLength: 20 }}
                  rules={[{ required: true }]}
                />
              </Col>
              <Col span={12}>
                <ProFormSelect
                  // request={() => getCompany()}
                  options={menusList}
                  name="relationMenu"
                  label="关联菜单"
                  rules={[{ required: true, message: '请选择关联菜单' }]}
                  fieldProps={{
                    showSearch: true,
                  }}
                />
              </Col>
              <Col span={12}>
                {/* <ProFormSelect
                  // request={() => getCompany()}
                  options={companyList}
                  name="belongCompany"
                  label="所属公司"
                  rules={[{ required: true, message: '请选择所属公司' }]}
                  fieldProps={{
                    showSearch: true,
                    disabled: true,
                    onChange(val, option: any) {
                      setCompanyName(option?.label);
                    },
                  }}
                /> */}
              </Col>
            </Row>
            <Row>
              <Col span={18}>
                <ProFormUploadButton
                  name="pigFileInfo"
                  label="猪只运输结算规则"
                  wrapperCol={{ span: 18 }}
                  labelAlign="right"
                  title="点击上传"
                  fieldProps={pigUploadProps}
                  fileList={pigFileList}
                  extra={<span>支持的扩展名：.doc,.docx,.pdf,.ppt,.pptx,.jpeg,.png,.jpg,.gif</span>}
                />
              </Col>
            </Row>
            <Row>
              <Col span={18}>
                <ProFormUploadButton
                  name="feedFileInfo"
                  label="饲料运输结算规则"
                  wrapperCol={{ span: 18 }}
                  labelAlign="right"
                  title="点击上传"
                  fieldProps={feedUploadProps}
                  fileList={feedFileList}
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
                  提交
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
