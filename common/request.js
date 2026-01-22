const errorCode  = {
  '401': '认证失败，无法访问系统资源',
  '403': '当前操作没有权限',
  '404': '访问资源不存在',
  'default': '系统未知错误，请反馈给管理员'
}

function axios(params) {
	let { method = "POST", url, data = {}, isLoading=true, encry = false, tipsTime = 2500 } = params;
	let Token = getApp().globalData.Token;
	let header = {
		'Content-Type': 'application/json;charset=utf-8'
	}
	if (!url) return uni.showToast({
		title: '请求地址无效，请联系管理员',
		icon: 'none'
	});
	if (isLoading) {
		uni.showLoading({
			title: '加载中...',
			mask: true
		})
	}
	if (!url.includes('http')) {
		url = url.substring(0, 1) == '/' ? url : ('/' + url)
		url = getApp().globalData.BaseUrl + url
	}
	let savedata = JSON.parse(JSON.stringify(data))
	if (!encry) savedata = {
		APPID: "",
		DATA: JSON.parse(JSON.stringify(data)),
		KEY: "",
		MODULEID: data.MODULEID || '',
		PAGEID: data.PAGEID || '',
		PARENTPAGE: data.PARENTPAGE || '',
		VERSION: ""
	}
	if (Token) header.Authorization = 'Bearer ' + Token
	return new Promise((resolve, reject) => {
		uni.request({
			url,
			method,
			data: savedata,
			header,
			success: (res) => {
				
				if (isLoading) {
					setTimeout(()=>{
						uni.hideLoading()
					},200)
				}
				
				let code = isNaN(res.data.STATUS * 1) ? 400 : res.data.STATUS * 1
				const msg = errorCode[code] || res.data.MESSAGE || errorCode['default']
				if (res.statusCode == 401) {
					uni.showToast({
						title: '权限已失效，请重新登录。',
						icon: 'none'
					})
					setTimeout(() => {
						uni.reLaunch({
							url: '/pages/login'
						})
					}, 1000)
					return;
				} else if (res.statusCode != 200) {
					uni.showToast({
						title: '请求失败：状态码=' + res.statusCode + '->错误原因=' + msg,
						icon: 'none',
						duration: 3000
					})
					return reject(res.statusCode);
				} else if (res.data.STATUS != '200') {
					uni.showToast({
						title: '请求失败：' + msg,
						icon: 'none',
						duration: tipsTime
					})
					reject(res.data);
					return;
				}
				resolve(res.data);
			},
			fail: (err) => {
				console.error('axios报错', err);
				uni.hideLoading()
				uni.showToast({
					title: '网络服务异常：' + err.errMsg,
					icon: 'none'
				})
				return reject(err);
			}
		})
	})
}

export default axios;