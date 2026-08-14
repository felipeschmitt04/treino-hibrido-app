/* Tela Planos — lista de planos, editor de dias e de exercícios. */

import {
  DB, activePlan, planById, dayOf, addPlan, duplicatePlan, deletePlan,
  setActivePlan, commit, save
} from "./store.js";
import {
  DAY_KEYS, DAY_NAMES, GROUPS, EFFORTS, emptyPlan, newExercise
} from "./data.js";
import { TEMPLATES, planSummary } from "./plan-library.js";
import { h, icon, rich, toast, openSheet, confirmSheet, selectField } from "./ui.js";
import { escapeHtml, htmlToText, textToHtml } from "./util.js";

export const id = "plans";
export const tab = { icon: "plans", label: "Planos" };

/* navegação interna da aba */
let view = "list";      // list | plan | day
let planId = null;
let dayKey = null;

const curPlan = () => planById(planId) || activePlan();
const curDay = () => dayOf(curPlan(), dayKey);

export function head() {
  if (view === "plan") {
    return { title: curPlan().name, sub: "7 dias", back: () => { view = "list"; } };
  }
  if (view === "day") {
    const d = curDay();
    return {
      title: DAY_NAMES[dayKey],
      sub: d ? d.title : "",
      back: () => { view = "plan"; }
    };
  }
  return { title: "Planos", sub: `${DB.plans.length} ${DB.plans.length === 1 ? "plano" : "planos"}` };
}

export function render(root, rerender) {
  if (view === "plan") return renderPlan(root, rerender);
  if (view === "day") return renderDay(root, rerender);
  return renderList(root, rerender);
}

/* ---------- lista de planos ----------------------------------------------- */

function renderList(root, rerender) {
  root.innerHTML = `
    ${DB.plans.map(p => {
      const active = p.id === DB.activePlanId;
      const accent = p.accent || "var(--accent)";
      return `
        <div class="card" style="border-left:3px solid ${accent}">
          <button class="row" data-open="${p.id}">
            <span class="row-icon" style="background:${accent}1F;color:${accent}">${icon("plans", 18)}</span>
            <div class="row-main">
              <div class="t" style="display:flex;align-items:center;gap:6px">
                <span style="overflow:hidden;text-overflow:ellipsis">${escapeHtml(p.name)}</span>
                ${active ? `<span class="tag pr" style="flex:0 0 auto">em uso</span>` : ""}</div>
              <div class="s">${planSummary(p)}</div>
            </div>
            <span class="chev">${icon("chevron", 17)}</span>
          </button>
          <div class="card-pad" style="display:flex;gap:8px;border-top:1px solid var(--line)">
            ${active ? "" : `<button class="btn sm" data-use="${p.id}">Usar este</button>`}
            <button class="btn sm" data-dup="${p.id}">${icon("copy", 15)} Duplicar</button>
            <button class="btn sm" data-rename="${p.id}">${icon("pencil", 15)}</button>
            ${DB.plans.length > 1 ? `<button class="btn sm danger" data-del="${p.id}">${icon("trash", 15)}</button>` : ""}
          </div>
        </div>`;
    }).join("")}

    <button class="btn block" id="newPlan">${icon("plus", 18)} Plano em branco</button>

    <div class="section-label" style="padding-top:6px">
      <span>Planos prontos</span><span class="rule"></span></div>
    <p style="font-size:12.5px;color:var(--muted);line-height:1.5;margin:-4px 2px 0">
      Montados pra situações diferentes. Toque pra ler o raciocínio antes de adicionar.</p>

    ${TEMPLATES.map(t => `
      <button class="card" data-tpl="${t.key}"
        style="border-left:3px solid ${t.accent};text-align:left;width:100%;display:block">
        <div class="row" style="border:0">
          <div class="row-main">
            <div class="t">${escapeHtml(t.name)}</div>
            <div class="s">${escapeHtml(t.tagline)}</div>
          </div>
          <span class="chev">${icon("chevron", 17)}</span>
        </div>
        <div class="card-pad" style="padding-top:0;display:flex;gap:6px;flex-wrap:wrap">
          <span class="tag" style="color:${t.accent};border-color:${t.accent}44;background:${t.accent}14">${escapeHtml(t.level)}</span>
          <span class="tag">${escapeHtml(t.days)}</span>
        </div>
      </button>`).join("")}

    <div class="footnote">
      O plano em uso é o que aparece na aba Hoje. Duplicar cria uma cópia
      independente — o histórico de cargas continua no plano original.
    </div>`;

  root.querySelectorAll("[data-tpl]").forEach(b => {
    b.onclick = () => templateSheet(TEMPLATES.find(t => t.key === b.dataset.tpl), rerender);
  });

  root.querySelectorAll("[data-open]").forEach(b => {
    b.onclick = () => { planId = b.dataset.open; view = "plan"; rerender(); };
  });
  root.querySelectorAll("[data-use]").forEach(b => {
    b.onclick = () => { setActivePlan(b.dataset.use); toast("Plano ativado", "ok"); };
  });
  root.querySelectorAll("[data-dup]").forEach(b => {
    b.onclick = () => { duplicatePlan(b.dataset.dup); toast("Plano duplicado"); };
  });
  root.querySelectorAll("[data-rename]").forEach(b => {
    b.onclick = () => renamePlan(b.dataset.rename);
  });
  root.querySelectorAll("[data-del]").forEach(b => {
    b.onclick = async () => {
      const p = planById(b.dataset.del);
      if (await confirmSheet({
        title: "Excluir plano?", danger: true, confirm: "Excluir",
        text: `<b>${escapeHtml(p.name)}</b> some junto com seus exercícios. O histórico já registrado continua no lugar.`
      })) { deletePlan(b.dataset.del); toast("Plano excluído"); }
    };
  });
  root.querySelector("#newPlan").onclick = () => newPlanSheet(rerender);
}

function renamePlan(id) {
  const p = planById(id);
  const body = h(`<div class="form"><div class="f"><label for="pn">Nome</label>
    <input id="pn" value="${escapeHtml(p.name)}"></div></div>`);
  const foot = h(`<div class="sheet-foot"><button class="btn" data-close>Cancelar</button>
    <button class="btn solid" id="ok">Salvar</button></div>`);
  const s = openSheet({ title: "Renomear plano", body, foot });
  foot.querySelector("#ok").onclick = () => {
    const v = body.querySelector("#pn").value.trim();
    if (v) { p.name = v; commit(); }
    s.close();
  };
}

function newPlanSheet(rerender) {
  const body = h(`
    <div class="form">
      <div class="f"><label for="np">Nome</label>
        <input id="np" placeholder="Ex.: Força 5×5" value="Novo plano"></div>
      ${selectField({
        label: "Começar de", name: "base", value: "copy",
        options: [
          { value: "copy", label: "Cópia do plano em uso" },
          { value: "empty", label: "Vazio (7 dias de descanso)" }
        ],
        hint: "Pros planos prontos, use a lista lá embaixo — cada um vem com o raciocínio."
      })}
    </div>`);
  const foot = h(`<div class="sheet-foot"><button class="btn" data-close>Cancelar</button>
    <button class="btn primary" id="ok">Criar</button></div>`);
  const s = openSheet({ title: "Novo plano", body, foot });

  foot.querySelector("#ok").onclick = () => {
    const name = body.querySelector("#np").value.trim() || "Novo plano";
    let p;
    if (body.querySelector("[name=base]").value === "copy") {
      p = duplicatePlan(DB.activePlanId);
      p.name = name;
      commit();
    } else {
      p = emptyPlan(name);
      addPlan(p);
    }
    s.close();
    planId = p.id; view = "plan"; rerender();
    toast("Plano criado", "ok");
  };
}

/* ---------- plano pronto: o raciocínio antes de adicionar ----------------- */

function templateSheet(tpl, rerender) {
  const already = DB.plans.some(p => p.name === tpl.name);
  const body = h(`
    <div style="display:flex;flex-direction:column;gap:15px">
      <div style="display:flex;gap:7px;flex-wrap:wrap">
        <span class="tag" style="color:${tpl.accent};border-color:${tpl.accent}44;background:${tpl.accent}14">${escapeHtml(tpl.level)}</span>
        <span class="tag">${escapeHtml(tpl.days)}</span>
      </div>

      <p style="font-size:14px;line-height:1.6;color:var(--muted)">${rich(tpl.about)}</p>

      <div class="section-label"><span>A semana</span><span class="rule"></span></div>
      <div class="card"><div class="rows">
        ${tpl.week.map(d => `
          <div class="row">
            <span class="row-icon ${d.kind === "run" ? "run" : ""}"
              style="${d.kind === "rest" ? "background:var(--surface-3);color:var(--faint)" : ""}">
              ${icon(d.kind === "run" ? "run" : d.kind === "rest" ? "timer" : "dumbbell", 17)}</span>
            <div class="row-main">
              <div class="t">${DAY_NAMES[d.key]} · ${escapeHtml(d.title)}</div>
              <div class="s">${d.count ? d.count + " exercícios" : "sem musculação"}${d.hasRun ? " · corrida" : ""}</div>
            </div>
          </div>`).join("")}
      </div></div>

      ${already ? `<p style="font-size:12.5px;color:var(--warn)">
        Você já tem um plano com esse nome. Adicionar cria outro, separado.</p>` : ""}
    </div>`);

  const foot = h(`<div class="sheet-foot">
    <button class="btn" data-close>Fechar</button>
    <button class="btn primary" id="tplAdd">Adicionar</button></div>`);

  const sheet = openSheet({ title: tpl.name, body, foot });
  sheet.body.insertAdjacentHTML("afterbegin",
    `<p style="color:var(--faint);font-size:12.5px;margin:-2px 0 14px">${escapeHtml(tpl.tagline)}</p>`);

  foot.querySelector("#tplAdd").onclick = () => {
    const p = addPlan(tpl.build());
    sheet.close();
    planId = p.id; view = "plan"; rerender();
    toast(`${p.name} adicionado`, "ok");
  };
}

/* ---------- um plano: os 7 dias ------------------------------------------- */

function renderPlan(root, rerender) {
  const p = curPlan();
  root.innerHTML = `
    <div class="card"><div class="rows">
      ${DAY_KEYS.map(k => {
        const d = dayOf(p, k);
        const n = d.exercises.length;
        const kind = d.kind === "lift" ? "Musculação" : d.kind === "run" ? "Corrida" : "Descanso";
        return `
          <button class="row" data-day="${k}">
            <span class="row-icon ${d.kind === "run" ? "run" : ""}"
              style="${d.kind === "rest" ? "background:var(--surface-3);color:var(--faint)" : ""}">
              ${icon(d.kind === "run" ? "run" : d.kind === "rest" ? "timer" : "dumbbell", 18)}</span>
            <div class="row-main">
              <div class="t">${DAY_NAMES[k]} · ${escapeHtml(d.title || "—")}</div>
              <div class="s">${kind}${n ? ` · ${n} exercícios` : ""}${d.run ? " · + corrida" : ""}</div>
            </div>
            <span class="chev">${icon("chevron", 17)}</span>
          </button>`;
      }).join("")}
    </div></div>

    ${p.id === DB.activePlanId ? "" : `
      <button class="btn primary block" id="useThis">Usar este plano na aba Hoje</button>`}

    <div class="footnote">Toque num dia pra editar os exercícios dele.</div>`;

  root.querySelectorAll("[data-day]").forEach(b => {
    b.onclick = () => { dayKey = b.dataset.day; view = "day"; rerender(); };
  });
  const use = root.querySelector("#useThis");
  if (use) use.onclick = () => { setActivePlan(p.id); toast("Plano ativado", "ok"); };
}

/* ---------- um dia: exercícios -------------------------------------------- */

function renderDay(root, rerender) {
  const d = curDay();
  if (!d) { view = "plan"; return rerender(); }

  root.innerHTML = `
    <div class="card"><div class="card-pad form">
      <div class="f"><label for="dTitle">Título do dia</label>
        <input id="dTitle" value="${escapeHtml(d.title || "")}" placeholder="Ex.: Upper A"></div>
      <div class="f"><label for="dSub">Descrição</label>
        <input id="dSub" value="${escapeHtml(d.sub || "")}" placeholder="Grupos trabalhados"></div>
      <div class="f"><label>Tipo</label>
        <div class="seg" id="kindSeg">
          ${[["lift", "Musculação"], ["run", "Corrida"], ["rest", "Descanso"]].map(([v, l]) =>
            `<button data-kind="${v}" aria-selected="${d.kind === v}">${l}</button>`).join("")}
        </div></div>
    </div></div>

    <div class="section-label"><span>Exercícios</span><span class="rule"></span>
      <span>${d.exercises.length}</span></div>

    ${d.exercises.length ? `<div class="card"><div class="rows">
      ${d.exercises.map((e, i) => `
        <div class="row">
          <div class="row-main" data-edit="${e.id}" style="cursor:pointer">
            <div class="t">${escapeHtml(e.name || "(sem nome)")}</div>
            <div class="s">${e.sets}×${escapeHtml(e.reps)} · ${escapeHtml(e.group)} · última: ${escapeHtml(e.last)}</div>
          </div>
          <button class="iconbtn plain" data-up="${i}" ${i === 0 ? "disabled" : ""}
            aria-label="Subir">${icon("up", 17)}</button>
          <button class="iconbtn plain" data-down="${i}" ${i === d.exercises.length - 1 ? "disabled" : ""}
            aria-label="Descer">${icon("arrowdown", 17)}</button>
        </div>`).join("")}
    </div></div>` : `<div class="card"><div class="empty">Nenhum exercício neste dia.</div></div>`}

    <button class="btn block" id="addEx">${icon("plus", 18)} Adicionar exercício</button>

    <div class="section-label"><span>Extras</span><span class="rule"></span></div>
    <div class="card"><div class="card-pad">
      <div class="f-inline">
        <div><div class="t">Corrida no mesmo dia</div>
          <div class="s">${d.run ? escapeHtml(d.run.title) : "Nenhuma"}</div></div>
        <button class="btn sm" id="editRun">${d.run ? "Editar" : "Adicionar"}</button>
      </div>
      <div class="f-inline">
        <div><div class="t">Nota do dia</div>
          <div class="s">${d.note ? escapeHtml(d.note.title) : "Nenhuma"}</div></div>
        <button class="btn sm" id="editNote">${d.note ? "Editar" : "Adicionar"}</button>
      </div>
    </div></div>`;

  const t = root.querySelector("#dTitle");
  const sub = root.querySelector("#dSub");
  /* save() em vez de commit(): gravar sem redesenhar preserva o cursor */
  t.oninput = () => { d.title = t.value; save(); };
  sub.oninput = () => { d.sub = sub.value; save(); };

  root.querySelectorAll("[data-kind]").forEach(b => {
    b.onclick = () => { d.kind = b.dataset.kind; commit(); };
  });
  root.querySelectorAll("[data-edit]").forEach(b => {
    b.onclick = () => exerciseSheet(d, d.exercises.find(x => x.id === b.dataset.edit));
  });
  root.querySelectorAll("[data-up]").forEach(b => {
    b.onclick = () => move(d, Number(b.dataset.up), -1);
  });
  root.querySelectorAll("[data-down]").forEach(b => {
    b.onclick = () => move(d, Number(b.dataset.down), 1);
  });
  root.querySelector("#addEx").onclick = () => exerciseSheet(d, null);
  root.querySelector("#editRun").onclick = () => blockSheet(d, "run");
  root.querySelector("#editNote").onclick = () => blockSheet(d, "note");
}

function move(day, i, dir) {
  const j = i + dir;
  if (j < 0 || j >= day.exercises.length) return;
  const [e] = day.exercises.splice(i, 1);
  day.exercises.splice(j, 0, e);
  commit();
}

function exerciseSheet(day, ex) {
  const isNew = !ex;
  const e = ex || newExercise();

  const body = h(`
    <div class="form">
      <div class="f"><label for="eName">Exercício</label>
        <input id="eName" value="${escapeHtml(e.name)}" placeholder="Ex.: Supino reto"></div>
      <div class="f2">
        <div class="f"><label for="eGroup">Grupo</label>
          <input id="eGroup" list="groupList" value="${escapeHtml(e.group)}">
          <datalist id="groupList">${GROUPS.map(g => `<option value="${g}">`).join("")}</datalist></div>
        ${selectField({ label: "Tipo", name: "eType", value: e.type, options: ["Composto", "Isolado"] })}
      </div>
      <div class="f2">
        <div class="f"><label for="eSets">Séries</label>
          <input id="eSets" type="number" inputmode="numeric" min="1" max="10" value="${e.sets}"></div>
        <div class="f"><label for="eReps">Repetições</label>
          <input id="eReps" value="${escapeHtml(e.reps)}" placeholder="12"></div>
      </div>
      ${selectField({
        label: "Esforço da última série", name: "eLast", value: e.last, options: EFFORTS,
        hint: "<b>1 RIR</b> = pare com 1 repetição na reserva. <b>Falha</b> = até não sair mais nenhuma limpa."
      })}
      <div class="f"><label for="eWhy">Observação</label>
        <textarea id="eWhy" placeholder="Por que esse exercício está aqui, dica de execução…">${escapeHtml(htmlToText(e.why))}</textarea></div>
      ${isNew ? "" : `<button class="btn danger block" id="eDel">${icon("trash", 17)} Remover do dia</button>`}
    </div>`);

  const foot = h(`<div class="sheet-foot"><button class="btn" data-close>Cancelar</button>
    <button class="btn solid" id="eSave">${isNew ? "Adicionar" : "Salvar"}</button></div>`);

  const sheet = openSheet({ title: isNew ? "Novo exercício" : "Editar exercício", body, foot });

  foot.querySelector("#eSave").onclick = () => {
    const name = body.querySelector("#eName").value.trim();
    if (!name) { toast("Dê um nome ao exercício", "warn"); return; }
    e.name = name;
    e.group = body.querySelector("#eGroup").value.trim() || "Corpo todo";
    e.type = body.querySelector("[name=eType]").value;
    e.sets = Math.max(1, Math.min(10, parseInt(body.querySelector("#eSets").value, 10) || 3));
    e.reps = body.querySelector("#eReps").value.trim() || "12";
    e.last = body.querySelector("[name=eLast]").value;
    e.why = textToHtml(body.querySelector("#eWhy").value);
    if (isNew) {
      day.exercises.push(e);
      if (day.kind === "rest") day.kind = "lift";
    }
    commit();
    sheet.close();
  };

  const del = body.querySelector("#eDel");
  if (del) del.onclick = async () => {
    sheet.close();
    if (await confirmSheet({
      title: "Remover exercício?", danger: true, confirm: "Remover",
      text: `<b>${escapeHtml(e.name)}</b> sai deste dia. O que já foi registrado no histórico não muda.`
    })) {
      day.exercises = day.exercises.filter(x => x.id !== e.id);
      commit();
    }
  };
}

/* bloco de texto do dia: corrida planejada ou nota */
function blockSheet(day, kind) {
  const cur = day[kind];
  const label = kind === "run" ? "Corrida do dia" : "Nota do dia";
  const body = h(`
    <div class="form">
      <div class="f"><label for="bTitle">Título</label>
        <input id="bTitle" value="${escapeHtml(cur ? cur.title : "")}"
          placeholder="${kind === "run" ? "Corrida leve — pós-treino" : "Por que descanso aqui"}"></div>
      <div class="f"><label for="bBody">Texto</label>
        <textarea id="bBody" style="min-height:130px"
          placeholder="Descrição, ritmo, distância…">${escapeHtml(cur ? htmlToText(cur.body) : "")}</textarea>
        <span class="hint">Quebras de linha viram parágrafos na tela Hoje.</span></div>
      ${cur ? `<button class="btn danger block" id="bDel">Remover</button>` : ""}
    </div>`);
  const foot = h(`<div class="sheet-foot"><button class="btn" data-close>Cancelar</button>
    <button class="btn solid" id="bSave">Salvar</button></div>`);
  const sheet = openSheet({ title: label, body, foot });

  foot.querySelector("#bSave").onclick = () => {
    const title = body.querySelector("#bTitle").value.trim();
    const text = body.querySelector("#bBody").value.trim();
    if (!title && !text) { day[kind] = null; }
    else day[kind] = { title: title || label, body: text.replace(/\n/g, "<br>") };
    if (kind === "run" && day[kind] && day.kind === "rest") day.kind = "run";
    commit();
    sheet.close();
  };
  const del = body.querySelector("#bDel");
  if (del) del.onclick = () => { day[kind] = null; commit(); sheet.close(); };
}

/** chamado pelo app quando a aba é aberta pelo tab bar */
export function resetView() { view = "list"; }
