Page({
  /**
   * 页面的初始数据
   */
  data: {
    isLoading: true,      // 加载状态
    isLogin: false,       // 是否登录
    studentName: '',      // 学生姓名（后端返回）
    studentId: '',        // 学号（缓存/后端返回）
    errorStatus: false,   // 是否有错误
    errorMsg: '',         // 错误提示
    errorDetail: ''       // 错误详情
  },

  // 后端接口地址（替换为你的实际接口地址）
  apiConfig: {
    baseUrl: 'http://47.98.59.106:8000', // 后端域名/IP
    getUserInfoUrl: '/api/student/info' // 获取学生信息接口
  },

  // Token过期时间（可选，单位：毫秒，示例：2小时）
  TOKEN_EXPIRE_TIME: 7200000,

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    // 页面加载时检查登录态并请求用户信息
    this.checkLoginStatus();
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    // 页面返回时重新加载信息
    this.setData({ isLoading: true });
    this.checkLoginStatus();
  },

  /**
   * 检查登录状态（适配 studentInfo 缓存格式）
   */
  checkLoginStatus() {
    try {
      // 1. 读取完整的 studentInfo 缓存（你的格式）
      const studentInfo = wx.getStorageSync('studentInfo');
      
      // 2. 校验缓存是否有效
      if (!studentInfo || typeof studentInfo !== 'object') {
        // 缓存不存在/格式错误，视为未登录
        this.setData({
          isLoading: false,
          isLogin: false,
          errorStatus: false
        });
        return;
      }

      // 3. 提取缓存中的关键字段
      const { token, studentId, loginTime } = studentInfo;
      
      // 4. 校验核心字段（token + studentId 必须存在）
      if (!token || !studentId) {
        this.setData({
          isLoading: false,
          isLogin: false,
          errorStatus: true,
          errorMsg: '登录信息不完整',
          errorDetail: '缺少token或学号信息'
        });
        return;
      }

      // 5. 可选：校验token是否过期（根据loginTime）
      if (loginTime) {
        const now = new Date().getTime();
        if (now - loginTime > this.TOKEN_EXPIRE_TIME) {
          // token过期，清除缓存并提示重新登录
          wx.removeStorageSync('studentInfo');
          this.setData({
            isLoading: false,
            isLogin: false,
            errorStatus: true,
            errorMsg: '登录已过期',
            errorDetail: '请重新登录'
          });
          return;
        }
      }

      // 6. 缓存有效，请求后端获取学生姓名（核心）
      this.getStudentInfo(token, studentId);

    } catch (err) {
      // 读取缓存异常
      this.setData({
        isLoading: false,
        isLogin: false,
        errorStatus: true,
        errorMsg: '登录信息读取失败',
        errorDetail: err.message
      });
      console.error('检查登录状态异常：', err);
    }
  },

  /**
   * 从后端获取学生姓名（学号已从缓存获取，仅补全姓名）
   * @param {string} token - 缓存中的token
   * @param {string} studentId - 缓存中的学号
   */
  getStudentInfo(token, studentId) {
    const { baseUrl, getUserInfoUrl } = this.apiConfig;

    wx.request({
      url: `${baseUrl}${getUserInfoUrl}`,
      method: 'GET',
      header: {
        'Authorization': `Bearer ${token}`, // 携带token认证
        'content-type': 'application/json',
        'studentId': studentId // 可选：后端需要学号时传递
      },
      success: (res) => {
        this.setData({ isLoading: false });
        
        // 接口请求成功
        if (res.statusCode === 200 && res.data.code === 200) {
          const { studentName } = res.data.data;
          
          // 校验返回的姓名
          if (studentName) {
            this.setData({
              isLogin: true,
              studentName: studentName, // 后端返回的姓名
              studentId: studentId,     // 缓存中的学号
              errorStatus: false
            });
          } else {
            // 姓名为空
            this.setData({
              isLogin: false,
              errorStatus: true,
              errorMsg: '获取学生姓名失败',
              errorDetail: '后端未返回学生姓名'
            });
          }
        } else {
          // 接口返回错误
          this.setData({
            isLogin: false,
            errorStatus: true,
            errorMsg: res.data.message || '获取信息失败',
            errorDetail: `错误码：${res.data.code || res.statusCode}`
          });
        }
      },
      fail: (err) => {
        // 接口请求失败（网络异常等）
        this.setData({
          isLoading: false,
          isLogin: false,
          errorStatus: true,
          errorMsg: '网络异常，无法连接服务器',
          errorDetail: err.errMsg
        });
        console.error('获取学生信息失败：', err);
      }
    });
  },

  /**
   * 跳转到学生成果提交页面
   */
  gotoStudentP() {
    // 校验登录状态
    if (!this.data.isLogin) {
      wx.showToast({
        title: '请先登录',
        icon: 'none',
        duration: 2000
      });
      this.gotoLogin();
      return;
    }

    // 跳转到 student_p 页面（携带学号参数）
    wx.navigateTo({
      url: `/pages/student_p/student_p?studentId=${this.data.studentId}`
    });
  },

  /**
   * 跳转到登录页面
   */
  gotoLogin() {
    // 跳转前清除无效缓存（可选）
    const studentInfo = wx.getStorageSync('studentInfo');
    if (studentInfo && (!studentInfo.token || !studentInfo.studentId)) {
      wx.removeStorageSync('studentInfo');
    }

    wx.redirectTo({
      url: '/pages/login/login' // 替换为你的实际登录页路径
    });
  }
});