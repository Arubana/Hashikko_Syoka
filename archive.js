/* 初期サンプル脚本 */

const defaultScripts=[
  {
    id:"irohare",
    title:"色晴",
    cast:2,
    runtime:"約45分",
    description:"",
    versions:[
      {
        name:"第1版・初稿",
        date:"2026.10.01",
        pdf:"pdf/irohare_v1_sample.pdf",
        body:"【本文差し替え用サンプル】\n\nここに脚本本文を掲載します。\n\nト書きや台詞を含む全文を、実際の作品に差し替えてください。\n\n―― 幕 ――"
      },
      {
        name:"第2版・改訂版",
        date:"2026.10.20",
        pdf:"pdf/irohare_v2_sample.pdf",
        body:"【第2版・本文差し替え用サンプル】\n\n改訂した脚本本文をここに掲載します。"
      },
      {
        name:"第3版・上演用",
        date:"2026.11.22",
        pdf:"pdf/irohare_v3_sample.pdf",
        body:"【第3版・本文差し替え用サンプル】\n\n上演用の確定稿をここに掲載します。"
      }
    ]
  },
  {
    id:"haru",
    title:"春思、隅っこの舞台にて。",
    cast:3,
    runtime:"約30分",
    description:"",
    versions:[
      {
        name:"第1版・初稿",
        date:"2026.11.18",
        pdf:"pdf/harushi_v1_sample.pdf",
        body:"【本文差し替え用サンプル】\n\nここに「春思、隅っこの舞台にて。」の脚本本文を掲載します。"
      }
    ]
  },
  {
    id:"sample",
    title:"作品サンプル",
    cast:4,
    runtime:"約20分",
    description:"",
    versions:[
      {
        name:"第1版",
        date:"2026.11.01",
        pdf:"pdf/sample_v1_sample.pdf",
        body:"【本文差し替え用サンプル】\n\nここに脚本本文を掲載します。"
      }
    ]
  }
];

/* Supabase接続 */

const db=window.supabase.createClient(
  window.SUPABASE_URL,
  window.SUPABASE_ANON_KEY
);

let scripts=defaultScripts;
let currentCommentScriptId=null;

const rows=document.getElementById("scriptRows");

/* HTMLエスケープ */

function escapeHtml(v){
  return String(v??"").replace(/[&<>"']/g,c=>({
    "&":"&amp;",
    "<":"&lt;",
    ">":"&gt;",
    '"':"&quot;",
    "'":"&#39;"
  }[c]));
}

function escapeAttr(v){
  return String(v??"").replace(/[^a-zA-Z0-9_-]/g,"");
}

function safePdfUrl(value){
  const url=String(value||"").trim();

  if(!url)return "";

  if(/^https?:\/\//i.test(url))return url;

  if(url.startsWith("/")||/^[a-zA-Z0-9_./-]+$/.test(url)){
    if(url.includes(".."))return "";
    return url;
  }

  return "";
}

/* 脚本一覧の表示 */

function render(){

  const searchEl=document.getElementById("search");
  const castEl=document.getElementById("cast");
  const countEl=document.getElementById("count");
  const emptyEl=document.getElementById("empty");
  if(!rows || !searchEl || !castEl || !countEl || !emptyEl){ refreshApplyWorks(); return; }
  const q=searchEl.value.trim().toLowerCase();
  const c=castEl.value;

  const filtered=scripts.filter(s=>
    (!q||(String(s.title||"")+" "+String(s.description||"")).toLowerCase().includes(q))&&
    (!c||(c==="4"?Number(s.cast)>=4:Number(s.cast)===Number(c)))
  );

  rows.innerHTML=filtered.map(s=>`
    <tr>
      <td>
        <strong>${escapeHtml(s.title)}</strong>
        <small>${Number(s.cast)||"—"}人</small>
      </td>

      <td>${escapeHtml(s.runtime||"未設定")}</td>

      <td>${(s.versions||[]).length}版</td>

      <td>
        <div class="actions">
          <button class="btn small" onclick="showVersions('${escapeAttr(s.id)}')">
            版を選ぶ
          </button>
        </div>
      </td>
    </tr>
  `).join("");

  countEl.textContent=
    `${filtered.length}作品を表示`;

  emptyEl.style.display=
    filtered.length?"none":"block";

  refreshApplyWorks();
}
/* バージョン選択 */

function showVersions(id){

  if(!document.getElementById("reader"))return;

  const s=scripts.find(x=>String(x.id)===String(id));
  if(!s)return;

  currentCommentScriptId=String(id);

  document.getElementById("readerTitle").textContent=s.title;

  document.getElementById("readerDetails").textContent=
    `${s.runtime||"上演時間未設定"} ／ ${s.cast||"—"}人 ／ ${s.description||""}`;

  document.getElementById("readerVersion").textContent=
    "読みたい版を選択してください";

  document.getElementById("versionChoices").innerHTML=
    (s.versions||[]).map((v,i)=>{

      const pdf=safePdfUrl(v.pdf);

      return `
        <button class="btn small"
          onclick="readVersion('${escapeAttr(id)}',${i})">
          ${escapeHtml(v.name)}
        </button>

        ${pdf?`
          <a class="btn light small"
            href="${escapeHtml(pdf)}"
            target="_blank"
            rel="noopener">
            PDF
          </a>
        `:""}

      `;
    }).join("");

  document.getElementById("reader").classList.add("open");

  loadComments(id);
}


/* 脚本本文 */

function readVersion(id,i){

  if(!document.getElementById("reader"))return;

  const s=scripts.find(x=>String(x.id)===String(id));
  const v=s?.versions?.[i];

  if(!s||!v)return;

  document.getElementById("readerTitle").textContent=s.title;

  document.getElementById("readerVersion").textContent=
    (v.name||"")+" ／ "+(v.date||"");

  document.getElementById("readerBody").textContent=
    v.body||"本文は準備中です。";
}

/* 脚本本文 */

function readVersion(id,i){

  if(!document.getElementById("reader"))return;
  const s=scripts.find(x=>String(x.id)===String(id));
  const v=s?.versions?.[i];

  if(!s||!v)return;

  document.getElementById("readerTitle").textContent=s.title;

  document.getElementById("readerVersion").textContent=
    (v.name||"")+" ／ "+(v.date||"");

  document.getElementById("readerBody").textContent=
    v.body||"本文は準備中です。";
}

/* 閲覧画面を閉じる */

function closeReader(){

  const reader=document.getElementById("reader");
  if(reader)reader.classList.remove("open");

  currentCommentScriptId=null;
}

const readerEl=document.getElementById("reader");
if(readerEl) readerEl.addEventListener("click",e=>{
  if(e.target.id==="reader")closeReader();
});

document.addEventListener("keydown",e=>{
  if(e.key==="Escape" && document.getElementById("reader"))closeReader();
});

/* 検索 */

["search","cast"].forEach(id=>{
  const el=document.getElementById(id);
  if(el)el.addEventListener("input",render);
});

/* 上演申請の作品選択 */

const applyWork=document.getElementById("applyWork");

function refreshApplyWorks(){

  if(!applyWork)return;

  const current=applyWork.value;

  applyWork.innerHTML=
    '<option value="">作品を選択</option>';

  scripts.forEach(s=>{

    const o=document.createElement("option");

    o.value=s.title;
    o.textContent=s.title;

    applyWork.appendChild(o);
  });

  if(current)applyWork.value=current;
}

/* お知らせの読み込み */

async function loadSiteNotice(){

  const noticeElement=document.getElementById("siteNotice");
  const textElement=document.getElementById("siteNoticeText");

  if(!noticeElement||!textElement)return;

  try{

    const {data,error}=await db
      .from("site_notice")
      .select("message")
      .eq("id",1)
      .eq("is_public",true)
      .maybeSingle();

    if(error)throw error;

    if(!data||!data.message||!data.message.trim()){

      noticeElement.classList.add("hidden");
      return;
    }

    textElement.textContent=data.message;

    noticeElement.classList.remove("hidden");

  }catch(err){

    console.error("お知らせの読み込みに失敗しました:",err);

    noticeElement.classList.add("hidden");
  }
}

/* 上演申請 */

const applicationForm=document.getElementById("application");
if(applicationForm) applicationForm.addEventListener("submit",async e=>{

  e.preventDefault();

  const form=e.currentTarget;

  const d=Object.fromEntries(new FormData(form).entries());

  const message=document.getElementById("formMessage");

  if(!confirm(
    `次の内容で上演申請を送信します。\n\n団体：${d.group}\n申請者：${d.person}\n作品：${d.work}\n上演予定日：${d.date||"未定"}\n\n送信してよろしいですか？`
  ))return;

  message.textContent="送信しています…";

  try{

    const {error}=await db.from("performance_applications").insert([{

      group_name:d.group,
      applicant_name:d.person,
      email:d.email,
      work_title:d.work,
      version:d.version||null,
      performance_date:d.date||null,
      venue:d.venue||null,
      purpose:d.purpose||null,
      note:d.note||null

    }]);

    if(error)throw error;

    message.textContent=
      "申請を送信しました。ありがとうございます。";

    form.reset();

  }catch(err){

    console.error(err);

    message.textContent=
      "送信できませんでした。時間をおいて再度お試しください。";

    alert("申請の送信に失敗しました："+err.message);
  }
});

/* 感想一覧の読み込み */

async function loadComments(scriptId){

  if(!document.getElementById("commentList"))return;
  const list=document.getElementById("commentList");
  const message=document.getElementById("commentMessage");

  list.innerHTML=
    '<div class="comment-empty">感想を読み込んでいます…</div>';

  message.textContent="";

  try{

    const {data,error}=await db
      .from("script_comments")
      .select("id,script_id,display_name,comment,created_at")
      .eq("script_id",String(scriptId))
      .eq("is_public",true)
      .order("created_at",{ascending:false});

    if(error)throw error;

    if(!data||data.length===0){

      list.innerHTML=
        '<div class="comment-empty">まだ感想はありません。最初の感想を投稿してみませんか？</div>';

      return;
    }

    list.innerHTML=data.map(item=>`

      <article class="comment-item">

        <div class="comment-item-head">

          <span class="comment-item-name">
            ${escapeHtml(item.display_name||"匿名")}
          </span>

          <span class="comment-item-date">
            ${formatDate(item.created_at)}
          </span>

        </div>

        <div class="comment-item-body">
          ${escapeHtml(item.comment||"")}
        </div>

      </article>

    `).join("");

  }catch(err){

    console.error("感想の読み込みに失敗しました",err);

    list.innerHTML=
      '<div class="comment-empty">感想を読み込めませんでした。時間をおいて再度お試しください。</div>';
  }
}

/* 日付表示 */

function formatDate(value){

  if(!value)return "";

  const date=new Date(value);

  if(Number.isNaN(date.getTime()))return "";

  return date.toLocaleDateString("ja-JP",{
    year:"numeric",
    month:"2-digit",
    day:"2-digit"
  });
}

/* 感想投稿 */

const commentSubmitButton=document.getElementById("commentSubmit");
if(commentSubmitButton) commentSubmitButton.addEventListener("click",async()=>{

  const button=document.getElementById("commentSubmit");

  const nameInput=document.getElementById("commentName");

  const commentInput=document.getElementById("commentText");

  const message=document.getElementById("commentMessage");

  if(!currentCommentScriptId){

    message.textContent="作品を選択してください。";

    return;
  }

  const displayName=nameInput.value.trim()||"匿名";

  const comment=commentInput.value.trim();

  if(displayName.length>30){

    message.textContent=
      "お名前は30文字以内で入力してください。";

    return;
  }

  if(!comment){

    message.textContent="感想を入力してください。";

    commentInput.focus();

    return;
  }

  if(comment.length>500){

    message.textContent=
      "感想は500文字以内で入力してください。";

    return;
  }

  if(!confirm("この感想を公開します。よろしいですか？"))return;

  button.disabled=true;

  message.textContent="投稿しています…";

  const selectedScript=
    scripts.find(s=>String(s.id)===currentCommentScriptId);

  try{

    const {error}=await db.from("script_comments").insert([{

      script_id:currentCommentScriptId,
      script_title:selectedScript?.title||"",
      display_name:displayName,
      comment:comment,
      is_public:true

    }]);

    if(error)throw error;

    nameInput.value="";
    commentInput.value="";

    message.textContent=
      "感想を投稿しました。ありがとうございます！";

    await loadComments(currentCommentScriptId);

  }catch(err){

    console.error("感想の投稿に失敗しました",err);

    message.textContent=
      "投稿できませんでした。時間をおいて再度お試しください。";

    alert("感想の投稿に失敗しました："+err.message);

  }finally{

    button.disabled=false;
  }
});

/* 新着・更新履歴 */

async function loadHistory(){

  const container=document.getElementById("historyCards");
  if(!container)return;

  try{

    const {data,error}=await db
      .from("script_history")
      .select("id,script_id,script_title,update_type,version_name,note,created_at")
      .order("created_at",{ascending:false})
      .limit(9);

    if(error)throw error;

    if(!data||data.length===0){

      container.innerHTML=
        '<div class="history-empty">まだ更新履歴はありません。新しい脚本が登録されると、ここに表示されます。</div>';

      return;
    }

    container.innerHTML=data.map(item=>{

      const type=String(item.update_type||"").toUpperCase();

      const label=
        type==="NEW"?"NEW":
        type==="REVISED"?"REVISED":
        escapeHtml(item.update_type||"UPDATE");

      const date=formatDate(item.created_at);

      const detail=
        item.note||item.version_name||"作品情報を更新しました。";

      return `
        <article class="card">

          <span class="pill">${label}</span>

          <h3>${escapeHtml(item.script_title||"作品")}</h3>

          <div class="meta">
            ${escapeHtml(date)}　／　
            ${escapeHtml(item.version_name||"")}
          </div>

          <p>${escapeHtml(detail)}</p>

        </article>
      `;

    }).join("");

  }catch(err){

    console.error("更新履歴の読み込みに失敗しました",err);

    container.innerHTML=
      '<div class="history-empty">更新履歴を読み込めませんでした。管理者がデータベースの設定を確認してください。</div>';
  }
}

/* 公開脚本データの読み込み */

async function loadPublicArchive(){

  try{

    const {data,error}=await db
      .from("script_archive")
      .select("scripts")
      .eq("id",1)
      .maybeSingle();

    if(error)throw error;

    if(data&&Array.isArray(data.scripts)){
      scripts=data.scripts;
    }

  }catch(e){

    console.warn("公開アーカイブを読み込めませんでした。",e);
  }

  render();
}

/* 初期表示 */

render();

loadPublicArchive();

loadHistory();

loadSiteNotice();
