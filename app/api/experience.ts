import { DatabaseSync } from "node:sqlite";
import { randomUUID } from "node:crypto";
import { defaults, metrics, actions, symbols, types } from "../game";
import { eligible, latest, fresh } from "../progress";
export function experience(
  db: DatabaseSync,
  uid: string,
  admin: boolean,
  p: any,
  today: string,
  school: any,
  passed: boolean,
) {
  const all = (sql: string, ...v: any[]): any[] => db.prepare(sql).all(...v);
  const run = (sql: string, ...v: any[]) => db.prepare(sql).run(...v);
  db.exec(`CREATE TABLE IF NOT EXISTS xp(uid TEXT,kind TEXT,source TEXT,label TEXT,amount INTEGER,day TEXT,actor TEXT,PRIMARY KEY(uid,kind,source));
 CREATE TABLE IF NOT EXISTS game_settings(id INTEGER PRIMARY KEY,data TEXT);
 CREATE TABLE IF NOT EXISTS earned(uid TEXT,badge TEXT,day TEXT,PRIMARY KEY(uid,badge));
 CREATE TABLE IF NOT EXISTS level_seen(uid TEXT PRIMARY KEY,threshold INTEGER)`);
  const cfg = JSON.parse(
    all("select data from game_settings")[0]?.data || JSON.stringify(defaults),
  );
  const history = (id: string) =>
    all(
      "select rowid as id,kind,source,label,amount,day from xp where uid=? order by day desc,rowid desc",
      id,
    );
  const sum = (rows: any[]) => rows.reduce((a, x) => a + x.amount, 0);
  const level = (value: number) =>
    cfg.levels.filter((l: any) => value >= l.min).at(-1);
  const classes = all("select * from lessons order by pos,id").map((r) => ({
    ...JSON.parse(r.data),
    ...r,
  }));
  const courses = all("select * from courses");
  function sync(id: string) {
    const s =
      JSON.parse(
        all("select state from projects where uid=?", id)[0]?.state || "null",
      ) || fresh();
    const event = (kind: string, source: string, label: string, date: string) =>
      run(
        "insert or ignore into xp values(?,?,?,?,?,?,NULL)",
        id,
        kind,
        source,
        label,
        cfg.rates[kind],
        date,
      );
    const done = all("select * from done where uid=?", id);
    const dates = new Map(done.map((x) => [x.lid, x.date]));
    if (id === uid && passed && p.action === "check")
      event(
        "quiz",
        "l" + p.id,
        classes.find((x) => x.id === p.id).title,
        today,
      );
    for (const x of done) {
      const label =
        classes.find((l) => l.id === x.lid)?.title || "Lección " + x.lid;
      for (const kind of ["lesson", "practice", "quiz"])
        event(kind, "l" + x.lid, label, x.date);
    }
    for (const c of courses) {
      const list = classes.filter((l) => l.cid === c.id && l.published);
      if (!list.length) continue;
      const finish = (items: any[]) =>
        items.every((l) => dates.has(l.id)) &&
        items
          .map((l) => dates.get(l.id))
          .sort()
          .at(-1);
      for (const name of new Set(list.map((l) => l.module))) {
        const day = finish(list.filter((l) => l.module === name));
        if (day) event("module", JSON.stringify([c.id, name]), name, day);
      }
      const day = finish(list);
      if (day) event("course", "c" + c.id, c.title, day);
    }
    s.dates.forEach((day: string, i: number) => {
      for (const kind of ["lesson", "practice"])
        event(kind, "2027:" + i, school.config.lessons[i].title, day);
      if (i % 5 === 4)
        event(
          "module",
          "2027:" + Math.floor(i / 5),
          school.config.modules[Math.floor(i / 5)].title,
          day,
        );
    });
    let last = s.dates.at(-1);
    let approved = 0;
    school.config.modules.forEach((m: any, i: number) => {
      const h = latest(s, i);
      if (h?.status === "Aprobada") {
        approved++;
        event("approval", "2027:" + i, h.rubric.mission, h.reviewed);
        if (h.reviewed > last) last = h.reviewed;
      }
    });
    if (eligible(s)) event("course", "2027", school.config.title, last);
    const days = [
      ...new Set(
        all(
          "select day from xp where uid=? and kind in ('lesson','practice','quiz')",
          id,
        ).map((r) => r.day),
      ),
    ].sort();
    let streak = 0,
      best = 0,
      prev = 0;
    for (const day of days) {
      const t = Date.parse(day);
      streak = t - prev === 86400000 ? streak + 1 : 1;
      prev = t;
      best = Math.max(best, streak);
      if (streak % 7 === 0)
        event("week", day, "Racha de " + streak + " días", day);
    }
    if (Date.parse(today) - prev > 86400000) streak = 0;
    const rows = history(id);
    const counts: Record<string, number> = {
      streak: best,
      missions: Number(approved === 6),
    };
    for (const r of rows) counts[r.kind] = (counts[r.kind] || 0) + 1;
    for (const b of cfg.badges)
      if ((counts[b.metric] || 0) >= b.goal)
        run("insert or ignore into earned values(?,?,?)", id, b.id, today);
    return { rows, counts, streak, xp: sum(rows) };
  }
  const check = (v: any) => {
    if (!v) throw Error("Revisa la configuración o los permisos.");
  };
  const valid = (n: any, max = 1000000) =>
    Number.isSafeInteger(n) && n >= 0 && n <= max;
  const string = (s: any, len = 100) =>
    typeof s === "string" && !!s.trim() && s.length <= len;
  const users = admin
    ? all("select id,name from users where email is not null")
    : [];
  db.exec("begin immediate");
  try {
    if (p.action === "manageXP") {
      check(admin);
      const x = p.item;
      if (p.kind === "rates") {
        // Consolidar actividad histórica antes de aplicar importes nuevos.
        for (const user of users) sync(user.id);
        for (const k of Object.keys(actions)) {
          check(valid(x[k], 10000));
          cfg.rates[k] = x[k];
        }
      } else if (p.kind === "adjust") {
        check(
          users.some((u) => u.id === x.uid) &&
            string(x.reason, 300) &&
            Number.isInteger(x.amount) &&
            x.amount !== 0 &&
            Math.abs(x.amount) <= 10000 &&
            string(x.key),
        );
        const balance = sync(x.uid).xp;
        check(balance + x.amount >= 0);
        run(
          "insert or ignore into xp values(?,'adjust',?,?,?,?,?)",
          x.uid,
          x.key,
          x.reason,
          x.amount,
          today,
          uid,
        );
      } else {
        check(
          ["levels", "badges", "rewards"].includes(p.kind) && string(x.name),
        );
        const group = cfg[p.kind],
          old = group.find((v: any) => v.id === x.id);
        check(!x.id || old);
        const value: any = { id: old?.id || randomUUID(), name: x.name.trim() };
        if (p.kind === "rewards") {
          check(
            cfg.levels.some((l: any) => l.id === x.level) &&
              types.includes(x.type) &&
              string(x.content, 20000),
          );
          Object.assign(value, {
            level: x.level,
            type: x.type,
            content: x.content,
            published: x.published === true,
          });
        } else {
          check(valid(x.icon, symbols.length - 1));
          value.icon = x.icon;
          if (p.kind === "levels") {
            check(
              valid(x.min) &&
                (!old || old.min !== 0 || x.min === 0) &&
                !group.some(
                  (l: any) =>
                    l !== old && (l.min === x.min || l.name === value.name),
                ),
            );
            value.min = x.min;
          } else {
            check(
              Object.hasOwn(metrics, x.metric) && valid(x.goal) && x.goal > 0,
            );
            Object.assign(value, { metric: x.metric, goal: x.goal });
          }
        }
        if (old) Object.assign(old, value);
        else group.push(value);
        cfg.levels.sort((a: any, b: any) => a.min - b.min);
      }
      run(
        "insert or replace into game_settings values(1,?)",
        JSON.stringify(cfg),
      );
    }
    if (admin && p.action === "grade27") sync(p.uid);
    const data = sync(uid);
    const current = level(data.xp);
    const seen = all("select threshold from level_seen where uid=?", uid)[0];
    const celebrate = current.min > (seen?.threshold || 0);
    run("insert or replace into level_seen values(?,?)", uid, current.min);
    const earned = all("select * from earned where uid=?", uid);
    const rewards = cfg.rewards
      .filter((r: any) => r.published)
      .map(({ content, ...r }: any) => {
        const required = cfg.levels.find((l: any) => l.id === r.level);
        return { ...r, required, available: required.min <= data.xp };
      });
    let benefit;
    if (p.action === "getBenefit") {
      const reward = rewards.find((r: any) => r.id === p.id);
      check(reward?.available);
      benefit = cfg.rewards.find((r: any) => r.id === p.id).content;
    }
    const result = {
      ...data,
      earned,
      current,
      next: cfg.levels.find((l: any) => l.min > data.xp),
      levels: cfg.levels,
      rates: cfg.rates,
      badges: cfg.badges,
      rewards,
      benefit,
      celebrate,
      management: admin
        ? {
            config: cfg,
            users: users.map((u) => ({ ...u, rows: history(u.id) })),
          }
        : undefined,
    };
    db.exec("commit");
    return result;
  } catch (e) {
    db.exec("rollback");
    throw e;
  }
}
