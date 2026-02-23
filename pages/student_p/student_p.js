Page({
  data: {
    // 登录关联：存储当前登录学生的学号
    studentId: '',
    // 各类成果列表（初始默认1条）
    paperList: [{ date: '', images: [], title: '', journal: '' }],
    policyList: [{ date: '', images: [], title: '', adopt_unit: '' }],
    academicList: [{ date: '', typeIndex: 0, images: [], name: '' }],
    volunteerList: [{ date: '', images: [], project_name: '', hours: 0 }],
    awardList: [{ date: '', levelIndex: 0, images: [], name: '' }],
    // 下拉选择数据源
    participateTypes: ['参会', '报告发言', '墙报展示', '其他'],
    awardLevels: ['校级', '市级', '省级', '国家级', '国际级'],
    // 提交加载状态
    loading: false,
    // 后端地址（替换为你的局域网IP）
    baseUrl: 'http://47.98.59.106:8000'
  },

  // ========== 页面生命周期：加载时校验登录状态 + 读取学号 ==========
  onLoad(options) {
    // 1. 检查本地登录状态
    const studentInfo = wx.getStorageSync('studentInfo');
    if (!studentInfo || !studentInfo.studentId) {
      // 未登录，强制跳转到登录页
      wx.redirectTo({
        url: '/pages/login/login'
      });
      return;
    }

    // 2. 已登录：存储学号到页面数据，初始化页面
    this.setData({
      studentId: studentInfo.studentId,
      paperList: [{ date: '', images: [], title: '', journal: '' }],
      policyList: [{ date: '', images: [], title: '', adopt_unit: '' }],
      academicList: [{ date: '', typeIndex: 0, images: [], name: '' }],
      volunteerList: [{ date: '', images: [], project_name: '', hours: 0 }],
      awardList: [{ date: '', levelIndex: 0, images: [], name: '' }]
    });

    // 可选：显示当前登录学号（提示用户）
    wx.showToast({
      title: `欢迎 ${studentInfo.studentId}`,
      icon: 'none',
      duration: 1500
    });
  },

  // ========== 基础事件处理（输入/选择） ==========
  /**
   * 论文标题输入
   */
  inputPaperTitle(e) {
    const { index } = e.currentTarget.dataset;
    const paperList = [...this.data.paperList];
    paperList[index].title = e.detail.value;
    this.setData({ paperList });
  },

  /**
   * 论文期刊输入
   */
  inputPaperJournal(e) {
    const { index } = e.currentTarget.dataset;
    const paperList = [...this.data.paperList];
    paperList[index].journal = e.detail.value;
    this.setData({ paperList });
  },

  /**
   * 资政报告标题输入
   */
  inputPolicyTitle(e) {
    const { index } = e.currentTarget.dataset;
    const policyList = [...this.data.policyList];
    policyList[index].title = e.detail.value;
    this.setData({ policyList });
  },

  /**
   * 资政报告采纳单位输入
   */
  inputPolicyUnit(e) {
    const { index } = e.currentTarget.dataset;
    const policyList = [...this.data.policyList];
    policyList[index].adopt_unit = e.detail.value;
    this.setData({ policyList });
  },

  /**
   * 学术交流名称输入
   */
  inputAcademicName(e) {
    const { index } = e.currentTarget.dataset;
    const academicList = [...this.data.academicList];
    academicList[index].name = e.detail.value;
    this.setData({ academicList });
  },

  /**
   * 志愿服务项目名称输入
   */
  inputVolunteerName(e) {
    const { index } = e.currentTarget.dataset;
    const volunteerList = [...this.data.volunteerList];
    volunteerList[index].project_name = e.detail.value;
    this.setData({ volunteerList });
  },

  /**
   * 志愿服务时长输入（强制数字类型）
   */
  inputVolunteerHours(e) {
    const { index } = e.currentTarget.dataset;
    const volunteerList = [...this.data.volunteerList];
    volunteerList[index].hours = Number(e.detail.value) || 0;
    this.setData({ volunteerList });
  },

  /**
   * 奖项名称输入
   */
  inputAwardName(e) {
    const { index } = e.currentTarget.dataset;
    const awardList = [...this.data.awardList];
    awardList[index].name = e.detail.value;
    this.setData({ awardList });
  },

  /**
   * 日期选择（统一格式为 YYYY-MM-DD）
   */
  bindDateChange(e) {
    const { type, index } = e.currentTarget.dataset;
    const listKey = `${type}List`;
    const list = [...this.data[listKey]];
    list[index].date = e.detail.value;
    this.setData({ [listKey]: list });
  },

  /**
   * 学术交流类型选择
   */
  bindAcademicTypeChange(e) {
    const { index } = e.currentTarget.dataset;
    const academicList = [...this.data.academicList];
    academicList[index].typeIndex = e.detail.value;
    this.setData({ academicList });
  },

  /**
   * 奖项级别选择
   */
  bindAwardLevelChange(e) {
    const { index } = e.currentTarget.dataset;
    const awardList = [...this.data.awardList];
    awardList[index].levelIndex = e.detail.value;
    this.setData({ awardList });
  },

  // ========== 图片选择/删除/预览 ==========
  /**
   * 选择图片（限制最多3张）
   */
  chooseImage(e) {
    const { type, index } = e.currentTarget.dataset;
    const listKey = `${type}List`;
    const list = [...this.data[listKey]];
    const currentImages = list[index].images || [];

    if (currentImages.length >= 3) {
      wx.showToast({ title: '最多上传3张图片', icon: 'none' });
      return;
    }

    wx.chooseImage({
      count: 3 - currentImages.length,
      sizeType: ['original', 'compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        list[index].images = [...currentImages, ...res.tempFilePaths];
        this.setData({ [listKey]: list });
      }
    });
  },

  /**
   * 删除图片
   */
  deleteImage(e) {
    const { type, index, imgIndex } = e.currentTarget.dataset;
    const listKey = `${type}List`;
    const list = [...this.data[listKey]];
    list[index].images.splice(imgIndex, 1);
    this.setData({ [listKey]: list });
  },

  /**
   * 预览图片
   */
  previewImage(e) {
    const { urls, index } = e.currentTarget.dataset;
    wx.previewImage({
      current: urls[index],
      urls: urls
    });
  },

  // ========== 条目添加/删除 ==========
  /**
   * 添加成果条目（至少保留1条）
   */
  addItem(e) {
    const { type } = e.currentTarget.dataset;
    const listKey = `${type}List`;
    const list = [...this.data[listKey]];

    // 初始化新条目
    let newItem = { date: '', images: [] };
    if (type === 'paper') {
      newItem.title = '';
      newItem.journal = '';
    } else if (type === 'policy') {
      newItem.title = '';
      newItem.adopt_unit = '';
    } else if (type === 'academic') {
      newItem.typeIndex = 0;
      newItem.name = '';
    } else if (type === 'volunteer') {
      newItem.project_name = '';
      newItem.hours = 0;
    } else if (type === 'award') {
      newItem.levelIndex = 0;
      newItem.name = '';
    }

    list.push(newItem);
    this.setData({ [listKey]: list });
  },

  /**
   * 删除成果条目（至少保留1条）
   */
  deleteItem(e) {
    const { type } = e.currentTarget.dataset;
    const listKey = `${type}List`;
    const list = [...this.data[listKey]];

    if (list.length <= 1) {
      wx.showToast({ title: '至少保留1条记录', icon: 'none' });
      return;
    }

    list.pop(); // 删除最后一条
    this.setData({ [listKey]: list });
  },

  // ========== 图片上传核心逻辑 ==========
  /**
   * 上传所有图片到后端，返回上传后的路径
   */
  async uploadAllImages(allData) {
    const types = ['paper', 'policy', 'academic', 'volunteer', 'award'];
    const { baseUrl } = this.data;

    for (const type of types) {
      const list = allData[`${type}List`] || [];
      for (let i = 0; i < list.length; i++) {
        const item = list[i];
        const images = item.images || [];
        const uploadedUrls = [];

        // 逐个上传图片
        for (const img of images) {
          try {
            const res = await new Promise((resolve, reject) => {
              wx.uploadFile({
                url: `${baseUrl}/upload/image`,
                filePath: img,
                name: 'file',
                success: resolve,
                fail: reject
              });
            });

            const data = JSON.parse(res.data);
            if (data.success) {
              uploadedUrls.push(data.file_path);
            } else {
              wx.showToast({ title: '部分图片上传失败', icon: 'none' });
            }
          } catch (err) {
            wx.showToast({ title: `图片上传出错：${err.message}`, icon: 'none' });
            console.error('图片上传失败：', err);
          }
        }

        // 替换为后端返回的图片路径
        list[i].images = uploadedUrls;
      }
    }
    return allData;
  },

  // ========== 成果提交核心逻辑（关联学号） ==========
  async formSubmit() {
    try {
      this.setData({ loading: true });
      const { studentId, paperList, policyList, academicList, volunteerList, awardList, baseUrl } = this.data;

      // 1. 前置校验（含学号校验）
      let hasError = false;
      let errorMsg = '';
      
      if (!studentId) {
        errorMsg = '登录状态失效，请重新登录';
        hasError = true;
      } else if (!paperList[0].title.trim()) {
        errorMsg = '请填写论文标题';
        hasError = true;
      } else if (!policyList[0].title.trim()) {
        errorMsg = '请填写资政报告标题';
        hasError = true;
      } else if (!academicList[0].name.trim()) {
        errorMsg = '请填写学术交流名称';
        hasError = true;
      } else if (!volunteerList[0].project_name.trim()) {
        errorMsg = '请填写志愿服务项目名称';
        hasError = true;
      } else if (!awardList[0].name.trim()) {
        errorMsg = '请填写奖项名称';
        hasError = true;
      }

      if (hasError) {
        wx.showToast({ title: errorMsg, icon: 'none' });
        this.setData({ loading: false });
        return;
      }

      // 2. 组装待提交数据（含学号）
      const submitDataBase = {
        paperList,
        policyList,
        academicList,
        volunteerList,
        awardList
      };

      // 3. 上传所有图片，获取后端图片路径
      const submitDataWithImages = await this.uploadAllImages(submitDataBase);

      // 4. 最终提交数据：新增学号字段（核心）
      const finalSubmitData = {
        student_id: studentId, // 关联当前登录学生的学号
        ...submitDataWithImages
      };

      // 5. 提交到后端接口
      const submitRes = await new Promise((resolve, reject) => {
        wx.request({
          url: `${baseUrl}/submit/achievements`,
          method: 'POST',
          data: finalSubmitData,
          header: {
            'content-type': 'application/json'
          },
          success: resolve,
          fail: reject
        });
      });

      // 6. 处理提交结果
      if (submitRes.data && submitRes.data.success) {
        wx.showToast({
          title: '提交成功，等待审核',
          icon: 'success',
          duration: 2000
        });

        // 提交成功后重置表单
        this.setData({
          paperList: [{ date: '', images: [], title: '', journal: '' }],
          policyList: [{ date: '', images: [], title: '', adopt_unit: '' }],
          academicList: [{ date: '', typeIndex: 0, images: [], name: '' }],
          volunteerList: [{ date: '', images: [], project_name: '', hours: 0 }],
          awardList: [{ date: '', levelIndex: 0, images: [], name: '' }]
        });
      } else {
        wx.showToast({
          title: submitRes.data?.message || '提交失败，请重试',
          icon: 'none'
        });
      }
    } catch (err) {
      wx.showToast({
        title: `提交出错：${err.message}`,
        icon: 'none'
      });
      console.error('成果提交失败：', err);
    } finally {
      this.setData({ loading: false });
    }
  },

  // ========== 退出登录功能 ==========
  logout() {
    wx.showModal({
      title: '提示',
      content: '确定退出登录吗？',
      success: (res) => {
        if (res.confirm) {
          // 清除本地登录状态
          wx.removeStorageSync('studentInfo');
          // 跳转到登录页
          wx.redirectTo({
            url: '/pages/login/login'
          });
        }
      }
    });
  }
});