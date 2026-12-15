const start = document.querySelector('#start');
const game = document.querySelector('#game');
const cover = document.querySelector('#cover');
const progress = document.querySelector('#progress');
const status = document.querySelector('#status');
const accessInput = document.querySelector('#ai-code');
const dialogueURL = 'https://jianming-dialogue.wei572723479.chatgpt.site/v1/dialogue';
const nativeFetch = window.fetch.bind(window);
let playtestCode = '';

window.fetch = (resource, options) => {
  const url = new URL(resource instanceof Request ? resource.url : resource, document.baseURI);
  if (url.href !== dialogueURL || !playtestCode) return nativeFetch(resource, options);
  const headers = new Headers(options?.headers ?? (resource instanceof Request ? resource.headers : undefined));
  headers.set('X-Playtest-Code',playtestCode);
  return nativeFetch(resource,{...options,headers,redirect:'error'});
};

async function enableDialogue() {
  const code = accessInput.value.trim();
  if (!code) return;
  status.textContent = '正在验证 AI 访问码';
  let response;
  try {
    response = await nativeFetch(dialogueURL,{
      headers:{'X-Playtest-Code':code},
      cache:'no-store',
      redirect:'error',
      signal:AbortSignal.timeout(10000),
    });
  } catch {
    throw new Error('暂时无法连接 AI 对话服务，请重试或清空访问码后离线开始。');
  }
  if(!response.ok){
    throw new Error(response.status === 401 ? 'AI 访问码有误，请重新输入。' : 'AI 对话服务暂不可用，请稍后重试。');
  }
  playtestCode = code;
  accessInput.value = '';
}

async function begin() {
  const missing = Engine.getMissingFeatures({threads:false});
  if(missing.length){
    status.textContent = '当前浏览器缺少 '+missing.join('、')+'。请使用启用硬件加速的桌面 Chrome 或 Edge。';
    return;
  }
  if(start.disabled) return;
  start.disabled = true;
  try {
    await enableDialogue();
  } catch(error){
    status.textContent = error.message;
    start.disabled = false;
    return;
  }
  start.hidden = true;
  progress.hidden = false;
  status.textContent = '正在加载游戏资源';
  try {
    const engine = new Engine({
      canvas:game,
      executable:'index',
      mainPack:'index.pck',
      canvasResizePolicy:2,
      focusCanvas:true,
      fileSizes:{'index.pck':489336292,'index.wasm':39514754},
    });
    await engine.startGame({
      onProgress(received,total) {
        if(total<=0) return;
        progress.max=total;
        progress.value=received;
        status.textContent='正在加载游戏资源　'+Math.min(100,Math.floor(received/total*100))+'%';
      },
    });
    cover.hidden=true;
    game.focus();
  } catch(error){
    progress.hidden=true;
    status.textContent='游戏加载失败。请刷新页面重试。';
    console.error(error);
  }
}

start.addEventListener('click',begin);
accessInput.addEventListener('keydown',event=>{
  if(event.key==='Enter') begin();
});
