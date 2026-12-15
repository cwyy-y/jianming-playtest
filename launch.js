const start = document.querySelector('#start');
const game = document.querySelector('#game');
const cover = document.querySelector('#cover');
const progress = document.querySelector('#progress');
const status = document.querySelector('#status');

start.addEventListener('click', async () => {
  const missing = Engine.getMissingFeatures({threads: false});
  if (missing.length) {
    status.textContent = '当前浏览器缺少 ' + missing.join('、') + '。请使用启用硬件加速的桌面 Chrome 或 Edge。';
    return;
  }
  start.hidden = true;
  progress.hidden = false;
  status.textContent = '正在加载游戏资源';
  try {
    const engine = new Engine({
      canvas: game,
      executable: 'index',
      mainPack: 'index.pck',
      canvasResizePolicy: 2,
      focusCanvas: true,
      fileSizes: {'index.pck':489335972, 'index.wasm':39514754},
    });
    await engine.startGame({
      onProgress(received, total) {
        if (total > 0) {
          progress.max = total;
          progress.value = received;
          status.textContent = '正在加载游戏资源　' + Math.floor(received / total * 100) + '%';
        }
      },
    });
    cover.hidden = true;
    game.focus();
  } catch (error) {
    progress.hidden = true;
    status.textContent = '游戏加载失败。请刷新页面重试。' + (error.message ? ' ' + error.message : '');
    console.error(error);
  }
});
