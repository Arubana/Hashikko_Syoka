
/* =====================================
   はしっこ書架 管理システム
   Supabase + Word読み込み + PDFアップロード
   上演申請管理 + 感想管理 + 更新履歴
   お知らせ管理
   管理者アカウント限定
===================================== */

const db = window.supabase.createClient(
  window.SUPABASE_URL,
  window.SUPABASE_ANON_KEY
);

const ADMIN_USER_ID = "d0b442ea-bd44-4029-ad0a-e024bf3aeec4";

let data = [];
let currentUser = null;
let applications = [];
let comments = [];

const $ = id => document.getElementById(id);

const esc = value =>
  String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[char]));

function isAdmin(user) {
  return Boolean(user && user.id === ADMIN_USER_ID);
}

function requireAdmin() {
  if (!isAdmin(currentUser)) {
    alert("管理者としてログインしてください。");
    return false;
  }
  return true;
}

function status(message) {
  $("status").textContent = message;
}

// =====================================
// 初期サンプルデータ
// =====================================

const defaults = [
  {
    id: "irohare",
    title: "色晴",
    cast: 2,
    runtime: "約45分",
    description: "",
    versions: [
      {
        name: "第1版・初稿",
        date: "2026.10.01",
        pdf: "pdf/irohare_v1_sample.pdf",
        body: "【本文差し替え用サンプル】"
      },
      {
        name: "第2版・改訂版",
        date: "2026.10.20",
        pdf: "pdf/irohare_v2_sample.pdf",
        body: "【第2版・本文差し替え用サンプル】"
      },
      {
        name: "第3版・上演用",
        date: "2026.11.22",
        pdf: "pdf/irohare_v3_sample.pdf",
        body: "【第3版・本文差し替え用サンプル】"
      }
    ]
  },
  {
    id: "haru",
    title: "春思、隅っこの舞台にて。",
    cast: 3,
    runtime: "約30分",
    description: "",
    versions: [
      {
        name: "第1版・初稿",
        date: "2026.11.18",
        pdf: "pdf/harushi_v1_sample.pdf",
        body: "【本文差し替え用サンプル】"
      }
    ]
  },
  {
    id: "sample",
    title: "作品サンプル",
    cast: 4,
    runtime: "約20分",
    description: "",
    versions: [
      {
        name: "第1版",
        date: "2026.11.01",
        pdf: "pdf/sample_v1_sample.pdf",
        body: "【本文差し替え用サンプル】"
      }
    ]
  }
];

// =====================================
// 更新履歴
// =====================================

async function addScriptHistory(work, type) {
  if (!requireAdmin()) return;

  const latestVersion = (work.versions || []).slice(-1)[0];

  const { error } = await db
    .from("script_history")
    .insert({
      script_id: String(work.id),
      script_title: work.title,
      update_type: type,
      version_name: latestVersion?.name || null,
      note: latestVersion
        ? `${latestVersion.name}${latestVersion.date ? "（" + latestVersion.date + "）" : ""}`
        : null
    });

  if (error) {
    console.error("更新履歴の保存に失敗:", error);
    alert(
      "作品は保存されましたが、更新履歴を記録できませんでした。\n" +
      error.message
    );
  }
}

// =====================================
// お知らせ管理パネル
// =====================================

function ensureNoticePanel() {
  if ($("noticePanel")) return;

  $("editor").insertAdjacentHTML("beforebegin", `
    <section id="noticePanel" class="panel">
      <h2>お知らせ管理</h2>

      <p style="font-size:13px;color:var(--muted)">
        トップページに表示するお知らせを編集できます。
      </p>

      <label>
        お知らせの文章
        <textarea
          id="noticeMessage"
          rows="5"
          maxlength="2000"
          placeholder="例：新しい脚本を公開しました。"
        ></textarea>
      </label>

      <label style="display:flex;align-items:center;gap:8px;margin:12px 0">
        <input
          type="checkbox"
          id="noticePublic"
          checked
          style="width:auto"
        >
        トップページに公開する
      </label>

      <div class="toolbar">
        <button type="button" id="saveNotice">
          お知らせを保存
        </button>
      </div>

      <div id="noticeStatus" class="status"></div>
    </section>
  `);

  $("saveNotice").onclick = saveNotice;
}

// =====================================
// お知らせ読み込み
// =====================================

async function loadNotice() {
  if (!requireAdmin()) return;

  $("noticeStatus").textContent = "お知らせを読み込んでいます…";

  const { data: result, error } = await db
    .from("site_notice")
    .select("id, message, is_public")
    .eq("id", 1)
    .maybeSingle();

  if (error) {
    $("noticeStatus").textContent =
      "お知らせを読み込めませんでした：" + error.message;
    return;
  }

  $("noticeMessage").value = result?.message || "";
  $("noticePublic").checked = result
    ? result.is_public === true
    : true;

  $("noticeStatus").textContent = result
    ? "現在のお知らせを読み込みました。"
    : "まだお知らせは保存されていません。";

}

// =====================================
// お知らせ保存
// =====================================

async function saveNotice() {
  if (!requireAdmin()) return;

  const message = $("noticeMessage").value.trim();
  const isPublic = $("noticePublic").checked;

  if (message.length > 2000) {
    alert("お知らせは2000文字以内にしてください。");
    return;
  }

  const button = $("saveNotice");

  button.disabled = true;
  button.textContent = "保存中…";
  $("noticeStatus").textContent = "保存しています…";

  try {
    const { error } = await db
      .from("site_notice")
      .upsert({
        id: 1,
        message,
        is_public: isPublic,
        updated_at: new Date().toISOString()
      }, {
        onConflict: "id"
      });

    if (error) throw error;

    $("noticeStatus").textContent =
      "お知らせを保存しました。";

    alert(
      "お知らせを保存しました。\n" +
      (isPublic
        ? "公開設定になっています。"
        : "非公開設定になっています。")
    );

  } catch (error) {
    console.error("お知らせ保存エラー:", error);

    $("noticeStatus").textContent =
      "保存に失敗しました：" + error.message;

    alert("お知らせを保存できませんでした。\n" + error.message);

  } finally {
    button.disabled = false;
    button.textContent = "お知らせを保存";
  }
}

// =====================================
// 作品データ読み込み
// =====================================

async function loadData() {
  if (!requireAdmin()) return;

  const { data: row, error } = await db
    .from("script_archive")
    .select("scripts")
    .eq("id", 1)
    .maybeSingle();

  if (error) throw error;

  data = row && Array.isArray(row.scripts)
    ? row.scripts
    : defaults;

  render();
}

// =====================================
// 作品データ保存
// =====================================

async function saveData() {
  if (!requireAdmin()) {
    throw new Error("管理者権限がありません。");
  }

  const { data: row, error: readError } = await db
    .from("script_archive")
    .select("id")
    .eq("id", 1)
    .maybeSingle();

  if (readError) throw readError;

  let result;

  if (row) {
    result = await db
      .from("script_archive")
      .update({
        scripts: data,
        updated_at: new Date().toISOString()
      })
      .eq("id", 1);
  } else {
    result = await db
      .from("script_archive")
      .insert({
        id: 1,
        scripts: data,
        updated_at: new Date().toISOString()
      });
  }

  if (result.error) throw result.error;

  render();
}

// =====================================
// 作品一覧表示
// =====================================

function render() {
  if (!isAdmin(currentUser)) return;

  $("workList").innerHTML = data.length
    ? data.map(work => `
      <div class="work">
        <div>
          <b>${esc(work.title)}</b>
          <small>
            上演時間：${esc(work.runtime || "未設定")}
            ／ 出演人数：${Number(work.cast) || "未設定"}人
            ／ ${(work.versions || []).length}バージョン
          </small>
        </div>

        <div class="toolbar">
          <button type="button" class="light"
            onclick="editWork('${esc(work.id)}')">
            編集
          </button>

          <button type="button" class="red"
            onclick="deleteWork('${esc(work.id)}')">
            削除
          </button>
        </div>
      </div>
    `).join("")
    : "<p>作品がありません。</p>";
}

// =====================================
// 編集画面
// =====================================

function openEditor() {
  if (!requireAdmin()) return;

  $("editor").classList.remove("hidden");
  status("");
  $("editor").scrollIntoView({ behavior: "smooth" });
}

function clearEditor() {
  if (!requireAdmin()) return;

  $("workId").value = "";

  ["title", "id", "description", "runtime"].forEach(id => {
    $(id).value = "";
  });

  $("cast").value = 2;
  $("versions").innerHTML = "";
  $("editorTitle").textContent = "新しい作品を追加";

  addVersion();
}

// =====================================
// バージョン追加
// =====================================

function addVersion(version = {}) {
  if (!requireAdmin()) return;

  const div = document.createElement("div");
  div.className = "version";

  div.innerHTML = `
    <div class="grid">
      <label>
        バージョン名
        <input class="vname"
          value="${esc(version.name || "")}"
          placeholder="第1版・初稿">
      </label>

      <label>
        更新日
        <input class="vdate"
          value="${esc(version.date || "")}"
          placeholder="2026.11.22">
      </label>
    </div>

    <label>
      Wordファイルから本文を読み込む（.docx）
      <input class="vword" type="file" accept=".docx">
    </label>

    <label>
      PDFファイルをアップロード
      <input class="vfile" type="file" accept="application/pdf">
    </label>

    <label>
      現在のPDF URL / パス
      <input class="vpdf"
        value="${esc(version.pdf || "")}"
        placeholder="PDFを選ぶと自動入力">
    </label>

    <label>
      サイトで読む本文
      <textarea class="vbody"
        placeholder="脚本本文を入力">${esc(version.body || "")}</textarea>
    </label>

    <button type="button" class="red removeVersion">
      このバージョンを削除
    </button>
  `;

  div.querySelector(".vword").addEventListener("change", async event => {
    if (!requireAdmin()) return;

    const file = event.target.files[0];
    if (!file) return;

    if (!window.mammoth) {
      alert("Word読み込み機能を読み込めませんでした。");
      return;
    }

    try {
      const arrayBuffer = await file.arrayBuffer();
      const result = await window.mammoth.extractRawText({
        arrayBuffer
      });

      div.querySelector(".vbody").value = result.value;
      alert("Wordファイルの本文を読み込みました。");
    } catch (error) {
      console.error(error);
      alert("Wordファイルを読み込めませんでした。");
    }
  });

  div.querySelector(".removeVersion").onclick = () => {
    if (!requireAdmin()) return;

    if (confirm("このバージョンを削除しますか？")) {
      div.remove();
    }
  };

  $("versions").appendChild(div);
}

// =====================================
// 作品編集
// =====================================

function editWork(id) {
  if (!requireAdmin()) return;

  const work = data.find(item => String(item.id) === String(id));
  if (!work) return;

  openEditor();

  $("workId").value = work.id;
  $("title").value = work.title || "";
  $("id").value = work.id || "";
  $("runtime").value = work.runtime || "";
  $("cast").value = work.cast || 1;
  $("description").value = work.description || "";

  $("versions").innerHTML = "";

  (work.versions || []).forEach(version => {
    addVersion(version);
  });

  $("editorTitle").textContent = "作品を編集";
}

// =====================================
// 作品削除
// =====================================

async function deleteWork(id) {
  if (!requireAdmin()) return;

  const work = data.find(item => String(item.id) === String(id));
  if (!work) return;

  if (!confirm(`「${work.title}」を削除しますか？`)) return;

  const oldData = data.slice();
  data = data.filter(item => String(item.id) !== String(id));

  try {
    await saveData();
    alert("作品を削除しました。");
  } catch (error) {
    data = oldData;
    render();
    alert("削除を保存できませんでした。\n" + error.message);
  }
}

// =====================================
// ボタン設定
// =====================================

$("newWork").onclick = () => {
  if (!requireAdmin()) return;
  clearEditor();
  openEditor();
};

$("addVersion").onclick = () => {
  if (!requireAdmin()) return;
  addVersion();
};

$("cancel").onclick = () => {
  $("editor").classList.add("hidden");
};

// =====================================
// 作品保存
// =====================================

$("saveWork").onclick = async () => {
  if (!requireAdmin()) return;

  const title = $("title").value.trim();

  const id = (
    $("id").value.trim() || "work-" + Date.now()
  ).replace(/[^a-zA-Z0-9_-]/g, "");

  if (!title) {
    alert("作品タイトルを入力してください。");
    return;
  }

  const oldId = $("workId").value;

  const existingWork = oldId
    ? data.find(item => String(item.id) === String(oldId))
    : null;

  if (!oldId && data.some(item => String(item.id) === String(id))) {
    alert("同じ作品IDがすでにあります。");
    return;
  }

  const versionCards = [
    ...$("versions").querySelectorAll(".version")
  ];

  const versions = [];

  for (const version of versionCards) {
    const name = version.querySelector(".vname").value.trim();
    if (!name) continue;

    let pdf = version.querySelector(".vpdf").value.trim();
    const file = version.querySelector(".vfile").files[0];

    if (file) {
      if (file.type !== "application/pdf") {
        alert("PDFファイルを選択してください。");
        return;
      }

      const safeName = file.name
        .normalize("NFKD")
        .replace(/[^a-zA-Z0-9._-]/g, "_");

      const path = `${id}/${Date.now()}_${safeName}`;

      const { error: uploadError } = await db
        .storage
        .from("script-pdfs")
        .upload(path, file, {
          upsert: true,
          contentType: "application/pdf"
        });

      if (uploadError) {
        alert(
          "PDFのアップロードに失敗しました。\n" +
          uploadError.message
        );
        return;
      }

      pdf = db
        .storage
        .from("script-pdfs")
        .getPublicUrl(path)
        .data.publicUrl;
    }

    versions.push({
      name,
      date: version.querySelector(".vdate").value.trim(),
      pdf,
      body: version.querySelector(".vbody").value
    });
  }

  if (!versions.length) {
    alert("バージョンを1つ以上登録してください。");
    return;
  }

  const work = {
    id: oldId || id,
    title,
    cast: Number($("cast").value) || 1,
    runtime: $("runtime").value.trim(),
    description: $("description").value.trim(),
    versions
  };

  const oldData = data.slice();

  let historyType;

  if (existingWork) {
    const index = data.findIndex(
      item => String(item.id) === String(oldId)
    );

    data[index] = work;
    historyType = "REVISED";
  } else {
    if (data.some(item => String(item.id) === String(work.id))) {
      alert("同じ作品IDがすでにあります。");
      return;
    }

    data.push(work);
    historyType = "NEW";
  }

  $("saveWork").disabled = true;
  $("saveWork").textContent = "保存中…";

  try {
    await saveData();

    await addScriptHistory(work, historyType);

    $("editor").classList.add("hidden");
    alert("保存しました。公開ページにも反映されます。");
  } catch (error) {
    data = oldData;
    render();
    alert("保存に失敗しました。\n" + error.message);
  } finally {
    $("saveWork").disabled = false;
    $("saveWork").textContent = "保存する";
  }
};

// =====================================
// 感想管理パネル
// =====================================

function ensureCommentPanel() {
  if ($("commentPanel")) return;

  $("editor").insertAdjacentHTML("beforebegin", `
    <section id="commentPanel" class="panel">
      <h2>感想の管理</h2>

      <p style="font-size:13px;color:var(--muted)">
        投稿された感想を確認し、公開・非公開の切り替えや削除ができます。
      </p>

      <div class="toolbar">
        <button type="button" class="light" id="reloadComments">
          感想を再読み込み
        </button>

        <select id="commentFilter" style="max-width:220px">
          <option value="all">すべての感想</option>
          <option value="public">公開中</option>
          <option value="hidden">非公開</option>
        </select>

        <span id="commentCount" class="status"></span>
      </div>

      <div id="commentMessage" class="status"></div>
      <div id="commentList"></div>
    </section>
  `);

  $("reloadComments").onclick = loadComments;
  $("commentFilter").onchange = renderComments;
}

// =====================================
// 感想読み込み
// =====================================

async function loadComments() {
  if (!requireAdmin()) return;

  $("commentMessage").textContent = "感想を読み込んでいます…";

  const { data: result, error } = await db
    .from("script_comments")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    $("commentMessage").textContent =
      "感想を読み込めませんでした：" + error.message;
    $("commentList").innerHTML = "";
    return;
  }

  comments = result || [];
  renderComments();
  $("commentMessage").textContent = "";
}

// =====================================
// 感想一覧表示
// =====================================

function renderComments() {
  if (!requireAdmin()) return;

  const filter = $("commentFilter").value;

  const filtered = comments.filter(comment => {
    if (filter === "public") return comment.is_public === true;
    if (filter === "hidden") return comment.is_public === false;
    return true;
  });

  $("commentCount").textContent = `${filtered.length}件`;

  if (!filtered.length) {
    $("commentList").innerHTML =
      '<p style="font-size:13px;color:var(--muted)">感想はありません。</p>';
    return;
  }

  $("commentList").innerHTML = filtered.map(comment => {
    const date = comment.created_at
      ? new Date(comment.created_at).toLocaleString("ja-JP")
      : "日時不明";

    const isPublished = comment.is_public === true;

    return `
      <article class="application-item">
        <div style="font-size:12px;color:var(--muted)">
          作品：${esc(comment.script_title)}
        </div>

        <p style="margin:6px 0">
          <b>${esc(comment.display_name || "匿名")}</b>
          <span style="font-size:11px;color:var(--muted)">
            ／ ${esc(date)}
          </span>
        </p>

        <div style="white-space:pre-wrap;overflow-wrap:anywhere">
          ${esc(comment.comment)}
        </div>

        <p style="font-size:12px;margin-bottom:8px">
          状態：${isPublished ? "公開中" : "非公開"}
        </p>

        <div class="toolbar">
          ${isPublished ? `
            <button type="button" class="light"
              onclick="changeCommentVisibility('${esc(comment.id)}',false,this)">
              非公開にする
            </button>
          ` : `
            <button type="button"
              onclick="changeCommentVisibility('${esc(comment.id)}',true,this)">
              公開する
            </button>
          `}

          <button type="button" class="red"
            onclick="deleteComment('${esc(comment.id)}',this)">
            削除する
          </button>
        </div>
      </article>
    `;
  }).join("");
}

// =====================================
// 感想の公開・非公開
// =====================================

async function changeCommentVisibility(id, isPublic, button) {
  if (!requireAdmin()) return;

  button.disabled = true;

  const { error } = await db
    .from("script_comments")
    .update({ is_public: isPublic })
    .eq("id", id);

  button.disabled = false;

  if (error) {
    alert("公開状態を変更できませんでした。\n" + error.message);
    return;
  }

  const target = comments.find(
    item => String(item.id) === String(id)
  );

  if (target) target.is_public = isPublic;

  renderComments();
}

// =====================================
// 感想削除
// =====================================

async function deleteComment(id, button) {
  if (!requireAdmin()) return;

  if (!confirm("この感想を削除しますか？\n削除すると元に戻せません。")) {
    return;
  }

  button.disabled = true;

  const { error } = await db
    .from("script_comments")
    .delete()
    .eq("id", id);

  button.disabled = false;

  if (error) {
    alert("感想を削除できませんでした。\n" + error.message);
    return;
  }

  comments = comments.filter(
    item => String(item.id) !== String(id)
  );

  renderComments();
}

// =====================================
// ログイン
// =====================================

async function login() {
  const email = $("loginEmail").value.trim();
  const password = $("loginPassword").value;

  if (!email || !password) {
    $("loginStatus").textContent =
      "メールアドレスとパスワードを入力してください。";
    return;
  }

  $("loginStatus").textContent = "ログイン中…";
  $("loginButton").disabled = true;

  try {
    const { data: result, error } = await db.auth.signInWithPassword({
      email,
      password
    });

    if (error) throw error;

    if (!isAdmin(result.user)) {
      await db.auth.signOut();
      currentUser = null;

      $("loginStatus").textContent =
        "このアカウントには管理者権限がありません。";
      return;
    }

    $("loginStatus").textContent = "";
    await showAdmin(result.user);

  } catch (error) {
    $("loginStatus").textContent =
      "ログインできませんでした：" + error.message;
  } finally {
    $("loginButton").disabled = false;
  }
}

// =====================================
// 管理画面表示
// =====================================

async function showAdmin(user) {
  if (!isAdmin(user)) {
    await db.auth.signOut();

    currentUser = null;

    $("adminArea").classList.add("hidden");
    $("loginPanel").classList.remove("hidden");

    $("loginStatus").textContent =
      "このアカウントは管理者として登録されていません。";

    return;
  }

  currentUser = user;

  $("loginPanel").classList.add("hidden");
  $("adminArea").classList.remove("hidden");

  $("signedInAs").textContent =
    user.email || "管理者としてログイン中";

  ensureNoticePanel();
  ensureCommentPanel();

  try {
    await loadData();
  } catch (error) {
    alert("作品データの読み込みに失敗しました。\n" + error.message);
  }

  await loadNotice();
  await loadApplications();
  await loadComments();
}

// =====================================
// ログアウト
// =====================================

async function logout() {
  try {
    await db.auth.signOut();
  } catch (error) {
    console.error("ログアウトエラー:", error);
  }

  currentUser = null;
  applications = [];
  comments = [];

  $("adminArea").classList.add("hidden");
  $("loginPanel").classList.remove("hidden");

  $("loginPassword").value = "";
  $("loginStatus").textContent = "";
  $("applicationList").innerHTML = "";
  $("applicationCount").textContent = "";
  $("applicationMessage").textContent = "";

  if ($("commentList")) {
    $("commentList").innerHTML = "";
    $("commentCount").textContent = "";
    $("commentMessage").textContent = "";
  }

  if ($("noticeMessage")) {
    $("noticeMessage").value = "";
    $("noticeStatus").textContent = "";
    $("noticePublic").checked = true;
  }
}

$("loginButton").onclick = login;

$("loginPassword").addEventListener("keydown", event => {
  if (event.key === "Enter") login();
});

$("logoutButton").onclick = logout;

// =====================================
// 上演申請管理
// =====================================

const applicationStatuses = [
  "未確認",
  "確認中"
];

async function loadApplications() {
  if (!requireAdmin()) return;

  $("applicationMessage").textContent =
    "申請を読み込んでいます…";

  const { data: result, error } = await db
    .from("performance_applications")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    $("applicationMessage").textContent =
      "申請を読み込めませんでした：" + error.message;
    $("applicationList").innerHTML = "";
    return;
  }

  applications = result || [];
  renderApplications();
  $("applicationMessage").textContent = "";
}

function renderApplications() {
  if (!requireAdmin()) return;

  const filter = $("applicationFilter").value;

  const filtered = applications.filter(application => {
    if (filter === "all") return true;
    return (application.status || "未確認") === filter;
  });

  $("applicationCount").textContent = `${filtered.length}件`;

  if (!filtered.length) {
    $("applicationList").innerHTML =
      '<p style="font-size:13px;color:#786e5e">申請はありません。</p>';
    return;
  }

  $("applicationList").innerHTML = filtered.map(application => {
    const created = application.created_at
      ? new Date(application.created_at).toLocaleString("ja-JP")
      : "日時不明";

    const statusValue = applicationStatuses.includes(application.status)
      ? application.status
      : "未確認";

    return `
      <details class="application-item">
        <summary>
          ${esc(application.work_title)}
          <span class="app-meta">
            ／ ${esc(application.group_name)}
            ／ ${esc(statusValue)}
          </span>
        </summary>

        <div class="application-detail">
          <p><b>団体名：</b>${esc(application.group_name)}</p>
          <p><b>申請者：</b>${esc(application.applicant_name)}</p>
          <p><b>メールアドレス：</b>${esc(application.email)}</p>
          <p><b>作品：</b>${esc(application.work_title)}</p>
          <p><b>希望バージョン：</b>${esc(application.version || "指定なし")}</p>
          <p><b>上演予定日：</b>${esc(application.performance_date || "未定")}</p>
          <p><b>会場：</b>${esc(application.venue || "未定")}</p>
          <p><b>上演目的：</b>${esc(application.purpose || "未記入")}</p>
          <p><b>備考：</b>${esc(application.note || "なし")}</p>
          <p><b>申請日時：</b>${esc(created)}</p>

          <div class="application-actions">
            <label style="margin:0">
              申請状態
              <select class="application-status"
                data-id="${esc(application.id)}">
                ${applicationStatuses.map(value => `
                  <option value="${value}"
                    ${statusValue === value ? "selected" : ""}>
                    ${value}
                  </option>
                `).join("")}
              </select>
            </label>

            <button type="button"
              onclick="updateApplication('${esc(application.id)}',this)">
              状態を保存
            </button>

            <button type="button" class="red"
              onclick="deleteApplication('${esc(application.id)}',this)">
              申請を削除
            </button>
          </div>
        </div>
      </details>
    `;
  }).join("");
}

async function updateApplication(id, button) {
  if (!requireAdmin()) return;

  const select = document.querySelector(
    `.application-status[data-id="${CSS.escape(String(id))}"]`
  );

  if (!select) return;

  const newStatus = select.value;

  if (!applicationStatuses.includes(newStatus)) {
    alert("正しい申請状態を選択してください。");
    return;
  }

  button.disabled = true;

  const { error } = await db
    .from("performance_applications")
    .update({ status: newStatus })
    .eq("id", id);

  button.disabled = false;

  if (error) {
    alert("状態を保存できませんでした。\n" + error.message);
    return;
  }

  const target = applications.find(
    item => String(item.id) === String(id)
  );

  if (target) target.status = newStatus;

  renderApplications();
  $("applicationMessage").textContent = "申請状態を保存しました。";
}

async function deleteApplication(id, button) {
  if (!requireAdmin()) return;

  if (!confirm("この申請を削除しますか？")) return;

  button.disabled = true;

  const { error } = await db
    .from("performance_applications")
    .delete()
    .eq("id", id);

  button.disabled = false;

  if (error) {
    alert("申請を削除できませんでした。\n" + error.message);
    return;
  }

  applications = applications.filter(
    item => String(item.id) !== String(id)
  );

  renderApplications();
  $("applicationMessage").textContent = "申請を削除しました。";
}

$("reloadApplications").onclick = loadApplications;
$("applicationFilter").onchange = renderApplications;

// =====================================
// ログイン状態の復元
// =====================================

async function restoreLogin() {
  $("adminArea").classList.add("hidden");
  $("loginPanel").classList.remove("hidden");

  try {
    const { data: result, error } = await db.auth.getSession();

    if (error) throw error;

    if (result.session) {
      await showAdmin(result.session.user);
    }
  } catch (error) {
    console.error("ログイン状態の確認に失敗しました:", error);

    $("loginStatus").textContent =
      "ログイン状態を確認できませんでした。";
  }
}

restoreLogin();
