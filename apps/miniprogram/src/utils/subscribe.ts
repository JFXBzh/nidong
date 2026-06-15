/**
 * 订阅消息模板 ID — 运营申请后填入 .env 或 CI 环境变量
 * 对应 PRD §10.2.1 SM01–SM06
 */
export const SUBSCRIBE_TEMPLATE_IDS = {
  partnerCheckin: process.env.TARO_APP_TMPL_SM01 ?? "",
  newGoal: process.env.TARO_APP_TMPL_SM02 ?? "",
  companionLevelUp: process.env.TARO_APP_TMPL_SM03 ?? "",
  duoBonus: process.env.TARO_APP_TMPL_SM04 ?? "",
  missYou: process.env.TARO_APP_TMPL_SM05 ?? "",
  achievement: process.env.TARO_APP_TMPL_SM06 ?? "",
} as const;

export async function requestSubscribeMessages(): Promise<void> {
  const tmplIds = Object.values(SUBSCRIBE_TEMPLATE_IDS).filter(Boolean);
  if (tmplIds.length === 0) {
    const { default: Taro } = await import("@tarojs/taro");
    Taro.showToast({
      title: "请配置订阅消息模板 ID",
      icon: "none",
    });
    return;
  }

  const { default: Taro } = await import("@tarojs/taro");
  try {
    await Taro.requestSubscribeMessage({
      tmplIds,
      entityIds: tmplIds,
    });
    Taro.showToast({ title: "授权完成", icon: "success" });
  } catch (error) {
    console.warn("[nidong] subscribe message rejected", error);
  }
}
