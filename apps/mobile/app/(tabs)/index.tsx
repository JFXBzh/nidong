import { StyleSheet } from "react-native";
import { Text, View } from "@/components/Themed";
import { MAX_ACTIVE_GOALS_MVP } from "@nidong/constants";

export default function HomeScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>你动啊！</Text>
      <Text style={styles.subtitle}>双人进度看板（占位）</Text>
      <Text style={styles.hint}>MVP 目标上限：{MAX_ACTIVE_GOALS_MVP} 个进行中</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
  },
  subtitle: {
    fontSize: 16,
    marginTop: 12,
    opacity: 0.7,
  },
  hint: {
    fontSize: 14,
    marginTop: 24,
    opacity: 0.5,
  },
});
