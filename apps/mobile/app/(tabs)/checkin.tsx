import { StyleSheet } from "react-native";
import { Text, View } from "@/components/Themed";

export default function CheckInScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>运动打卡</Text>
      <Text style={styles.subtitle}>快拍打卡 / 一键完成（占位）</Text>
      <Text style={styles.hint}>3 秒内完成打卡</Text>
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
