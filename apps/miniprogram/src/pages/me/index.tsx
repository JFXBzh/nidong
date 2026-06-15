import { View, Text, Button } from "@tarojs/components";
import Taro from "@tarojs/taro";
import { requestSubscribeMessages } from "@/utils/subscribe";
import "./index.scss";

export default function MePage() {
  const handleLogin = () => {
    Taro.login({
      success: (res) => {
        if (res.code) {
          Taro.showToast({ title: "wx.login 成功", icon: "success" });
          console.log("[nidong] wx.login code", res.code);
        }
      },
    });
  };

  const handleSubscribe = async () => {
    await requestSubscribeMessages();
  };

  return (
    <View className="container">
      <Text className="title">我的</Text>
      <Text className="subtitle">个人资料 · 情侣空间 · 设置</Text>
      <View className="card actions">
        <Button className="btn primary" onClick={handleLogin}>
          微信登录（wx.login）
        </Button>
        <Button className="btn" onClick={handleSubscribe}>
          订阅消息授权
        </Button>
      </View>
    </View>
  );
}
