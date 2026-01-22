import { defineStore } from 'pinia';
const useUserStore = defineStore('user', {
  unistorage: true,
  state: () => ({
    token: "",
    userInfo: {}
  }),
  actions: {
    setUserinfo(data) {
      this.userInfo = data
    },
    loginOut() {
      return new Promise(resolve => {
        this.token = ""
        resolve(true)
        this.userInfo = null
      })
    }
  }
})

export default useUserStore