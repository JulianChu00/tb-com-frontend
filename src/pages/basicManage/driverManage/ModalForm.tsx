import { AffiliationList, orderTypeList } from '@/utils/common';
import { PlusOutlined } from '@ant-design/icons';
import {
  ModalForm,
  ProForm,
  ProFormDateRangePicker,
  ProFormSelect,
  ProFormText,
  ProFormUploadButton,
  ProFormDigit,
} from '@ant-design/pro-components';
import { Button, message } from 'antd';
import { useState } from 'react';
interface modalFormProps {
  modalVisit: boolean;
  setModalVisit: (val: boolean) => void;
  refreshData: () => void;
}
const Form: React.FC<modalFormProps> = (props) => {
  const { refreshData, modalVisit, setModalVisit } = props;
  return (
    <>
      <ModalForm
        title="新增司机"
        visible={modalVisit}
        onFinish={async () => {
          message.success('提交成功');
          return true;
        }}
        onVisibleChange={setModalVisit}
      >
        <ProForm.Group>
          <ProFormText
            width="md"
            name="name"
            label="姓名"
            placeholder="请输入"
            rules={[{ required: true, message: '请输入姓名' }]}
          />
          <ProFormText
            width="md"
            name="telphone"
            label="手机号"
            placeholder="请输入"
            rules={[{ required: true, message: '请输入姓名' }]}
          />
        </ProForm.Group>
        <ProForm.Group>
          <ProFormText
            width="md"
            name="idNo"
            label="身份证号"
            placeholder="请输入"
            rules={[{ required: true, message: '请输入姓名' }]}
          />
          <ProFormText width="md" name="birthday" disabled label="出生日期" placeholder="请输入" />
        </ProForm.Group>
        <ProForm.Group>
          <ProFormSelect
            valueEnum={orderTypeList}
            initialValue="0"
            name="company"
            width="xl"
            label="所属公司"
            rules={[{ required: true, message: '请输入姓名', type: 'array' }]}
          />
        </ProForm.Group>
        <ProForm.Group>
          <ProFormSelect
            valueEnum={orderTypeList}
            initialValue="0"
            name="busiType"
            width="md"
            label="服务业务类型"
          />
          <ProFormSelect
            valueEnum={AffiliationList}
            initialValue="0"
            name="lishu"
            width="md"
            label="隶属关系"
          />
        </ProForm.Group>
        <ProForm.Group>
          <ProFormDigit
            width="md"
            fieldProps={{ precision: 2 }}
            name="driverAge"
            label="驾龄"
            placeholder="请输入"
          />
          <ProFormText width="md" name="jiguan" label="籍贯" placeholder="请输入" />
        </ProForm.Group>
        <ProForm.Group>
          {/* <ProFormText width="md" name="driverAge" label="照片" placeholder="请输入" /> */}
          <ProFormUploadButton
            name="upload"
            label="照片"
            width="md"
            max={1}
            fieldProps={{
              name: 'file',
              listType: 'picture-card',
            }}
            action="/upload.do"
            extra="请上传图片格式文件，文件大小不超过500KB"
          />
          <ProFormText width="md" name="jiguan" label="账号类型" placeholder="请输入" />
        </ProForm.Group>
      </ModalForm>
    </>
  );
};
export default Form;
