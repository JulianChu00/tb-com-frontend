const location: any = window.location;
let NODE_ENV: string;
switch (location.hostname) {
  case 'test.tw.tianbang.com':
    NODE_ENV = 'dev';
    break;
  case 'uat.tw.tianbang.com':
    NODE_ENV = 'test';
    break;
  case 'tbwlmanage.tianbang.com':
    NODE_ENV = 'prod';
    break;
  default:
    NODE_ENV = 'localhost';
    break;
}
export default NODE_ENV;
