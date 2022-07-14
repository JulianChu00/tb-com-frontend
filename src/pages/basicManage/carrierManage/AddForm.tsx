/*
 * @fileTile: 新增/编辑弹窗
 * @Description:
 * @Autor: zsf
 * @Date: 2022-02-09 08:58:41
 * @LastEditTime: 2022-07-14 08:58:25
 */
import React, { useState, useEffect } from 'react';
import { Switch ,DatePicker, Modal, Form, Row, Col, Input,  message, Button } from 'antd';
import styles from '@/pages/commonStyle.less';
import UploadFile from '@/components/Upload/UploadFile'
const { RangePicker } = DatePicker;
const { TextArea } = Input;
interface addFromProps {
    addFormVisible: boolean;
    editItem: any;
    setEditItem: (val: any) => void;
    setAddFormVisible: (val: boolean) => void;
    refreshData: () => void;
}

const AddForm: React.FC<addFromProps> = (props) => {
    const { refreshData, addFormVisible, setAddFormVisible, editItem, setEditItem } = props;
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false) //点击父/母系品种


    const handleCancel = () => {
        setAddFormVisible(false);
        setEditItem({});
        setLoading(false)

    };
    const onFinish = (values: any) => {
        setLoading(true)
        const {
            CustomerCode,
            CustomerName,
            Relation,
            Email,
            OfficePhone,
            Note,
            Address,
            ContactPerson,
            ContactPhone,
        } = values;
        const { Id } = editItem;
        let params = {
            CustomerCode,
            CustomerName,
            Relation,
            Email,
            OfficePhone,
            Note,
            Address,
            ContactPerson,
            ContactPhone,
       
        };
        if (Id) {
            // customerUpdate({ ...params, Id: Id }).then((res) => {
            //     message.success('编辑成功！');
            //     refreshData();
            //     handleCancel();
            // });
        } else {
            // customerAdd(params).then((res) => {
            //     message.success('新增成功！');
            //     refreshData();
            //     handleCancel();
            // });
        }
    };

    return (
        <Modal
            width={800}
            title={editItem && editItem.Id ? '编辑承运商' : '新增承运商'}
            footer={null}
            destroyOnClose={true}
            visible={addFormVisible}
            onCancel={handleCancel}
        >
            <Form
                labelCol={{
                    span: 8,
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
                <Row>
                    <Col span={12}>
                        <Form.Item
                            label="公司名称"
                            name="CustomerCode"
                            rules={[
                                {
                                    required: true,
                                },
                            ]}
                        >
                            <Input />
                        </Form.Item>
                    </Col>
                    <Col span={12}>
                        <Form.Item
                            label="法人代表"
                            name="CustomerName"

                        >
                            <Input />
                        </Form.Item>
                    </Col>
                </Row>
                <Row>
                    <Col span={12}>
                        <Form.Item
                            label="注册时间"
                            name="Relation"

                        >
                            <DatePicker style={{width:'100%'}}/>
                        </Form.Item>
                       
                    </Col>
                    <Col span={12}>
                        <Form.Item label="注册资金" name="Area">
                            <Input />
                        </Form.Item>
                    </Col>
                </Row>
                <Row>
                    <Col span={12}>
                        <Form.Item label="公司地址" name="Address">
                            <Input />
                        </Form.Item>
                    </Col>
                    <Col span={12}>
                        <Form.Item
                            label="联系电话"
                            name="ContactPhone"
                            rules={[
                                {
                                    pattern: /^1(3|4|5|6|7|8|9)\d{9}$/,
                                    message: '请输入正确格式手机号',
                                },
                            ]}
                        >
                            <Input />
                        </Form.Item>
                    </Col>
                </Row>
                <Row>
                <Col span={12}>
                        <Form.Item
                            label="合作状态"
                            name="ContactPhone"
                           
                        >
                            <Switch />
                        </Form.Item>
                    </Col>
                </Row>

                <Row>
                    <Col span={12}>
                        <Form.Item
                            label="公司资质"
                            name="OfficePhone"
                        >
                            <Input />
                        </Form.Item>
                    </Col>
                    <Col span={12}>
                        <Form.Item
                            label="合同有效期"
                            name="Email"
                          
                        >
                            <RangePicker/>
                        </Form.Item>
                    </Col>
                </Row>
                <Row>
                    <Col span={12}>
                        <Form.Item
                            label="营业执照"
                            name="OfficePhone"
                        >
                            <UploadFile />
                        </Form.Item>
                    </Col>
                    <Col span={12}>
                        <Form.Item
                            label="道路运输许可证"
                            name="OfficePhone"
                        >
                            <UploadFile />
                        </Form.Item>
                    </Col>
                </Row>
              
                <Row>
                    <Col span={12}>
                        <Form.Item label="备注" name="Note" className={styles.textarea}>
                            <TextArea maxLength={1000} placeholder='备注（不超过1000字）'/>
                        </Form.Item>
                    </Col>
                </Row>
                <div style={{ display: 'flex', justifyContent: 'center' }}>
                    <Button loading={loading} type="primary" htmlType="submit" style={{ marginRight: 5 }}>
                        保存
                    </Button>
                    {/* <Button type="primary" htmlType="submit" style={{ marginRight: 5 }}>保存&继续</Button> */}
                    <Button onClick={handleCancel}>关闭</Button>
                </div>
            </Form>
        </Modal>
    );
};
export default AddForm;
