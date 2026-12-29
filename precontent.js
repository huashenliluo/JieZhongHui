import { lib, game, ui, get, ai, _status } from "../../../noname.js";
import { characters } from './characters.js';
export default function (config) {
    // 皮肤注册
    lib.characterSubstitute["zxin_zhonghui"] = [
        ["zxin_zhonghui1", ["ext:界钟会/image/zxin_zhonghui1.jpg", "die:ext:界钟会/audio/die/zxin_zhonghui1.mp3"]],
        ["zxin_zhonghui2", ["ext:界钟会/image/zxin_zhonghui2.jpg", "die:ext:界钟会/audio/die/zxin_zhonghui2.mp3"]],
        ["zxin_zhonghui3", ["ext:界钟会/image/zxin_zhonghui3.jpg", "die:ext:界钟会/audio/die/zxin_zhonghui3.mp3"]],
    ];
    lib.characterSubstitute["zxin_zhugeliang"] = [
        ["zxin_zhugeliang1", ["ext:界钟会/image/zxin_zhugeliang1.jpg", "die:ext:界钟会/audio/die/zxin_zhugeliang1.mp3"]],
    ];
    lib.characterSubstitute["sp_shen_pangtong"] = [
        ["sp_shen_pangtong1", ["ext:界钟会/image/sp_shen_pangtong1.jpg", "die:ext:界钟会/audio/die/sp_shen_pangtong1.mp3"]],
    ];
    lib.characterSubstitute["sp_quyi"] = [
        ["sp_quyi1", ["ext:界钟会/image/sp_quyi1.jpg", "die:ext:界钟会/audio/die/sp_quyi1.mp3"]],
    ];
    lib.characterSubstitute["sp_caochun"] = [
        ["sp_caochun1", ["ext:界钟会/image/sp_caochun1.jpg", "die:ext:界钟会/audio/die/sp_caochun1.mp3"]],
    ];
    lib.characterSubstitute["sp_shen_guojia"] = [
        ["sp_shen_guojia1", ["ext:界钟会/image/sp_shen_guojia1.jpg", "die:ext:界钟会/audio/die/sp_shen_guojia1.mp3"]],
        ["sp_shen_guojia2", ["ext:界钟会/image/sp_shen_guojia2.jpg", "die:ext:界钟会/audio/die/sp_shen_guojia2.mp3"]],
    ];
    lib.characterSubstitute["sp_zxin_jiangwei"] = [
        ["sp_zxin_jiangwei1", ["ext:界钟会/image/sp_zxin_jiangwei1.jpg", "die:ext:界钟会/audio/die/sp_zxin_jiangwei1.mp3"]],
    ];
    lib.characterSubstitute["sp_zxin_zhaoyun"] = [
        ["sp_zxin_zhaoyun1", ["ext:界钟会/image/sp_zxin_zhaoyun1.jpg", "die:ext:界钟会/audio/die/sp_zxin_zhaoyun1.mp3"]],
    ];
    lib.characterSubstitute["sp_shen_lvmeng"] = [
        ["sp_shen_lvmeng1", ["ext:界钟会/image/sp_shen_lvmeng1.jpg", "die:ext:界钟会/audio/die/sp_shen_lvmeng1.mp3"]],
    ];
    lib.skill._random_skin_listener = {
        charlotte: true,
        forced: true,
        popup: false,
        trigger: {
            global: "gameStart",
        },
        filter: function (event, player) {
            var enabled = lib.config.random_skin_enabled;
            if (typeof enabled === "string") {
                enabled = enabled === "true";
            }
            if (lib._random_skin_applied) {
                return false;
            }
            return enabled !== false;
        },
        content: function (event, trigger, player) {
            lib._random_skin_applied = true;
            const myCharacters = {
                "zxin_zhonghui": ["zxin_zhonghui1", "zxin_zhonghui2", "zxin_zhonghui3"],
                "zxin_zhugeliang": ["zxin_zhugeliang1"],
                "sp_shen_pangtong": ["sp_shen_pangtong1"],
                "sp_quyi": ["sp_quyi1"],
                "sp_caochun": ["sp_caochun1"],
                "sp_shen_guojia": ["sp_shen_guojia1", "sp_shen_guojia2"],
                "sp_zxin_jiangwei": ["sp_zxin_jiangwei1"],
                "sp_zxin_zhaoyun": ["sp_zxin_zhaoyun1"],
                "sp_shen_lvmeng": ["sp_shen_lvmeng1"],
            };

            for (let i = 0; i < game.players.length; i++) {
                let player2 = game.players[i];
                let list = myCharacters[player2.name1];
                if (list && list.length) {
                    let chosen = list.randomGet();
                    player2.changeSkin({ characterName: player2.name1 }, chosen);
                }
            }
        },
        "skill_id": "_random_skin_listener",
        "_priority": 0,
    };
    const caochunVersion = config?.caochun_shanjia_version || "classic";
    if (lib.character["sp_caochun"]) {
        lib.character["sp_caochun"].skills =
            caochunVersion === "remastered" ? ["sp_xshanjia"] : ["sp_shanjia"];
    }
    lib.dynamicTranslate.zxin_jueqing = function (player) {
        if (player && player.storage && player.storage.zxin_jueqing_rewrite) {
            return "锁定技，你即将造成的伤害视为失去体力。";
        }
        return "当你对其他角色造成非传导伤害时，你可以失去等量体力，然后令此伤害翻倍。若如此做，伤害结算结束后，你修改【绝情】。";
    };
    lib.dynamicTranslate.sp_fengliao = function (player) {
        if (player && player.storage && player.storage.sp_fengliao === false) {
            return `锁定技，转换技。当你使用牌指定唯一目标时，<span class="firetext">阳：你令目标摸两张牌；</span>阴：你对目标造成1点火焰伤害。`;
        }
        return `锁定技，转换技。当你使用牌指定唯一目标时，阳：你令目标摸两张牌；<span class="bluetext">阴：你对目标造成1点火焰伤害。</span>`;
    };
    lib.dynamicTranslate.zxin_kunfen = function (player) {
        return player && player.storage.zxin_kunfen
            ? "结束阶段，你可以令一名其他角色失去1点体力，然后你摸三张牌。"
            : "锁定技，结束阶段，你失去1点体力，然后摸两张牌。";
    };
    lib.dynamicTranslate.zxin_luochong = function (player) {
        const lost = player.countMark("zxin_luochong");
        const num = 4 - lost;
        return `每轮游戏开始时，你可以弃置任意名角色区域内共计至多${num}张牌。若你弃置了同一名角色区域内超过两张牌，你选择一项：1.失去1点体力；2.此技能可弃置牌数-1。`;
    };
    lib.dynamicTranslate.zxin_longnu = function (player) {
        // 转换技：storage 为 true 表示当前处于「阴」，为 false/未定义表示「阳」
        if (player && player.storage && player.storage.zxin_longnu === true) {
            return `转换技，锁定技，游戏开始时你可以转换此技能状态，出牌阶段开始时，阳：你失去1点体力并摸三张牌，此阶段你的出杀次数+1，且红色牌只能当无距离限制且不可被响应的火【杀】使用；<span class="bluetext">阴：你失去1点体力上限并摸当前体力上限张牌，此阶段你的锦囊牌只能当无次数限制、伤害+1且可以额外指定一个目标的雷【杀】使用。</span>`;
        }
        return `转换技，锁定技，游戏开始时你可以转换此技能状态，出牌阶段开始时，<span class="firetext">阳：你失去1点体力并摸三张牌，此阶段你的出杀次数+1，且红色牌只能当无距离限制且不可被响应的火【杀】使用；</span>阴：你失去1点体力上限并摸当前体力上限张牌，此阶段你的锦囊牌只能当无次数限制、伤害+1且可以额外指定一个目标的雷【杀】使用。`;
    };
    /*lib.dynamicTranslate.zxin_fuyin = function (player) {
        let extraView = player && player.storage ? (player.storage.zxin_zuilun_extra_view || 0) : 0;
        if (extraView >= 4) {
            return "锁定技，每回合限一次，当你成为其他角色使用的【杀】或【决斗】的目标后，若你的手牌数小于或等于该角色手牌数，此牌对你无效且你摸两张牌。";
        }
        return "锁定技，每回合限一次，当你成为其他角色使用的【杀】或【决斗】的目标后，若你的手牌数小于该角色手牌数，此牌对你无效。当【罪论】观看数达到7后，你修改【父荫】。";
    };*/
}
