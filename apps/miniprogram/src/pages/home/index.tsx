import { View, Text } from "@tarojs/components";
import { MAX_ACTIVE_GOALS_MVP } from "@nidong/constants";
import "./index.scss";

export default function HomePage() {
  return (
    <View className="container">
      <Text className="title">你动啊！</Text>
      <Text className="subtitle">双人进度看板（占位）</Text>
      <View className="card">
        <Text className="hint">MVP 目标上限：{MAX_ACTIVE_GOALS_MVP} 个进行中</Text>
        <Text className="hint">养成物摘要卡片 · 今日状态 · 最近动态</Text>
      </View>
    </View>
  );
}
