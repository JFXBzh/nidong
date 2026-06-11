import { StyleSheet } from "react-native";
import { Text, View } from "@/components/Themed";

export default function GrowthScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>养成</Text>
      <Text style={styles.subtitle}>合种小树 / 合养宠物（占位）</Text>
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
});
