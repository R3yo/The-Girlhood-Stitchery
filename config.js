// ===============================
//  少女织物社 · 情绪收集罐 — 设置
// ===============================
// 1) 在 Supabase 建好项目后，把下面两行换成你自己的（README 第 2 步）。
//    留空 = 演示模式：数据只存在你自己这台电脑的浏览器里，方便先预览。
// 2) anon key 是公开钥匙，可以放在网页里；千万不要放 service_role key！

window.JAR_CONFIG = {
  SUPABASE_URL: "https://jlzmbifartwrrfybvkwp.supabase.co",
  SUPABASE_ANON_KEY: "sb_publishable_KtqnsvBkK2ovctEkJ59FLA_jLsmNNv-",

  // 三位回信人：名字、颜色、签名都可以改
  CHARACTERS: {
    pink: {
      name: "粉发",
      role: "嗅探者",
      color: "#f4a7c8",
      deep: "#b8577f",
      emoji: "🩷",
      sign: "……哼，才不是特意回你的。",
    },
    blue: {
      name: "蓝发",
      role: "织造师",
      color: "#9fd3ea",
      deep: "#3d86a8",
      emoji: "🩵",
      sign: "我把它织成软软的东西啦～",
    },
    yellow: {
      name: "黄发",
      role: "梳理师",
      color: "#f3cf7a",
      deep: "#a8741c",
      emoji: "💛",
      sign: "乱掉的线，交给姐姐来理。",
    },
  },

  // 便签右上角的小方格（情绪标签）
  MOODS: ["难过", "焦虑", "烦躁", "迷茫", "孤单", "开心"],
};
