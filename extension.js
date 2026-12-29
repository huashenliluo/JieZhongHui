import { lib, game, ui, get, ai, _status } from "noname";
import { skills } from './skills.js';
import { translates } from './translates.js';
import { characters } from './characters.js';
import preContent from './precontent.js';
import update from './update.js';
import { bindVoice } from './utils.js';
export const type = "extension";
export default function () {
  return {
    name: "界钟会", editable: false, connect: true, arenaReady: function () {
      bindVoice("zxin_tiaoxin", "zxin_xiahouba", [ //该id取决于你为你的改将起的什么id
        "skill/tiaoxin_xiahouba1.mp3",
        "skill/tiaoxin_xiahouba2.mp3"
      ]);
      bindVoice("ollongdan", "sp_zxin_jiangwei", [
        "skill/longdan_sha1.mp3"
      ]);
      bindVoice("sbshensu", "zxin_xiahouba", [
        "skill/shensu1_xiahouba1.mp3",
        "skill/shensu1_xiahouba2.mp3"
      ]);
      bindVoice("sbpaoxiao", "zxin_xiahouba", [
        "skill/paoxiao_xiahouba1.mp3",
        "skill/paoxiao_xiahouba2.mp3"
      ]);
      bindVoice("ollongdan", "sp_zxin_zhaoyun", [
        "skill/longdan_sha_sp_zhaoyun1.mp3",
        "skill/longdan_sha_sp_zhaoyun2.mp3"
      ]);
      bindVoice("ollongdan", "sp_zxin_zhaoyun1", [
        "ext:界钟会/audio/skill/longdan1.mp3",
        "ext:界钟会/audio/skill/longdan2.mp3"
      ], [
        "进退有余，方可立于不败之地。",
        "一身肝胆，云何曾怕过！"
      ]);
      bindVoice("ollongdan", "zxin_zhaoyun", [
        "ext:界钟会/audio/skill/longdan3.mp3",
        "ext:界钟会/audio/skill/longdan4.mp3"
      ], [
        "单骑战破万马群，长坂扬威映斜曛。", 
        "豪情龙枪随义胆，敢教英雄伏忠魂。"
      ]);
      bindVoice("zxin_chongzhen", "zxin_zhaoyun", [
        "ext:界钟会/audio/skill/zxin_chongzhen3.mp3",
        "ext:界钟会/audio/skill/zxin_chongzhen4.mp3"
      ], [
        "冲阵斩将者，常山赵子龙也！",
        "纵对千军万马，云亦独往矣！"
      ]);
      // 决堰·宝物栏授予的「集智」：集智是本体技能，不能用 audio 字段改写
      bindVoice("rejizhi", "zxin_lukang", [
        "skill/rejizhi_lukang1.mp3"
      ]);
      // 曹纯缮甲版本切换
      const version = lib.config["extension_界钟会_caochun_shanjia_version"] || "classic";
      const skills = version === "remastered" ? ["sp_xshanjia"] : ["sp_shanjia"];

      // 同时修改 lib.character 和 lib.characterPack，确保选将界面和游戏内都生效
      if (lib.character["sp_caochun"]) {
        lib.character["sp_caochun"].skills = skills;
      }
      if (lib.characterPack["界钟会"] && lib.characterPack["界钟会"]["sp_caochun"]) {
        lib.characterPack["界钟会"]["sp_caochun"].skills = skills;
      }

      if (lib.skill.zxin_piliche_sync && !lib.skill.global.includes("zxin_piliche_sync")) {
        game.addGlobalSkill("zxin_piliche_sync");
      }
    }, content: function (config, pack) {
      var enabled = config.random_skin_enabled;
      if (typeof enabled === "string") {
        enabled = enabled === "true";
      }
      lib.config.random_skin_enabled = enabled;
      if (lib.config["extension_界钟会_auto_update"] && navigator.onLine) {
        update(false);
      }
    }, prepare: function () {

    }, precontent: preContent, help: {}, config: {
      random_skin_enabled: {
        name: "启用随机皮肤",
        init: false,
        item: {
          true: "开启",
          false: "关闭",
        },
      },
      caochun_shanjia_version: {
        name: "曹纯缮甲版本",
        init: "classic",
        item: {
          classic: "重制版",
          remastered: "经典版",
        },
      },
      update_source: {
        name: "更新镜像源",
        init: "0",
        item: {
          0: "扩展官方源",
          1: "GitHub官方源",
          2: "gh-proxy全球镜像",
          3: "gh-proxy国内镜像",
          4: "tvv.tw镜像源",
        },
      },
      auto_update: {
        name: "自动检测更新",
        init: true,
        intro: "启动游戏时自动检查更新",
      },
      check_update: {
        name: `<span style="color:#4caf50;text-decoration: underline">检查更新`,
        clear: true,
        onclick: async function () {
          this.innerHTML = `<span style="color:#f61515ff;text-decoration: underline">正在检测更新...`;
          try {
            await update(true);
            this.innerHTML = `<span style="color:#4caf50;text-decoration: underline">更新完成`;
          } catch {
            this.innerHTML = `<span style="color:#f44336;text-decoration: underline">更新失败`;
          }
          setTimeout(() => {
            this.innerHTML = `<span style="color:#4caf50;text-decoration: underline">检查更新`;
          }, 2000);
        },
      },
    }, package: {
      character: characters,
      card: {
        card: {
          // 刘晔专属装备：由破橹创建/取得，不加入牌堆洗牌列表（list 为空）
          zxin_piliche: {
            fullskin: true,
            image: "ext:界钟会/image/card/zxin_piliche.png",
            derivation: "zxin_liuye",
            cardcolor: "diamond",
            type: "equip",
            subtype: "equip5",
            ai: {
              equipValue: 10,
            },
            skills: ["zxin_piliche"],
            cardPrompt(card) {
              const num = typeof card.storage?.zxin_durability === "number" ? card.storage.zxin_durability : 3;
              return "此牌当前拥有" + num + "点耐久度。" + lib.translate.zxin_piliche_info;
            },
          },
        },
        translate: {
          zxin_piliche: "霹雳车",
          zxin_piliche_info: "锁定技，你使用牌无距离限制。你造成的伤害+X（X为此牌上的牌数）。你对其他角色造成伤害后，弃置其装备区内所有牌。此牌初始拥有3点耐久度，耐久度大于0时，当此牌离开你的装备区时，改为减少1点耐久度并防止之。",
        },
        list: [],
      },
      skill: {
        skill: skills,
        translate: translates,
      },

      intro: `
  <span style="color:#4A90E2;font-size:1.2em;font-weight:bold;">✦ 最喜欢自娱自乐的一集</span><br>
  <span style="color:#2E86DE;font-size:1em;">当前版本：<b>3.3.7</b></span><br>
  <span style="color:#5DADE2;font-size:0.9em;">👤 作者：离洛</span><br>
  <span style="color:#85C1E9;font-size:0.9em;">💡 祝游戏愉快！</span>
`,
      /*author: "离洛",*/
      diskURL: "",
      forumURL: "",
      version: "3.3.7",
    }, files: { "character": [], "card": [], "skill": [], "audio": [] }
  }
};
