/*
 * @fileTile: 
 * @Description: 
 * @Autor: zsf
 * @Date: 2022-07-25 14:33:23
 * @LastEditTime: 2022-07-25 14:35:08
 */
export  const upDataList = (record: any,dataSource:any,callBack:any) => {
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
            callBack(new_data)

        }
    }

}