import {
  Search,
  Compass,
  Pencil,
  Target,
  Lightbulb,
  Rocket,
  Medal,
  Zap,
  Star,
  LockKeyhole,
  Gift,
  X,
} from "lucide-react";
import { useState } from "react";
import { actions, metrics, symbols, types } from "./game";
function Emblem({ i }: { i: number }) {
  const Icon = [
    Search,
    Compass,
    Pencil,
    Target,
    Lightbulb,
    Rocket,
    Medal,
    Zap,
    Star,
  ][i];
  return (
    <span
      className="emblem"
      style={{
        background: [
          "#7350db",
          "#117960",
          "#ad5910",
          "#3060ab",
          "#aa4086",
          "#522694",
          "#866229",
          "#b54629",
          "#4b56aa",
        ][i],
      }}
    >
      <Icon />
    </span>
  );
}
export function Rank({ g }: any) {
  const { current: l, next: n, xp } = g;
  return (
    <div className="rank">
      <div className="between">
        <strong>
          <Emblem i={l.icon} />
          {l.name}
        </strong>
        <b>{xp} XP</b>
      </div>
      <div className="track">
        <div
          style={{
            width: (n ? (100 * (xp - l.min)) / (n.min - l.min) : 100) + "%",
          }}
        />
      </div>
      <p>
        {n
          ? n.min - xp + " XP para llegar a " + n.name
          : "Nivel máximo alcanzado"}
      </p>
    </div>
  );
}
function History({ rows }: any) {
  return (
    <details>
      <summary>Historial de XP · {rows.length} movimientos</summary>
      {rows.map((r: any) => (
        <div className="record" key={r.id}>
          <div>
            <b>{actions[r.kind] || "Corrección manual"}</b>
            <br />
            {r.label}
            <br />
            <small>{r.day}</small>
          </div>
          <strong>
            {r.amount > 0 ? "+" : ""}
            {r.amount} XP
          </strong>
        </div>
      ))}
    </details>
  );
}
export function Profile({ d, api, only, jump }: any) {
  const g = d.game;
  const [opened, open] = useState("");
  if (!g)
    return (
      <section className="panel bounded">
        <h2>{only ? "Recompensas" : "Mi perfil"}</h2>
        <p>
          Los puntos, las insignias y las recompensas requieren una cuenta en el
          servidor de aprendizaje. La demo no otorga XP.
        </p>
        {!d.local && (
          <button className="primary" onClick={() => jump("Acceder")}>
            Iniciar sesión
          </button>
        )}
      </section>
    );
  const badges = g.badges.map((b: any) => ({
    ...b,
    unlocked: g.earned.some((a: any) => a.badge === b.id),
  }));
  const courses = g.rows.filter((r: any) => r.kind === "course");
  const active = g.rewards.find((r: any) => r.id === opened);
  const rewards = (
    <section className="panel">
      <h2>
        Recompensas · {g.rewards.filter((r: any) => r.available).length}{" "}
        disponibles
      </h2>
      <p>
        Accede a los beneficios de tu nivel y de los anteriores sin gastar XP.
      </p>
      {!g.rewards.length && <b>Aún no se han publicado beneficios.</b>}
      {g.rewards.map((r: any) => (
        <div className="record" key={r.id}>
          <div>
            <small>
              {r.type} · {r.required.name}
            </small>
            <h3>{r.name}</h3>
          </div>
          {r.available ? (
            <button
              className="link"
              onClick={async () => {
                const value = await api("getBenefit", { id: r.id });
                if (value?.game?.benefit) open(r.id);
              }}
            >
              <Gift />
              Abrir
            </button>
          ) : (
            <span>
              <LockKeyhole size={15} /> Faltan {r.required.min - g.xp} XP
            </span>
          )}
        </div>
      ))}
      {active && g.benefit && (
        <div className="benefit">
          <h3>{active.name}</h3>
          <p>{g.benefit}</p>
          {/^https:\/\/\S+$/.test(g.benefit) && (
            <a href={g.benefit} target="_blank" rel="noreferrer">
              Abrir recurso ↗
            </a>
          )}{" "}
          <a
            download={active.name + ".txt"}
            href={
              "data:text/plain;charset=utf-8," + encodeURIComponent(g.benefit)
            }
          >
            Descargar contenido
          </a>
        </div>
      )}
    </section>
  );
  return (
    <div className="xpview bounded">
      <section className="panel">
        <h2>
          {d.name} · {g.streak} días de racha
        </h2>
        <Rank g={g} />
        <details>
          <summary>Niveles y beneficios</summary>
          {g.levels.map((l: any) => (
            <div className="record" key={l.id}>
              <strong>
                <Emblem i={l.icon} />
                {l.name} · {l.min} XP
              </strong>
              <span>
                {g.rewards
                  .filter((r: any) => r.level === l.id)
                  .map((r: any) => r.name)
                  .join(", ") || "Sin beneficios publicados"}
              </span>
            </div>
          ))}
        </details>
      </section>
      {only ? (
        rewards
      ) : (
        <>
          <section className="panel">
            <h2>
              Insignias · {badges.filter((b: any) => b.unlocked).length}/
              {badges.length}
            </h2>
            <div className="badges">
              {badges.map((b: any) => (
                <article key={b.id} className={b.unlocked ? "" : "muted"}>
                  <Emblem i={b.icon} />
                  <h3>{b.name}</h3>
                  <p>
                    {metrics[b.metric as keyof typeof metrics]} ·{" "}
                    {Math.min(g.counts[b.metric] || 0, b.goal)}/{b.goal}
                  </p>
                  <strong>{b.unlocked ? "Obtenida" : "Bloqueada"}</strong>
                </article>
              ))}
            </div>
          </section>
          {rewards}
          <section className="panel">
            <h2>Cursos completados · {courses.length}</h2>
            {courses.map((r: any) => (
              <p key={r.id}>
                {r.label} · {r.day}
              </p>
            ))}
            <History rows={g.rows} />
            <details>
              <summary>Cómo sumar XP</summary>
              {Object.keys(actions).map((k) => (
                <p key={k}>
                  {actions[k]} · +{g.rates[k]} XP
                </p>
              ))}
              <p>
                Los XP indican participación. Las calificaciones de tus entregas
                se calculan por separado.
              </p>
            </details>
          </section>
        </>
      )}
    </div>
  );
}
export function GameAdmin({ g, api, busy }: any) {
  const { config: c, users } = g.management;
  const [message, set] = useState("");
  function editor(kind: string, x: any = {}) {
    const adjust = kind === "adjust",
      reward = kind === "rewards";
    return (
      <form
        key={kind + x.id}
        onChange={() => set("")}
        onSubmit={async (e) => {
          e.preventDefault();
          const form = e.currentTarget,
            f = new FormData(form),
            item: any = Object.fromEntries(f);
          for (const k of [
            "min",
            "icon",
            "goal",
            "amount",
            ...Object.keys(actions),
          ])
            if (f.has(k)) item[k] = Number(item[k]);
          if (reward) item.published = f.has("published");
          if (adjust) {
            item.uid = x.id;
            item.key = form.dataset.key ??= crypto.randomUUID();
          } else item.id = x.id;
          const ok = await api("manageXP", { kind, item });
          if (ok) {
            set("Cambios guardados");
            if (!x.id || adjust) {
              form.reset();
              delete form.dataset.key;
            }
          } else set("No se guardó. Revisa los valores.");
        }}
      >
        {kind === "rates" ? (
          Object.keys(actions).map((k) => (
            <label key={k}>
              {actions[k]}
              <input
                name={k}
                type="number"
                defaultValue={c.rates[k]}
                required
                min={0}
                max={10000}
              />
            </label>
          ))
        ) : adjust ? (
          <>
            <label>
              Ajuste de XP con signo
              <input
                required
                name="amount"
                type="number"
                min={-10000}
                max={10000}
              />
            </label>
            <label>
              Motivo visible para el estudiante
              <input name="reason" required maxLength={300} />
            </label>
          </>
        ) : (
          <>
            <label>
              Nombre
              <input
                name="name"
                required
                defaultValue={x.name}
                maxLength={100}
              />
            </label>
            {reward ? (
              <>
                <label>
                  Tipo
                  <select name="type" defaultValue={x.type}>
                    {types.map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Nivel mínimo
                  <select name="level" defaultValue={x.level}>
                    {c.levels.map((l: any) => (
                      <option value={l.id} key={l.id}>
                        {l.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Contenido, código o enlace HTTPS con acceso propio
                  <textarea
                    name="content"
                    maxLength={20000}
                    defaultValue={x.content}
                    required
                  />
                </label>
                <label>
                  <input
                    name="published"
                    type="checkbox"
                    defaultChecked={x.published}
                  />{" "}
                  Publicar
                </label>
              </>
            ) : (
              <>
                <label>
                  Icono
                  <select name="icon" defaultValue={x.icon}>
                    {symbols.map((a, i) => (
                      <option key={a} value={i}>
                        {a}
                      </option>
                    ))}
                  </select>
                </label>
                {kind === "levels" ? (
                  <label>
                    XP mínimos
                    <input
                      name="min"
                      type="number"
                      min={0}
                      required
                      defaultValue={x.min}
                      readOnly={x.min === 0}
                    />
                  </label>
                ) : (
                  <>
                    <label>
                      Requisito
                      <select name="metric" defaultValue={x.metric}>
                        {Object.entries(metrics).map(([k, v]) => (
                          <option key={k} value={k}>
                            {v}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label>
                      Cantidad
                      <input
                        name="goal"
                        type="number"
                        min={1}
                        defaultValue={x.goal}
                        required
                      />
                    </label>
                  </>
                )}
              </>
            )}
          </>
        )}
        <button disabled={busy} className="primary">
          {adjust ? "Aplicar corrección" : "Guardar"}
        </button>
        <p role="status">{message}</p>
      </form>
    );
  }
  return (
    <section className="xpview bounded panel">
      <h2>Experiencia y recompensas</h2>
      <details>
        <summary>XP por actividad</summary>
        <p>Las tarifas nuevas solo afectan a actividades futuras.</p>
        {editor("rates")}
      </details>
      {["levels", "badges", "rewards"].map((k, i) => (
        <details key={k}>
          <summary>{["Niveles", "Insignias", "Recompensas"][i]}</summary>
          {c[k].map((x: any) => (
            <details key={x.id}>
              <summary>{x.name}</summary>
              {editor(k, x)}
            </details>
          ))}
          <details>
            <summary>+ Crear</summary>
            {editor(k)}
          </details>
        </details>
      ))}
      <details>
        <summary>Historial y correcciones</summary>
        {users.map((u: any) => (
          <details key={u.id}>
            <summary>
              {u.name} · {u.id.slice(-6)} ·{" "}
              {u.rows.reduce((t: number, x: any) => t + x.amount, 0)} XP
            </summary>
            <History rows={u.rows} />
            {editor("adjust", u)}
          </details>
        ))}
      </details>
    </section>
  );
}
