import { View, Text, Button } from "@tarojs/components";
import Taro from "@tarojs/taro";
import "./index.scss";

export default function CheckinPage() {
  const handleQuickCheckin = () => {
    Taro.showToast({ title: "一键打卡（待接入 API）", icon: "none" });
  };

  const handlePhotoCheckin = () => {
    Taro.chooseMedia({
      count: 1,
      mediaType: ["image"],
      sourceType: ["camera", "album"],
      success: () => {
        Taro.showToast({ title: "快拍打卡（待接入 API）", icon: "none" });
      },
    });
  };

  return (
    <View className="container">
      <Text className="title">打卡</Text>
      <Text className="subtitle">动一下，让 TA 看见</Text>
      <View className="card actions">
        <Button className="btn primary" onClick={handlePhotoCheckin}>
          快拍打卡
        </Button>
        <Button className="btn" onClick={handleQuickCheckin}>
          一键完成
        </Button>
      </View>
    </View>
  );
}
