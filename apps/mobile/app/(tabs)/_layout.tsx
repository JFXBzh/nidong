import { Tabs } from "expo-router";

import Colors from "@/constants/Colors";
import { useColorScheme } from "@/components/useColorScheme";
import { useClientOnlyValue } from "@/components/useClientOnlyValue";

export default function TabLayout() {
  const colorScheme = useColorScheme();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors[colorScheme ?? "light"].tint,
        headerShown: useClientOnlyValue(false, true),
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "首页",
          tabBarLabel: "首页",
        }}
      />
      <Tabs.Screen
        name="goals"
        options={{
          title: "目标",
          tabBarLabel: "目标",
        }}
      />
      <Tabs.Screen
        name="checkin"
        options={{
          title: "打卡",
          tabBarLabel: "打卡",
        }}
      />
      <Tabs.Screen
        name="growth"
        options={{
          title: "养成",
          tabBarLabel: "养成",
        }}
      />
      <Tabs.Screen
        name="me"
        options={{
          title: "我的",
          tabBarLabel: "我的",
        }}
      />
    </Tabs>
  );
}
