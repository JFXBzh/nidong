export default defineAppConfig({
  pages: [
    "pages/home/index",
    "pages/goals/index",
    "pages/checkin/index",
    "pages/companion/index",
    "pages/me/index",
  ],
  window: {
    backgroundTextStyle: "light",
    navigationBarBackgroundColor: "#FF6B6B",
    navigationBarTitleText: "你动啊！",
    navigationBarTextStyle: "white",
    backgroundColor: "#FFF8F5",
  },
  tabBar: {
    color: "#999999",
    selectedColor: "#FF6B6B",
    backgroundColor: "#ffffff",
    borderStyle: "black",
    list: [
      {
        pagePath: "pages/home/index",
        text: "首页",
      },
      {
        pagePath: "pages/goals/index",
        text: "目标",
      },
      {
        pagePath: "pages/checkin/index",
        text: "打卡",
      },
      {
        pagePath: "pages/companion/index",
        text: "养成",
      },
      {
        pagePath: "pages/me/index",
        text: "我的",
      },
    ],
  },
});
