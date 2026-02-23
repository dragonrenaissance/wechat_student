Page({
  data: {
    studentId: '',    // 学号
    password: '',     // 密码
    loading: false,   // 登录加载状态
    baseUrl: 'http://47.98.59.106:8000' // 替换为你的后端IP
  },
  toRegister() {
    wx.redirectTo({
      url: '/pages/register/register'
    });
  },
  // 输入学号
  inputStudentId(e) {
    this.setData({
      studentId: e.detail.value.trim()
    });
  },

  // 输入密码
  inputPassword(e) {
    this.setData({
      password: e.detail.value.trim()
    });
  },

  // 登录核心逻辑
  async login() {
    const { studentId, password, baseUrl } = this.data;
    this.setData({ loading: true });

    try {
      // 调用后端登录接口
      const res = await new Promise((resolve, reject) => {
        wx.request({
          url: `${baseUrl}/student/login`,
          method: 'POST',
          data: {
            student_id: studentId,
            password: password
          },
          header: {
            'content-type': 'application/json'
          },
          success: resolve,
          fail: reject
        });
      });

      // 处理登录结果
      if (res.data && res.data.success) {
        // 1. 存储登录状态（本地缓存）
        wx.setStorageSync('studentInfo', {
          studentId: studentId,
          token: res.data.token || 'test_token', // 后端返回的token（可选）
          loginTime: new Date().getTime()
        });
  
        // 2. 提示登录成功并跳转信息填写页
        wx.showToast({
          title: '登录成功',
          icon: 'success',
          duration: 1500
        });

        // 3. 跳转（redirectTo关闭登录页，避免返回）
        setTimeout(() => {
          wx.redirectTo({
            url: '/pages/index/index' // 替换为你的信息填写页路径
          });
        }, 1500);
      } else {
        wx.showToast({
          title: res.data?.message || '登录失败',
          icon: 'none'
        });
      }
    } catch (err) {
      wx.showToast({
        title: '网络错误，请重试',
        icon: 'none'
      });
      console.error('登录失败：', err);
    } finally {
      this.setData({ loading: false });
    }
  }
});