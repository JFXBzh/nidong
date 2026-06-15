import { View, Text } from "@tarojs/components";
import { getCompanionLevel, companionLevelsConfig } from "@nidong/game-rules";
import type { CompanionLevel } from "@nidong/game-rules";
import "./index.scss";

const DEMO_ENERGY = 150;
const levels = companionLevelsConfig.companion_levels as CompanionLevel[];

export default function CompanionPage() {
  const levelNum = getCompanionLevel(DEMO_ENERGY, levels);
  const levelRow = levels.find((row) => row.level === levelNum);
  const stageName =
    (levelRow as { stage_names?: { tree: string } })?.stage_names?.tree ?? "—";

  return (
    <View className="container">
      <Text className="title">养成</Text>
      <Text className="subtitle">我们的小树 · Lv{levelNum}</Text>
      <View className="card scene">
        <Text className="emoji">🌱</Text>
        <Text className="hint">累计能量：{DEMO_ENERGY}</Text>
        <Text className="hint">阶段：{stageName}</Text>
      </View>
    </View>
  );
}
