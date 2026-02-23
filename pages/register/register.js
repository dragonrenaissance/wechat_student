Page({
  data: {
    name: '',          // 姓名
    studentId: '',     // 学号
    password: '',      // 密码
    confirmPwd: '',    // 确认密码
    loading: false,    // 注册加载状态
    baseUrl: 'http://47.98.59.106:8000' // 替换为你的后端IP
  },

  // 输入姓名
  inputName(e) {
    this.setData({
      name: e.detail.value.trim()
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

  // 输入确认密码
  inputConfirmPwd(e) {
    this.setData({
      confirmPwd: e.detail.value.trim()
    });
  },

  // 跳转到登录页
  toLogin() {
    wx.redirectTo({
      url: '/pages/login/login'
    });
  },

  // 注册核心逻辑
  async register() {
    const { name, studentId, password, confirmPwd, baseUrl } = this.data;
    this.setData({ loading: true });

    // 前端基础校验
    try {
      // 1. 密码一致性校验
      if (password !== confirmPwd) {
        wx.showToast({ title: '两次输入的密码不一致', icon: 'none' });
        this.setData({ loading: false });
        return;
      }

      // 2. 密码长度校验
      if (password.length < 6 || password.length > 20) {
        wx.showToast({ title: '密码长度需为6-20位', icon: 'none' });
        this.setData({ loading: false });
        return;
      }

      // 3. 调用后端注册接口
      const res = await new Promise((resolve, reject) => {
        wx.request({
          url: `${baseUrl}/student/register`,
          method: 'POST',
          data: {
            name: name,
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

      // 4. 处理注册结果
      if (res.data && res.data.success) {
        wx.showToast({
          title: '注册成功',
          icon: 'success',
          duration: 1500
        });

        // 5. 跳转登录页
        setTimeout(() => {
          wx.redirectTo({
            url: '/pages/login/login'
          });
        }, 1500);
      } else {
        wx.showToast({
          title: res.data?.message || '注册失败',
          icon: 'none'
        });
      }
    } catch (err) {
      wx.showToast({
        title: '网络错误，请重试',
        icon: 'none'
      });
      console.error('注册失败：', err);
    } finally {
      this.setData({ loading: false });
    }
  }
});