/*
 * @Description:
 * @Autor: zsf
 * @Date: 2022-01-14 14:40:31
 * @LastEditTime: 2022-01-20 10:05:23
 */

import React from 'react'
import { Form, Input, Button, Select, message } from 'antd';
// import {apiPost} from '../../sever/axiosFn'
import styles from './loginStyle.less'
const { Option } = Select
const Register = (props: any) => {
    const onFinish = (values: any) => {
        let url = '/register/add';
        // apiPost(url,values).then((res)=>{
        //     props.setLoginType('login')
        //     message.success('注册成功，去登录')

        // })
    };

    const onFinishFailed = (errorInfo: any) => {
        // console.log('Failed:', errorInfo);
    };

    //   校验工号
    const checkUserCode = (rule, value, callback) => {
        let regExp = /^[0-9]{8}$/
        if (regExp.test(value)) {
            callback()
        } else {
            callback("工号为8位数字！")
        }
    }
    // 校验手机号
    const checkPhoneNumber = (rule, value, callback) => {
        let regExp = /^1(3|4|5|6|7|8|9)\d{9}$/
        if (regExp.test(value)) {
            callback()
        } else {
            callback("请输入正确手机号！")
        }
    }

    return (
        <div className={styles.loginContent}>
            <Form
                name="basic"
                labelCol={{
                    span: 6,
                }}
                wrapperCol={{
                    span: 16,
                }}
                className={styles.loginForm}

                onFinish={onFinish}
                onFinishFailed={onFinishFailed}
                autoComplete="off"
                initialValues={{
                    'notificationType': 0,

                }}
            >
                <Form.Item
                    label="工号"
                    name="employeeNo"
                    rules={[
                        {
                            // required: true,
                            validator: checkUserCode
                        },
                    ]}
                >
                    <Input />
                </Form.Item>
                <Form.Item
                    label="手机号"
                    name="phone"
                    rules={[
                        {
                            required: true,
                            validator: checkPhoneNumber

                        },
                    ]}
                >
                    <Input />
                </Form.Item>
                <Form.Item
                    label="用户名"
                    name="name"
                >
                    <Input />
                </Form.Item>
                <Form.Item
                    label="推送方式"
                    name="notificationType"
                    className={styles.loginLastRow}

                >
                    <Select  >
                        <Option value={0} key={0}>钉钉</Option>
                        {/* <Option value='2' key='2'>短信</Option> */}
                    </Select>
                </Form.Item>
                {/* <Form.Item
                    label="密码"
                    name="password"
                    rules={[
                        {
                            required: true,
                            message: 'Please input your password!',
                        },
                    ]}
                >
                    <Input.Password />
                </Form.Item> */}
                <Form.Item
                    wrapperCol={{
                        offset: 6,
                        span: 16,
                    }}
                    className={styles.loginText}
                >
                    <span onClick={() => { props.setLoginType('login') }}>已有账号？去登录</span>
                </Form.Item>
                <Form.Item
                    wrapperCol={{
                        offset: 6,
                        span: 16,
                    }}
                >
                    <Button type="primary" htmlType="submit" className={styles.loginFormButton}>
                        注册
                    </Button>
                </Form.Item>
            </Form>
        </div>
    );
};
export default Register
