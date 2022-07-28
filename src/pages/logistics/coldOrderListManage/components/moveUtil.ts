/*
 * @fileTile: 
 * @Description: 
 * @Autor: zsf
 * @Date: 2022-07-25 14:33:23
 * @LastEditTime: 2022-07-27 09:51:01
 */
/**
 * @description: 
 * @param {any} record 操作的当前数据
 * @param {any} dataSource 数据源 list
 * @param {any} callBack 存储数据的方法
 * @return {*}
 * @author: zsf
 */
export const upDataList = (record: any, dataSource: any, callBack: any) => {
    const currentIndex = record.index
    let dataSourceCopy = dataSource;
    let index = null;
    dataSourceCopy.forEach((item: any, i) => {
        if (item.index === currentIndex) index = i;
    });
    if (index != null) {
        if (index === 0) {
            console.log('数据已置顶！');
        } else {
            let newCustomerData = [...dataSourceCopy];
            let downPoint = newCustomerData[index];
            let nowIndex = downPoint.index;
            // 索引调换
            downPoint.index = newCustomerData[index - 1].index;
            newCustomerData[index - 1].index = nowIndex;
            // 位置调换
            newCustomerData[index] = newCustomerData[index - 1];
            newCustomerData[index - 1] = downPoint;
            let new_data = newCustomerData.sort((a, b) => { return a.index - b.index })
            callBack(new_data,'orderDetailList')

        }
    }

}
// 下移
export const downDataList = (record: any, dataSource: any, callBack: any) => {
    const currentIndex = record.index
    let dataSourceCopy = dataSource;
    let index = null;
    dataSourceCopy.forEach((item: any, i) => {
        if (item.index === currentIndex) index = i;
    });
    if (index != null) {
        if (index === dataSourceCopy.length - 1) {
            console.log('数据置底')
        } else {
            let newCustomerData = [...dataSourceCopy];
            let downPoint = newCustomerData[index];
            let nowIndex = downPoint.index;
            // 索引调换
            downPoint.index = newCustomerData[index + 1].index;
            newCustomerData[index + 1].index = nowIndex;
            // 位置调换
            newCustomerData[index] = newCustomerData[index + 1];
            newCustomerData[index + 1] = downPoint;
            let new_data = newCustomerData.sort((a, b) => { return a.index - b.index })
            callBack(new_data,'orderDetailList')
        }
    }
}


// 置顶
export const topDataList = (record: any, dataSource: any, callBack: any) => {
    let newData = dataSource.map((item: any) => {
        if (record.index === item.index) {
            return {
                ...item,
                index: 0
            }
        } else {
            return {
                ...item,
                index: item.index + 1
            }
        }
    })
    let new_data = newData.sort((a, b) => { return a.index - b.index })
    callBack(new_data,'orderDetailList')
}
// 置底
export const bottomDataList = (record: any, dataSource: any, callBack: any) => {
    let newData = dataSource.map((item: any) => {
        if (record.index === item.index) {
            return {
                ...item,
                index: dataSource.length - 1
            }
        } else {
            return {
                ...item,
                index: item.index - 1
            }
        }
    })
    let new_data = newData.sort((a, b) => { return a.index - b.index })
    callBack(new_data,'orderDetailList')
}