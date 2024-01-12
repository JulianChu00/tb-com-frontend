const location: any = window.location;
let NODE_ENV: string;
switch (location.hostname) {
    case "10.35.2.59":
        NODE_ENV = "dev";
        break;
    case "10.35.2.61":
        NODE_ENV = "test";
        break;
    case "tbwlmanage.tianbang.com":
        NODE_ENV = "prod";
        break;
    default:
        NODE_ENV = "localhost";
        break;
}
export default NODE_ENV;