/**
 * 下载二进制流文件
 * @author wangjun 2024-02-29
 * @param {String} url 接口地址
 * @param {{}} [data={}] 接口参数
 * @param {string} [method='POST'] 接口请求方式
 * @param {boolean} [isOpenFile=false] 是否打开文件
 */

const AesData = {
  "APPID": "",
  "DATA": null,
  "KEY": "",
  "MODULEID": "",
  "PAGEID": "",
  "PARENTPAGE": "",
  "VERSION": ""
}

function downfile({ url, data = {}, method = 'POST', isOpenFile = false }) {
  uni.showLoading({
    title: '加载中',
  })
  let Token = null;
  try {
    Token = uni.getStorageSync('token_key');
  } catch (e) {
    console.error('未获取到token');
  }
  if (!url) return uni.showToast({
    title: '请求地址无效',
    icon: 'none'
  });
  // #ifdef H5
  url = '/eos-api/' + url
  // #endif
  // #ifndef H5
  if (!url.includes('http')) {
    url = url.substring(0, 1) == '/' ? url : ('/' + url)
    url = getApp().globalData.BaseURL + '/eos-api' + url
  }
  // #endif

  let savedata = JSON.parse(JSON.stringify(data)),
    newAesData = AesData;
  newAesData.BILLFROM = '1'
  // newAesData.PAGEID = savedata.PAGEID ? savedata.PAGEID : (activeMenuID?.PAGEID || '')
  // newAesData.PARENTPAGE = activeMenuID?.PARENTPAGE || ''
  // newAesData.MODULEID = savedata.MODULEID ? savedata.MODULEID : (activeMenuID?.MODULEID || '')
  newAesData.DATA = savedata
  uni.request({
    url: url,
    method: method,
    data: newAesData,
    // responseType: 'arraybuffer',
    header: {
      Authorization: 'Bearer ' + Token
    },
    success: res => {
      console.log("🚀 ~ downfile ~ res:", res)
      if (res.statusCode === 200) {
        const path = decodeURIComponent(res.header['Content-disposition'].split(';')[1].split("=")[1]) || `/${new Date().getTime()}.xls`;
        writeFile(res.data, path).then(file => {
          let { fullPath } = file
          console.log("💿 下载路径:", fullPath)
          uni.showToast({
            title: '下载成功,路径：' + fullPath,
            icon: 'none',
          })
        })
      }
    },
    fail: err => { },
    complete: () => {
      uni.hideLoading()
    }
  })
}

function writeFile(data, path) {
  // #ifdef APP-PLUS
  return new Promise((resolve, reject) => {
    const newPath = `${plus.io.convertLocalFileSystemURL("_downloads/")}${path}`
    plus.io.requestFileSystem(plus.io.PUBLIC_DOWNLOADS, fs => { //请求文件系统
      fs.root.getFile(newPath, {
        create: true
      }, fileEntry => {
        fileEntry.file(file => {
          fileEntry.createWriter(writer => {
            console.log(fs.root.toURL(), '路径111')
            plus.nativeUI.showWaiting("正在保存信息");
            writer.seek(0); // 文件写入字符位置
            writer.write(data);
            writer.onerror = function () {
              console.error("4写入文件失败", writer.error.message);
              plus.nativeUI.closeWaiting();
              plus.nativeUI.toast("保存文件失败,请重新操作");
              return;
            };
            writer.onsuccess = function () { //填写文件成功
              plus.nativeUI.closeWaiting();
              plus.nativeUI.toast("保存成功");
              resolve(file);
            };
          })
        })
      }, error => {
        console.error("2获取文件失败", error);
        plus.nativeUI.toast("保存文件失败,请重新操作");
        return;
      })
    }, e => {
      console.error("1请求文件系统失败", e.message);
      plus.nativeUI.toast("请求系统失败,请重新操作");
      return;
    })
  })
  // #endif
}

export default downfile