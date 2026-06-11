import { StyleSheet } from "react-native";
import { Text, View } from "@/components/Themed";

export default function GoalsScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>目标</Text>
      <Text style={styles.subtitle}>为 TA 设目标 / 为自己设目标（占位）</Text>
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
