import { lib, game, ui, get, ai, _status } from "../../../noname.js";
import { createProgress } from "../../../noname/library/update.js";

// 界钟会扩展在线更新。
// 手动：扩展设置里的「检查更新」按钮调用 update(true)。
// 自动：游戏 content 阶段按配置调用 update(false)，每次会话只检查一次。
// 更新源为公开仓库 huashenliluo/JieZhongHui，清单 manifest.json 记录每个文件相对扩展目录的路径与 SHA-1。
const EXT_NAME = "界钟会";
const REPO_BASE = "https://raw.githubusercontent.com/huashenliluo/JieZhongHui/refs/heads/main/";
// 与设置项 update_source 的选项编号一一对应：
// 0 扩展官方源 / 1 GitHub官方源 / 2 gh-proxy全球镜像 / 3 gh-proxy国内镜像 / 4 tvv.tw镜像源
const MIRRORS = ["https://proxy.aestarin.com/", "", "https://gh-proxy.com/", "https://hk.gh-proxy.com/", "https://tvv.tw/"];
const SESSION_KEY = "jzh_update_checked";

export default async (manual) => {
  try {
    if (_status.connectMode && manual) {
      alert("联机状态下无法更新");
      throw new Error("联机状态下无法更新");
    }
    if (!window.navigator.onLine && manual) {
      alert("断网状态下无法检查更新，请检查网络连接");
      throw new Error("网络连接失败");
    }
    if (!manual && sessionStorage.getItem(SESSION_KEY)) return;

    game.importedPack = true;
    const source = lib.config["extension_界钟会_update_source"];
    const primary = MIRRORS[source] || "";
    let mirror = "";
    let manifest = null;
    // 按「当前所选源 → 其余镜像」顺序逐个尝试拉取清单
    for (const u of [primary, ...MIRRORS.filter((x) => x !== primary)]) {
      try {
        const res = await fetch(`${u}${REPO_BASE}manifest.json`);
        if (res.ok) {
          manifest = await res.json();
          mirror = u;
          break;
        }
      } catch (e) {
        console.warn(`[界钟会] 镜像 ${u || "默认"} 请求异常:`, e);
      }
    }
    if (!manifest || !manifest.files) {
      const msg = "清单文件获取失败，请检查网络连接";
      if (manual) alert(msg);
      throw new Error(msg);
    }

    // 逐文件比对本地 SHA-1，收集缺失或不一致的文件
    const remoteFiles = manifest.files;
    const needUpdate = [];
    const toHex = (buf) => Array.from(new Uint8Array(buf), (x) => x.toString(16).padStart(2, "0")).join("");
    const entries = Object.entries(remoteFiles);
    for (let i = 0; i < entries.length; i += 5) {
      await Promise.all(
        entries.slice(i, i + 5).map(async ([rel, hash]) => {
          const path = `extension/${EXT_NAME}/${rel}`;
          if ((await game.promises.checkFile(path)) !== 1) {
            needUpdate.push(rel);
            return;
          }
          try {
            const localHash = toHex(await crypto.subtle.digest("SHA-1", await game.promises.readFile(path)));
            if (localHash !== hash) needUpdate.push(rel);
          } catch {
            needUpdate.push(rel);
          }
        })
      );
    }

    delete game.importedPack;
    sessionStorage.setItem(SESSION_KEY, "1");
    if (!needUpdate.length) {
      if (manual) alert("已经是最新版本，无需更新");
      return;
    }
    if (!confirm(`《界钟会》发现新版本 ${manifest.version}\n${needUpdate.length} 个文件需更新，是否继续？\n更新说明:\n${manifest.update || "无"}`)) return;

    const prog = createProgress(`更新 ${EXT_NAME} 扩展`, needUpdate.length);
    game.importedPack = true;
    let done = false;
    try {
      for (let i = 0; i < needUpdate.length; i++) {
        const rel = needUpdate[i];
        prog.setProgressValue(i + 1);
        prog.setFileName(`正在下载：${rel}`);
        const res = await fetch(`${mirror}${REPO_BASE}${rel}`);
        if (!res.ok) throw new Error(`下载失败: ${rel}`);
        const data = await res.arrayBuffer();
        const full = `extension/${EXT_NAME}/${rel}`;
        const parts = full.split("/");
        const fileName = parts.pop();
        const dir = parts.join("/");
        await game.promises.createDir(dir);
        await game.promises.writeFile(data, dir, fileName);
      }
      // 写回清单
      await game.promises.writeFile(JSON.stringify(manifest, null, 2), `extension/${EXT_NAME}`, "manifest.json");
      // 清理清单之外的多余旧文件
      const clean = async (path, prefix = "") => {
        const [dirs, files] = await game.promises.getFileList(path);
        let list = files.map((f) => (prefix ? `${prefix}/${f}` : f));
        for (const d of dirs) list = list.concat(await clean(`${path}/${d}`, prefix ? `${prefix}/${d}` : d));
        return list;
      };
      const stale = (await clean(`extension/${EXT_NAME}`)).filter((f) => !remoteFiles[f] && f !== "manifest.json");
      if (stale.length) {
        const cleanProg = createProgress("清理文件", stale.length);
        try {
          for (let i = 0; i < stale.length; i++) {
            cleanProg.setProgressValue(i + 1);
            await game.promises.removeFile(`extension/${EXT_NAME}/${stale[i]}`);
          }
        } finally {
          cleanProg.remove();
        }
      }
      done = true;
    } finally {
      prog.remove();
      delete game.importedPack;
      if (done) {
        alert("更新完成！");
        game.reload();
      }
    }
  } catch (e) {
    if (manual) alert(e);
    console.warn(e);
    delete game.importedPack;
  }
};
