/* Ajustes: tema, tempos de descanso, backup e reset. Abre como bottom sheet. */

import { DB, save, commit, exportJSON, importJSON, resetAll, totals } from "./store.js";
import { h, icon, toast, openSheet, confirmSheet } from "./ui.js";
import { todayISO, escapeHtml } from "./util.js";

let installPrompt = null;
window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); installPrompt = e; });

export function applyTheme() {
  const pref = (DB.settings && DB.settings.theme) || "dark";
  const dark = pref === "dark" ||
    (pref === "auto" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  const meta = document.getElementById("themeColorMeta");
  if (meta) meta.content = dark ? "#0A0B0D" : "#F4F4F2";
}

export function openSettings() {
  const t = totals();
  const body = h(`
    <div style="display:flex;flex-direction:column;gap:16px">

      <div class="card"><div class="card-pad">
        <div class="f"><label>Tema</label>
          <div class="seg" id="themeSeg">
            ${[["dark", "Escuro"], ["light", "Claro"], ["auto", "Sistema"]].map(([v, l]) =>
              `<button data-theme="${v}" aria-selected="${(DB.settings.theme || "dark") === v}">${l}</button>`).join("")}
          </div>
        </div>
      </div></div>

      <div class="card"><div class="card-pad">
        <div class="f"><label>Tempos de descanso (segundos)</label>
          <input id="restIn" value="${DB.settings.rest.join(", ")}" inputmode="numeric">
          <span class="hint">O botão da barra de descanso alterna entre esses valores.</span>
        </div>
      </div></div>

      <div>
        <div class="section-label" style="padding-bottom:8px"><span>Backup</span><span class="rule"></span></div>
        <div class="card"><div class="card-pad" style="display:flex;flex-direction:column;gap:10px">
          <p style="font-size:12.5px;color:var(--muted);line-height:1.5">
            Seus dados ficam só neste aparelho. Limpar os dados do app apaga tudo —
            exporte de vez em quando. Hoje: <b style="color:var(--text)">${t.total} sessões</b>.</p>
          <div class="btnrow">
            <button class="btn" id="expBtn">${icon("download", 17)} Exportar</button>
            <button class="btn" id="impBtn">${icon("upload", 17)} Importar</button>
          </div>
          <input type="file" id="impFile" accept="application/json,.json" hidden>
        </div></div>
      </div>

      ${installPrompt ? `<button class="btn primary block" id="instBtn">Instalar na tela inicial</button>` : ""}

      <button class="btn danger block" id="resetBtn">${icon("trash", 17)} Apagar tudo e recomeçar</button>

      <div class="footnote" style="text-align:center">
        Treino Híbrido · dados no aparelho, sem conta e sem servidor.
      </div>
    </div>`);

  const sheet = openSheet({ title: "Ajustes", body, closeLabel: "Fechar" });

  body.querySelectorAll("[data-theme]").forEach(b => {
    b.onclick = () => {
      DB.settings.theme = b.dataset.theme;
      save();
      applyTheme();
      body.querySelectorAll("[data-theme]").forEach(x =>
        x.setAttribute("aria-selected", x.dataset.theme === b.dataset.theme));
    };
  });

  const restIn = body.querySelector("#restIn");
  restIn.onchange = () => {
    const vals = restIn.value.split(/[,\s]+/).map(v => parseInt(v, 10))
      .filter(v => v > 0 && v <= 900);
    if (vals.length) { DB.settings.rest = vals; DB.settings.restIdx = 0; commit(); }
    restIn.value = DB.settings.rest.join(", ");
  };

  body.querySelector("#expBtn").onclick = () => {
    const blob = new Blob([exportJSON()], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `treino-hibrido-backup-${todayISO()}.json`;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    toast("Backup exportado", "ok");
  };

  const file = body.querySelector("#impFile");
  body.querySelector("#impBtn").onclick = () => file.click();
  file.onchange = async () => {
    const f = file.files[0];
    if (!f) return;
    const ok = await confirmSheet({
      title: "Substituir dados?", danger: true, confirm: "Importar",
      text: "O conteúdo atual (planos, histórico e cargas) é trocado pelo do arquivo."
    });
    if (!ok) { file.value = ""; return; }
    try {
      const r = importJSON(await f.text());
      applyTheme();
      sheet.close();
      toast(`Importado: ${r.plans} planos, ${r.sessions} sessões`, "ok");
    } catch (err) {
      toast(err.message || "Arquivo inválido", "warn", 4000);
    }
    file.value = "";
  };

  const inst = body.querySelector("#instBtn");
  if (inst) inst.onclick = async () => {
    installPrompt.prompt();
    await installPrompt.userChoice;
    installPrompt = null;
    inst.remove();
  };

  body.querySelector("#resetBtn").onclick = async () => {
    sheet.close();
    if (await confirmSheet({
      title: "Apagar tudo?", danger: true, confirm: "Apagar tudo",
      text: "Histórico, planos e cargas somem para sempre. Exporte um backup antes se tiver dúvida."
    })) { resetAll(); toast("Tudo apagado"); }
  };
}
