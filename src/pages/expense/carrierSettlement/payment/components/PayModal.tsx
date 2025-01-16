/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2023-07-12 13:36:24
 * @LastEditTime: 2024-05-23 13:44:55
 */
import React, { useState } from 'react';
import { Button, Form, Modal, message, Input, Space, InputNumber, Upload } from 'antd';
import { UploadOutlined } from '@ant-design/icons';
import { createOAApplyKaiwuApi } from '@/services/Expense';
import { batchUploadFileId } from '@/services/Common';
import { getToken } from '@/utils/session';
import styles from '../../../expenseStyle.less';
const { TextArea } = Input;
export default function PayModal(props: any) {
  const { payModalVisible, setPayModalVisible, selectedRows, refreshData } = props;
  const [btnLoading, setBtnLoading] = useState(false);
  const [uploadedFileList, setUploadedFileList] = useState([]);
  const handleOk = () => {
    handleCancel();
  };
  const uploadOptions = {
    beforeUpload: (file) => {
      console.log('beforeUpload......', file);
      const isLt50M = file.size / 1024 / 1024 < 50;
      if (!isLt50M) {
        message.error('文件大小不超过50M!');
      // } else {
      //   setUploadedFileList([file])
      }
      return isLt50M;
    },
    // headers: {
    //   Authorization: getToken(),
    // },
    // action: '/fileStorage/batchUploadFileId',
    customRequest: (file: any) => {
      const form = new FormData();
      form.append('files', file.file);
      batchUploadFileId(form).then((res: any) => {
        if (res.code !== 200) {
          message.error(res.msg || '上传失败');
          return;
        }
        const newFlieList = res.data.map((it: any) => {
          return {
            ...it,
            name: it.fileName
          };
        });
        setUploadedFileList([...newFlieList]);
      });
    },
    name: 'files',
    listType: 'text',
    fileList: uploadedFileList,
    showUploadList: true,
    maxCount: 1,
    onRemove: (file) => {
      const index = uploadedFileList.indexOf(file);
      const newFileList = uploadedFileList.slice();
      newFileList.splice(index, 1);
      setUploadedFileList(newFileList);
    },
  };
  const normFile = (e: any) => {
    if (Array.isArray(e)) {
      return e;
    }
    return e?.fileList;
  };
  const handleCancel = () => {
    setPayModalVisible(false);
  };
  const onFinish = (values: any) => {
    const { applyReason, ...rest } = values;
    // 输入的空格转成&nbsp
    // 输入的换行\n转成<br>   字符串拼接好传
    // 例如：aaa&nbsp;bbb<br>ccc
    const applyReasonStr = applyReason.replace(/( )/g, '&nbsp;');
    const newApplyReason = applyReasonStr.replace(/\n/g, '<br>');
    const params = {
      ...rest,
      applyReason: newApplyReason,
      paymentInfoList: selectedRows,
    };

    console.log('params', params);
    console.log('uploadedFileList', uploadedFileList);
    
    params.attachId = uploadedFileList[0].id
    setBtnLoading(true);
    createOAApplyKaiwuApi(params).then((res: any) => {
      if (res.code === 200) {
        message.success('提交OA申请成功');
        refreshData();
        handleCancel();
        setBtnLoading(false);
      } else {
        message.error(res.msg || '提交失败');
        setBtnLoading(false);
      }
    });
  };
  return (
    <Modal
      title="提交OA付款申请"
      visible={payModalVisible}
      onOk={handleOk}
      onCancel={handleCancel}
      footer={null}
      width={600}
      maskClosable={false}
    >
      <p>是否确认为选择的付款申请单自动提交OA申请？</p>
      <Form
        name="basic"
        onFinish={onFinish}
        autoComplete="off"
        labelCol={{ span: 4 }}
        wrapperCol={{ span: 20 }}
      >
        <Form.Item label="税额" name="taxMoney" rules={[{ required: true, message: '请输入税额' }]}>
          <InputNumber
            style={{ width: '100%' }}
            placeholder="请输入税额"
            min={0}
            controls={false}
          />
        </Form.Item>
        <Form.Item
          label="附言"
          name="postscript"
          rules={[
            { required: true, message: '请输入附言' },
            ({ getFieldValue }) => ({
              validator(_, value) {
                var flag = new RegExp(
                  "[`~!@#$^&*()=|{}''\\[\\]<>《》/?~！@#￥……&*（）——|{}【】‘”“'？ ]",
                );
                if (flag.test(value)) {
                  return Promise.reject(new Error('不能含有特殊字符'));
                }
                return Promise.resolve();
              },
            }),
          ]}
        >
          {/* 特殊符号不能填 */}
          <Input placeholder="请输入附言" />
        </Form.Item>
        <Form.Item
          label="备注"
          name="sapVoucher"
          rules={[{ required: true, message: '请输入备注' }]}
        >
          <TextArea
            placeholder="请输入备注，SAP凭证抬头"
            autoSize={{ minRows: 2, maxRows: 6 }}
            maxLength={200}
          />
        </Form.Item>
        <Form.Item
          label="申请事由"
          name="applyReason"
          rules={[{ required: true, message: '请输入附言' }]}
        >
          <TextArea
            placeholder="请输入申请事由"
            autoSize={{ minRows: 4, maxRows: 6 }}
            maxLength={1000}
            showCount
          />
        </Form.Item>
        <Form.Item
          getValueFromEvent={normFile}
          name="fileList"
          label="结算明细"
          rules={[{ required: true, message: '' }]}
        >
          <Upload {...uploadOptions}>
            <Button icon={<UploadOutlined />} size="small">
              选择文件
            </Button>
          </Upload>
        </Form.Item>
        <span className={styles.paymodalTextRemark}>
          *此处输入的信息会带入到OA付款申请单中,以上输入信息目前仅做自动填充
        </span>

        <Form.Item wrapperCol={{ offset: 8, span: 16 }}>
          <Space>
            <Button onClick={handleCancel}>取消</Button>
            <Button type="primary" htmlType="submit" loading={btnLoading}>
              确认
            </Button>
          </Space>
        </Form.Item>
      </Form>
    </Modal>
  );
}
