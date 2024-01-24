import React, { useEffect } from 'react';
import styles from './loginStyle.less';
import { message } from 'antd';
import { history } from 'umi';
import { getUserIdByCode } from '@/services/User';
const APPID = 'dingfhvorjzyfb2rdpna';
const REDIRECT_URI = 'http://test.tw.tianbang.com/#/login';

export default function DingCode(props: any) {
  console.log(APPID, REDIRECT_URI);
  const getDingCodeUrl = () => {
    let URL = encodeURIComponent(
      `https://oapi.dingtalk.com/connect/oauth2/sns_authorize?appid=${APPID}&response_type=code&scope=snsapi_login&state=STATE&redirect_uri=${REDIRECT_URI}`,
    );
    var obj = window.DDLogin({
      id: 'login_container',
      goto: URL,
      style: 'border:none;background-color:transparent;',
      width: '100%',
      height: '300',
    });
    // 监听消息处理方法
    const handleMessage = (event) => {
      console.log(event, 'event');
      // 获取loginTempCode
      const loginTempCode = event.data;
      // 获取消息来源
      const origin = event.origin;
      // 拼接 url
      const url = `https://oapi.dingtalk.com/connect/oauth2/sns_authorize?appid=${APPID}&response_type=code&scope=snsapi_login&state=dinglogin&redirect_uri=${REDIRECT_URI}&loginTmpCode=${loginTempCode}`;
      // 如果来源为https://login.dingtalk.com，则在当前窗口打开回调链接
      if (origin === 'https://login.dingtalk.com') {
        window.open(encodeURI(url), '_parent');
      }
    };
    // 监听iframe的消息
    if (typeof window.addEventListener != 'undefined') {
      window.addEventListener('message', handleMessage, false);
    } else if (typeof window.attachEvent != 'undefined') {
      window.attachEvent('onmessage', handleMessage);
    }
    //query为地址栏路由后面的参数（
    const query = history.location.query;
    console.log(query, 'query');
    //手机钉钉扫码后 确认登录 成功后 网页地址栏会出现一个参数：state='dinglogin'
    if (query.state === 'dinglogin') {
      //同时出现参数code （因为我们需要拿到这个参数 传给后台来获取用户信息）判断后再进行下一步操作
      if (query.code || query['?code']) {
        let code = query.code ? query.code : query['?code'];
        //在这里调用接口 获取用户信息，拿到返回结果，判断是否需要调用自己的登录接口
        console.log(code, 'code');
        queryUserIdByCode(code);
      }
    }
  };
  const getDingCodeUrl2 = () => {
    const URL = encodeURIComponent(`https://login.dingtalk.com/oauth2/auth?
    redirect_uri=${REDIRECT_URI}&response_type=code&client_id=${APPID}&scope=openid&prompt=consent&state=PC `);

    window.DTFrameLogin(
      {
        id: 'login_container',
        width: '100%',
        height: '300',
      },
      {
        client_id: APPID,
        redirect_uri: encodeURIComponent(REDIRECT_URI),
        scope: 'openid',
        response_type: 'code',
        state: 'pc',
        prompt: 'consent',
      },
      (loginResult) => {
        const { redirectUrl, authCode, state } = loginResult;
        // 这里可以直接进行重定向
        window.location.href = redirectUrl;
        // 也可以在不跳转页面的情况下，使用code进行授权
        console.log(authCode, 'authCode');
      },
      (errorMsg) => {
        // 这里一般需要展示登录失败的具体原因
        console.log(errorMsg, 'errorMsg');
        // alert(`Login Error: ${errorMsg}`);
      },
    );
  };
  const queryUserIdByCode = (code: string | number) => {
    if (!code) return;
    getUserIdByCode({
      code,
    }).then((res: any) => {
      console.log(res, 'dddd');
    });
  };

  useEffect(() => {
    getDingCodeUrl2();
  }, []);
  return <div id="login_container" className={styles.dingCode}></div>;
}
