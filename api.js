// 数据层：有 Supabase 设置就用 Supabase，没有就用浏览器本地的演示数据。
(function () {
  const CFG = window.JAR_CONFIG || {};
  const DEMO =
    !CFG.SUPABASE_URL || !CFG.SUPABASE_ANON_KEY || /YOUR_/i.test(CFG.SUPABASE_URL);

  let sb = null;
  if (!DEMO && window.supabase) {
    sb = window.supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_ANON_KEY);
  }

  // ---------- 演示模式（localStorage） ----------
  const KEY = "jar_demo_notes_v1";
  function load() {
    try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch (e) { return []; }
  }
  function save(rows) {
    try { localStorage.setItem(KEY, JSON.stringify(rows)); } catch (e) {}
  }
  const ALPHA = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  function makeCode() {
    let s = "";
    const buf = new Uint8Array(10);
    crypto.getRandomValues(buf);
    buf.forEach((b) => (s += ALPHA[b % ALPHA.length]));
    return s;
  }
  function seedDemo() {
    if (load().length) return;
    const now = Date.now();
    save([
      {
        id: "demo1", code: "DEMO123456", nickname: "期末周的小熊", moods: ["焦虑"], wish: "any",
        content: "明天考试但是我一页都没看完……感觉自己好没用。",
        created_at: new Date(now - 86400000 * 2).toISOString(),
        reply: "嗅到了，一股浓浓的「明天考试」焦虑味。\n先别骂自己了，那个才最浪费时间。挑最可能考的三个点，今晚只看这三个，然后去睡觉。睡够了的脑子比多看两页有用。\n考完回来报个平安。",
        replier: "pink", replied_at: new Date(now - 86400000).toISOString(), is_public: true,
      },
      {
        id: "demo2", code: "DEMO654321", nickname: "", moods: ["孤单"], wish: "blue",
        content: "刚来新城市，周末一个人在宿舍，有点想家。",
        created_at: new Date(now - 3600000 * 5).toISOString(),
        reply: null, replier: null, replied_at: null, is_public: false,
      },
    ]);
  }
  if (DEMO) seedDemo();

  function pub(r) {
    return {
      nickname: r.nickname, content: r.content, moods: r.moods || [],
      created_at: r.created_at, reply: r.reply, replier: r.replier, replied_at: r.replied_at,
    };
  }
  function cleanCode(code) {
    return String(code || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  }

  async function rpc(name, args) {
    const { data, error } = await sb.rpc(name, args || {});
    if (error) throw error;
    return data;
  }

  const api = {
    DEMO,

    async submitNote({ nickname, content, moods, wish }) {
      if (DEMO) {
        const rows = load();
        const code = makeCode();
        rows.push({
          id: "d" + Date.now(), code, nickname: nickname || "", moods: moods || [], wish: wish || "any",
          content, created_at: new Date().toISOString(),
          reply: null, replier: null, replied_at: null, is_public: false,
        });
        save(rows);
        return code;
      }
      return rpc("submit_note", {
        p_nickname: nickname || "", p_content: content, p_moods: moods || [], p_wish: wish || "any",
      });
    },

    async getReply(code) {
      const c = cleanCode(code);
      if (!c) return null;
      if (DEMO) {
        const r = load().find((x) => x.code === c);
        return r ? pub(r) : null;
      }
      const data = await rpc("get_reply", { p_code: c });
      return Array.isArray(data) ? data[0] || null : data;
    },

    async getWall() {
      if (DEMO) {
        return load()
          .filter((r) => r.is_public && r.reply)
          .sort((a, b) => (b.replied_at || "").localeCompare(a.replied_at || ""))
          .map(pub);
      }
      return (await rpc("public_wall")) || [];
    },

    async jarCount() {
      if (DEMO) return load().length;
      return (await rpc("jar_count")) || 0;
    },

    // ---------- 社长后台 ----------
    async signIn(email, password) {
      if (DEMO) return { demo: true };
      const { data, error } = await sb.auth.signInWithPassword({ email, password });
      if (error) throw error;
      return data;
    },
    async signOut() {
      if (DEMO) return;
      await sb.auth.signOut();
    },
    async session() {
      if (DEMO) return null;
      const { data } = await sb.auth.getSession();
      return data.session;
    },
    async listNotes() {
      if (DEMO) {
        return load().sort((a, b) => b.created_at.localeCompare(a.created_at));
      }
      const { data, error } = await sb
        .from("notes")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(500);
      if (error) throw error;
      return data;
    },
    async saveReply(id, { reply, replier, is_public }) {
      const patch = {
        reply: reply || null,
        replier: reply ? replier : null,
        is_public: !!(reply && is_public),
        replied_at: reply ? new Date().toISOString() : null,
      };
      if (DEMO) {
        const rows = load();
        const r = rows.find((x) => x.id === id);
        if (r) Object.assign(r, patch);
        save(rows);
        return;
      }
      const { error } = await sb.from("notes").update(patch).eq("id", id);
      if (error) throw error;
    },
    async deleteNote(id) {
      if (DEMO) {
        save(load().filter((x) => x.id !== id));
        return;
      }
      const { error } = await sb.from("notes").delete().eq("id", id);
      if (error) throw error;
    },
  };

  window.JarAPI = api;
})();
