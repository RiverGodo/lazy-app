/**
 * url 接口地址，如果存在 http时则不拼接基地址，否则都会拼接基地址 
 * data 接口参数
 * method 请求方式  POST GET
 * isAes 是否使用加密包裹数据
 * isLoading 是否显示加载中
 * tipsTime 接口返回错误时，提示的时间
 * allRes  是否返回完整的接口数据 {"IsSuccess": true,"Message": "", "Result"：""} , 默认返回接口中的  Result
 * 杜财旺 2023-6-18 15:50   如果需要使用到后面的参数，前面参数不可缺省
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

export default function axios(url, data = {}, method = 'POST', isAes = true, isLoading = true, tipsTime = 3000,
	allRes = false) {
	// let Token = getApp().globalData.Token;
	let Token = null;
	try {
		Token = uni.getStorageSync('token_key');
	} catch (e) {
		console.error('未获取到token');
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

	// #ifdef H5
	url = '/eos-api/' + url
	// #endif
	// #ifndef H5
	if (!url.includes('http')) {
		url = url.substring(0, 1) == '/' ? url : ('/' + url)
		url = getApp().globalData.BaseURL + '/eos-api/' + url
	}
	// #endif
	
	// #ifdef APP-PLUS
	if (!url.includes('http')) {
		url = url.substring(0, 1) == '/' ? url : ('/' + url)
		url = getApp().globalData.BaseURL + '/eos-api' + url
	}
	// #endif
	
	// #ifndef H5
	if (!url.includes('http')) {
		url = url.substring(0, 1) == '/' ? url : ('/' + url)
		url = getApp().globalData.BaseURL + '/eos-api/' + url
	}
	// #endif

	// if (!url.includes('http')) {
	// 	url = url.substring(0, 1) == '/' ? url : ('/' + url)
	// 	url = getApp().globalData.BaseURL + '/eos-api' + url
	// }

	let savedata = JSON.parse(JSON.stringify(data)),
		newAesData = savedata,
		copyAesData = JSON.parse(JSON.stringify(AesData));
	if (isAes) {
		let activeMenuID = getApp().globalData.activeMenuID
		copyAesData.DATA = savedata
		newAesData = copyAesData
		newAesData.PAGEID = savedata.PAGEID ? savedata.PAGEID : (activeMenuID?.PAGEID || '')
		newAesData.PARENTPAGE = activeMenuID?.PARENTPAGE || ''
		newAesData.MODULEID = savedata.MODULEID ? savedata.MODULEID : (activeMenuID?.MODULEID || '')
	}
	newAesData.BILLFROM = '1'
	console.log('axios', url);
	return new Promise((resolve, reject) => {
		uni.request({
			url: url,
			method: method,
			data: newAesData,
			header: {
				Authorization: 'Bearer ' + Token
			},
			success: (res) => {
				// 延时取消加载中动画
				// console.log('走进封装的axios=', JSON.stringify(res));
				// console.log('走进封装的statusCode=', res.statusCode , res.data.SUCCESS , res.data.STATUS );
				// uni.hideLoading()
				if (isLoading) {
					setTimeout(()=>{
						uni.hideLoading()
					},200)
				}
				if (res.statusCode == 401) {
					uni.showToast({
						title: '权限已失效，请重新登录。',
						icon: 'none'
					})
					setTimeout(() => {
						uni.reLaunch({
							url: '/pages/index/login'
						})
					}, 1500)
					return;
				} else if (res.statusCode == 404) {
					uni.showToast({
						title: '请求失败：状态码' + res.statusCode + '->错误原因=' + res.data.error,
						icon: 'none',
						duration: 3000
					})
					return reject(404);
				} else if (res.statusCode != 200) {
					uni.showToast({
						// title: '请求失败：状态码=' + res.statusCode + '->错误原因=' + res.data.Message,
						title: '请求失败：网络异常请稍后重试～',
						icon: 'none',
						duration: 3000
					})
					return reject(res.statusCode);
				} else if (!res.data.SUCCESS) {
					let resData = res.data;

					if( resData.STATUS == 401){
						uni.showToast({
							title: '权限已失效，请重新登录。',
							icon: 'none'
						})
						setTimeout(() => {
							uni.reLaunch({
								url: '/pages/index/login?by=5'
							})
						}, 1500)
						return;
					}

					if (typeof resData == 'string') {
						uni.showModal({
							title: '提示',
							content: resData,
							showCancel: false,
							confirmText: '我知道了'
						})
						return
					}
					if (resData?.MESSAGE.length < 20) {
						uni.showToast({
							title: '请求失败：' + resData.MESSAGE,
							icon: 'none',
							duration: tipsTime
						})
					} else {
						uni.showModal({
							title: '提示',
							content: resData.MESSAGE.replace(/<br\/>/g, "\n"),
							showCancel: false,
							confirmText: '我知道了'
						})
					}
					reject(res.data);
					return;
				}
				if (!res.data.MESSAGE) res.data.MESSAGE = '';
				if (allRes) return resolve(res.data)
				// return resolve(res.data.Result)
				return resolve(res.data)
			},
			fail: (err) => {
				console.error('axios报错', err);
				uni.hideLoading()
				uni.showToast({
					title: '无法连接到服务器，请检查配置。' ,
					icon: 'none'
				})
				return reject(err);
			}
		})
	})
}