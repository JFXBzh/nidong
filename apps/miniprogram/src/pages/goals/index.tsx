import { View, Text } from "@tarojs/components";
import { SPORT_TYPES } from "@nidong/constants";
import "./index.scss";

export default function GoalsPage() {
  return (
    <View className="container">
      <Text className="title">目标</Text>
      <Text className="subtitle">为 TA 设目标 / 为自己设目标</Text>
      <View className="card">
        <Text className="hint">支持运动类型：</Text>
        {SPORT_TYPES.map((sport) => (
          <Text key={sport.code} className="hint">
            · {sport.label}
          </Text>
        ))}
      </View>
    </View>
  );
}
