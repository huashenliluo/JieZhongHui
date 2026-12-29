import { lib, game, ui, get, ai, _status } from "../../../noname.js";


/* @type {importCharacterConfig["skill"]} */
/**
 * 更新一个 source（麴义）对 target 的封印状态
 * @param {Player} source 施加封印的角色
 * @param {Player} target 被封印的角色
 * @param {boolean} [forceRemove] 强制移除（source 死亡时用）
 */
const updateFuqiBlock = (source, target, forceRemove = false) => {
  if (source === target || !source.playerid || !target.playerid) return;
  if (source.isDead() || !source.isIn() || target.isDead() || target.isOut()) {
    forceRemove = true;
  }

  const sources = target.storage.sp_fuqi_sources || [];
  const idx = sources.indexOf(source.playerid);
  const has = idx !== -1;

  // 如果目标死了，直接删掉 storage 并移除技能
  if (target.isDead() || target.isOut()) {
    if (sources.length > 0) {
      delete target.storage.sp_fuqi_sources;
      target.removeSkill("sp_fuqi_xfengyin");
    }
    return;
  }

  const shouldBlock = !forceRemove && source.isIn() && get.distance(source, target) <= 1;

  if (shouldBlock && !has) {
    if (sources.length === 0) target.addSkill("sp_fuqi_xfengyin");
    sources.push(source.playerid);
  } else if (!shouldBlock && has) {
    sources.splice(idx, 1);
    if (sources.length === 0) target.removeSkill("sp_fuqi_xfengyin");
  }

  // 保存或清理数组
  if (sources.length > 0) {
    target.storage.sp_fuqi_sources = sources;
  } else {
    delete target.storage.sp_fuqi_sources;
  }
};
export const skills = {
  "zxin_quanji": {
    audio: "ext:界钟会/audio/skill:2",
    "audioname2": {
      "zxin_zhonghui1": ["ext:界钟会/audio/skill/zxin_quanji3", "ext:界钟会/audio/skill/zxin_quanji4"],
      "zxin_zhonghui2": ["ext:界钟会/audio/skill/zxin_quanji5", "ext:界钟会/audio/skill/zxin_quanji6"],
      "zxin_zhonghui3": ["ext:界钟会/audio/skill/zxin_quanji7", "ext:界钟会/audio/skill/zxin_quanji8"],
    },
    trigger: {
      player: ["damageEnd", "phaseUseEnd"],
      global: ["loseAsyncAfter", "gainAfter"],
    },
    frequent: true,
    locked: false,
    intro: {
      content: "expansion",
      markcount: "expansion",
    },
    filter(event, player) {
      if (event.name === "damage") return event.num > 0;
      if (event.name === "phaseUse") return player.countCards("h") >= player.hp;
      if (event.name == "loseAsync") {
        if (event.type != "gain" || event.giver) {
          return false;
        }
        return game.hasPlayer((current) => {
          if (current == player) {
            return false;
          }
          return event.getg?.(current).some((card) => event.getl?.(player)?.cards2?.includes(card));
        });
      }
      if (player == event.player) {
        return false;
      }
      if (event.giver || event.getParent().name == "gift") {
        return false;
      }
      return event.getl?.(player)?.cards2?.length;
    },
    getIndex(event, player) {
      return event.num || 1;
    },
    async content(event, trigger, player) {
      await player.draw(2);
      const current = _status.currentPhase;
      if (!current) return;
      if (!current.countCards("h")) return;
      const result = await current.chooseCard(
        "将一张手牌置于" + get.translation(player) + "的武将牌上作为“权”",
        "h",
        true
      ).set("ai", (card) => 10 - get.value(card, current)).forResult();
      if (result?.bool && result.cards?.length) {
        const next = player.addToExpansion(result.cards, current, "give");
        next.gaintag.add("zxin_quanji");
        await next;
      }
    },
    mod: {
      maxHandcard(player, num) {
        return num + player.getExpansions("zxin_quanji").length;
      },
      aiOrder(player, card, num) {
        if (num <= 0 || typeof card !== "object" || !player.isPhaseUsing()) {
          return num;
        }
        if (player.countCards("h") > player.hp + 1) {
          return num;
        }
        if (!player.hasSkill("zxin_zili") || player.hasSkill("zxin_paiyi")) {
          return num;
        }
        if (player.getExpansions("zxin_quanji").length < 3) {
          if (get.type(card) == "equip" && !["equip2", "equip3"].includes(get.subtype(card))) {
            return 0;
          }
          let eff = 6 + player.hp;
          if (!get.tag(card, "gain") && !get.tag(card, "draw")) {
            eff += 3;
          }
          if (player.getUseValue(card) < eff) {
            return 0;
          }
        }
      },
    },
    onremove(player, skill) {
      const cards = player.getExpansions("zxin_quanji");
      if (cards.length) {
        player.loseToDiscardpile(cards);
      }
    },
    ai: {
      maixie: true,
      maixie_hp: true,
      threaten: 1.2,
      combo: ["zxin_zili", "zxin_paiyi"],
      result: {
        player(player) {
          const quan = player.getExpansions("zxin_quanji").length;
          const awakened = player.hasSkill("zxin_paiyi");
          let value = 2.2;
          if (!awakened) {
            value += quan < 2 ? 1.5 : 0.4;
          }
          if (player.hp <= 2) {
            value += 0.4;
          }
          return value;
        },
        target(player, target) {
          if (!target || target === player) {
            return 0;
          }
          return -0.8;
        },
      },
    },
    "_priority": 0,
    "skill_id": "zxin_quanji",
  },
  "zxin_paiyi": {
    enable: "phaseUse",
    usable: 1,
    audio: "ext:界钟会/audio/skill:2",
    "audioname2": {
      "zxin_zhonghui1": ["ext:界钟会/audio/skill/zxin_paiyi3", "ext:界钟会/audio/skill/zxin_paiyi4"],
      "zxin_zhonghui2": ["ext:界钟会/audio/skill/zxin_paiyi5", "ext:界钟会/audio/skill/zxin_paiyi6"],
      "zxin_zhonghui3": ["ext:界钟会/audio/skill/zxin_paiyi7", "ext:界钟会/audio/skill/zxin_paiyi8"],

    },
    filter(event, player) {
      return player.getExpansions("zxin_quanji").length > 0;
    },
    ai: {
      order(item, player) {
        const quan = player.getExpansions("zxin_quanji").length;
        if (!quan) {
          return 0;
        }
        if (!player.hasSkill("zxin_paiyi")) {
          return 0.1;
        }
        const canKill = game.hasPlayer((current) => {
          if (current === player || get.attitude(player, current) >= 0) {
            return false;
          }
          return current.hp <= 2 && current.countCards("h") + 2 > player.countCards("h");
        });
        if (canKill) {
          return 9.6;
        }
        if (player.hp <= 1 && quan >= 3) {
          return 8.4;
        }
        if (quan >= 6) {
          return 2.2;
        }
        return 0.4;
      },
      combo: "zxin_quanji",
      result: {
        player(player) {
          const quan = player.getExpansions("zxin_quanji").length;
          if (!quan) {
            return 0;
          }
          let value = 1.2;
          if (player.hp < player.maxHp) {
            value += 1.4;
          }
          const enemies = game.countPlayer((current) => {
            return current !== player && get.attitude(player, current) < 0 && current.countCards("h") <= player.countCards("h");
          });
          value += Math.min(2, enemies * 0.7);
          if (!player.hasSkill("zxin_paiyi")) {
            value -= 4;
          }
          if (quan <= 3) {
            value -= 1.6;
          }
          return value;
        },
      },
    },
    chooseButton: {
      dialog(event, player) {
        return ui.create.dialog("排异", player.getExpansions("zxin_quanji"), "hidden");
      },
      backup(links, player) {
        return {
          audio: "zxin_paiyi",
          audioname2: {
            "zxin_zhonghui1": ["ext:界钟会/audio/skill/zxin_paiyi3", "ext:界钟会/audio/skill/zxin_paiyi4"],
            "zxin_zhonghui2": ["ext:界钟会/audio/skill/zxin_paiyi5", "ext:界钟会/audio/skill/zxin_paiyi6"],
            "zxin_zhonghui3": ["ext:界钟会/audio/skill/zxin_paiyi7", "ext:界钟会/audio/skill/zxin_paiyi8"],

          },

          filterTarget: true,
          filterCard() {
            return false;
          },
          selectCard: -1,
          card: links[0],
          delay: false,
          content: lib.skill.zxin_paiyi.contentx,
          ai: {
            order: 10,
            result: {
              target(player, target) {
                if (target === player) {
                  const quan = player.getExpansions("zxin_quanji").length;
                  let value = 1.8;
                  if (player.hp < player.maxHp) {
                    value += 1.8;
                  }
                  value -= 0.6;
                  const enemies = game.countPlayer((current) => {
                    return current !== player && get.attitude(player, current) < 0 && current.countCards("h") <= player.countCards("h");
                  });
                  value += Math.min(2.5, enemies * 0.8);
                  if (!player.hasSkill("zxin_paiyi")) {
                    value -= 4;
                  }
                  if (quan <= 3) {
                    value -= 1.8;
                  }
                  return value;
                }
                const att = get.attitude(player, target);
                const willDamage = target.countCards("h") + 2 > player.countCards("h");
                if (att < 0) {
                  let value = 2;
                  if (willDamage) {
                    value -= 4;
                    if (target.hp <= 2) {
                      value -= 2;
                    }
                  }
                  return value;
                }
                if (att > 0) {
                  return willDamage ? -2 : 2;
                }
                return willDamage ? -1 : 1;
              },

            }
          }
        }
      },
      prompt() {
        return "请选择〖排异〗的目标";
      },
    },
    async contentx(event, trigger, player) {
      const card = lib.skill.zxin_paiyi_backup.card;
      await player.loseToDiscardpile([card]);

      const target = event.targets[0];
      await target.draw(2);

      if (target === player) {
        await player.recover();
        const damageResult = await player.chooseTarget(
          "请选择任意名手牌数小于等于你的其他角色，各对其造成1点伤害",
          (card, player, damageTarget) => {
            return damageTarget !== player && damageTarget.countCards("h") <= player.countCards("h");
          },
          false,
          [1, Infinity]
        ).set("ai", damageTarget => {
          if (get.attitude(player, damageTarget) >= 0) return -10;
          return 1;
        }).forResult();

        if (damageResult.bool && damageResult.targets.length > 0) {
          for (const t of damageResult.targets) {
            await t.damage();
          }
        }
      } else {
        if (target.countCards("h") > player.countCards("h")) {
          await target.damage(2);
        }
      }
    },
    "_priority": 0,
    "skill_id": "zxin_paiyi",
  },
  "zxin_zili": {
    skillAnimation: true,
    animationColor: "thunder",
    audio: "ext:界钟会/audio/skill:2",
    "audioname2": {
      "zxin_zhonghui1": ["ext:界钟会/audio/skill/zxin_zili3", "ext:界钟会/audio/skill/zxin_zili4"],
      "zxin_zhonghui2": ["ext:界钟会/audio/skill/zxin_zili5", "ext:界钟会/audio/skill/zxin_zili6"],
      "zxin_zhonghui3": ["ext:界钟会/audio/skill/zxin_zili7", "ext:界钟会/audio/skill/zxin_zili8"],
    },
    juexingji: true,
    trigger: {
      global: "phaseZhunbeiBegin",
    },
    forced: true,
    derivation: "zxin_paiyi",
    filter(event, player) {
      return player.countExpansions("zxin_quanji") >= 2;
    },
    async content(event, trigger, player) {

      player.awakenSkill(event.name);
      await player.draw(2);
      await player.recover();
      await player.addSkills("zxin_paiyi");
    },
    ai: {
      combo: "zxin_quanji",
    },
    "skill_id": "zxin_zili",
    "_priority": 0,
  },
  "zxin_shidi": {
    forced: true,
    popup: false,
    trigger: {
      player: ["phaseZhunbeiBegin", "phaseJieshuBegin"],
    },
    filter: function (event, player) {
      return player.isIn();
    },
    async content(event, trigger, player) {
      player.draw();
    },
    mark: true,
    marktext: "势敌",
    intro: {
      name: "势敌",
      content: function (storage, player) {
        if (_status.currentPhase === player) {
          return '你计算与其他角色距离-1，出杀次数+1,你使用的黑色【杀】不可被响应。'
        }
        else return '其他角色计算与你距离+1，你不能响应其他角色对你使用的红色【杀】，受到红色【杀】的伤害后摸一张牌'
      },
    },
    mod: {
      globalFrom: function (from, to, distance) {
        // 如果是你的回合（当前回合角色是你）
        if (_status.currentPhase === from) {
          return distance - 1;
        }
        return distance;
      },
      globalTo: function (from, to, distance) {
        // 如果不是你的回合（当前回合角色不是你）
        if (_status.currentPhase !== to) {
          return distance + 1;
        }
        return distance;
      },
      cardUsable: function (card, player, num) {
        if (card.name == 'sha') {
          return num + 1;
        }
      },
    },
    group: ["zxin_shidi_use", "zxin_shidi_buse"],
    subSkill: {
      use: {
        audio: "spshidi1.mp3",
        trigger: {
          player: "useCard",
        },
        forced: true,
        filter(event, player) {
          return event.card.name == "sha" && _status.currentPhase === player && get.color(event.card, false) == "black";
        },
        async content(event, trigger, player) {
          trigger.directHit.addArray(game.players);
        },
        sub: true,
        sourceSkill: "zxin_shidi",
        "_priority": 0,
        "skill_id": "zxin_shidi_use",
      },
      buse: {
        audio: "spshidi2.mp3",
        trigger: {
          target: "useCardToTargeted",
          player: "damageEnd",
        },
        forced: true,
        filter(event, player) {
          // 分别处理两个时点的筛选条件
          if (event.name === "useCardToTargeted") {
            // 红色杀指定你为目标时触发
            if (!event.card) return false;
            return (
              event.card.name == "sha" &&
              _status.currentPhase !== player &&
              get.color(event.card, false) == "red"
            );
          }
          if (event.name === "damage") {
            // 受到红色杀伤害后触发
            if (!event.card) return false;
            return (
              event.card.name == "sha" &&
              _status.currentPhase !== player &&
              get.color(event.card, false) == "red"
            );
          }
          return false;
        },
        async content(event, trigger, player) {
          if (event.triggername === "useCardToTargeted") {
            // 获取父事件（即 useCard 事件）
            const parent = trigger.getParent();
            if (parent) {
              if (!parent.directHit) parent.directHit = [];
              parent.directHit.add(player);
            }
          } else if (event.triggername === "damageEnd") {
            player.draw();
          }
        },
        sub: true,
        sourceSkill: "zxin_shidi",
        "_priority": 0,
        "skill_id": "zxin_shidi_buse",
      },
    },
    "_priority": 0,
    "skill_id": "zxin_shidi",
  },
  "zxin_yishi": {
    audio: "spyishi",
    locked: false,
    trigger: {
      source: "damageBegin2",
    },
    filter: function (event, player) {
      return event.num > 0 && player != event.player;
    },
    check(event, player) {
      const target = event.player;
      if (target.countGainableCards(player, "ej") > 0) {
        return get.attitude(player, target) <= 0;
      }
      return get.attitude(player, target) <= 0 && target.countCards("h") > 0;
    },
    getIndex: function (event, player, triggername) {
      return event.num;
    },
    async content(event, trigger, player) {
      const target = trigger.player;
      const x = trigger.num;
      const gainableCount = target.countGainableCards(player, "ej");

      // 防止伤害
      trigger.cancel();

      if (gainableCount > 0) {
        // 有装备/判定牌 → 获得等量张
        const num = Math.min(x, gainableCount);
        await player.gainPlayerCard(target, "ej", num, true);
      } else {
        // 无装备/判定牌 → 弃置等量手牌，自己摸等量牌
        const handCount = target.countCards("h");
        if (handCount === 0) return;
        const num = Math.min(x, handCount);
        await player.discardPlayerCard("h", true, num, target);
        await player.draw(num);
      }
    },
    logTarget: "player",
    "_priority": 0,
    "skill_id": "zxin_yishi",
  },
  "zxin_qishe": {
    audio: "spqishe",
    locked: false,
    enable: ["chooseToUse", "chooseToRespond"],
    filter(event, player) {
      if (!player.countCards("hes", card => get.type2(card) === "equip")) return false;
      return get.inpileVCardList(info => {
        if (!["jiu", "sha"].includes(info[2])) return false;
        return event.filterCard(get.autoViewAs({ name: info[2], nature: info[3] }, "unsure"), player, event);
      }).length > 0;
    },
    chooseButton: {
      dialog(event, player) {
        const list = get.inpileVCardList(info => {
          if (!["jiu", "sha"].includes(info[2])) return false;
          return event.filterCard(get.autoViewAs({ name: info[2], nature: info[3] }, "unsure"), player, event);
        });
        return ui.create.dialog("骑射", [list, "vcard"]);
      },
      filter(button, player) {
        return _status.event.getParent().filterCard(
          { name: button.link[2], nature: button.link[3] },
          player,
          _status.event.getParent()
        );
      },
      check(button) {
        const player = get.player();
        if (_status.event.getParent().type !== "phase") return 1;
        return player.getUseValue({ name: button.link[2], nature: button.link[3] });
      },
      backup(links, player) {
        return {
          audio: "zxin_qishe",
          filterCard(card) {
            return get.type2(card) === "equip";
          },
          selectCard: 1,
          position: "hes",
          viewAs: {
            name: links[0][2],
            nature: links[0][3],
          },
          async precontent(event, trigger, player) {
            const gender = player.sex === 'male' ? 'male' : 'female';
            const nature = links[0][3] ? `_${links[0][3]}` : '';
            game.playAudio(`card/${gender}/${links[0][2]}${nature}.mp3`);
          },
          prompt: "将一张装备牌当做" + (get.translation(links[0][3]) || "") + get.translation(links[0][2]) + "使用或打出",
          check(card) {
            return 6 - get.value(card);
          },
        };
      },
    },
    hiddenCard(player, name) {
      if (!["jiu", "sha"].includes(name)) return false;
      return player.countCards("hes", card => get.type2(card) === "equip") > 0;
    },
    mod: {
      maxHandcard(player, num) {
        return num + player.countCards("e");
      },
    },
    ai: {
      fireAttack: true,
      respondSha: true,
      skillTagFilter(player, tag, arg) {
        return player.countCards("hes", card => get.type2(card) === "equip") > 0;
      },
      order: 7,
      result: {
        player: 1,
      },
    },
    "_priority": 0,
  },
  "zxin_jueqing": {
    audio: "ext:界钟会/audio/skill:2",
    trigger: {
      source: "damageBegin2",
    },
    skillAnimation: true,
    animationColor: "water", filter(event, player) {
      return player != event.player && !player.storage.zxin_jueqing_rewrite;
    },
    prompt2(event, player) {
      const num = get.cnNumber(2 * event.num, true);
      return "令即将对其造成的伤害翻倍至" + num + "点，并令自己失去" + get.cnNumber(event.num) + "点体力";
    },
    check(event, player) {
      return (
        player.hp > event.num &&
        event.player.hp > event.num &&
        !event.player.hasSkillTag("filterDamage", null, {
          player: player,
          card: event.card,
        }) &&
        get.attitude(player, event.player) < 0
      );
    },
    locked(skill, player) {
      return player && player.storage.zxin_jueqing_rewrite;
    },
    logTarget: "player",
    content() {
      player.loseHp(trigger.num);
      trigger.num *= 2;
      player.storage.zxin_jueqing_rewrite = true;
    },
    derivation: "zxin_jueqing_rewrite",
    group: "zxin_jueqing_rewrite",
    subSkill: {
      rewrite: {
        audio: "zxin_jueqing",
        trigger: {
          source: "damageBefore",
        },
        forced: true,
        charlotte: true,
        filter(event, player) {
          return player.storage.zxin_jueqing_rewrite == true;
        },
        check() {
          return false;
        },
        content() {
          trigger.cancel();
          trigger.player.loseHp(trigger.num);
        },
        ai: {
          jueqing: true,
          skillTagFilter(player) {
            return player.storage.zxin_jueqing_rewrite == true;
          },
        },
        "skill_id": "zxin_jueqing_rewrite",
        sub: true,
        sourceSkill: "zxin_jueqing",
        "_priority": 0,
      },
    },
    "skill_id": "zxin_jueqing",
    "_priority": 0,
  },
  "zxin_shangshi": {
    audio: "ext:界钟会/audio/skill:2",
    trigger: {
      player: ["loseAfter", "changeHp", "gainMaxHpAfter", "loseMaxHpAfter"],
      global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
    },
    frequent: true,
    filter(event, player) {
      if (event.getl && !event.getl(player)) {
        return false;
      }
      return player.countCards("h") < player.getDamagedHp();
    },
    content() {
      player.draw(player.getDamagedHp() - player.countCards("h"), "nodelay");
    },
    ai: {
      noh: true,
      freeSha: true,
      freeShan: true,
      skillTagFilter(player, tag) {
        if (player.maxHp - player.hp < player.countCards("h")) {
          return false;
        }
      },
    },
    /*group: "zxin_shangshi_play",
    subSkill: {
      play: {
        audio: false,
        trigger: {
          player: "damageEnd"  // 受伤后触发
        },
        forced: true,
        silent: true,
        filter(event, player) {
          // 当进入1血时触发（之前大于1，现在等于1）
          return player.hp === 1 && (player.hp + event.num) > 1;
        },
        async content(event, trigger, player) {
          // 播放音频
          game.playAudio("ext:界钟会/audio/special/zxin_take.mp3");
        }
      },
    },*/
    "_priority": 0,
    "skill_id": "zxin_shangshi",
  },
  "zxin_jianmie": {
    audio: "ext:界钟会/audio/skill:2",
    enable: "phaseUse",
    locked: false,
    filterTarget: function (card, player, target) {
      return player != target;
    },
    usable: 1,

    async content(event, trigger, player) {
      const target = event.target,
        targets = [player, target];
      let map = {},
        locals = targets.slice();
      let humans = targets.filter(current => current === game.me || current.isOnline());
      locals.removeArray(humans);
      const eventId = get.id();
      const send = (current, targets, eventId) => {
        lib.skill.oljianmie.chooseControl(current, targets, eventId);
        game.resume();
      };
      event._global_waiting = true;
      let time = 10000;
      if (lib.configOL && lib.configOL.choose_timeout) {
        time = parseInt(lib.configOL.choose_timeout) * 1000;
      }
      targets.forEach(current => current.showTimer(time));
      if (humans.length > 0) {
        const solve = function (resolve, reject) {
          return function (result, player) {
            if (result?.control) {
              map[player.playerid] = result.control == "none2" ? "none" : result.control;
            }
            resolve();
          };
        };
        await Promise.all(
          humans.map(current => {
            return new Promise((resolve, reject) => {
              if (current.isOnline()) {
                current.send(send, current, targets, eventId);
                current.wait(solve(resolve, reject));
              } else {
                const next = lib.skill.oljianmie.chooseControl(current, targets, eventId);
                const solver = solve(resolve, reject);
                if (_status.connectMode) {
                  game.me.wait(solver);
                }
                return next.forResult().then(result => {
                  if (_status.connectMode) {
                    game.me.unwait(result, current);
                  } else {
                    solver(result, current);
                  }
                });
              }
            });
          })
        ).catch(() => { });
        game.broadcastAll("cancel", eventId);
      }
      if (locals.length > 0) {
        for (const current of locals) {
          const result = await lib.skill.oljianmie.chooseControl(current, targets).forResult();
          if (result && result.control) {
            map[current.playerid] = result.control == "none2" ? "none" : result.control;
          }
        }
      }
      delete event._global_waiting;
      for (const i of targets) {
        i.hideTimer();
      }

      // 获取双方选择的颜色对应的手牌
      const cards_player = player.getDiscardableCards(player, "h").filter(card => get.color(card) == map[player.playerid]);
      const cards_target = target.getDiscardableCards(target, "h").filter(card => get.color(card) == map[target.playerid]);

      // 如果双方都没有弃牌，无事发生
      if (cards_player.length === 0 && cards_target.length === 0) {
        return;
      }

      // 记录玩家弃置的颜色（只有有弃牌时才记录）
      if (cards_player.length > 0) {
        let discardColor = get.color(cards_player[0]);
        player.storage.zxin_jianmie_discardColor = discardColor;
        player.addTip("zxin_jianmie", "翦灭：" + "非" + (discardColor === "red" ? "红" : "黑"));
      }

      cards_player.forEach(card => {
        card.setAttribute("data-jianmie-discard", "true");
        card.setAttribute("data-jianmie-time", Date.now());
        if (!card._tags) card._tags = {};
        card._tags.jianmie = true;
      });

      // 弃牌
      if (cards_player.length && cards_target.length) {
        await game
          .loseAsync({
            lose_list: [
              [player, cards_player],
              [target, cards_target],
            ],
          })
          .setContent("discardMultiple");
      } else if (cards_player.length) {
        await player.discard(cards_player);
      } else if (cards_target.length) {
        await target.discard(cards_target);
      }// 决斗处理
      if (cards_player.length != cards_target.length) {
        const user = cards_player.length > cards_target.length ? player : target;
        const aim = user == player ? target : player;
        const juedou = new lib.element.VCard({ name: "juedou" });
        if (user.canUse(juedou, aim, false)) {
          await user.useCard(juedou, aim, false);
        }
      }
    },
    mod: {
      cardUsable: function (card, player, num) {
        let discardColor = player.storage.zxin_jianmie_discardColor;
        if (!discardColor) return num;
        if (card.cards && card.cards.length > 0) {
          for (let c of card.cards) {
            let col = get.color(c);
            if (col === "none" || col !== discardColor) {
              return Infinity;
            }
          }
          return num;
        }
        let col = get.color(card);
        if (col === "none" || col !== discardColor) {
          return Infinity;
        }
        return num;
      },
    },

    group: ["zxin_jianmie_use", "zxin_jianmie_xxx"],
    subSkill: {
      xxx: {
        trigger: { player: "useCard" },
        forced: true,
        silent: true,
        popup: false,
        firstDo: true,
        filter(event, player) {
          const discardColor = player.storage.zxin_jianmie_discardColor;
          if (!discardColor) return false;
          const cards = event.cards && event.cards.length
            ? event.cards
            : (event.card ? [event.card] : []);
          if (!cards.length) return false;
          // 与弃置颜色不同（或无色）的牌 → 不计入次数
          return cards.some((c) => {
            const col = get.color(c);
            return col === "none" || col !== discardColor;
          });
        },
        content(event, trigger, player) {
          if (trigger.addCount !== false) {
            trigger.addCount = false;
            const stat = player.getStat().card;
            const name = trigger.card.name;
            if (typeof stat[name] === "number") {
              stat[name]--;
            }
          }
        },
        "skill_id": "zxin_jianmie_xxx",
        sub: true,
        sourceSkill: "zxin_jianmie",
        "_priority": 0,
      },
      use: {
        forced: true,
        popup: false,
        charlotte: true,
        trigger: {
          player: "phaseEnd",
        },
        content() {
          delete player.storage.zxin_jianmie_discardColor;
          player.removeTip("zxin_jianmie");
        },
        "skill_id": "zxin_jianmie_use",
        sub: true,
        sourceSkill: "zxin_jianmie",
        "_priority": 0,
      }
    },

    "skill_id": "zxin_jianmie",
    "_priority": 0,
  },
  "zxin_jili": {
    mod: {
      aiOrder(player, card, num) {
        if (player.isPhaseUsing() && get.subtype(card) === "equip1" && !get.cardtag(card, "gifts")) {
          let range0 = player.getAttackRange();
          let range = 0;
          const info = get.info(card);
          if (info?.distance?.attackFrom) range -= info.distance.attackFrom;
          if (player.getEquip(1)) {
            let equipFrom = 0;               // 改名
            const equipInfo = get.info(player.getEquip(1));
            if (equipInfo?.distance?.attackFrom) {
              equipFrom -= equipInfo.distance.attackFrom;
            }
            range0 -= equipFrom;
          }
          range0 += range;
          if (
            range0 === player.getHistory("useCard").length + player.getHistory("respond").length + 2 &&
            player.countCards("h", (c) => get.subtype(c) !== "equip1" && player.getUseValue(c) > 0)
          ) {
            return num + 10;                 // 现在 num 是参数
          }
        }
      },
    },
    trigger: {
      player: ["useCard", "respond"],
    },
    frequent: true,
    locked: false,
    preHidden: true,
    onremove(player) {
      player.removeTip("zxin_jili");
    },
    filter(event, player) {
      let count = player.getHistory("useCard").length + player.getHistory("respond").length;
      player.addTip("zxin_jili", "蒺藜 " + count, true);
      return count == player.getAttackRange();
    },
    audio: "ext:界钟会/audio/skill:2",
    async content(event, trigger, player) {
      await player.draw(player.getHistory("useCard").length + player.getHistory("respond").length + 1);
    },
    group: "zxin_jili_use",
    subSkill: {
      use: {
        enable: "phaseUse",
        usable: 1,
        position: "he",
        filterCard: true,
        selectCard: [1, Infinity],
        allowChooseAll: true,
        discard: true,
        prompt: "弃置任意张牌并从牌堆中获得对应攻击范围的武器。",
        async content(event, trigger, player) {
          const cards = event.cards || [];
          if (!cards.length) return;
          const range = cards.length;
          // 1. 找所有攻击范围匹配的武器牌名
          const names = lib.inpile.filter((name) => {
            const info = lib.card[name];
            if (!info) return false;
            if (get.type(name) !== "equip") return false;
            if (get.subtype(name) !== "equip1") return false;
            const r = info.distance?.attackFrom ? 1 - info.distance.attackFrom : 1;
            return r === range;
          });
          // 2. 只从弃牌堆里找
          const candidates = [];
          if (names.length) {
            for (const card of ui.discardPile.childNodes) {
              if (names.includes(card.name)) candidates.push(card);
            }
          }
          // 3. 弃牌堆没有 → 摸等量的牌
          if (!candidates.length) {
            game.log(player, "弃牌堆中没有攻击范围为", get.cnNumber(range), "的武器，改为摸", get.cnNumber(range), "张牌");
            await player.draw(range);
            await player.addTempSkill("zxin_jili_sha");
            return;
          }
          // 4. 多张让玩家选，单张直接拿
          let chosen = candidates[0];
          if (candidates.length > 1) {
            const result = await player
              .chooseButton(["选择一把武器获得", candidates], true)
              .set("ai", (button) => get.value(button.link, player))
              .forResult();
            if (!result.bool) return;
            chosen = result.links[0];
          }
          await player.gain(chosen, "gain2");
          await player.addTempSkill("zxin_jili_sha");
        },
      },
      sha: {
        charlotte: true,
        mod: {
          cardUsable: function (card, player, num) {
            if (get.name(card) === "sha" && player.hasSkill("zxin_jili_sha")) {
              return num + 1;
            }
          },
        },
        sub: true,
        sourceSkill: "zxin_jili",
      },
    },
    ai: {
      threaten: 1.8,
      effect: {
        target_use(card, player, target, current) {
          let used = target.getHistory("useCard").length + target.getHistory("respond").length;
          if (get.subtype(card) == "equip1" && !get.cardtag(card, "gifts")) {
            if (player != target || !player.isPhaseUsing()) {
              return;
            }
            let range0 = player.getAttackRange();
            let range = 0;
            let info = get.info(card);
            if (info && info.distance && info.distance.attackFrom) {
              range -= info.distance.attackFrom;
            }
            if (player.getEquip(1)) {
              let num = 0;
              let info = get.info(player.getEquip(1));
              if (info && info.distance && info.distance.attackFrom) {
                num -= info.distance.attackFrom;
              }
              range0 -= num;
            }
            range0 += range;
            let delta = range0 - used;
            if (delta < 0) {
              return;
            }
            let num = player.countCards("h", function (card) {
              return (get.cardtag(card, "gifts") || get.subtype(card) != "equip1") && player.getUseValue(card) > 0;
            });
            if (delta == 2 && num > 0) {
              return [1, 3];
            }
            if (num >= delta) {
              return "zeroplayertarget";
            }
          } else if (get.tag(card, "respondShan") > 0) {
            if (current < 0 && used == target.getAttackRange() - 1) {
              if (card.name === "sha") {
                if (!target.mayHaveShan(player, "use")) {
                  return;
                }
              } else if (!target.mayHaveShan(player)) {
                return 0.9;
              }
              return [1, (used + 1) / 2];
            }
          } else if (get.tag(card, "respondSha") > 0) {
            if (current < 0 && used == target.getAttackRange() - 1 && target.mayHaveSha(player)) {
              return [1, (used + 1) / 2];
            }
          }
        },
      },
    },
    "skill_id": "zxin_jili",
    "_priority": 0,
  },
  /*"zxin_manyon": {
    forced: true,
    trigger: {
      player: "phaseDrawBegin2",
    },
    filter(event, player) {
      return !event.numFixed;
    },
    async content(event, trigger, player) {
      let attackRange = player.getAttackRange();
      let x = Math.ceil(attackRange / 2);
      trigger.num += x
    },
    mod: {
      cardUsable: function (card, player, num) {
        if (card.name == 'sha') {
          let attackRange = player.getAttackRange();
          let x = Math.ceil(attackRange / 2);
          return num + x;
        }
        return num;
      },
    },
    "skill_id": "zxin_manyon",
    "_priority": 0,
  },*/
  "zxin_wusheng": {
    audio: "ext:界钟会/audio/skill:3",
    trigger: {
      player: "phaseUseBegin",
    },
    filter(event, player) {
      return game.hasPlayer(target => target != player);
    },
    direct: true,
    async content(event, trigger, player) {
      const result = await player
        .chooseTarget(get.prompt("zxin_wusheng"), "选择一名其他角色，本阶段对其使用【杀】无距离和次数限制，使用【杀】指定其为目标后摸两张牌，对其使用三张【杀】后不能对其使用【杀】", (card, player, target) => {
          return target != player;
        })
        .set("ai", target => {
          const player = _status.event.player;
          return get.effect(target, { name: "sha" }, player, player);
        })
        .forResult();
      if (result.bool) {
        const target = result.targets[0];
        player.logSkill("zxin_wusheng", target);
        if (get.mode() !== "identity" || player.identity !== "nei") {
          player.addExpose(0.25);
        }
        player.addTempSkill("zxin_wusheng_effect", { player: "phaseUseAfter" });
        player.storage.zxin_wusheng_effect[target.playerid] = 0;
      }
    },
    group: ["zxin_wusheng_wusheng", "zxin_wusheng_notcount"],
    subSkill: {
      notcount: {
        "skill_id": "zxin_wusheng_notcount",
        sub: true,
        sourceSkill: "zxin_wusheng",
        charlotte: true,
        forced: true,
        popup: false,
        silent: true,
        firstDo: true,
        trigger: {
          player: "useCard1",
        },
        filter(event, player) {
          if (event.card.name !== "sha") return false;
          const effect = player.storage.zxin_wusheng_effect;
          if (!effect) return false;
          return event.targets.some(target => typeof effect[target.playerid] === "number");
        },
        async content(event, trigger, player) {
          // 不消耗正常次数
          if (trigger.addCount !== false) {
            trigger.addCount = false;
            const stat = player.getStat().card;
            const name = trigger.card.name;
            if (typeof stat[name] === "number") {
              stat[name]--;
            }
          }
        },
      },
      wusheng: {
        audio: "zxin_wusheng",
        enable: ["chooseToUse", "chooseToRespond"],
        hiddenCard(player, name) {
          return name == "sha" && player.countCards("hs");
        },
        filter(event, player) {
          return event.filterCard(get.autoViewAs({ name: "sha" }, "unsure"), player, event) || lib.inpile_nature.some(nature => event.filterCard(get.autoViewAs({ name: "sha", nature }, "unsure"), player, event));
        },
        chooseButton: {
          dialog(event, player) {
            let list = [];
            if (event.filterCard(get.autoViewAs({ name: "sha" }, "unsure"), player, event)) {
              list.push(["基本", "", "sha"]);
            }
            for (let j of lib.inpile_nature) {
              if (event.filterCard(get.autoViewAs({ name: "sha", nature: j }, "unsure"), player, event)) {
                list.push(["基本", "", "sha", j]);
              }
            }
            const dialog = ui.create.dialog("武圣", [list, "vcard"], "hidden");
            dialog.direct = true;
            return dialog;
          },
          check(button) {
            const player = _status.event.player;
            const card = { name: button.link[2], nature: button.link[3] };
            if (
              _status.event.getParent().type == "phase" &&
              game.hasPlayer(function (current) {
                return player.canUse(card, current) && get.effect(current, card, player, player) > 0;
              })
            ) {
              switch (button.link[2]) {
                case "sha":
                  if (button.link[3] == "fire") {
                    return 2.95;
                  } else if (button.link[3] == "thunder" || button.link[3] == "ice") {
                    return 2.92;
                  } else {
                    return 2.9;
                  }
              }
            }
            return 1 + Math.random();
          },
          backup(links, player) {
            return {
              audio: "zxin_wusheng",
              filterCard: true,
              check(card) {
                return 6 - get.value(card);
              },
              viewAs: { name: links[0][2], nature: links[0][3] },
              position: "hs",
              popname: true,
            };
          },
          prompt(links, player) {
            return "将一张手牌当作" + get.translation(links[0][3] || "") + "【" + get.translation(links[0][2]) + "】" + (_status.event.name == "chooseToUse" ? "使用" : "打出");
          },
        },
        ai: {
          respondSha: true,
          fireAttack: true,
          skillTagFilter(player, tag) {
            if (!player.countCards("hs")) {
              return false;
            }
          },
          order(item, player) {
            if (player && _status.event.type == "phase") {
              let max = 0;
              if (lib.inpile_nature.some(i => player.getUseValue({ name: "sha", nature: i }) > 0)) {
                const temp = get.order({ name: "sha" });
                if (temp > max) {
                  max = temp;
                }
              }
              if (max > 0) {
                max += 0.3;
              }
              return max;
            }
            return 4;
          },
          result: {
            player: 1,
          },
        },
        "skill_id": "zxin_wusheng_wusheng",
        sub: true,
        sourceSkill: "zxin_wusheng",
        "_priority": 0,
      },
      effect: {
        charlotte: true,
        onremove: true,
        init(player) {
          if (!player.storage.zxin_wusheng_effect) {
            player.storage.zxin_wusheng_effect = {};
          }
        },
        mod: {
          targetInRange(card, player, target) {
            if (card.name == "sha" && typeof player.storage.zxin_wusheng_effect[target.playerid] == "number") {
              return true;
            }
          },
          cardUsableTarget(card, player, target) {
            if (card.name !== "sha" || typeof player.storage.zxin_wusheng_effect[target.playerid] !== "number") {
              return;
            }
            return player.storage.zxin_wusheng_effect[target.playerid] < 3;
          },
          playerEnabled(card, player, target) {
            if (card.name != "sha" || typeof player.storage.zxin_wusheng_effect[target.playerid] != "number") {
              return;
            }
            if (player.storage.zxin_wusheng_effect[target.playerid] >= 3) {
              return false;
            }
          },
        },
        audio: "zxin_wusheng",
        trigger: {
          player: ["useCardToPlayered", "useCardAfter"],
        },
        filter(event, player) {
          if (event.card.name != "sha") {
            return false;
          }
          if (event.name == "useCard") {
            return event.targets.some(target => typeof player.storage.zxin_wusheng_effect[target.playerid] == "number");
          }
          return typeof player.storage.zxin_wusheng_effect[event.target.playerid] == "number";
        },
        direct: true,
        content() {
          if (trigger.name == "useCard") {
            const targets = trigger.targets.filter(target => typeof player.storage.zxin_wusheng_effect[target.playerid] == "number");
            targets.forEach(target => player.storage.zxin_wusheng_effect[target.playerid]++);
          } else {
            player.logSkill("zxin_wusheng_effect", trigger.target);
            player.draw(2);
          }
        },
        "skill_id": "zxin_wusheng_effect",
        sub: true,
        sourceSkill: "zxin_wusheng",
        "_priority": 0,
      },
    },
    ai: {
      threaten: 114514,
    },
    "skill_id": "zxin_wusheng",
    "_priority": 0,
  },
  "zxin_yijue": {
    locked: true,
    audio: "ext:界钟会/audio/skill:2",
    init: function (player) {
      if (!player.storage.owed) player.storage.owed = [];
      if (!player.storage.repaid) player.storage.repaid = [];
    },
    group: ["zxin_yijue_defend", "zxin_yijue_attack"],
    subSkill: {
      defend: {
        audio: "ext:界钟会/audio/skill/zxin_yijue1.mp3",
        trigger: { player: "damageBegin4" },
        forced: true,
        locked: true,
        filter: function (event, player) {
          const source = event.source;
          if (!source || source == player) return false;
          if (player.storage.owed.includes(source.playerid)) return false;
          return player.hp <= event.num;
        },
        logTarget: "source",
        async content(event, trigger, player) {
          const source = trigger.source;
          player.storage.owed.push(source.playerid);
          trigger.cancel();
          source.addSkill("zxin_yijue_mark");
          source.storage.zxin_yijue_mark = {
            type: "done",
            name: get.translation(player.name)
          };
          source.addTempSkill("zxin_yijue_ban");
          source.storage.zxin_yijue_banned_target = player.playerid;
        },
        "skill_id": "zxin_yijue_defend",
        sub: true,
        sourceSkill: "zxin_yijue",
        "_priority": 0,
      },
      attack: {
        audio: "ext:界钟会/audio/skill/zxin_yijue2.mp3",
        trigger: { source: "damageBegin4" },
        forced: true,
        locked: true,
        filter: function (event, player) {
          const target = event.player;
          if (!target || target == player) return false;
          if (!player.storage.owed.includes(target.playerid)) return false;
          if (player.storage.repaid.includes(target.playerid)) return false;
          return target.hp <= event.num;
        },
        logTarget: "player",
        async content(event, trigger, player) {
          const target = trigger.player;
          player.storage.repaid.push(target.playerid);
          trigger.cancel();
          target.addSkill("zxin_yijue_mark");
          target.storage.zxin_yijue_mark = {
            type: "received",
            name: get.translation(player.name)
          };
          // ★ 修复：自己加 banned，禁止自己打对方
          player.addTempSkill("zxin_yijue_banned");
          if (!player.storage.zxin_yijue_banned_self) player.storage.zxin_yijue_banned_self = {};
          player.storage.zxin_yijue_banned_self[target.playerid] = true;
        },
        "skill_id": "zxin_yijue_attack",
        sub: true,
        sourceSkill: "zxin_yijue",
        "_priority": 0,
      },
      mark: {
        charlotte: true,
        mark: true,
        marktext: "义",
        onremove: function (player) {
          delete player.storage.zxin_yijue_mark;
        },
        intro: {
          content: function (storage, player) {
            const data = player.storage.zxin_yijue_mark;
            if (data) {
              if (data.type === "done") return "已对 " + data.name + " 义绝";
              if (data.type === "received") return "已被 " + data.name + " 义绝";
            }
            return "义绝";
          },
        },
        "skill_id": "zxin_yijue_mark",
        sub: true,
        sourceSkill: "zxin_yijue",
        "_priority": 0,
      },
      ban: {
        charlotte: true,
        mod: {
          playerEnabled: function (card, player, target) {
            const bannedId = player.storage.zxin_yijue_banned_target;
            if (bannedId && target.playerid == bannedId) return false;
          },
        },
        onremove: function (player) {
          delete player.storage.zxin_yijue_banned_target;
        },
        "skill_id": "zxin_yijue_ban",
        sub: true,
        sourceSkill: "zxin_yijue",
        "_priority": 0,
      },
      banned: {
        charlotte: true,
        mod: {
          playerEnabled: function (card, player, target) {
            if (player.storage.zxin_yijue_banned_self?.[target.playerid]) return false;
          },
        },
        onremove: function (player) {
          delete player.storage.zxin_yijue_banned_self;
        },
        "skill_id": "zxin_yijue_banned",
        sub: true,
        sourceSkill: "zxin_yijue",
        "_priority": 0,
      },
    },
    onremove: function (player) {
      delete player.storage.owed;
      delete player.storage.repaid;
    },
    "skill_id": "zxin_yijue",
    "_priority": 0,
  },
  "zxin_lihun": {
    audio: "ext:界钟会/audio/skill/zxin_lihun1.mp3",
    enable: "phaseUse",
    usable: 1,
    filterTarget(card, player, target) {
      return target != player && target.countCards("he") > 0;
    },
    selectTarget: 1,
    filterCard: true,
    selectCard: 1,
    position: "h",
    discard: true,
    prompt: "是否弃置一张手牌，获得一名其他角色的所有牌？出牌阶段结束时，若该角色未死亡，你需交给其体力值张牌然后翻面",
    async content(event, trigger, player) {
      const target = event.targets[0];
      const cards = target.getCards("hej");
      if (cards.length > 0) {
        await player.gain(cards, target, "give");
      }
      player.storage.zxin_lihun_target = target;
      player.addTempSkill("zxin_lihun_end");
    },
    ai: {
      order: 10,
      result: {
        target(player, target) {
          const num = target.countCards("hej");
          if (num < 2) return 0;

          // 获得目标所有牌，对目标是不利的
          let eff = -Math.min(num, 5);

          // 回合结束目标会收到你交的牌，对目标是正面的
          eff += target.hp * 0.3;

          // 目标残血，被拿光牌可能直接被打死，更不利
          if (target.hp <= 1) eff -= 2;

          return eff;
        },
        player(player, target) {
          // 翻面 + 交牌，对使用者是负面代价
          return -1;
        },
      },
      threaten: 1.2,
    },


    group: "zxin_lihun_damage",
    subSkill: {
      damage: {
        trigger: {
          source: "damageBegin1",
        },
        filter(event, player) {
          const target = player.storage.zxin_lihun_target;
          return target && event.player == target && target.sex == "male";
        },
        forced: true,
        async content(event, trigger, player) {
          trigger.num++;
        },
        "skill_id": "zxin_lihun_damage",
        sub: true,
        sourceSkill: "zxin_lihun",
        "_priority": 0,
      },
      end: {
        charlotte: true,
        audio: "ext:界钟会/audio/skill/zxin_lihun2.mp3",
        trigger: {
          player: "phaseUseEnd",
        },
        filter(event, player) {
          const target = player.storage.zxin_lihun_target;
          return target && target.isIn();
        },
        forced: true,
        async content(event, trigger, player) {
          const target = player.storage.zxin_lihun_target;
          const need = target.hp;

          let giveCards = [];
          const myCards = player.getCards("he");
          if (myCards.length <= need) {
            giveCards = myCards;
          } else {
            const result = await player.chooseCard(
              "选择" + need + "张牌交给" + get.translation(target),
              need,
              "he",
              true
            ).set("ai", card => 5 - get.value(card)).forResult();
            if (result.bool) {
              giveCards = result.cards;
            }
          }
          if (giveCards.length > 0) {
            await player.give(giveCards, target, "give");
          }
          await player.turnOver();
          delete player.storage.zxin_lihun_target;
        },
        "skill_id": "zxin_lihun_end",
        sub: true,
        sourceSkill: "zxin_lihun",
        "_priority": 0,
      },
    },
    "skill_id": "zxin_lihun",
    "_priority": 0,
  },
  "zxin_biyue": {
    audio: "ext:界钟会/audio/skill:2",
    trigger: {
      player: "phaseJieshuBegin",
    },
    frequent: true,
    content() {
      player.draw(player.countCards("h") ? 1 : 2);
    },
    "skill_id": "rebiyue",
    "_priority": 0,
  },
  "zxin_zhizhe": {
    audio: "dczhizhe",
    "audioname2": {
      "zxin_zhugeliang1": ["ext:界钟会/audio/skill/zxin_zhizhe3", "ext:界钟会/audio/skill/zxin_zhizhe4"],
    },
    enable: "phaseUse",
    limited: true,
    filterCard: true,
    position: "h",
    discard: false,
    lose: false,
    skillAnimation: true,
    animationColor: "metal",
    check(card) {
      if (get.type(card) != "basic" && get.type(card) != "trick") return 0;
      return get.value(card) - 7.5;
    },
    async content(event, trigger, player) {
      const card = event.cards[0];
      player.awakenSkill(event.name);
      const cardx = game.createCard2(card.name, card.suit, card.number, card.nature);

      // 精简：直接对 gain 事件打标签
      const next = player.gain(cardx, "gain2");
      next.gaintag.add("智哲");
      await next;

      player.storage.zxin_zhizhe_cardId = cardx.cardid;
      player.addSkill(["zxin_zhizhe_recycle", "zxin_zhizhe_use", "zxin_zhizhe_gain"]);
    },
    subSkill: {
      // ─────────── 回收：进入弃牌堆/装备区 ───────────
      recycle: {
        audio: "dczhizhe",
        "audioname2": {
          "zxin_zhugeliang1": ["ext:界钟会/audio/skill/zxin_zhizhe3", "ext:界钟会/audio/skill/zxin_zhizhe4"],
        },
        charlotte: true,
        forced: true,
        trigger: {
          global: ["loseAfter", "loseAsyncAfter", "cardsDiscardAfter", "equipAfter"],
        },
        filter(event, player) {
          const cardId = player.storage.zxin_zhizhe_cardId;
          if (!cardId) return false;
          if (player.hasCard(c => c.cardid == cardId, "h")) return false;
          if (event.getParent("recast", true)) return false;

          // 精简：直接提取 getd 查找
          return (event.getd?.() || []).some(c => c?.cardid == cardId);
        },
        async content(event, trigger, player) {
          const cardId = player.storage.zxin_zhizhe_cardId;
          const targetCard = (trigger.getd?.() || []).find(c => c?.cardid == cardId);
          if (targetCard) {
            await player.gain(targetCard, "gain2");
            player.addGaintag([targetCard], "智哲");
          }
        },
        onremove(player) {
          delete player.storage.zxin_zhizhe_cardId;
          delete player.storage.zxin_zhizhe_banned;
          player.removeGaintag("智哲");
        },
        mod: {
          ignoredHandcard(card, player) {
            const cardId = player.storage.zxin_zhizhe_cardId;
            if (cardId && card.cardid == cardId) return true;
          },
          cardDiscardable(card, player, name) {
            if (name == "phaseDiscard") {
              const cardId = player.storage.zxin_zhizhe_cardId;
              if (cardId && card.cardid == cardId) return false;
            }
          },
          cardEnabled(card, player) {
            if (player.storage.zxin_zhizhe_banned) {
              const cardId = player.storage.zxin_zhizhe_cardId;
              if (cardId && card.cardid == cardId) return false;
              if (card.cards && card.cards.some(c => c.cardid == cardId)) return false;
            }
          },
          cardRespondable(card, player) {
            if (player.storage.zxin_zhizhe_banned) {
              const cardId = player.storage.zxin_zhizhe_cardId;
              if (cardId && card.cardid == cardId) return false;
              if (card.cards && card.cards.some(c => c.cardid == cardId)) return false;
            }
          },
          cardSavable(card, player) {
            if (player.storage.zxin_zhizhe_banned) {
              const cardId = player.storage.zxin_zhizhe_cardId;
              if (cardId && card.cardid == cardId) return false;
              if (card.cards && card.cards.some(c => c.cardid == cardId)) return false;
            }
          },
        },
        skill_id: "zxin_zhizhe_recycle",
        sub: true,
        sourceSkill: "zxin_zhizhe",
      },

      // ─────────── 被别人获得时抢回 ───────────
      gain: {
        audio: "zxin_zhizhe",
        "audioname2": {
          "zxin_zhugeliang1": ["ext:界钟会/audio/skill/zxin_zhizhe3", "ext:界钟会/audio/skill/zxin_zhizhe4"],
        },
        charlotte: true,
        forced: true,
        popup: false,
        trigger: {
          global: "gainAfter",
        },
        filter(event, player) {
          const cardId = player.storage.zxin_zhizhe_cardId;
          if (!cardId) return false;

          // 精简：getg 返回的一定是数组，不用再做 Array.isArray 判断
          const gained = event.getg(event.player) || [];

          if (event.player !== player) {
            // 别人获得智哲牌 → 收回
            return gained.some(c => c?.cardid == cardId);
          }
          // 自己获得智哲牌（且没有标签） → 补标记
          return gained.some(c => c?.cardid == cardId && !c.hasGaintag?.("智哲"));
        },
        async content(event, trigger, player) {
          const cardId = player.storage.zxin_zhizhe_cardId;
          const gained = trigger.getg(trigger.player) || [];
          const targetCard = gained.find(c => c?.cardid == cardId);

          if (targetCard) {
            if (trigger.player !== player) {
              // 别人获得 → 抢回来
              await player.gain(targetCard, trigger.player, "giveAuto");
            }
            // 不管是抢回来的，还是自己拿到的，统一补上标签
            player.addGaintag([targetCard], "智哲");
          }
        },
        skill_id: "zxin_zhizhe_recycle_gain",
        sub: true,
        sourceSkill: "zxin_zhizhe",
      },

      // ─────────── 使用后本回合禁用 ───────────
      use: {
        forced: true,
        popup: false,
        trigger: { player: ["useCardAfter", "responseAfter"] },
        filter(event, player) {
          const cardId = player.storage.zxin_zhizhe_cardId;
          if (!cardId) return false;
          // 直接是智哲牌
          if (event.card && event.card.cardid == cardId) return true;
          // 转化牌（如丈八蛇矛），检查实体牌中是否有智哲牌
          if (event.card && event.card.cards && event.card.cards.some(c => c.cardid == cardId)) return true;
          return false;
        },
        async content(event, trigger, player) {
          player.storage.zxin_zhizhe_banned = true;
          player.addTempSkill("zxin_zhizhe_ban");
        },
      },
      ban: {
        charlotte: true,
        forced: true,
        onremove(player, skill) { delete player.storage.zxin_zhizhe_banned; },
        skill_id: "zxin_zhizhe_ban",
        sub: true,
        sourceSkill: "zxin_zhizhe",
      },
    },
    mark: true,
    intro: { content: "limited" },
    init: (player, skill) => player.storage[skill] = false,
    skill_id: "zxin_zhizhe",
  },
  "zxin_qingshi": {
    audio: "dcqingshi",
    "audioname2": {
      "zxin_zhugeliang1": ["ext:界钟会/audio/skill/zxin_qingshi3", "ext:界钟会/audio/skill/zxin_qingshi4"],
    },
    trigger: {
      player: "useCard",
    },
    filter(event, player) {
      // 必须在出牌阶段
      if (!player.isPhaseUsing()) {
        return false;
      }
      return player.hasCard(card => get.name(card) == event.card.name);
    },
    direct: true,
    async content(event, trigger, player) {
      const { card, targets } = trigger;
      // 构建选项列表
      const choices = [];
      const choiceList = [
        "令此牌不可响应且造成的伤害+1",
        "令任意名其他角色各摸一张牌",
        "摸" + player.hp + "张牌"
      ];
      if (targets && targets.length && get.tag(card, "damage")) {
        choices.push("选项一");
      } else {
        choiceList[0] = '<span style="opacity:0.5">' + choiceList[0] + "</span>";
      }
      if (game.countPlayer(i => i != player)) {
        choices.push("选项二");
      } else {
        choiceList[1] = '<span style="opacity:0.5">' + choiceList[1] + "</span>";
      }
      if (player.storage.zxin_qingshi_ban) {
        choiceList[2] = '<span style="opacity:0.5">' + choiceList[2] + "（本回合已选）</span>";
      } else {
        choices.push("选项三");
      }
      if (!choices.length) return;



      const result = await player
        .chooseControl(choices, "cancel2")
        .set("choiceList", choiceList)
        .set("prompt", get.prompt("zxin_qingshi"))
        .set("ai", () => {
          return _status.event.choice;
        })
        .set("choice", (() => {
          const choicesx = choices.slice();
          // 选项一：伤害牌 + 有敌方目标
          const bool1 =
            choicesx.includes("选项一") &&
            get.tag(card, "damage") &&
            (targets ?? []).some((current) => get.attitude(player, current) < 0);

          // 选项二：队友数量
          let bool2 = choicesx.includes("选项二");
          if (bool2) {
            bool2 = game.countPlayer((current) => current !== player && get.attitude(player, current) > 0);
          } else {
            bool2 = 0;
          }
          // ─── 优先级链 ───
          if (bool2 > 2) return "选项二";     // 队友 ≥ 3，团队收益最高
          if (choicesx.includes("选项三")) return "选项三";  // 自己摸牌
          if (bool2 === 2) return "选项二";   // 队友 2 个
          if (bool1) return "选项一";         // 伤害
          if (bool2) return "选项二";         // 有 1 个队友
          return "cancel2";                   // 全都不满足
        })())
        .forResult();

      if (!result.control || result.control == "cancel2") {
        return;
      }

      player.logSkill(event.name);

      // 根据选择执行效果
      const index = ["选项一", "选项二", "选项三"].indexOf(result.control);

      if (index == 0) {
        if (!trigger.directHit) trigger.directHit = [];
        trigger.directHit.addArray(targets);
        if (!trigger.customArgs) {
          trigger.customArgs = {};
        }
        for (let target of targets) {
          const id = target.playerid;
          if (!trigger.customArgs[id]) {
            trigger.customArgs[id] = {};
          }
          if (typeof trigger.customArgs[id].extraDamage != "number") {
            trigger.customArgs[id].extraDamage = 0;
          }
          trigger.customArgs[id].extraDamage += 1;
        }

      } else if (index == 1) {
        // 选项2：令任意名其他角色各摸一张牌
        const targetResult = await player
          .chooseTarget(
            "情势：选择任意名其他角色，令其各摸一张牌",
            (card, player, target) => {
              return target != player;
            },
            [1, Infinity],
            true
          )
          .set("ai", target => {
            return get.effect(target, { name: "draw" }, player, player);
          })
          .forResult();

        if (targetResult.bool && targetResult.targets) {
          const targets = targetResult.targets.sortBySeat();
          player.line(targets);
          await game.asyncDraw(targets);
        }

      } else if (index == 2) {
        await player.draw(player.hp);
        player.storage.zxin_qingshi_ban = true;
        player.addTempSkill("zxin_qingshi_ban");
      }
    },
    subSkill: {
      ban: {
        charlotte: true,
        forced: true,
        onremove(player, skill) {
          delete player.storage.zxin_qingshi_ban;
        },
        "skill_id": "zxin_qingshi_ban",
        sub: true,
        sourceSkill: "zxin_qingshi",
        "_priority": 0,
      },
    },
    ai: {
      threaten: 2.5,
    },
    "skill_id": "zxin_qingshi",
    "_priority": 0,
  },
  "zxin_jincui": {
    audio: "dcjincui",
    "audioname2": {
      "zxin_zhugeliang1": ["ext:界钟会/audio/skill/zxin_jincui3", "ext:界钟会/audio/skill/zxin_jincui4"],
    },
    trigger: {
      player: ["phaseZhunbeiBegin", "phaseJieshuBegin"],
    },
    filter(event, player) {
      return true;
    },
    forced: true,
    group: "zxin_jincui_advent",
    async content(event, trigger, player) {
      if (player.hp < player.maxHp) {
        await player.recoverTo(player.maxHp);
      }
      const result = await player
        .chooseToGuanxing(player.hp)
        .set("prompt", "尽瘁：点击或拖动将牌移动到牌堆顶或牌堆底")
        .set("processAI", list => {
          let cards = list[0][1],
            player = _status.event.player,
            target = _status.currentPhase || player,
            name = _status.event.getTrigger().name,
            countWuxie = current => {
              let num = current.getKnownCards(player, card => {
                return get.name(card, current) === "wuxie";
              });
              if (num && current !== player) {
                return num;
              }
              let skills = current.getSkills("invisible").concat(lib.skill.global);
              game.expandSkills(skills);
              for (let i = 0; i < skills.length; i++) {
                let ifo = get.info(skills[i]);
                if (!ifo) {
                  continue;
                }
                if (ifo.viewAs && typeof ifo.viewAs != "function" && ifo.viewAs.name == "wuxie") {
                  if (!ifo.viewAsFilter || ifo.viewAsFilter(current)) {
                    num++;
                    break;
                  }
                } else {
                  let hiddenCard = ifo.hiddenCard;
                  if (typeof hiddenCard == "function" && hiddenCard(current, "wuxie")) {
                    num++;
                    break;
                  }
                }
              }
              return num;
            },
            top = [],
            bottom = [];
          for (let i = 0; i < cards.length; i++) {
            if (get.number(cards[i]) == 7) {
              bottom.addArray(cards.splice(i--, 1));
            }
          }
          switch (name) {
            case "phaseJieshu":
              target = target.next;
            // [falls through]
            case "phaseZhunbei": {
              let att = get.sgn(get.attitude(player, target)),
                judges = target.getCards("j"),
                needs = 0,
                wuxie = countWuxie(target);
              for (let i = Math.min(cards.length, judges.length) - 1; i >= 0; i--) {
                let j = judges[i],
                  cardj = j.viewAs ? { name: j.viewAs, cards: j.cards || [j] } : j;
                if (wuxie > 0 && get.effect(target, j, target, target) < 0) {
                  wuxie--;
                  continue;
                }
                let judge = get.judge(j);
                cards.sort((a, b) => {
                  return (judge(b) - judge(a)) * att;
                });
                if (judge(cards[0]) * att < 0) {
                  needs++;
                  continue;
                } else {
                  top.unshift(cards.shift());
                }
              }
              if (needs > 0 && needs >= judges.length) {
                bottom.addArray(cards);
                return [top, bottom];
              }
              cards.sort((a, b) => {
                return (get.value(b, target) - get.value(a, target)) * att;
              });
              while (needs--) {
                top.unshift(cards.shift());
              }
              while (cards.length) {
                if (get.value(cards[0], target) > 6 == att > 0) {
                  top.unshift(cards.shift());
                } else {
                  break;
                }
              }
              bottom.addArray(cards);
              return [top, bottom];
            }
            default:
              cards.sort((a, b) => {
                return get.value(b, target) - get.value(a, target);
              });
              while (cards.length) {
                if (get.value(cards[0], target) > 6) {
                  top.unshift(cards.shift());
                } else {
                  break;
                }
              }
              bottom.addArray(cards);
              return [top, bottom];
          }
        })
        .forResult();
      if (!result.bool || !result.moved[0].length) {
        player.addTempSkill("guanxing_fail");
      }
    },
    subSkill: {
      advent: {
        audio: "zxin_jincui",
        trigger: {
          global: "phaseBefore",
          player: "enterGame",
        },
        forced: true,
        filter(event, player) {
          return (event.name != "phase" || game.phaseNumber == 0) && player.countCards("h") < 7;
        },
        async content(event, trigger, player) {
          await player.drawTo(7);
        },
        "skill_id": "zxin_jincui_advent",
        sub: true,
        sourceSkill: "zxin_jincui",
        "_priority": 0,
      },
    },
    "skill_id": "zxin_jincui",
  },
  "sp_shanjia": {
    audio: "shanjia",
    "audioname2": {
      "sp_caochun1": ["ext:界钟会/audio/skill/sp_shanjia1", "ext:界钟会/audio/skill/sp_shanjia2"]
    },
    enable: "phaseUse",
    prompt: function () {
      const totalLost = player?.storage.sp_shanjia_total_lost || 0;
      return `缮甲（已失去${totalLost}件装备，额外摸${totalLost}张）`;
    },
    usable: 1,
    async content(event, trigger, player) {
      const totalLost = player.storage.sp_shanjia_total_lost || 0;
      const drawCount = 3 + totalLost;
      await player.draw(drawCount);

      const { bool } = await player
        .chooseToUse(
          function (card, player, event) {
            if (get.name(card) !== "sha") {
              return false;
            }
            return lib.filter.cardEnabled.apply(this, arguments);
          },
          get.translation(event.name) + "：是否使用一张【杀】？"
        )
        .set("oncard", () => {
          get.event().player?.chat("雪豹我们走");
        })
        .set("addCount", false)
        .forResult();
      if (!bool) {
        player.chat("雪豹闭嘴");
      }
      player.addTempSkill("sp_shanjia_effect", { global: ["phaseChange", "phaseBeforeStart", "phaseAfter"] });
    },
    ai: {
      order: 10,
      result: {
        player: 1,
      },
      effect: {
        target: function (card, player, target) {
          if ((player.storage.sp_shanjia_total_lost || 3) > 0 && get.type(card) === "equip" && !get.cardtag(card, "gifts")) {
            return [1, 3];
          }
        },
      },
    },
    group: ["sp_shanjia_init", "sp_shanjia_counter", "sp_shanjia_force"],
    intro: {
      name: "损",
      content: "mark",
    },
    subSkill: {
      force: {
        skill_id: "sp_shanjia_force",
        sub: true,
        sourceSkill: "sp_shanjia",
        charlotte: true,
        forced: true,
        popup: false,
        trigger: {
          player: "useCardToPlayered"
        },
        filter(event, player) {
          return event.card && event.card.storage?.sp_shanjia;
        },
        async content(event, trigger, player) {
          trigger.directHit.addArray(trigger.targets);
        },
      },
      effect: {
        charlotte: true,
        onremove: true,
        audio: "shanjia",
        "audioname2": {
          "sp_caochun1": ["ext:界钟会/audio/skill/sp_shanjia1", "ext:界钟会/audio/skill/sp_shanjia2"]
        },
        trigger: {
          player: ["useCard", "phaseUseEnd"],
        },
        filter: function (event, player) {
          if (event.name === "phaseUse") {
            return !player.hasHistory("lose", evt => {
              if (evt.type !== "discard" || evt.getParent(3).name !== "sp_shanjia_effect") {
                return false;
              }
              return evt.cards2.some(card => get.type(card, player) !== "equip");
            });
          }
          if (!player.hasHistory("lose", evt => {
            const evtx = evt.relatedEvent || evt.getParent();
            return evtx === event && evt.hs.length > 0;
          })) {
            return false;
          }
          return player.countMark("sp_shanjia_effect") < player.countMark("sp_shanjia");
        },
        direct: true,
        async content(event, trigger, player) {
          if (trigger.name === "useCard") {
            player.addMark(event.name, 1, false);
            await player
              .chooseToDiscard({
                position: "he",
                forced: true,
                prompt: "缮甲：请弃置一张牌",
              })
              .set("logSkill", event.name);
          } else {
            await player
              .chooseUseTarget({
                card: new lib.element.VCard({ name: "sha", isCard: true, storage: { sp_shanjia: true } }),
                addCount: false,
                nodistance: true,
                prompt: "缮甲：是否视为使用一张无距离限制且不可被响应的【杀】？",
              })
              .set("logSkill", event.name);
          }
        },
        "skill_id": "sp_shanjia_effect",
        sub: true,
        sourceSkill: "sp_shanjia",
        "_priority": 0,
      },
      init: {
        audio: "shanjia",
        "audioname2": {
          "sp_caochun1": ["ext:界钟会/audio/skill/sp_shanjia1", "ext:界钟会/audio/skill/sp_shanjia2"]
        },
        trigger: {
          player: ["enterGame", "loseAfter"],
          global: ["phaseBefore"],
        },
        filter: function (event, player, name) {
          if (event.name === "phase" || name === "enterGame") {
            return event.name !== "phase" || game.phaseNumber === 0;
          }
          if (event.name === "lose") {
            // ★ 检查 cards2（所有失去的牌，包括装备区）
            const lostCards = event.cards2 || [];
            return lostCards.some(function (card) {
              return get.type(card, player) === "equip";
            });
          }
          return player.hasMark("sp_shanjia");
        },
        forced: true,
        locked: false,
        async content(event, trigger, player) {
          if (trigger.name === "phase" || event.triggername === "enterGame") {
            player.addMark("sp_shanjia", 3);
          } else {
            const lostCards = trigger.cards2 || [];
            const equipCards = lostCards.filter(function (card) {
              return get.type(card, player) === "equip";
            });
            const lostCount = equipCards.length;
            if (lostCount > 0) {
              // 累计失去装备数
              player.storage.sp_shanjia_total_lost = (player.storage.sp_shanjia_total_lost || 0) + lostCount;
              if (player.hasMark("sp_shanjia")) {
                player.removeMark("sp_shanjia", lostCount);
              }
            }
          }
        },
        "skill_id": "sp_shanjia_init",
        sub: true,
        sourceSkill: "sp_shanjia",
        "_priority": 0,
      },

    },
    "skill_id": "sp_shanjia",
    "_priority": 0,
  },
  "zxin_juejing": {
    audio: "juejing",
    "audioname2": {
      "dc_zhaoyun": "dcjuejing",
    },
    mod: {
      aiOrder(player, card, num) {
        if (num > 0) return num;
        if (card.name === "zhuge" && player.getCardUsable("sha", true) < 6) return 1;
      },
      aiValue(player, card, num) {
        if (card.name === "zhuge") return 60 / (1 + player.getCardUsable("sha", true));
      },
      aiUseful(player, card, num) {
        if (card.name === "zhuge") return 60 / (1 + player.getCardUsable("sha", true));
      },
    },
    mark: true,
    marktext: "绝",
    intro: {
      name: "绝境",
      markcount(storage, player) {
        return player.storage.zxin_juejing_num || 4;
      },
      content(storage, player) {
        const x = player.storage.zxin_juejing_num || 4;
        return "恒定手牌数：" + x;
      },
    },
    trigger: {
      player: "loseAfter",
      global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
    },
    forced: true,
    init(player, skill) {
      if (!player.storage.zxin_juejing_num) {
        player.storage.zxin_juejing_num = 4;
      }
    },
    filter(event, player) {
      const baseNum = player.storage.zxin_juejing_num || 4;
      if (event.name == "gain" && event.player == player) {
        return player.countCards("h") > baseNum;
      }
      const lost = event.getl(player);
      if (!lost || !lost.hs || lost.hs.length === 0 || player.countCards("h") >= baseNum) return false;
      let ancestor = event;
      for (let i = 0; i < baseNum; i++) {
        ancestor = ancestor.getParent("zxin_juejing");
        if (ancestor.name != "zxin_juejing") return true;
      }
      return false;
    },
    async content(event, trigger, player) {
      const baseNum = player.storage.zxin_juejing_num || 4;
      const num = baseNum - player.countCards("h");
      if (num > 0) {
        await player.draw(num, "nodelay");
      } else {
        await player.chooseToDiscard("h", true, -num, "allowChooseAll");
      }
    },
    ai: {
      noh: true,
      nogain: true,
      freeSha: true,
      freeShan: true,
      skillTagFilter() { return true; },
    },
    group: ["zxin_juejing_upgrade", "zxin_juejing_skipdraw", "zxin_juejing_lock", "zxin_juejing_reset"],
    subSkill: {
      reset: {
        trigger: {
          player: "phaseBeginStart",
        },
        forced: true,
        charlotte: true,
        popup: false,
        async content(event, trigger, player) {
          const oldHp = player.hp;           // 调整前的体力
          const adjustValue = oldHp - 1;
          if (player.hp !== 1) {
            await player.changeHp(1 - player.hp);
          }
          player.storage.zxin_juejing_num = (player.storage.zxin_juejing_num || 4) + adjustValue;
          const baseNum = player.storage.zxin_juejing_num;
          const num = baseNum - player.countCards("h");
          if (num > 0) {
            await player.draw(num, "nodelay");
          }
        },
        "skill_id": "zxin_juejing_reset",
        sub: true,
        sourceSkill: "zxin_juejing",
        "_priority": 0,
      },

      lock: {
        charlotte: true,
        forced: true,
        trigger: {
          player: "loseMaxHpBegin",
        },
        async content(event, trigger, player) {
          trigger.cancel();
        },
      },
      upgrade: {
        audio: "juejing",
        trigger: {
          player: ["dying", "dyingAfter"],
        },
        filter(event, player) {
          return player.isAlive();
        },
        forced: true,
        charlotte: true,
        async content(event, trigger, player) {
          player.storage.zxin_juejing_num = (player.storage.zxin_juejing_num || 4) + 1;
          const baseNum = player.storage.zxin_juejing_num;
          const num = baseNum - player.countCards("h");
          if (num > 0) {
            await player.draw(num, "nodelay");
          }
        },
        "skill_id": "zxin_juejing_upgrade",
        sub: true,
        "_priority": 0,
      },
      skipdraw: {
        trigger: {
          player: "phaseDrawBefore",
        },
        forced: true,
        charlotte: true,
        popup: false,
        async content(event, trigger, player) {
          trigger.cancel();
        },
        "skill_id": "zxin_juejing_skipdraw",
        sub: true,
        sourceSkill: "zxin_juejing",
        "_priority": 0,
      },
    },
    "skill_id": "zxin_juejing",
  },
  "zxin_longhun": {
    audio: [
      "ext:界钟会/audio/skill/zxin_longhun_sha",
      "ext:界钟会/audio/skill/zxin_longhun_shan",
      "ext:界钟会/audio/skill/zxin_longhun_tao",
      "ext:界钟会/audio/skill/zxin_longhun_wuxie"
    ],
    popup: false,
    mod: {
      aiOrder(player, card, num) {
        if (num <= 0 || !player.isPhaseUsing() || player.needsToDiscard() < 2) return num;
        if (get.suit(card, player) === "heart") return num - 3.6;
      },
      aiValue(player, card, num) {
        if (num <= 0) return num;
        const suit = get.suit(card, player);
        if (suit === "heart") return num + 3.6;
        if (suit === "club") return num + 1;
        if (suit === "spade") return num + 1.8;
      },
      aiUseful(player, card, num) {
        if (num <= 0) return num;
        const suit = get.suit(card, player);
        if (suit === "heart") return num + 3;
        if (suit === "club") return num + 1;
        if (suit === "spade") return num + 1;
      },
    },
    locked: false,
    enable: ["chooseToUse", "chooseToRespond"],
    prompt: "将♦牌当做杀，♥牌当做桃，♣牌当做闪，♠牌当做无懈可击使用或打出",
    viewAs(cards, player) {
      if (cards.length) {
        let name = false, nature = null;
        switch (get.suit(cards[0], player)) {
          case "club": name = "shan"; break;
          case "diamond": name = "sha"; nature = "fire"; break;
          case "spade": name = "wuxie"; break;
          case "heart": name = "tao"; break;
        }
        if (name) return { name, nature };
      }
      return null;
    },
    logAudio(event, player) {
      const cardName = event.card.name;
      const audioMap = {
        "sha": "zxin_longhun_sha",
        "shan": "zxin_longhun_shan",
        "tao": "zxin_longhun_tao",
        "wuxie": "zxin_longhun_wuxie"
      };
      const audioName = audioMap[cardName];
      if (audioName) {
        return "ext:界钟会/audio/skill/" + audioName + ".mp3";
      }
    },
    check(card) {
      if (ui.selected.cards.length) return 0;
      const player = _status.event.player;
      if (_status.event.type === "phase") {
        let max = 0, suitName;
        const list = ["sha", "tao"];
        const map = { sha: "diamond", tao: "heart" };
        for (const name of list) {
          if (player.countCards("hes", card2 => (name !== "sha" || get.value(card2) < 5) && get.suit(card2, player) === map[name]) > 0
            && player.getUseValue({ name, nature: name === "sha" ? "fire" : null }) > 0) {
            const temp = get.order({ name, nature: name === "sha" ? "fire" : null });
            if (temp > max) { max = temp; suitName = map[name]; }
          }
        }
        if (suitName === get.suit(card, player)) {
          return suitName === "diamond" ? 5 - get.value(card) : 20 - get.value(card);
        }
        return 0;
      }
      return 1;
    },
    selectCard: [1, 2],
    complexCard: true,
    position: "hes",
    filterCard(card, player, event) {
      if (ui.selected.cards.length) return get.suit(card, player) === get.suit(ui.selected.cards[0], player);
      event = event || _status.event;
      const filter = event._backup.filterCard;
      const suit = get.suit(card, player);
      if (suit === "club" && filter(get.autoViewAs({ name: "shan" }, "unsure"), player, event)) return true;
      if (suit === "diamond" && filter(get.autoViewAs({ name: "sha", nature: "fire" }, "unsure"), player, event)) return true;
      if (suit === "spade" && filter(get.autoViewAs({ name: "wuxie" }, "unsure"), player, event)) return true;
      if (suit === "heart" && filter(get.autoViewAs({ name: "tao" }, "unsure"), player, event)) return true;
      return false;
    },
    filter(event, player) {
      const filter = event.filterCard;
      if (filter(get.autoViewAs({ name: "sha", nature: "fire" }, "unsure"), player, event) && player.countCards("hes", { suit: "diamond" })) return true;
      if (filter(get.autoViewAs({ name: "shan" }, "unsure"), player, event) && player.countCards("hes", { suit: "club" })) return true;
      if (filter(get.autoViewAs({ name: "tao" }, "unsure"), player, event) && player.countCards("hes", { suit: "heart" })) return true;
      if (filter(get.autoViewAs({ name: "wuxie" }, "unsure"), player, event) && player.countCards("hes", { suit: "spade" })) return true;
      return false;
    },
    ai: {
      respondSha: true,
      respondShan: true,
      skillTagFilter(player, tag) {
        let suit;
        switch (tag) {
          case "respondSha": suit = "diamond"; break;
          case "respondShan": suit = "club"; break;
          case "save": suit = "heart"; break;
        }
        if (!player.countCards("hes", { suit })) return false;
      },
      order(item, player) {
        if (player && _status.event.type === "phase") {
          let max = 0;
          const list = ["sha", "tao"];
          const map = { sha: "diamond", tao: "heart" };
          for (const name of list) {
            if (player.countCards("hes", card => (name !== "sha" || get.value(card) < 5) && get.suit(card, player) === map[name]) > 0
              && player.getUseValue({ name, nature: name === "sha" ? "fire" : null }) > 0) {
              const temp = get.order({ name, nature: name === "sha" ? "fire" : null });
              if (temp > max) max = temp;
            }
          }
          return max / 1.1;
        }
        return 2;
      },
    },
    hiddenCard(player, name) {
      if (name === "wuxie" && _status.connectMode && player.countCards("hs") > 0) return true;
      if (name === "wuxie") return player.countCards("hes", { suit: "spade" }) > 0;
      if (name === "tao") return player.countCards("hes", { suit: "heart" }) > 0;
    },
    group: ["zxin_longhun_num", "zxin_longhun_discard"],
    subSkill: {
      num: {
        trigger: {
          player: "useCard",
        },
        forced: true,
        popup: false,
        filter(event) {
          return ["sha", "tao"].includes(event.card.name) && event.skill === "zxin_longhun" && event.cards && event.cards.length === 2;
        },
        async content(event, trigger, player) {
          trigger.baseDamage++;
        },
        "skill_id": "zxin_longhun_num",
        sub: true,
        sourceSkill: "zxin_longhun",
        "_priority": 0,
      },
      discard: {
        trigger: {
          player: ["useCardAfter", "respondAfter"],
        },
        forced: true,
        popup: false,
        logTarget() { return _status.currentPhase; },
        autodelay(event) { return event.name === "respond" ? 0.5 : false; },
        filter(evt, player) {
          return ["sha", "tao", "shan", "wuxie"].includes(evt.card.name) && evt.skill === "zxin_longhun"
            && evt.cards && evt.cards.length === 2

        },
        async content(event, trigger, player) {
          const targetResult = await player.chooseTarget(get.prompt("zxin_longhun"), "弃置一名角色的一张牌", {
            filterTarget: function (card, player, target) {
              return target.countDiscardableCards(player, "he") > 0;
            },
            forced: false
          }).forResult();

          if (!targetResult.bool) return;
          const target = targetResult.targets[0];

          await player.discardPlayerCard(target, "he", false);
        },
        "skill_id": "zxin_longhun_discard",
        sub: true,
        sourceSkill: "zxin_longhun",
        "_priority": 0,
      },
    },
    "skill_id": "zxin_longhun",
    "_priority": 0,
  },
  "zxin_zhanjiang": {
    trigger: {
      player: "phaseZhunbeiBegin",
    },
    filter(event, player) {
      const players = game.filterPlayer();
      for (let i = 0; i < players.length; i++) {
        if (players[i] != player && players[i].getEquips("qinggang").length > 0) {
          return true;
        }
      }
    },
    async content(event, trigger, player) {
      const players = game.filterPlayer();
      for (const current of players) {
        if (current === player) {
          continue;
        }

        const equips = current.getEquips("qinggang");
        if (equips.length > 0) {
          player.line(current, "green");
          await player.gain(equips, current, "give", "bySelf");
        }
      }
    },
    "skill_id": "zxin_zhanjiang",
    "_priority": 0,
  },
  "sp_luansuo": {
    forced: true,
    locked: true,
    audio: "luansuo",
    "audioname2": {
      "sp_shen_pangtong1": [
        "ext:界钟会/audio/skill/sp_luansuo1",
        "ext:界钟会/audio/skill/sp_luansuo2"
      ],
    },
    trigger: {
      player: "phaseBeginStart"
    },
    filter(event, player) {
      return game.hasPlayer(target => target !== player && target.countCards("h") > 0);
    },
    async content(event, trigger, player) {
      const others = game.filterPlayer(target => target.countCards("h") > 0);
      for (const target of others) {
        target.addTempSkill("sp_luansuo_debuff");

        if (!player.storage.sp_luansuo_records) {
          player.storage.sp_luansuo_records = {};
        }
        player.storage.sp_luansuo_records[target.playerid] = {};

        const handCards = target.getCards("h");
        for (const card of handCards) {
          player.storage.sp_luansuo_records[target.playerid][card.cardid] = get.suit(card);
          target.addGaintag([card], "sp_luansuo_debuff");
        }
      }
    },

    global: "sp_luansuo_discard",
    subSkill: {
      discard: {
        skill_id: "sp_luansuo_discard",
        sub: true,
        sourceSkill: "sp_luansuo",
        mod: {
          cardDiscardable(card, player) {
            if (_status.currentPhase?.hasSkill("sp_luansuo") && get.position(card) === "h") {
              return false;
            }
          },
          canBeDiscarded(card, player) {
            if (_status.currentPhase?.hasSkill("sp_luansuo") && get.position(card) === "h") {
              return false;
            }
          },
        },
      },
      debuff: {
        skill_id: "sp_luansuo_debuff",
        sub: true,
        sourceSkill: "sp_luansuo",
        charlotte: true,
        forced: true,
        popup: false,

        mod: {
          cardname(card) {
            if (get.itemtype(card) !== "card" || get.position(card) !== "h") return;
            if (card.hasGaintag("sp_luansuo_debuff")) return "tiesuo";
          },
          suit(card) {
            if (get.itemtype(card) !== "card" || get.position(card) !== "h") return;
            if (card.hasGaintag("sp_luansuo_debuff")) return "none";
          },
        },

        trigger: {
          global: ["loseAfter", "cardsDiscardAfter"],
        },
        filter(event, player) {
          const owner = _status.currentPhase;
          if (!owner || !owner.storage.sp_luansuo_records) return false;
          const records = owner.storage.sp_luansuo_records[player.playerid];
          if (!records) return false;
          const discarded = event.getd?.() || event.cards || [];
          if (!discarded.length) return false;
          return player.hasCard(card => {
            if (!card.hasGaintag("sp_luansuo_debuff")) return false;
            const originalSuit = records[card.cardid];
            if (!originalSuit) return false;
            return discarded.some(cardx => get.suit(cardx) === originalSuit);
          }, "h");
        },
        async content(event, trigger, player) {
          const owner = _status.currentPhase;
          if (!owner || !owner.storage.sp_luansuo_records) return;
          const records = owner.storage.sp_luansuo_records[player.playerid];
          if (!records) return;
          const discarded = trigger.getd?.() || trigger.cards || [];
          if (!discarded.length) return;
          const cards = player.getCards("h", card => {
            if (!card.hasGaintag("sp_luansuo_debuff")) return false;
            const originalSuit = records[card.cardid];
            if (!originalSuit) return false;
            return discarded.some(cardx => get.suit(cardx) === originalSuit);
          });
          if (cards.length) {
            player.removeGaintag("sp_luansuo_debuff", cards);
          }
        },

        onremove(player, skill) {
          player.removeGaintag(skill);
        },
      },
    },
  },
  "sp_fengliao": {
    audio: "fengliao",
    "audioname2": {
      "sp_shen_pangtong1": [
        "ext:界钟会/audio/skill/sp_fengliao1",
        "ext:界钟会/audio/skill/sp_fengliao2"
      ],
    },
    zhuanhuanji(player, skill) {
      player.storage[skill] = !player.storage[skill];
      get.info(skill).init(player, skill);
    },
    init(player, skill) {
      if (player.storage[skill] === undefined) {
        player.storage[skill] = false;
      }
      player.addTip(skill, `${get.translation(skill)} ${player.storage[skill] ? "伤害" : "摸牌"}`);
    },
    onremove(player, skill) {
      player.removeTip(skill);
    },
    mark: true,
    marktext: "☯",
    intro: {
      content: storage => `当你使用牌指定唯一目标时，你${storage ? "对目标造成1点火焰伤害" : "令目标摸两张牌"}`,
    },
    trigger: {
      player: "useCardToPlayer",
    },
    filter(event, player) {
      const targets = event.targets || [];
      return targets.length <= 1;
    },
    forced: true,
    async content(event, trigger, player) {
      player.changeZhuanhuanji(event.name);
      const targets = trigger.targets || [];

      if (!player.storage[event.name]) {
        // 阴：所有目标受到2点火焰伤害
        for (const target of targets) {
          await target.damage(2, "fire", player);

        }
      } else {
        // 阳：所有目标摸两张牌
        for (const target of targets) {
          await target.draw(2);
        }
      }


    },
    mod: {
      aiOrder: function (player, card, num) {
        if (typeof card == "object" && num > 0) {
          const select = get.info(card).selectTarget;
          let range;
          if (select == undefined) {
            range = [1, 1];
          } else if (typeof select == "number") {
            range = [select, select];
          } else if (get.itemtype(select) == "select") {
            range = select;
          } else if (typeof select == "function") {
            range = select(card, player);
            if (typeof range == "number") {
              range = [range, range];
            }
          }
          game.checkMod(card, player, range, "selectTarget", player);
          if (
            (() => {
              if (
                !(() => {
                  if (range[1] !== -1) {
                    return range[1] <= 1;
                  }
                  return game.countPlayer(i => player.canUse(card, i)) === 1;
                })()
              ) {
                return false;
              }
              let targets = game.filterPlayer(i => player.canUse(card, i));
              if (!targets.length) {
                return false;
              }
              _status._fengliao_check = true;
              targets.sort((a, b) => get.effect(b, card, player, player) - get.effect(a, card, player, player));
              delete _status._fengliao_check;
              return (player.storage.sp_fengliao ? get.damageEffect(targets[0], player, player, "fire") : get.effect(targets[0], { name: "draw" }, player, player)) > 0;
            })()
          ) {
            return num + 15;
          }
        }
      },
    },
    ai: {
      fireAttack: true,
      effect: {
        player: function (card, player, target) {
          if (_status._fengliao_check) {
            return;
          }
          if (typeof card !== "object" || !player || !target) {
            return;
          }
          const select = get.info(card).selectTarget;
          let range;
          if (select == undefined) {
            range = [1, 1];
          } else if (typeof select == "number") {
            range = [select, select];
          } else if (get.itemtype(select) == "select") {
            range = select;
          } else if (typeof select == "function") {
            range = select(card, player);
            if (typeof range == "number") {
              range = [range, range];
            }
          }
          game.checkMod(card, player, range, "selectTarget", player);
          if (
            (() => {
              if (range[1] !== -1) {
                return !ui.selected.targets.length;
              }
              return !game.hasPlayer(i => i !== target && player.canUse(card, i));
            })()
          ) {
            return [
              1,
              (() => {
                _status._fengliao_check = true;
                const num = player.storage.sp_fengliao ? get.sgn(get.damageEffect(target, player, player, "fire")) * 2 : get.sgn(get.effect(target, { name: "draw" }, player, player));
                delete _status._fengliao_check;
                return num;
              })(),
            ];
          }
        },
      },
    },

    "skill_id": "fengliao",
    "_priority": 0,
  },
  "sp_kunyu": {
    audio: "kunyu",
    "audioname2": {
      "sp_shen_pangtong1": [
        "ext:界钟会/audio/skill/sp_kunyu1",
        "ext:界钟会/audio/skill/sp_kunyu2"
      ],
    },
    trigger: {
      player: "dieBegin",
    },
    filter(event, player) {
      if (!(event.getParent().name !== "giveup" && player.maxHp > 0)) {
        return false;
      }
      return get.cardPile2(c => get.tag(c, "fireDamage"));
    },
    forced: true,
    async content(event, trigger, player) {
      const card = get.cardPile2(c => get.tag(c, "fireDamage"));
      if (!card) {
        return;
      }
      await game.cardsGotoSpecial(card);
      await player.recoverTo(1);
      if (player.getHp() > 0) {
        trigger.cancel();
      }
    },
    group: "sp_kunyu_debuff",
    subSkill: {
      debuff: {
        audio: "sp_kunyu",
        "audioname2": {
          "sp_shen_pangtong1": [
            "ext:界钟会/audio/skill/sp_kunyu1",
            "ext:界钟会/audio/skill/sp_kunyu2"
          ],
        },
        trigger: {
          global: "phaseBefore",
          player: ["gainMaxHpBegin", "loseMaxHpBegin", "enterGame"],
        },
        forced: true,
        filter(event, player) {
          let bool = player.maxHp !== 1;
          if (event.name === "phase") {
            return bool && game.phaseNumber === 0;
          }
          return true;
        },
        async content(event, trigger, player) {
          if (["gainMaxHp", "loseMaxHp"].includes(trigger.name)) {
            trigger.cancel();
          } else {
            player.maxHp = 1;
            player.update();
          }
        },
        skill_id: "sp_kunyu_debuff",
        sub: true,
        sourceSkill: "sp_kunyu",
        _priority: 0,
      },
    },
    skill_id: "sp_kunyu",
    _priority: 0,
  },
  "sp_fuqi": {
    audio: "fuqi",
    audioname2: {
      "sp_quyi1": ["ext:界钟会/audio/skill/sp_fuqi1", "ext:界钟会/audio/skill/sp_fuqi2"],
    },
    firstDo: true,
    priority: Infinity,
    forced: true,
    locked: true,
    trigger: {
      player: "useCard"
    },
    filter(event, player) {
      const card = event.card;
      if (!card) return false;
      const type = get.type(card);
      if (type === "trick" && get.subtype(card) !== "delay") {
        return game.hasPlayer((c) => c !== player && get.distance(player, c) <= 1);
      }
      if (type === "basic" && !["shan", "tao", "jiu", "du"].includes(card.name)) {
        return game.hasPlayer((c) => c !== player && get.distance(player, c) <= 1);
      }
      return false;
    },
    async content(event, trigger, player) {
      trigger.directHit.addArray(
        game.filterPlayer((c) => c !== player && get.distance(player, c) <= 1)
      );
    },
    onremove(player) {
      for (const target of game.players.concat(game.dead)) {
        updateFuqiBlock(player, target, true);
      }
    },
    group: ["sp_fuqi_sync", "sp_fuqi_draw"],
    subSkill: {
      // ─────────── 同步封印状态 ───────────
      sync: {
        charlotte: true,
        forced: true,
        popup: false,
        firstDo: true,
        priority: Infinity,
        trigger: {
          global: [
            "changeSeatAfter",
            "equipAfter",
            "loseAfter",
            "phaseAnyBegin",
            "phaseAnyEnd",
            "useSkillAfter",
            "logSkill"
          ],
          player: ["enterGame", "dieBegin"],
        },
        async content(event, trigger, player) {
          const allPlayers = game.players.concat(game.dead);
          if (event.triggername === "dieBegin") {
            for (const target of allPlayers) {
              updateFuqiBlock(player, target, true);
            }
            return;
          }
          for (const target of allPlayers) {
            if (target === player) continue;
            updateFuqiBlock(player, target);
          }
        },
      },
      // ─────────── 摸牌 ───────────
      draw: {
        charlotte: true,
        forced: true,
        popup: false,
        trigger: { player: "phaseDrawBegin2" },
        filter(event, player) {
          return !event.numFixed;
        },
        async content(event, trigger, player) {
          // 🌟 改成了直接现算距离，彻底杜绝因为 sync 没触发导致摸牌数不对的问题
          const count = game.countPlayer((current) => {
            return current !== player && current.isAlive() && get.distance(player, current) <= 1;
          });
          if (count > 0) trigger.num += count * 2;
        },
      },
      // ─────────── 封印标记 ───────────
      xfengyin: {
        charlotte: true,
        mark: true,
        init(player, skill) {
          player.addSkillBlocker(skill);
          player.addTip(skill, "非锁定技失效");
        },
        onremove(player, skill) {
          player.removeSkillBlocker(skill);
          player.removeTip(skill);
        },
        skillBlocker(skill, player) {
          if (!lib.skill[skill]) return false;
          if (lib.skill[skill].persevereSkill) return false;
          if (lib.skill[skill].charlotte) return false;
          if (get.is.locked(skill, player)) return false;
          return true;
        },
        intro: {
          content(storage, player, skill) {
            const list = player.getSkills(null, false, false).filter((i) =>
              lib.skill.sp_fuqi_xfengyin.skillBlocker(i, player)
            );
            return list.length ? "失效技能：" + get.translation(list) : "无失效技能";
          },
        },
      },
    },

    // ─────────── UI 提示 ───────────
    targetprompt2: (target) => {
      const player = get.player(), card = get.card();
      if (
        get.type(card) == "trick" ||
        (get.type(card) == "basic" && !["shan", "tao", "jiu", "du"].includes(card.name))
      ) {
        if (target !== player && get.distance(player, target) <= 1) return "不可响应";
      }
    },
    onChooseToUse(event) {
      event.targetprompt2.add(lib.skill.sp_fuqi.targetprompt2);
    },
    onChooseTarget(event) {
      event.targetprompt2.add(lib.skill.sp_fuqi.targetprompt2);
    },

    // ─────────── AI ───────────
    ai: {
      "directHit_ai": true,
      skillTagFilter(player, tag, arg) {
        return get.distance(arg.target, player) <= 1;
      },
      threaten: 3,
    },
  },
  "sp_jiaozi": {
    forced: true,
    locked: true,
    audio: "jiaozi",
    "audioname2": {
      "sp_quyi1": ["ext:界钟会/audio/skill/sp_jiaozi1", "ext:界钟会/audio/skill/sp_jiaozi2"]
    },
    trigger: {
      source: "damageBegin2",
    },
    filter(event, player) {
      if (event.num <= 0) return false;
      const myCards = player.countCards("h");
      return !game.hasPlayer(p => p !== player && p.countCards("h") > myCards);
    },
    async content(event, trigger, player) {
      trigger.num++;;
    },
    ai: {
      threaten: 2,
    },
    "skill_id": "sp_jiaozi",
    "_priority": 0,
  },
  "zxin_zishu": {
    audio: "ext:界钟会/audio/skill:2",
    forced: true,
    locked: true,
    trigger: { player: ["gainAfter", "gainAsyncAfter"] },
    filter(event, player) {
      if (event.getParent("zxin_zishu", true)) return false;
      return (event.getg?.(player)?.length ?? 0) > 0;
    },
    async content(event, trigger, player) {
      if (_status.currentPhase === player) {
        await player.draw({ nodelay: true });
        return;
      }
      if (!player.countCards("he")) return;
      await player.chooseToDiscard({
        position: "he",
        selectCard: 1,
        forced: true,
        prompt: "【自书】回合外获得牌，请弃置一张牌",
        ai: (card) => 6 - get.value(card),
      });
    },
    "skill_id": "zxin_zishu",
  },
  "zxin_yingyuan": {
    audio: "ext:界钟会/audio/skill:2",
    direct: true,
    trigger: {
      player: "useCardAfter"
    },
    filter(event, player) {
      if (_status.currentPhase !== player) return false;
      if (player.storage.zxin_yingyuan_used?.includes(event.card.name)) return false;
      return (event.cards ?? [event.card]).some((c) => get.position(c) === "d");
    },
    async content(event, trigger, player) {
      const cardsInDiscard = (trigger.cards ?? [trigger.card]).filter(
        (c) => get.position(c) === "d"
      );
      if (!cardsInDiscard.length) return;

      const selfCount = player.storage.zxin_yingyuan_self_count ?? 0;
      const remaining = player.maxHp - selfCount;

      const result = await player
        .chooseTarget(
          get.prompt("zxin_yingyuan"),
          `将${get.translation(cardsInDiscard)}交给一名角色（还可交给自己${remaining}次）`,
          (card, p, target) =>
            target !== p ||
            (p.storage.zxin_yingyuan_self_count ?? 0) < p.maxHp
        )
        .set("ai", (target) => {
          const att = get.attitude(player, target);
          if (att <= 0) return -1;
          return att / (1 + get.distance(player, target, "absolute"));
        })
        .forResult();

      if (!result.bool || !result.targets.length) return;

      player.logSkill("zxin_yingyuan");
      const target = result.targets[0];

      if (target === player) {
        await player.gain(cardsInDiscard, "gain2");
        player.storage.zxin_yingyuan_self_count = selfCount + 1;
      } else {
        await target.gain(cardsInDiscard, "gain2");
        await player.draw("nodelay");
      }

      (player.storage.zxin_yingyuan_used ??= []).push(trigger.card.name);
    },
    group: ["zxin_yingyuan_clear"],
    subSkill: {
      clear: {
        charlotte: true,
        forced: true,
        popup: false,
        trigger: {
          player: "phaseAfter"
        },
        async content(event, trigger, player) {
          delete player.storage.zxin_yingyuan_used;
          delete player.storage.zxin_yingyuan_self_count;
        },
      },
    },
    ai: {
      order: (item, player) => (player.isPhaseUsing() ? 8 : 0),
      threaten: 1.8,
    },
    "skill_id": "zxin_yingyuan",
  },
  "zxin_kunfen": {
    audio: "kunfen",
    locked(skill, player) {
      if (!player || !player.storage.zxin_kunfen) {
        return true;
      }
      return false;
    },
    "audioname2": {
      "sp_zxin_jiangwei1": ["ext:界钟会/audio/skill/zxin_kunfen1", "ext:界钟会/audio/skill/zxin_kunfen2",],
    },
    trigger: {
      player: "phaseJieshuBegin"
    },
    direct: true,
    async content(event, trigger, player) {
      const isAwaken = player.storage.zxin_kunfen || false;

      if (!isAwaken) {
        player.logSkill(event.name);
        await player.loseHp(1);
        await player.draw(2);
        return;
      }
      const targetResult = await player
        .chooseTarget(
          "是否发动【困奋】？选择一名其他角色，令其失去1点体力，然后你摸三张牌",
          (card, player, target) => target !== player,
          false
        )
        .set("ai", (target) => -get.attitude(_status.event.player, target))
        .forResult();

      if (!targetResult.bool || !targetResult.targets.length) return;

      player.logSkill(event.name);
      const target = targetResult.targets[0];
      await target.loseHp();
      await player.draw(3);
    },
    ai: { threaten: 1.5 },
    "skill_id": "zxin_kunfen",
    "_priority": 0,
  },
  "zxin_fengliang": {
    skillAnimation: true,
    animationColor: "thunder",
    juexingji: true,
    audio: "fengliang",
    "audioname2": {
      "sp_zxin_jiangwei1": ["ext:界钟会/audio/skill/zxin_fengliang1", "ext:界钟会/audio/skill/zxin_fengliang2"],
    },
    derivation: ["zxin_tiaoxin", "bazhen", "ollongdan"],
    trigger: {
      player: "dying",
    },
    forced: true,
    async content(event, trigger, player) {
      player.awakenSkill(event.name);
      await player.gainMaxHp(1);
      const recoverAmount = player.maxHp - player.hp;
      if (recoverAmount > 0) {
        await player.recover(recoverAmount);
      }
      player.storage.zxin_kunfen = true;
      await player.addSkill("zxin_tiaoxin");
      await player.addSkill("bazhen");
      await player.addSkill("ollongdan");
    },
    "skill_id": "zxin_fengliang"
  },
  "zxin_tiaoxin": {
    audio: "ext:界钟会/audio/skill:2",
    "audioname2": {
      "sp_zxin_jiangwei1": ["ext:界钟会/audio/skill/zxin_tiaoxin3", "ext:界钟会/audio/skill/zxin_tiaoxin4"],
    },
    enable: "phaseUse",
    usable: function (skill, player) {
      return 1 + (player.hasSkill(skill + "_rewrite", null, null, false) ? 1 : 0);
    },
    filter: function (event, player) {
      return game.hasPlayer(function (target) {
        return target != player && target.countCards("he") > 0;
      });
    },
    filterTarget: function (card, player, target) {
      return target != player && target.countCards("he") > 0;
    },
    async content(event, trigger, player) {
      const target = event.target;
      event._tiaoxin_id = get.id();

      const result = await target.chooseToUse(
        function (card, player2, event2) {
          if (get.name(card) != "sha") return false;
          return lib.filter.filterCard.apply(this, arguments);
        },
        "挑衅：对" + get.translation(player) + "使用一张杀，或令其弃置你的一张牌"
      ).set("targetRequired", true)
        .set("filterTarget", function (card, player2, target2) {
          if (target2 !== _status.event.sourcex) return false;
          return lib.filter.filterTarget(card, player2, target2);
        })
        .set("sourcex", player)
        .forResult();
      const hasDealtDamage = player.hasHistory("damage", function (evt) {
        let current = evt;
        while (current) {
          if (current === event) return true;
          current = current.parent;
        }
        return false;
      });
      if (!result.bool || !hasDealtDamage) {
        if (target.countDiscardableCards(player, "he") > 0) {
          await player.discardPlayerCard(target, "he", true);
        }
        player.addTempSkill("zxin_tiaoxin_rewrite", "phaseUseEnd");
      }
    },
    subSkill: {
      rewrite: {
        charlotte: true,
        "skill_id": "zxin_tiaoxin_rewrite",
        sub: true,
        sourceSkill: "zxin_tiaoxin",
        "_priority": 0,
      },
    },
    ai: {
      order: function (item, player) {
        // 有闪或装备优势就高优先级
        let hasShan = player.countCards("h", "shan") > 0;
        let hasEquip = player.countCards("e") > 0;
        if (hasShan || hasEquip) return 8;
        return 4;
      },
      expose: 0.2,
      result: {
        target: -1,
        player: function (player, target) {
          // 目标没手牌 → 收益低
          if (target.countCards("h") === 0) return 0;
          // 自己快死 → 不挑衅
          if (player.hp <= 2) return -2;
          // 目标手牌少 → 收益高
          if (target.countCards("h") <= 2) return 1;
          return -0.5;
        }
      },
      threaten: function (player) {
        // 有装备威胁更高
        let base = 1.1;
        if (player.countCards("e") > 0) base += 0.3;
        return Math.min(base, 2.0);
      },
    },
    "skill_id": "zxin_tiaoxin",
    "_priority": 0,
  },
  "zxin_jibing": {
    audio: "jibing",
    enable: ["chooseToUse", "chooseToRespond"],
    filter(event, player) {
      return player.getExpansions("zxin_jibing").length > 0 &&
        (event.filterCard(get.autoViewAs({ name: "sha" }, "unsure"), player, event) ||
          event.filterCard(get.autoViewAs({ name: "shan" }, "unsure"), player, event));
    },
    chooseButton: {
      dialog(event, player) {
        const dialog = ui.create.dialog("集兵", "hidden");
        if (event.filterCard(get.autoViewAs({ name: "sha" }, "unsure"), player, event) &&
          event.filterCard(get.autoViewAs({ name: "shan" }, "unsure"), player, event)) {
          dialog._chooseButton = 2;
          const list = ["sha", "shan"];
          dialog.add([
            list.map(i => [i, get.translation(i)]),
            "tdnodes",
          ]);
        } else {
          dialog._cardName = event.filterCard(get.autoViewAs({ name: "sha" }, "unsure"), player, event) ? "sha" : "shan";
        }
        dialog.add(player.getExpansions("zxin_jibing"));
        return dialog;
      },
      filter(button) {
        const evt = _status.event, player = _status.event.player;
        if (evt.dialog) {
          if (!evt.dialog._chooseButton) {
            const evt2 = _status.event.getParent();
            return evt2.filterCard(get.autoViewAs({ name: evt.dialog._cardName }, [button.link]), player, evt2);
          }
          if (ui.selected.buttons.length) {
            const str = ui.selected.buttons[0].link;
            if (typeof str != "string" || typeof button.link == "string") {
              return false;
            }
            const evt2 = _status.event.getParent();
            return evt2.filterCard(get.autoViewAs({ name: str }, [button.link]), player, evt2);
          }
          return typeof button.link == "string";
        }
        return false;
      },
      select() {
        return _status.event.dialog ? _status.event.dialog._chooseButton || 1 : 1;
      },
      backup(links, player) {
        let card, name;
        if (links.length == 2) {
          name = links[0];
          card = links[1];
        } else {
          card = links[0];
          const event = _status.event;
          name = event.filterCard(get.autoViewAs({ name: "sha" }, [card]), player, event) ? "sha" : "shan";
        }
        return {
          audio: "jibing",
          filterCard(card) {
            return card == lib.skill.zxin_jibing_backup.card;
          },
          selectCard: -1,
          position: "x",
          viewAs: { name: name },
          card: card,
        };
      },
      prompt(links, player) {
        return "请选择【杀】的目标";
      },
    },
    ai: {
      respondSha: true,
      respondShan: true,
      skillTagFilter(player, tag, arg) {
        return player.getExpansions("zxin_jibing").length > 0;
      },
      order(item, player) {
        if (player.hasSkill("binghuo")) {
          return 6;
        }
        return 1;
      },
      result: {
        player: 1,
      },
    },
    group: ["zxin_jibing_place", "zxin_jibing_daibing"],
    subSkill: {
      daibing: {
        "skill_id": "zxin_jibing_daibing",
        sub: true,
        sourceSkill: "zxin_jibing",
        _priority: 0,
        trigger: {
          global: "judge",
        },
        filter(event, player) {
          if (!event.getParent("zxin_binghuo", true)) return false;
          return player.getExpansions("zxin_jibing").length > 0;
        },
        async content(event, trigger, player) {
          await player.loseHp();
          const bingCards = player.getExpansions("zxin_jibing");
          const result = await player
            .chooseCardButton("请用一张“兵”牌代替本次判定", bingCards, true)
            .set("ai", function (button) {
              const player = get.player();
              const trigger = get.event().getTrigger();
              const target = trigger.player;
              const att = get.attitude(player, target);
              if (att === 0 || player.hp <= 1) return 0;

              const newBlack = get.color(button.link) === "black";
              const oldBlack = get.color(trigger.player.judging[0]) === "black";

              // 敌人：现在是红 → 想改黑
              if (att < 0 && !oldBlack && newBlack) return 1;
              // 队友：现在是黑 → 想改红
              if (att > 0 && oldBlack && !newBlack) return 1;
              return 0;
            })
            .forResult();
          if (!result.bool || !result.links?.length) return;

          const next = player.respond({
            cards: result.links,
            skill: event.name,
            highlight: true,
            noOrdering: true
          });
          await next;
          const cards2 = next.cards || [];
          if (!cards2.length) return;

          if (cards2?.length) {
            if (trigger.player.judging[0].clone) {
              trigger.player.judging[0].clone.classList.remove("thrownhighlight");
              game.broadcast((card) => {
                if (card.clone) {
                  card.clone.classList.remove("thrownhighlight");
                }
              }, trigger.player.judging[0]);
              game.addVideo("deletenode", player, get.cardsInfo([trigger.player.judging[0].clone]));
            }
            await game.cardsDiscard(trigger.player.judging[0]);
            trigger.player.judging[0] = cards2[0];
            trigger.orderingCards.addArray(cards2);
            game.log(trigger.player, "的判定牌改为", cards2);
            await game.delay(2);
          }
        },
      },
      place: {
        forced: true,
        audio: "jibing",
        trigger: {
          player: "phaseDrawBegin"
        },
        async content(event, trigger, player) {
          const cards = get.cards(2);
          await player.addToExpansion(cards, "gain2").gaintag.add("zxin_jibing");
        },
        "skill_id": "zxin_jibing_place",
        sub: true,
        sourceSkill: "zxin_jibing",
        "_priority": 0,
      },
      backup: {
        audio: "jibing",
        "skill_id": "zxin_jibing_backup",
        sub: true,
        sourceSkill: "zxin_jibing",
        "_priority": 0,
      },
    },
    intro: {
      content: "expansion",
      markcount: "expansion",
    },
    onremove(player, skill) {
      const cards = player.getExpansions(skill);
      if (cards.length) {
        player.loseToDiscardpile(cards);
      }
    },
    "skill_id": "zxin_jibing",
    "_priority": 0,
  },
  "zxin_wangjing": {
    audio: "wangjing",
    trigger: {
      player: ["useCard", "respond"],
    },
    filter(event, player) {
      if (event.skill != "zxin_jibing_backup") {
        return false;
      }
      const target = lib.skill.zxin_wangjing.logTarget(event, player);
      return target && target.hp >= player.hp;
    },
    logTarget(event, player) {
      if (event.name == "respond") {
        return event.source;
      }
      if (event.card.name == "sha") {
        return event.targets[0];
      }
      return event.respondTo[0];
    },
    forced: true,
    content() {
      player.draw(2);
    },
    ai: {
      combo: "zxin_jibing",
      mingzhi: false,
      effect: {
        target(card, player, target, current) {
          if ((get.tag(card, "respondShan") || get.tag(card, "respondSha")) &&
            target.getExpansions("zxin_jibing").length > 0 &&
            player.isMaxHp()) {
            if (get.attitude(target, player) <= 0) {
              return [0, 0, 1, 0.3];
            }
          }
        },
      },
    },
    "skill_id": "zxin_wangjing",
    "_priority": 0,
  },
  "zxin_moucuan": {
    audio: "moucuan",
    derivation: "zxin_binghuo",
    trigger: {
      player: "phaseZhunbeiBegin",
    },
    forced: true,
    juexingji: true,
    skillAnimation: true,
    animationColor: "metal",
    filter(event, player) {
      return player.getExpansions("zxin_jibing").length >= 3;
    },
    content() {
      player.awakenSkill(event.name);
      player.addSkills("zxin_binghuo");
    },
    ai: {
      combo: "zxin_jibing",
    },
    "skill_id": "zxin_moucuan",
    "_priority": 0,
  },
  "zxin_binghuo": {
    audio: "binghuo",
    trigger: { global: "phaseJieshuBegin" },
    direct: true,
    filter(event, player) {
      return (
        player.hasHistory("useCard", (evt) => evt.skill == "zxin_jibing_backup") ||
        player.hasHistory("respond", (evt) => evt.skill == "zxin_jibing_backup")
      );
    },
    async content(event, trigger, player) {
      const result = await player.chooseTarget(
        get.prompt2("zxin_binghuo"),
        (card, player, target) => target != player
      ).set("ai", (target) => {
        return get.damageEffect(target, player, player);
      }).forResult();

      if (!result.bool) return;

      const target = result.targets[0];
      player.logSkill("zxin_binghuo", target);
      const judgeResult = await target.judge().forResult();
      const judgeCard = judgeResult.card;
      const cardColor = get.color(judgeCard);
      if (cardColor == "black") {
        await target.damage(2, "thunder");
      }
    },
    ai: {
      combo: "zxin_jibing",
      expose: 0.2,
    },
    "skill_id": "zxin_binghuo",
    "_priority": 0,
  },
  "zxin_shuishi": {
    enable: "phaseUse",
    audio: "shuishi",
    "audioname2": {
      "sp_shen_guojia1": ["ext:界钟会/audio/skill/zxin_shuishi1", "ext:界钟会/audio/skill/zxin_shuishi2"],
      "sp_shen_guojia2": ["ext:界钟会/audio/skill/zxin_shuishi3", "ext:界钟会/audio/skill/zxin_shuishi4"]
    },
    usable: 1,
    ai: {
      order(item, player) {
        return 5;
      },
      result: {
        player(player,) {

          return 1;

        },
      }
    },
    async content(event, trigger, player) {
      const cards = get.cards(5);
      if (!cards || !cards.length) return;

      await player.showCards(cards);

      const suits = [];
      for (const card of cards) {
        const suit = get.suit(card);
        if (suit && suit !== "none" && !suits.includes(suit)) {
          suits.push(suit);
        }
      }
      const x = suits.length;

      if (player.maxHp < 10 && x > 0) {
        await player.gainMaxHp(x);
      }

      const result = await player.chooseTarget(
        "将" + get.translation(cards) + "交给一名角色",
        true
      )
        .set("ai", function (target) {
          const player = _status.event.player;
          let att = get.attitude(player, target);
          if (att <= 0) return att;
          if (target.countCards("h") + _status.event.num >= _status.event.max) {
            att /= 3;
          }
          if (target.hasSkillTag("nogain")) {
            att /= 10;
          }
          return att;
        })
        .set("num", cards.length)
        .set("max", game.filterPlayer().reduce((num, i) => {
          return Math.max(num, i.countCards("h"));
        }, 0))
        .forResult();

      if (!result.bool) return;

      const target = result.targets[0];
      player.line(target, "green");
      await target.gain(cards, "gain2").set("giver", player);

      if (target.isMaxHandcard()) {
        await target.gainMaxHp();
        await target.recover();
      }
    },
    "skill_id": "zxin_shuishi",
  },
  "zxin_stianyi": {
    audio: "stianyi",
    "audioname2": {
      "sp_shen_guojia1": ["ext:界钟会/audio/skill/zxin_stianyi1", "ext:界钟会/audio/skill/zxin_stianyi2"],
      "sp_shen_guojia2": ["ext:界钟会/audio/skill/zxin_stianyi3", "ext:界钟会/audio/skill/zxin_stianyi4"],
    },
    trigger: {
      player: "phaseZhunbeiBegin",
    },
    forced: true,
    juexingji: true,
    skillAnimation: true,
    animationColor: "gray",
    filter(event, player) {
      return !game.hasPlayer(function (current) {
        return current.getAllHistory("damage").length == 0;
      });
    },
    async content(event, trigger, player) {
      player.awakenSkill(event.name);
      await player.gainMaxHp(2);
      await player.recover();

      const next = player.chooseTarget(true, "令一名角色获得技能〖佐幸〗");
      next.set("ai", target => get.attitude(_status.event.player, target));

      const result = await next.forResult();
      if (result.bool) {
        const target = result.targets[0];
        player.line(target, "green");
        target.storage.zuoxing = player;
        await target.addSkills("zxin_zuoxing");
      }
    },
    derivation: "zxin_zuoxing",
    "skill_id": "stianyi",
    "_priority": 0,
  },
  "zxin_zuoxing": {
    audio: "zuoxing",
    "audioname2": {
      "sp_shen_guojia1": ["ext:界钟会/audio/skill/zxin_zuoxing1", "ext:界钟会/audio/skill/zxin_zuoxing2"],
      "sp_shen_guojia2": ["ext:界钟会/audio/skill/zxin_zuoxing3", "ext:界钟会/audio/skill/zxin_zuoxing4"]
    },
    enable: "phaseUse",
    filter(event, player) {
      const target = player.storage.zuoxing;
      if (!target || !target.isIn() || target.maxHp < 2) {
        return false;
      }
      const used = player.storage.zxin_zuoxing_used || [];
      for (let i of lib.inpile) {
        if (get.type(i) == "trick" && !used.includes(i) && event.filterCard({ name: i, isCard: true }, player, event)) {
          return true;
        }
      }
      return false;
    },
    chooseButton: {
      dialog: function (event, player) {
        const list = [];
        const used = player.storage.zxin_zuoxing_used || [];
        for (let i of lib.inpile) {
          if (get.type(i) == "trick" && event.filterCard({ name: i, isCard: true }, player, event)) {
            const isUsed = used.includes(i);
            list.push(["锦囊", "", i, "", isUsed]);
          }
        }
        return ui.create.dialog("佐幸", [list, "vcard"]);
      },
      check: function (button) {
        if (button.link[4] === true) return 0;
        const player = _status.event.player;
        const value = player.getUseValue({ name: button.link[2], isCard: true });
        if (!value) return 0;
        const cost = 1;
        return player.maxHp - cost >= 5 && player.maxHp - player.hp >= cost ? 1 : 0;
      },
      filter: function (button, player) {
        if (button.link[4] === true) return false;
        const evt = _status.event.getParent();
        if (!evt || !evt.filterCard) return true;
        return evt.filterCard({ name: button.link[2], isCard: true }, player, evt);
      },
      backup: function (links, player) {
        const name = links[0][2];
        return {
          viewAs: {
            name: name,
            isCard: true,
            audio: true
          },
          filterCard: () => false,
          selectCard: -1,
          audio: "zuoxing",
          "audioname2": {
            "sp_shen_guojia1": ["ext:界钟会/audio/skill/zxin_zuoxing1", "ext:界钟会/audio/skill/zxin_zuoxing2"],
            "sp_shen_guojia2": ["ext:界钟会/audio/skill/zxin_zuoxing3", "ext:界钟会/audio/skill/zxin_zuoxing4"]
          },
          async precontent(event, trigger, player) {
            const target = player.storage.zuoxing;
            await target.loseMaxHp();
            const gender = player.sex === 'male' ? 'male' : 'female';
            game.playAudio(`card/${gender}/${name}.mp3`);
            if (!player.storage.zxin_zuoxing_used) {
              player.storage.zxin_zuoxing_used = [];
            }
            if (!player.storage.zxin_zuoxing_used.includes(name)) {
              player.storage.zxin_zuoxing_used.push(name);
            }
          },
        };
      },
      prompt: function (links, player) {
        return "请选择" + get.translation(links[0][2]) + "的目标";
      },
    },
    group: "zxin_zuoxing_clear",
    subSkill: {
      clear: {
        charlotte: true,
        forced: true,
        popup: false,
        trigger: {
          player: "phaseEnd",
        },
        async content(event, trigger, player) {
          delete player.storage.zxin_zuoxing_used;
        },
        "skill_id": "zxin_zuoxing_clear",
        sub: true,
        sourceSkill: "zxin_zuoxing",
        "_priority": 0,
      }
    },
    ai: {
      order: 1,
      result: {
        player: 1,
      },
    },
    "skill_id": "zxin_zuoxing",
    "_priority": 0,
  },
  "zxin_sghuishi": {
    onChooseToUse(event) {
      event.targetprompt2.add(target => {
        if (event.skill !== "zxin_sghuishi" || !target.classList.contains("selectable")) {
          return;
        }
        if (target.getSkills(null, false, false).some(skill => {
          const info = get.info(skill);
          return info?.juexingji && !target.awakenedSkills.includes(skill);
        })
        ) {
          return "觉醒+摸牌";
        } else {
          return "摸牌";
        }
      });
    },
    audio: "sghuishi",
    "audioname2": {
      "sp_shen_guojia1": ["ext:界钟会/audio/skill/zxin_sghuishi1", "ext:界钟会/audio/skill/zxin_sghuishi2"],
      "sp_shen_guojia2": ["ext:界钟会/audio/skill/zxin_sghuishi3", "ext:界钟会/audio/skill/zxin_sghuishi4"]
    },
    enable: "phaseUse",
    filterTarget: true,
    limited: true,
    skillAnimation: true,
    animationColor: "water",
    prompt() {
      const player = get.player();
      return "选择一名角色。其摸四张牌，若其拥有未发动过的觉醒技，则你解除其中一个觉醒技的发动限制。然后你减2点体力上限。";
    },
    filter: function (event, player) {
      return player.maxHp > 2;
    },
    async content(event, trigger, player) {
      const target = event.target;
      player.awakenSkill(event.name);

      // 摸牌
      await target.draw(4);
      // 检查未觉醒的觉醒技
      const list = target.getSkills(null, false, false).filter(skill => {
        const info = get.info(skill);
        return info?.juexingji && !target.awakenedSkills.includes(skill);
      });

      if (list.length > 0) {
        const result = list.length == 1
          ? { bool: true, links: list }
          : await player
            .chooseButton([`辉逝：选择一个觉醒技，令${get.translation(target)}可无视条件发动该技能`, [list, "skill"]], true)
            .set("displayIndex", false)
            .forResult();

        if (result?.bool && result.links?.length) {
          const [skill] = result.links;
          target.storage.zxin_sghuishi_mark = skill;
          target.markSkill("zxin_sghuishi_mark");
          const info = get.info(skill);
          if (info.filter && !info.charlotte && !info.zxin_sghuishi_filter) {
            info.zxin_sghuishi_filter = info.filter;
            info.filter = function (event, player) {
              if (player.storage.zxin_sghuishi_mark && player.storage.zxin_sghuishi_mark === skill) {
                return true;
              }
              return this.zxin_sghuishi_filter.apply(this, arguments);
            };
          }
        }
      }

      await player.loseMaxHp(2);
    },
    ai: {
      order: 0.1,
      expose: 0.2,
      result: {
        target(player, target) {
          if (target === player && player.hp <= 2) return 6;
          const list = target.getSkills(null, false, false).filter(skill => {
            const info = get.info(skill);
            return info?.juexingji && !target.awakenedSkills.includes(skill);
          });
          if (list.length > 0) return 5;
          return 3;
        },
      },
    },
    subSkill: {
      mark: {
        charlotte: true,
        intro: {
          content: "发动【$】时无视条件",
        },
        "skill_id": "zxin_sghuishi_mark",
        sub: true,
        sourceSkill: "zxin_sghuishi",
        "_priority": 0,
      },
    },
    mark: true,
    intro: {
      content: "limited",
    },
    init: (player, skill) => player.storage[skill] = false,
    "skill_id": "zxin_sghuishi",
    "_priority": 0,
  },
  "zxin_fenyin": {
    audio: "refenyin",
    audioname: ["wufan"],
    trigger: {
      global: ["loseAfter", "cardsDiscardAfter", "loseAsyncAfter", "equipAfter"],
    },
    forced: true,
    filter(event, player) {
      const cards = event.getd();
      if (!cards.length) {
        return false;
      }
      const list = [];
      let num = cards.length;
      for (let i = 0; i < cards.length; i++) {
        const card = cards[i];
        list.add(get.suit(card, false));
      }
      game.getGlobalHistory("cardMove", function (evt) {
        if (evt.name != "lose" && evt.name != "cardsDiscard") {
          return false;
        }
        if (evt.name == "lose" && evt.position != ui.discardPile) {
          return false;
        }
        if (evt == event || evt.getParent() == event) {
          return false;
        }
        num += evt.cards.length;
        for (let i = 0; i < evt.cards.length; i++) {
          const card = evt.cards[i];
          list.remove(get.suit(card, evt.cards2 && evt.cards2.includes(card) ? evt.player : false));
        }
      });
      player.storage.zxin_fenyin_mark2 = num;
      return list.length > 0;
    },
    async content(event, trigger, player) {
      const list = [];
      const list2 = [];
      const cards = trigger.getd();
      for (let i = 0; i < cards.length; i++) {
        const card = cards[i];
        const suit = get.suit(card, false);
        list.add(suit);
        list2.add(suit);
      }
      game.getGlobalHistory("cardMove", function (evt) {
        if (evt.name != "lose" && evt.name != "cardsDiscard") {
          return false;
        }
        if (evt.name == "lose" && evt.position != ui.discardPile) {
          return false;
        }
        if (evt == trigger || evt.getParent() == trigger) {
          return false;
        }
        for (let i = 0; i < evt.cards.length; i++) {
          const card = evt.cards[i];
          const suit = get.suit(card, false);
          list.remove(suit);
          list2.add(suit);
        }
      });
      list2.sort();
      await player.draw(2);
      player.storage.zxin_fenyin_mark = list2;
      player.addTempSkill("zxin_fenyin_mark");
      player.markSkill("zxin_fenyin_mark");
    },
    subSkill: {
      mark: {
        charlotte: true,
        onremove(player) {
          delete player.storage.zxin_fenyin_mark;
          delete player.storage.zxin_fenyin_mark2;
        },
        intro: {
          content(s, p) {
            let str = "本回合已经进入过弃牌堆的卡牌的花色：";
            for (let i = 0; i < s.length; i++) {
              str += get.translation(s[i]);
            }
            str += "<br>本回合进入过弃牌堆的牌数：";
            str += p.storage.zxin_fenyin_mark2;
            return str;
          },
        },
        "skill_id": "zxin_fenyin_mark",
        sub: true,
        sourceSkill: "zxin_fenyin",
        "_priority": 0,
      },
    },
    "skill_id": "zxin_fenyin",
    "_priority": 0,
  },
  "zxin_liji": {
    enable: "phaseUse",
    usable(skill, player) {
      return get.event().liji_num + 1;
    },
    audio: "liji",
    onChooseToUse(event) {
      if (game.online) {
        return;
      }
      let num = 0;
      const evt2 = event.getParent();
      if (!evt2.liji_all) {
        evt2.liji_all = game.players.length > 4 ? 8 : 4;
      }
      game.getGlobalHistory("cardMove", function (evt) {
        if (evt.name == "cardsDiscard" || (evt.name == "lose" && evt.position == ui.discardPile)) {
          num += evt.cards.length;
        }
      });
      // ★ 改成向上取整
      event.set("liji_num", Math.ceil(num / evt2.liji_all));
    },
    filterCard: true,
    position: "he",
    check(card) {
      let val = get.value(card);
      if (!_status.event.player.getStorage("zxin_fenyin_mark").includes(get.suit(card))) {
        return 12 - val;
      }
      return 8 - val;
    },
    filterTarget: function (card, player, target) {
      return player != target;
    },
    content() {
      target.damage("nocard");
    },
    ai: {
      order: 4,
      result: {
        target: -3,
      },
      tag: {
        damage: 1,
      },
    },
    "skill_id": "zxin_liji",
    "_priority": 0,
  },
  "zxin_wumei": {
    audio: "dcwumei",
    round: 1,
    trigger: {
      player: "phaseBeforeEnd",
    },
    filter(event, player) {
      if (event.finished) {
        return false;
      }
      return !player.isTurnedOver() || event._noTurnOver;
    },
    async cost(event, trigger, player) {
      event.result = await player
        .chooseTarget(get.prompt2(event.skill))
        .set("ai", target => get.attitude(get.player(), target))
        .forResult();
    },
    onRound(event) {
      return !event.wumei_phase;
    },
    async content(event, trigger, player) {
      const [target] = event.targets;
      await target.draw();
      const next = target.insertPhase();

      if (!trigger._finished) {
        trigger.finish();
        trigger._finished = true;
        trigger.untrigger(true);
        trigger._triggered = 5;

        if (!lib.onround.includes(lib.skill.zxin_wumei.onRound)) {
          lib.onround.push(lib.skill.zxin_wumei.onRound);
        }

        const evt = player.insertPhase();
        evt.wumei_phase = true;
        evt.phaseList = trigger.phaseList;
        evt.relatedEvent = trigger.relatedEvent || trigger.getParent(2);
        evt.skill = trigger.skill;
        evt._noTurnOver = true;
        evt.set("phaseList", trigger.phaseList);
        evt.pushHandler("zxin_wumei_phase", (event, option) => {
          if (event.step === 0 && option.state === "begin") {
            event.step = 4;
            _status.globalHistory.push({
              cardMove: [],
              custom: [],
              useCard: [],
              changeHp: [],
              everything: [],
            });
            let players = game.players.slice(0).concat(game.dead);
            for (let i = 0; i < players.length; i++) {
              let current = players[i];
              current.actionHistory.push({
                useCard: [],
                respond: [],
                skipped: [],
                lose: [],
                gain: [],
                sourceDamage: [],
                damage: [],
                custom: [],
                useSkill: [],
              });
              current.stat.push({ card: {}, skill: {} });
            }
          }
        });
      }

      const nexts = trigger.getParent()?.next;
      if (nexts?.length) {
        for (let evt of nexts.slice(0)) {
          if (evt.finished) {
            continue;
          }
          if (evt == next) {
            break;
          }
          nexts.remove(evt);
          nexts.push(evt);
        }
      }
    },
    "skill_id": "zxin_wumei",
    "_priority": 0,
  },
  "zxin_zhanmeng": {
    audio: "dczhanmeng",
    trigger: {
      player: "useCard",
    },
    filter(event, player) {
      return (
        !player.hasStorage("zxin_zhanmeng_choice", 1) ||
        !player.hasStorage("zxin_zhanmeng_choice", 2) ||
        (!player.hasStorage("zxin_zhanmeng_choice", 0) &&
          !game.hasPlayer2(current => {
            const history = current.actionHistory;
            if (history.length < 2) {
              return false;
            }
            for (let i = history.length - 2; i >= 0; i--) {
              if (history[i].isSkipped) {
                continue;
              }
              const list = history[i].useCard.map(evt => evt.card.name);
              return list.includes(event.card.name);
            }
            return false;
          }, true))
      );
    },
    async cost(event, trigger, player) {
      const list = [],
        choiceList = ["上回合若没有同名牌被使用过，你获得一张非伤害牌", "下回合当同名牌首次被使用后，你获得一张伤害牌", "弃置一名其他角色两张牌并令其失去1点体力"];
      const used = game.hasPlayer2(current => {
        let history = current.actionHistory;
        if (history.length < 2) {
          return false;
        }
        for (let i = history.length - 2; i >= 0; i--) {
          if (history[i].isSkipped) {
            continue;
          }
          const list = history[i].useCard.map(evt => evt.card.name);
          return list.includes(trigger.card.name);
        }
        return false;
      }, true);
      if (!player.hasStorage("zxin_zhanmeng_choice", 0) && !used) {
        list.push("选项一");
      } else {
        choiceList[0] = '<span style="opacity:0.5; ">' + choiceList[0] + (used ? "（同名牌被使用过）" : "（已选择）") + "</span>";
      }
      if (!player.hasStorage("zxin_zhanmeng_choice", 1)) {
        list.push("选项二");
      } else {
        choiceList[1] = '<span style="opacity:0.5">' + choiceList[1] + "（已选择）</span>";
      }
      let other = game.hasPlayer(current => current != player);
      if (!player.hasStorage("zxin_zhanmeng_choice", 2) && other) {
        list.push("选项三");
      } else {
        choiceList[2] = '<span style="opacity:0.5">' + choiceList[2] + (!other ? "（没人啦）" : "（已选择）") + "</span>";
      }
      const result = await player
        .chooseControl(list, "cancel2")
        .set("prompt", get.prompt("zxin_zhanmeng"))
        .set("ai", (event, player) => {
          const choices = _status.event.controls.slice().remove("cancel2"),
            evt = _status.event.getTrigger();
          if (choices.includes("选项三")) {
            if (
              game.hasPlayer(current => {
                if (current == player || !current.countDiscardableCards(current, "he")) {
                  return false;
                }
                let eff1 = get.effect(current, { name: "guohe_copy2" }, player, player) + 0.1,
                  eff2 = get.damageEffect(current, player, player, "fire") + 0.1;
                if (eff1 < 0 && eff2 < 0) {
                  return false;
                }
                return eff1 * eff2 > 0;
              })
            ) {
              return "选项三";
            }
            choices.remove("选项三");
          }
          if (choices.includes("选项二")) {
            if (evt.card.name == "sha") {
              return "选项二";
            }
            if (get.type(evt.card, null, false) == "equip") {
              choices.remove("选项二");
            }
          }
          if (!choices.length) {
            return "cancel2";
          }
          return choices.randomGet();
        })
        .set("choiceList", choiceList)
        .forResult();
      event.result = {
        bool: result?.control ? result.control != "cancel2" : false,
        cost_data: result?.control,
      };
    },
    popup: false,
    async content(event, trigger, player) {
      player.markAuto("zxin_zhanmeng_choice", ["选项一", "选项二", "选项三"].indexOf(event.cost_data), true);
      player.addTempSkill("zxin_zhanmeng_choice");
      if (event.cost_data != "选项三") {
        await player.logSkill(event.name);
        game.log(player, "选择了", "#y" + event.cost_data);
      }
      if (event.cost_data == "选项一") {
        let card = get.cardPile2(card => {
          return !get.is.damageCard(card);
        });
        if (card) {
          await player.gain(card, "gain2");
        }
      } else if (event.cost_data == "选项二") {
        trigger["zxin_zhanmeng_" + player.playerid] = true;
        player.addSkill("zxin_zhanmeng_delay");
      } else {
        const result = await player
          .chooseTarget("占梦：弃置一名其他角色两张牌并令其失去1点体力", lib.filter.notMe, true)
          .set("ai", target => {
            let player = _status.event.player;
            let eff1 = get.effect(target, { name: "guohe_copy2" }, player, player) + 0.1,
              eff2 = get.damageEffect(target, player, player, "fire") + 0.1;
            if (eff1 < 0 && eff2 < 0) {
              return -eff1 * eff2;
            }
            return eff1 * eff2;
          })
          .forResult();
        if (result?.bool && result.targets?.length) {
          const target = result.targets[0];
          await player.logSkill(event.name, target);
          game.log(player, "选择了", "#y选项三");
          player.line(target);
          if (target.countDiscardableCards(player, "he")) {
            player.discardPlayerCard({
              target: target,
              position: "he",
              selectButton: 2,
              forced: true,
            })
          }
          await target.loseHp();
        }
      }
    },
    subSkill: {
      choice: {
        charlotte: true,
        onremove: true,
        "skill_id": "zxin_zhanmeng_choice",
        sub: true,
        sourceSkill: "zxin_zhanmeng",
        "_priority": 0,
      },
      delay: {
        charlotte: true,
        trigger: {
          global: ["useCardAfter", "phaseBeginStart"],
        },
        filter(event, player, name) {
          let history = player.actionHistory;
          if (history.length < 2) {
            return false;
          }
          let list = history[history.length - 2].useCard;
          if (name == "phaseBeginStart") {
            return !list.some(evt => evt["zxin_zhanmeng_" + player.playerid]);
          }
          for (let evt of list) {
            if (
              evt["zxin_zhanmeng_" + player.playerid] &&
              event.card.name == evt.card.name &&
              game
                .getGlobalHistory("useCard", evtx => {
                  return evtx.card.name == event.card.name;
                })
                .indexOf(event) == 0
            ) {
              return true;
            }
          }
          return false;
        },
        forced: true,
        popup: false,
        silent: true,
        async content(event, trigger, player) {
          if (event.triggername != "phaseBeginStart") {
            await player.logSkill("zxin_zhanmeng");
            let card = get.cardPile2(card => {
              return get.is.damageCard(card);
            });
            if (card) {
              await player.gain(card, "gain2");
            }
          } else {
            player.removeSkill(event.name);
          }
        },
        "skill_id": "zxin_zhanmeng_delay",
        sub: true,
        sourceSkill: "zxin_zhanmeng",
        "_priority": 1,
      },
    },
    ai: {
      threaten: 8,
    },
    "skill_id": "zxin_zhanmeng",
    "_priority": 0,
  },
  "zxin_yingba": {
    audio: "yingba",
    mod: {
      aiOrder(player, card, num) {
        if (num > 0 && _status.event && _status.event.type == "phase" && get.tag(card, "recover")) {
          if (player.needsToDiscard()) {
            return num / 3;
          }
          return 0;
        }
      },
      targetInRange(card, player, target) {
        if (target.hasMark("zxin_yingba_mark")) {
          return true;
        }
      },
      /*targetEnabled: function (card, player, target) {
        if (player === target) return;
        if (!player.hasMark("zxin_yingba_mark")) return;
        const limit = player.countMark("zxin_yingba_mark");
        const used = player.getHistory("useCard").length;
        if (used < limit) return false;

      },*/
    },
    enable: "phaseUse",
    usable: 1,
    filter(event, player) {
      return game.hasPlayer(current => get.info("zxin_yingba").filterTarget(null, player, current));
    },
    filterTarget(card, player, target) {
      return target != player && target.maxHp > 1;
    },
    async content(event, trigger, player) {
      const { target } = event;
      await target.loseHp();
      await target.loseMaxHp();
      if (target.isIn()) {
        target.addMark("zxin_yingba_mark", 1);
      }
      await player.loseMaxHp();
    },
    locked: false,
    ai: {
      threaten(player, target) {
        if (player === target || player.isDamaged() || get.attitude(player, target) > 0) {
          return 1;
        }
        return 8 / player.maxHp;
      },
      order: 11,
      result: {
        player(player, target) {
          if (player.maxHp == 1) {
            return -2.5;
          }
          return -0.25;
        },
        target(player, target) {
          if (target.isHealthy()) {
            return -2;
          }
          if (!target.hasMark("zxin_yingba_mark")) {
            return -1;
          }
          return -0.2;
        },
      },
    },
    group: "zxin_yingba_unlimit",
    subSkill: {
      unlimit: {
        charlotte: true,
        forced: true,
        popup: false,
        firstDo: true,
        trigger: {
          player: "useCard",
        },
        filter: function (event, player) {
          const targets = event.targets || [];
          return targets.some(function (t) {
            return t && t.hasMark && t.hasMark("zxin_yingba_mark");
          });
        },
        async content(event, trigger, player) {
          if (trigger.addCount !== false) {
            trigger.addCount = false;
            const stat = player.getStat().card;
            const name = trigger.card.name;
            if (typeof stat[name] === "number") {
              stat[name]--;
            }
          }
        },
        mod: {
          cardUsableTarget: function (card, player, target) {
            if (target && target.hasMark && target.hasMark("zxin_yingba_mark")) {
              return true;
            }
          },
        },
        "skill_id": "zxin_yingba_unlimit",
        sub: true,
        sourceSkill: "zxin_yingba",
        "_priority": 0,
      },
      mark: {
        marktext: "定",
        intro: {
          name: "平定",
          content: "mark",
          onunmark: true,
        },
        mod: {
          maxHandcard(player, numx) {
            const num = player.countMark("zxin_yingba_mark");
            if (num) {
              return numx + num * game.countPlayer(current => current.hasSkill("zxin_yingba"));
            }
          },
        },
        "skill_id": "zxin_yingba_mark",
        sub: true,
        sourceSkill: "zxin_yingba",
        "_priority": 0,
      },
    },
    "skill_id": "zxin_yingba",
    "_priority": 0,
  },
  "zxin_scfuhai": {
    audio: "scfuhai",
    trigger: {
      player: "useCardToPlayered",
    },
    forced: true,
    filter(event, player) {

      return event.target.hasMark("zxin_yingba_mark");
    },
    logTarget: "target",
    async content(event, trigger, player) {
      trigger.getParent().directHit.add(trigger.target);

      if (player.getHistory("gain", evt => evt.getParent(2).name == "zxin_scfuhai").length < 4) {
        await player.draw("nodelay");
      }
    },
    group: ["zxin_scfuhai_die"],
    ai: {
      "directHit_ai": true,
      skillTagFilter(player, tag, arg) {
        return arg && arg.target && arg.target.hasMark("zxin_yingba_mark");
      },
      combo: "zxin_yingba",
    },
    subSkill: {
      usea: {
        audio: "zxin_scfuhai",
        trigger: {
          player: "useCardAfter",
        },
        forced: true,
        filter(event, player) {
          return lib.skill.zxin_scfuhai_usea.logTarget(event, player).length > 0;
        },
        logTarget(event, player) {
          return event.targets.filter(target => target.hasMark("zxin_yingba_mark")).sortBySeat();
        },
        async content(event, trigger, player) {
          let num = 0;
          for (const target of trigger.targets) {
            const numx = target.countMark("zxin_yingba_mark");
            if (numx) {
              num += numx;
              target.clearMark("zxin_yingba_mark");
            }
          }
          if (num) {
            await player.gainMaxHp(num);
          }
        },
        "skill_id": "zxin_scfuhai_usea",
        sub: true,
        sourceSkill: "zxin_scfuhai",
        "_priority": 0,
      },
      die: {
        audio: "zxin_scfuhai",
        trigger: {
          global: "die",
        },
        forced: true,
        filter(event, player) {
          return event.player.hasMark("zxin_yingba_mark");
        },
        async content(event, trigger, player) {
          const num = trigger.player.countMark("zxin_yingba_mark");
          await player.gainMaxHp(num);
          await player.draw(num);
        },
        "skill_id": "zxin_scfuhai_die",
        sub: true,
        sourceSkill: "zxin_scfuhai",
        "_priority": 0,
      },
    },
    "skill_id": "zxin_scfuhai",
    "_priority": 0,
  },
  "zxin_pinghe": {
    derivation: "zxin_yingba",
    audio: "pinghe",
    mod: {
      maxHandcardBase(player) {
        return player.maxHp;
      },
    },
    trigger: {
      player: "damageBegin4",
    },
    forced: true,
    filter(event, player) {
      return event.source && event.source != player && player.maxHp > 1 && player.hasCards("h");
    },
    async content(event, trigger, player) {
      const source = trigger.source;
      trigger.cancel();
      await player.loseMaxHp();

      const choiceList = [
        "将一张牌交给一名其他角色",
        "重铸自己一张手牌"
      ];
      const choices = ["选项一", "选项二"];

      if (player.countCards("he") === 0 || !game.hasPlayer(p => p !== player && p.isIn())) {
        choiceList[0] = '<span style="opacity:0.5">' + choiceList[0] + "</span>";
        choices.remove("选项一");
      }

      const choice = await player.chooseControl(choices)
        .set("choiceList", choiceList)
        .set("prompt", "冯河：请选择一项")
        .set("ai", function (event, player) {
          const hasFriendNeeds = game.hasPlayer(function (p) {
            if (p === player) return false;
            if (get.attitude(player, p) <= 0) return false;
            return p.countCards("h") < 3 || p.hp <= 2 || p.countCards("h") < player.countCards("h");
          });
          if (hasFriendNeeds) return "选项一";
          return "选项二";
        })
        .forResult();

      if (choice.control === "选项一") {
        if (!game.hasPlayer(current => current != player) || !player.hasCards("he")) return;

        const result = await player.chooseCardTarget({
          prompt: "请选择一张牌和目标",
          prompt2: "将一张牌交给一名其他角色",
          position: "he",
          filterCard: true,
          forced: true,
          filterTarget: lib.filter.notMe,
          ai1(card) {
            const player = get.player();
            if (get.tag(card, "recover") && !game.hasPlayer(cur => get.attitude(cur, player) > 0 && !cur.hasSkillTag("nogain"))) {
              return 0;
            }
            return 1 / Math.max(0.1, get.value(card));
          },
          ai2(target) {
            const player = get.player();
            let att = get.attitude(player, target);
            if (target.hasSkillTag("nogain")) att /= 9;
            return 4 + att;
          }
        }).forResult();

        if (result?.bool) {
          const target = result.targets[0];
          player.line(target, "green");
          await player.give(result.cards, target);
        }
      }

      if (choice.control === "选项二") {
        const cards = player.getCards("h");
        if (!cards.length) return;

        const chooseResult = await player.chooseCard({
          prompt: "请选择一张牌重铸",
          position: "he",
          selectCard: 1,
          forced: true,
          ai: (card) => 6 - get.value(card)
        }).forResult();

        if (chooseResult?.bool && chooseResult.cards?.length) {
          const card = chooseResult.cards[0];
          // ★ 直接用 player.recast
          await player.recast(card);
        }
      }
      if (player.hasSkill("zxin_yingba") && source) {
        source.addMark("zxin_yingba_mark", 1);
      }
    },
    ai: {
      "maixie_defend": true,
      effect: {
        target(card, player, target) {
          if (player !== target && target.maxHp > 1 && target.countCards("h") > 0) {
            if (get.tag(card, "damage") && target.hasSkill("zxin_yingba")) {
              let damage = 1.6;
              if (target.isHealthy()) damage += 1.6;
              if (game.hasPlayer(cur => cur !== target && get.attitude(target, cur) > 0)) damage -= 0.9;
              return [0, -damage, 0, -0.4];
            }
            if (card.name === "tiesuo") return 0.4;
          }
          if (get.tag(card, "recover") && _status.event.type == "phase" && !player.needsToDiscard()) {
            return 0;
          }
        },
      },
    },
    "skill_id": "zxin_pinghe",
    "_priority": 0,
  },
  "zxin_heyun": {
    enable: "phaseUse",
    usable: 2,
    audio: "ext:界钟会/audio/skill:2",
    filter(event, player) {
      const all = player.getSkills(null, false, false);
      for (let i = 0; i < all.length; i++) {
        const s = all[i];
        if (lib.card[s]) continue;
        const info = get.info(s);
        if (!info) continue;
        const desc = lib.translate[s + "_info"];
        if (desc && desc.length > 0) return true;
      }
      return false;
    },
    filterTarget(card, player, target) {
      const myAll = player.getSkills(null, false, false);
      const targetAll = target.getSkills(null, false, false);
      const myValid = [];
      for (let i = 0; i < myAll.length; i++) {
        const s = myAll[i];
        if (lib.card[s]) continue;
        const info = get.info(s);
        if (!info) continue;
        const desc = lib.translate[s + "_info"];
        if (desc && desc.length > 0) myValid.push(s);
      }
      const targetValid = [];
      for (let i = 0; i < targetAll.length; i++) {
        const s = targetAll[i];
        const info = get.info(s);
        if (!info) continue;
        const desc = lib.translate[s + "_info"];
        if (desc && desc.length > 0) targetValid.push(s);
      }
      for (let i = 0; i < myValid.length; i++) {
        if (targetValid.includes(myValid[i])) return true;
      }
      return false;
    },
    prompt: "请选择一名与你有相同技能的角色",
    async content(event, trigger, player) {
      const target = event.targets[0];
      if (!target) return;
      const all = player.getSkills(null, false, false);
      const skillList = [];
      for (let i = 0; i < all.length; i++) {
        const s = all[i];
        if (lib.card[s]) continue;
        const info = get.info(s);
        if (!info) continue;
        const desc = lib.translate[s + "_info"];
        if (desc && desc.length > 0) skillList.push(s);
      }
      if (skillList.length === 0) return;

      let chosenSkill;
      if (skillList.length === 1) {
        chosenSkill = skillList[0];
      } else {
        const result = await player.chooseButton(
          ["请选择要失去的技能", [skillList, "skill"]],
          true
        ).set("ai", function (button) {
          const skill = button.link;
          if (skill === "zxin_yinhui" || skill === "zxin_heyun") return -99;
          const rank = get.skillRank(skill, ["in", "out"]) || 0;
          if (rank >= 3) return -99;
          return -rank;
        }).forResult();
        if (!result.bool) return;
        chosenSkill = result.links[0];
      }
      player.refreshSkill(chosenSkill);
      player.removeSkill(chosenSkill);
      await target.draw(2);
    },
    ai: {
      order: 3,
      result: {
        player: function (player) {
          const all = player.getSkills(null, false, false);
          const hasOther = all.some(function (s) {
            return s !== "zxin_heyun" && s !== "zxin_yinhui";
          });
          if (!hasOther) return -10;
          let hasWaste = false;
          for (let i = 0; i < all.length; i++) {
            const s = all[i];
            if (s === "zxin_heyun" || s === "zxin_yinhui") continue;
            if (lib.card[s]) continue;
            const info = get.info(s);
            if (!info) continue;
            const rank = get.skillRank(s, ["in", "out"]) || 0;
            if (rank < 3) { hasWaste = true; break; }
          }
          return hasWaste ? 1 : -1;
        },

        target: function (player, target) {
          if (target === player) return 10;
          return 0;
        }
      }
    }
  },
  "zxin_yinhui": {
    trigger: {
      global: "roundStart"
    },
    audio: "ext:界钟会/audio/skill:2",
    async content(event, trigger, player) {
      const stolen = player.storage.zxin_yinhui_stolen || [];
      if (stolen.length > 0) {
        const curAll = player.getSkills(null, false, false);
        for (let i = 0; i < stolen.length; i++) {
          if (curAll.includes(stolen[i])) {
            player.removeSkill(stolen[i]);
          }
        }
        player.storage.zxin_yinhui_stolen = [];
      }
      const targets = [];
      const allPlayers = game.players;
      for (let i = 0; i < allPlayers.length; i++) {
        const p = allPlayers[i];
        if (p === player || p.isDead()) continue;
        const all = p.getSkills(null, false, false);
        let hasValid = false;
        for (let j = 0; j < all.length; j++) {
          const info = get.info(all[j]);
          if (!info) continue;
          const desc = lib.translate[all[j] + "_info"];
          if (desc && desc.length > 0) { hasValid = true; break; }
        }
        if (hasValid) targets.push(p);
      }
      if (targets.length === 0) return;

      const result = await player.chooseTarget({
        filterTarget: function (_, p, t) {
          if (t === p || t.isDead()) return false;
          const all = t.getSkills(null, false, false);
          for (let i = 0; i < all.length; i++) {
            const info = get.info(all[i]);
            if (!info) continue;
            const desc = lib.translate[all[i] + "_info"];
            if (desc && desc.length > 0) return true;
          }
          return false;
        },
        prompt: "请选择一名其它角色",
        selectTarget: 1,
      }).set("ai", function (target) {
        const att = get.attitude(player, target);
        const all = target.getSkills(null, false, false);
        let count = 0;
        for (let i = 0; i < all.length; i++) {
          const info = get.info(all[i]);
          if (!info) continue;
          const desc = lib.translate[all[i] + "_info"];
          if (desc && desc.length > 0) count++;
        }
        return count * (att < 0 ? 2 : 1);
      }).forResult();
      if (!result.bool) return;
      const targetPlayer = result.targets && result.targets[0];
      if (!targetPlayer) return;

      const source = targetPlayer;
      const allSkills = source.getSkills(null, false, false);
      const skillList = [];
      for (let i = 0; i < allSkills.length; i++) {
        const s = allSkills[i];
        const info = get.info(s);
        if (!info) continue;
        const desc = lib.translate[s + "_info"];
        if (desc && desc.length > 0) skillList.push(s);
      }
      if (skillList.length === 0) return;

      const chosenResult = await player.chooseButton(
        ["请选择要复制的技能（" + get.translation(source) + "）", [skillList, "skill"]],
        true
      ).set("ai", function (button) {
        return Math.random();
      }).forResult();
      if (!chosenResult.bool) return;
      const chosen = chosenResult.links[0];

      player.addSkill(chosen);
      if (typeof player.refreshSkill === "function") {
        player.refreshSkill(chosen);
      }

      if (!player.storage.zxin_yinhui_stolen) {
        player.storage.zxin_yinhui_stolen = [];
      }
      player.storage.zxin_yinhui_stolen.push(chosen);
    },
    "skill_id": "zxin_yinhui",
  },
  "zxin_shencai": {
    audio: "shencai",
    enable: "phaseUse",
    usable(skill, player) {
      return 1 + player.countMark("zxin_shencai");
    },
    filterTarget(card, player, target) {
      return player !== target;
    },
    onremove: true,
    prompt: "选择一名其他角色进行地狱审判",
    async content(event, trigger, player) {
      const { target } = event;

      const next = target.judge();
      next.callback = lib.skill.zxin_shencai.contentx;
      await next;
    },
    ai: {
      order: 8,
      result: {
        target(player, target) {
          const att = get.sgnAttitude(player, target),
            hp = target.getHp(true) + 0.1,
            hs = target.countCards("h") + 0.1;
          if (att < 0) {
            return (att * hp * hs) / 100;
          }
          return 0;
        },
      },
    },
    async contentx(event) {
      const { card } = event.judgeResult;
      const { player, target } = event.getParent(2);
      if (get.position(card, true) == "o") {
        await player.gain(card, "gain2");
      }

      const list = [];
      const str = get.cardDescription(card, player);
      for (const name in lib.skill.zxin_shencai.filterx) {
        if (str.indexOf(lib.skill.zxin_shencai.filterx[name]) != -1) {
          list.push("zxin_shencai_" + name);
        }
      }
      if (list.length) {
        for (const name in lib.skill.zxin_shencai.filterx) {
          const num = target.countMark("zxin_shencai_" + name);
          if (num > 0) {
            target.removeMark("zxin_shencai_" + name, num);
            target.removeSkill("zxin_shencai_" + name);
          }
        }
        if (target.isIn()) {
          for (const name of list) {
            target.addSkill(name);
            target.addMark(name, 1);
          }
        }
      } else if (target.isIn()) {
        await player.gainPlayerCard(target, true, "hej");
        target.addMark("zxin_shencai_death", 1);
        target.addSkill("zxin_shencai_death");
      }
    },
    filterx: {
      losehp: "体力",
      weapon: "武器",
      respond: "打出",
      distance: "距离",
    },
    getStr(node) {
      let str = "",
        name = node.name;
      if (lib.translate[name + "_info"]) {
        if (lib.card[name].type && lib.translate[lib.card[name].type]) {
          str += "" + get.translation(lib.card[name].type) + "牌|";
        }
        if (get.subtype(name)) {
          str += "" + get.translation(get.subtype(name)) + "|";
        }
        if (lib.card[name] && lib.card[name].addinfomenu) {
          str += "" + lib.card[name].addinfomenu + "|";
        }
        if (get.subtype(name) == "equip1") {
          let added = false;
          if (lib.card[node.name] && lib.card[node.name].distance) {
            const dist = lib.card[node.name].distance;
            if (dist.attackFrom) {
              added = true;
              str += "攻击范围：" + (-dist.attackFrom + 1) + "|";
            }
          }
          if (!added) {
            str += "攻击范围：1|";
          }
        }
      }
      if (lib.card[name].cardPrompt) {
        str += "" + lib.card[name].cardPrompt(node) + "|";
      } else if (lib.translate[name + "_info"]) {
        str += "" + lib.translate[name + "_info"] + "|";
      }
      if (lib.translate[name + "_append"]) {
        str += "" + lib.translate[name + "_append"] + "|";
      }
      if (get.is.yingbianConditional(node)) {
        const yingbianEffects = get.yingbianEffects(node);
        if (!yingbianEffects.length) {
          const defaultYingbianEffect = get.defaultYingbianEffect(node);
          if (lib.yingbian.prompt.has(defaultYingbianEffect)) {
            yingbianEffects.push(defaultYingbianEffect);
          }
        }
        if (yingbianEffects.length) {
          str += `应变：${yingbianEffects.map(value => lib.yingbian.prompt.get(value)).join("；")}|`;
        }
      }
      return str;
    },
    group: "zxin_shencai_found",
    subSkill: {
      found: {
        forced: true,
        popup: false,
        trigger: { player: "phaseUseBegin" },
        async content(event, trigger, player) {
          const isMultiTrick = (name) => {
            const info = lib.card[name];
            if (!info || (info.type !== "trick" && info.type !== "delay")) return false;
            if (info.notarget) return false;
            const st = info.selectTarget;
            if (st === undefined) return false;
            if (Array.isArray(st)) {
              return st[0] < 0 ? !info.toself : !(st[0] === 1 && st[1] === 1);
            }
            return st < 0 ? !info.toself : st !== 1;
          };
          const candidates = [];
          for (const card of ui.cardPile.childNodes) {
            if (card.name === "zhangba" || isMultiTrick(card.name)) {
              candidates.push(card);
            }
          }
          if (!candidates.length) return;

          await player.gain(candidates.randomGet(), "draw");
        },
      },
      losehp: {
        charlotte: true,
        marktext: "笞",
        trigger: {
          player: "damageEnd",
        },
        forced: true,
        async content(event, trigger, player) {
          await player.loseHp(trigger.num);
        },
        ai: {
          effect: {
            target(card, player, target, current) {
              if (get.tag(card, "damage") && current < 0 && !target._zxin_shencai_losehp_effect) {
                target._zxin_shencai_losehp_effect = true;
                let eff = get.effect(target, { name: "losehp" }, target, target) / 10;
                delete target._zxin_shencai_losehp_effect;
                return [1, eff];
              }
            },
          },
        },
        intro: {
          name: "神裁 - 体力",
          "name2": "笞",
          content: "锁定技。当你受到伤害后，你失去等量的体力。",
          onunmark: true,
        },
        "skill_id": "zxin_shencai_losehp",
        sub: true,
        sourceSkill: "zxin_shencai",
        "_priority": 0,
      },
      weapon: {
        charlotte: true,
        marktext: "杖",
        trigger: {
          target: "useCardToTargeted",
        },
        forced: true,
        filter(event, player) {
          return event.card.name == "sha";
        },
        async content(event, trigger, player) {
          trigger.directHit.add(player);
          game.log(player, "不可响应", trigger.card);
        },
        intro: {
          name: "神裁 - 武器",
          "name2": "杖",
          content: "锁定技。当你成为【杀】的目标后，你不能使用牌响应此【杀】。",
          onunmark: true,
        },
        global: "zxin_shencai_weapon_ai",
        "skill_id": "zxin_shencai_weapon",
        sub: true,
        sourceSkill: "zxin_shencai",
        "_priority": 0,
      },

      ai: {
        "directHit_ai": true,
        skillTagFilter(player, tag, arg) {
          if (!arg || !arg.card || arg.card.name != "sha") {
            return false;
          }
          if (!arg.target || !arg.target.hasSkill("zxin_shencai_weapon")) {
            return false;
          }
          return true;

        },

        "skill_id": "zxin_shencai_ai",
        sub: true,
        sourceSkill: "zxin_shencai",
        "_priority": 0,
      },
      respond: {
        charlotte: true,
        marktext: "徒",
        trigger: {
          player: "loseAfter",
          global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
        },
        forced: true,
        filter(event, player) {
          if (
            !player.hasCard(function (card) {
              return lib.filter.cardDiscardable(card, player, "zxin_shencai_respond");
            }, "h")
          ) {
            return false;
          }
          let evt = event.getParent("zxin_shencai_respond");
          if (evt && evt.player == player) {
            return false;
          }
          evt = event.getl(player);
          return evt && evt.hs && evt.hs.length > 0;
        },
        async content(event, trigger, player) {
          const cards = player.getCards("h", card => {
            return lib.filter.cardDiscardable(card, player, "zxin_shencai_respond");
          });
          if (cards.length > 0) {
            await player.discard(cards.randomGet());
          }
        },
        intro: {
          name: "神裁 - 打出",
          "name2": "徒",
          content: "锁定技。当你失去手牌后，你随机弃置一张手牌（不嵌套触发）。",
          onunmark: true,
        },
        "skill_id": "zxin_shencai_respond",
        sub: true,
        sourceSkill: "zxin_shencai",
        "_priority": 0,
      },
      distance: {
        charlotte: true,
        marktext: "流",
        trigger: {
          player: "phaseJieshuBegin",
        },
        forced: true,
        async content(event, trigger, player) {
          await player.turnOver();
        },
        intro: {
          name: "神裁 - 距离",
          "name2": "流",
          content: "锁定技。结束阶段开始时，你翻面。",
          onunmark: true,
        },
        "skill_id": "zxin_shencai_distance",
        sub: true,
        sourceSkill: "zxin_shencai",
        "_priority": 0,
      },
      death: {
        charlotte: true,
        marktext: "死",
        mod: {
          maxHandcard(player, num) {
            return num - player.countMark("zxin_shencai_death");
          },
        },
        trigger: {
          player: "phaseEnd",
        },
        forced: true,
        filter(event, player) {
          return player.countMark("zxin_shencai_death") > game.countPlayer();
        },
        async content(event, trigger, player) {
          await player.die();
        },
        intro: {
          name: "神裁 - 死",
          "name2": "死",
          content: "锁定技。你的角色手牌上限-#；回合结束时，若场上存活人数小于#，则你死亡。",
          onunmark: true,
        },
        "skill_id": "zxin_shencai_death",
        sub: true,
        sourceSkill: "zxin_shencai",
        "_priority": 0,
      },
    },
    mark: true,
    intro: {
      markcount: (storage = 0) => storage + 1,
      content: (storage = 0) => "当前最大发动次数：" + (storage + 1),
    },
    "skill_id": "zxin_shencai",
    "_priority": 0,
  },
  "zxin_xunshi": {
    audio: "xunshi",
    mod: {
      cardname(card) {
        if (lib.skill.zxin_xunshi.isXunshi(card) && get.position(card) === "h") {
          return "sha";
        }
      },
      cardnature(card) {
        if (lib.skill.zxin_xunshi.isXunshi(card) && get.position(card) === "h") {
          return false;
        }
      },
      suit(card) {
        if (lib.skill.zxin_xunshi.isXunshi(card) && get.position(card) === "h") {
          return "none";
        }
      },
      targetInRange(card) {
        const suit = get.color(card);
        if (suit == "none" || suit == "unsure") {
          return true;
        }
      },
      cardUsable(card) {
        const suit = get.color(card);
        if (suit == "none" || suit == "unsure") {
          return Infinity;
        }
      },
    },
    isXunshi(card) {
      const info = lib.card[card.name];
      if (!info || (info.type != "trick" && info.type != "delay")) {
        return false;
      }
      if (info.notarget) {
        return false;
      }
      if (info.selectTarget != undefined) {
        if (Array.isArray(info.selectTarget)) {
          if (info.selectTarget[0] < 0) {
            return !info.toself;
          }
          return info.selectTarget[0] != 1 || info.selectTarget[1] != 1;
        } else {
          if (info.selectTarget < 0) {
            return !info.toself;
          }
          return info.selectTarget != 1;
        }
      }
      return false;
    },
    trigger: {
      player: ["useCard2",]
    },
    forced: true,
    filter(event, player) {
      return get.color(event.card) == "none";
    },
    async content(event, trigger, player) {
      if (player.countMark("zxin_shencai") < 4 && player.hasSkill("zxin_shencai", null, null, false)) {
        player.addMark("zxin_shencai", 1, false);
      }

      if (trigger.addCount !== false) {
        trigger.addCount = false;
        const stat = player.getStat().card;
        const name = trigger.card.name;
        if (typeof stat[name] == "number") {
          stat[name]--;
        }
      }

      const info = get.info(trigger.card);
      if (info.allowMultiple == false) {
        return;
      }

      if (!trigger.targets || info.multitarget) {
        return;
      }

      if (!game.hasPlayer(current => !trigger.targets.includes(current) && lib.filter.targetEnabled2(trigger.card, player, current))) {
        return;
      }

      const prompt2 = "为" + get.translation(trigger.card) + "增加任意个目标";
      const result = await player
        .chooseTarget(
          get.prompt("zxin_xunshi"),
          (card, _player, target) => {
            const player = get.player();
            return !_status.event.targets.includes(target) && lib.filter.targetEnabled2(_status.event.card, player, target);
          },
          [1, Infinity]
        )
        .set("prompt2", prompt2)
        .set("ai", function (target) {
          const trigger = _status.event.getTrigger();
          const player = _status.event.player;
          return get.effect(target, trigger.card, player, player);
        })
        .set("card", trigger.card)
        .set("targets", trigger.targets)
        .forResult();

      if (!result.bool || !result.targets?.length) {
        return;
      }
      if (!event.isMine() && !event.isOnline()) {
        await game.delayx();
      }
      player.line(result.targets, "fire");
      trigger.targets.addArray(result.targets);
    },
    "skill_id": "zxin_xunshi",
    "_priority": 0,
  },
  "zxin_qianxin": {
    audio: "xinfu_qianxin",
    enable: "phaseUse",
    usable: 2,
    selectCard: 1,
    selectTarget: 1,
    filterCard: true,
    filterTarget(card, player, target) {
      if (target === player) return false;
      return target.getExpansions("zxin_qianxin").length === 0;
    },
    check(card) {
      return 6 - get.value(card);
    },
    position: "he",
    prompt: "请选择一张牌和一名角色，将牌置于其武将牌上作为“信”",
    async content(event, trigger, player) {
      const target = event.targets[0];
      target.addSkill("zxin_qianxin_mark");
      const next = target.addToExpansion(event.cards[0], player, "give");
      next.gaintag.add("zxin_qianxin");
      await next;
    },
    ai: {
      order: 6,
      result: {
        player: 2,
        target(player, target) {
          return get.attitude(player, target) > 0 ? 2 : -1;
        },
      },
    },
    group: ["zxin_qianxin_trigger"],

    subSkill: {
      mark: {
        charlotte: true,
        forced: true,
        popup: false,
        mark: true,
        marktext: "信",
        intro: {
          name: "信",
          markcount: "expansion",
          mark(dialog, storage, player) {
            const cards = player.getExpansions("zxin_qianxin");
            if (cards.length) dialog.addAuto(cards);
          },
        },
        skill_id: "zxin_qianxin_mark",
        sub: true,
        sourceSkill: "zxin_qianxin",
        _priority: 0,
      },
      trigger: {
        trigger: {
          global: "phaseZhunbeiBegin"
        },
        audio: "xinfu_qianxin",
        forced: true,
        filter(event, player) {
          return event.player !== player
            && event.player.isIn()
            && event.player.getExpansions("zxin_qianxin").length > 0;
        },
        async content(event, trigger, player) {
          const target = trigger.player;
          const xinCards = target.getExpansions("zxin_qianxin");
          if (!xinCards.length) return;

          const result = await target
            .chooseControl(["选项一", "选项二"])
            .set("prompt", "遣信：请选择一项")
            .set("choiceList", [
              `弃置「信」，令${get.translation(player)}摸三张牌并回复1点体力`,
              `获得「信」，本回合手牌上限-3`,
            ])
            .set("ai", function () {
              const self = _status.event.player;
              const skillPlayer = player;
              const att = get.attitude(self, skillPlayer);
              const card = self.getExpansions("zxin_qianxin")[0];
              const value = card ? get.value(card, self) : 0;
              if (att > 0) return "选项一";
              if (skillPlayer.hp <= 1 || skillPlayer.hp < skillPlayer.maxHp / 2) return "选项二";
              if (value >= 5) return "选项二";
              if (self.hp <= 2) return "选项二";
              return "选项二";
            })
            .forResult();

          const card = xinCards[0];
          if (result.control === "选项一") {
            await target.loseToDiscardpile(card);
            await player.draw(3);
            await player.recover();
          } else {
            await target.gain(card, "gain2");
            target.addTempSkill("zxin_qianxin_penalty");
            target.addTip("zxin_qianxin", "手牌上限-3");
          }

          if (target.getExpansions("zxin_qianxin").length === 0) {
            target.removeSkill("zxin_qianxin_mark");
          }
        },
        skill_id: "zxin_qianxin_trigger",
        sub: true,
        sourceSkill: "zxin_qianxin",
        _priority: 0,
      },

      penalty: {
        charlotte: true,
        onremove(player) {
          player.removeTip("zxin_qianxin");
        },
        mod: {
          maxHandcard(player, num) {
            return num - 3;
          },
        },
        skill_id: "zxin_qianxin_penalty",
        sub: true,
        sourceSkill: "zxin_qianxin",
        _priority: 0,
      },
    },

    skill_id: "zxin_qianxin",
    _priority: 0,
  },
  "zxin_zhenxing": {
    audio: "xinfu_zhenxing",
    frequent: true,
    trigger: {
      player: ["damageEnd", "phaseJieshuBegin"],
    },
    getIndex(event, player) {
      return event.num || 1;
    },
    async content(event, trigger, player) {
      const cards = get.cards(3);
      const suits = new Set(cards.map(c => get.suit(c)));
      if (suits.size === 1) {
        await player.gain(cards, "draw");
        game.updateRoundNumber();
        return;
      }
      await game.cardsGotoOrdering(cards);

      const result = await player.chooseButton(["镇行：请选择同花色的所有牌", cards], [1, 3], true)
        .set("filterButton", function (button) {
          const selected = ui.selected.buttons;
          if (selected.length === 0) return true;
          const suit = get.suit(selected[0].link);
          return get.suit(button.link) === suit;
        })
        .set("filterOk", function () {
          const selected = ui.selected.buttons;
          if (selected.length === 0) return false;
          const suit = get.suit(selected[0].link);
          const total = _status.event.dialog.buttons.filter(b => get.suit(b.link) === suit).length;
          return selected.length === total;
        })
        .set("ai", button => get.value(button.link))
        .forResult();

      if (result.bool) {
        const gain = result.links;
        await player.gain(gain, "draw");
        const left = cards.filter(c => !gain.includes(c));
        if (left.length) {
          await game.cardsGotoPile(left.reverse(), "insert");
        }
      } else {
        await game.cardsGotoPile(cards.reverse(), "insert");
      }
      game.updateRoundNumber();
    },
    "skill_id": "zxin_zhenxing",
  },
  "zxin_wenji": {
    enable: "phaseUse",
    usable: 1,
    audio: "rewenji",
    filter(event, player) {
      return game.hasPlayer((t) => t !== player && t.countCards("he") > 0);
    },
    filterTarget(card, player, target) {
      return target !== player && target.countCards("he") > 0;
    },
    selectTarget: 1,
    ai2(target) {
      return -get.attitude(_status.event.player, target);
    },
    async content(event, trigger, player) {
      const target = event.target;
      const typeChoice = await player
        .chooseControl(["basic", "trick", "equip"])          // control 是英文
        .set("choiceList", ["基本牌", "锦囊牌", "装备牌"])    // 显示是中文
        .set("prompt", "问计：请选择一种牌的类型")
        .set("ai", function () {
          const self = _status.event.player;
          const att = get.attitude(self, target);
          const known = target.getKnownCards(self);
          const counts = { basic: 0, trick: 0, equip: 0 };
          for (const card of known) {
            const t = get.type2(card);
            if (counts[t] !== undefined) counts[t]++;
          }
          if (att < 0) {
            if (!known.length) {
              return target.countCards("e") > 0 ? "trick" : "equip";
            }
            return Object.keys(counts).reduce((a, b) => counts[a] <= counts[b] ? a : b);
          }
          return Object.keys(counts).reduce((a, b) => counts[a] >= counts[b] ? a : b);
        })
        .forResult();
      const chosenType = typeChoice.control;
      if (!chosenType) return;
      const giveResult = await target
        .chooseToGive({
          target: player,
          prompt: `请交给${get.translation(player)}一张${get.translation(chosenType)}牌，否则你本回合非锁定技失效且失去1点体力`,
          selectCard: [1, 1],
          position: "he",
          forced: true,
        })
        .set("chosenType", chosenType)
        .set("ai", function (card) {
          const chosen = _status.event.chosenType;
          const self = _status.event.player;
          // 类型匹配 → 高分（愿给）；不匹配 → 负分（不愿给）
          return get.type2(card) === chosen
            ? 1000 - get.value(card, self)
            : -get.value(card, self);
        }).forResult();
      const cards = giveResult.cards || [];
      if (!cards.length) return;
      const type = get.type2(cards[0]);
      if (type !== chosenType) {
        await target.addTempSkill("fengyin");
        await target.loseHp();
      }
      player.addTempSkill("zxin_wenji_effect", "phaseUseEnd");
      player.storage.zxin_wenji_effect = [type];

      const TYPE_CHAR = { basic: "基", trick: "锦", equip: "装" };
      player.addTip("zxin_wenji", `问计 ${TYPE_CHAR[type]}`, "phaseUseEnd");
    },
    ai: {
      order: 8,
      result: {
        player(player, target) {
          if (get.attitude(player, target) >= 0) return 0;
          return target.countCards("h") > 0 ? 2 : 1;
        },
        target: -2,
      },
    },
    subSkill: {
      effect: {
        charlotte: true,
        trigger: { player: "useCard" },
        forced: true,
        silent: true,
        popup: false,
        firstDo: true,
        filter(event, player) {
          const types = player.storage.zxin_wenji_effect;
          return types?.length && types.includes(get.type2(event.card));
        },
        async content(event, trigger, player) {
          trigger.directHit.addArray(game.players.filter((p) => p !== player));
          await player.draw("nodelay")
        },
        skill_id: "zxin_wenji_effect",
        sub: true,
        sourceSkill: "zxin_wenji",
        _priority: 1,
      },
    },
    skill_id: "zxin_wenji",
    _priority: 0,
  },
  "zxin_tunjiang": {
    trigger: {
      player: "phaseJieshu",
    },
    audio: "sptunjiang",
    filter(event, player) {
      return !player.hasHistory("sourceDamage", (evt) => {
        return evt.getParent("phaseUse", true);
      });
    },
    async content(event, trigger, player) {
      const num = game.countGroup() + 2;
      await player.draw(num);
    },
    ai: {
      threaten: 1,
    },
    "skill_id": "zxin_tunjiang",
  },
  "zxin_liegong": {
    audio: "sbliegong",
    popup: false,
    locked: false,
    forced: true,
    trigger: {
      player: "useCard",
      target: "useCardToTargeted",
    },
    filter(event, player) {
      const card = event.card;
      if (!card) return false;
      const suit = get.suit(card, player);
      if (suit === "none") return false;
      const suits = player.storage.zxin_liegong_suits || [];
      return !suits.includes(suit);
    },
    async content(event, trigger, player) {
      if (trigger.skill === "zxin_liegong_convert") {
        trigger.addCount = false;
        const stat = player.getStat().card;
        if (typeof stat.sha === "number") stat.sha--;
      }

      const suit = get.suit(trigger.card, player);
      player.storage.zxin_liegong_suits ??= [];
      if (!player.storage.zxin_liegong_suits.includes(suit)) {
        player.storage.zxin_liegong_suits.push(suit);
        player.storage.zxin_liegong_suits.sort((a, b) => lib.suit.indexOf(b) - lib.suit.indexOf(a));
      }

      player.addTip(
        "zxin_liegong_tip",
        get.translation("zxin_liegong") +
        player.getStorage("zxin_liegong_suits").reduce((str, s) => str + get.translation(s), "")
      );
    },
    group: ["zxin_liegong_sha", "zxin_liegong_after", "zxin_liegong_convert"],
    subSkill: {
      convert: {
        "skill_id": "zxin_liegong_convert",
        sub: true,
        sourceSkill: "zxin_liegong",
        enable: "phaseUse",
        usable: 1,
        audio: "sbliegong",
        filterCard(card, player) {
          const suits = player.storage.zxin_liegong_suits || [];
          const suit = get.suit(card, player);
          return suit !== "none" && !suits.includes(suit);
        },
        selectCard: 1,
        position: "hs",
        viewAs: {
          name: "sha",
        },
        prompt: "将一张未记录花色的牌当普通【杀】使用",
        check(card) {
          const player = _status.event.player;
          const suits = player.storage.zxin_liegong_suits || [];
          const suit = get.suit(card, player);
          if (suit === "none" || suits.includes(suit)) return 0;

          let score = 6 - get.value(card);

          // 红桃/方块是高价值花色，优先转化
          if (suit === "heart" || suit === "diamond") {
            score += 20;
          }

          // 缺少花色越多，说明越需要填补
          score += (4 - suits.length) * 3;

          return score;
        },
        "_priority": 0,
        ai: {
          order: 6,
          result: {
            player: 1,
          },
        },
        "_priority": 0,
      },
      sha: {
        "skill_id": "zxin_liegong_sha",
        sub: true,
        sourceSkill: "zxin_liegong",
        trigger: {
          player: "useCardToPlayered",
        },
        audio: "sbliegong",
        filter(event, player) {
          if (event.card.name !== "sha") return false;
          const useCardEvent = event.getParent("useCard");
          if (!useCardEvent) return false;
          useCardEvent._zxin_liegong_targets ??= [];
          return !useCardEvent._zxin_liegong_targets.includes(event.target);
        },
        async cost(event, trigger, player) {
          const suits = player.storage.zxin_liegong_suits || [];
          const x = Math.max(0, suits.length - 1);

          event.result = await player
            .chooseBool(`是否发动【烈弓】？展示牌堆顶${get.cnNumber(x)}张牌`)
            .set("ai", () => {
              const target = trigger.target;
              const att = get.attitude(_status.event.player, target);
              if (att >= 0) return false;
              return suits.length >= 1;
            })
            .forResult();
        },
        async content(event, trigger, player) {
          const target = trigger.target;
          const useCardEvent = trigger.getParent("useCard");
          const suits = player.storage.zxin_liegong_suits || [];
          const x = Math.max(0, suits.length - 1);
          useCardEvent._zxin_liegong_targets ??= [];
          useCardEvent._zxin_liegong_targets.push(target);
          useCardEvent._zxin_liegong_player = player;
          useCardEvent._zxin_liegong_suits ??= suits.slice();
          player.line(target, "green");
          const cards = x > 0 ? get.cards(x) : [];
          if (cards.length) await player.showCards(cards);
          const count = cards.filter((c) => suits.includes(get.suit(c, player))).length;
          if (count > 0) {
            useCardEvent.customArgs ??= {};
            useCardEvent.customArgs[target.playerid] ??= {};
            useCardEvent.customArgs[target.playerid].extraDamage =
              (useCardEvent.customArgs[target.playerid].extraDamage || 0) + count;
          }
          const prevBlock = target.storage.zxin_liegong_block || [];
          const merged = Array.from(new Set([...prevBlock, ...suits]));
          target.storage.zxin_liegong_block = merged;
          target.addTempSkill("zxin_liegong_block");

          target.addTip(
            "zxin_liegong_block_tip",
            "禁 " + merged.reduce((str, s) => str + get.translation(s), "")
          );
          if (cards.length) await game.cardsDiscard(cards);
        },
        ai: {
          order: 2,
        },
        "_priority": 0,
      },
      after: {
        charlotte: true,
        forced: true,
        popup: false,
        trigger: {
          player: "useCardAfter",
        },
        filter(event, player) {
          return event._zxin_liegong_player === player && event._zxin_liegong_suits;
        },
        async content(event, trigger, player) {
          const suits = trigger._zxin_liegong_suits;

          const gained = [];
          for (const suit of suits) {
            const card = get.cardPile2((c) => get.suit(c, player) === suit);
            if (card) gained.push(card);
          }
          if (gained.length) await player.gain(gained, "gain2");

          delete player.storage.zxin_liegong_suits;
          player.removeTip("zxin_liegong_tip");
        },
        "skill_id": "zxin_liegong_after",
        sub: true,
        sourceSkill: "zxin_liegong",
        "_priority": 0,
      },
      block: {
        "skill_id": "zxin_liegong_block",
        sub: true,
        sourceSkill: "zxin_liegong",
        charlotte: true,
        forced: true,
        popup: false,
        onremove(player) {
          delete player.storage.zxin_liegong_block;
          player.removeTip("zxin_liegong_block_tip");
        },
        mod: {
          cardEnabled(card, player) {
            const suits = player.storage.zxin_liegong_block || [];
            const suit = get.suit(card, false);
            if (suit === "none") return;
            if (suits.includes(suit)) return false;
          },
          cardSavable(card, player) {
            const suits = player.storage.zxin_liegong_block || [];
            const suit = get.suit(card, false);
            if (suit === "none") return;
            if (suits.includes(suit)) return false;
          },
        },
        "_priority": 0,
      },
    },
    ai: {
      threaten: 2,
    },
    "skill_id": "zxin_liegong",
    "_priority": 0,
  },
  "zxin_wanglie": {
    audio: "potwanglie",
    trigger: {
      player: "phaseUseBegin",
    },
    filter(event, player) {
      return player.countCards("h");
    },
    async cost(event, trigger, player) {
      event.result = await player.chooseCard(get.prompt2(event.skill), "h").set("ai", (card) => {
        const player2 = get.player();
        if (player2.hasValueTarget(card, true)) {
          return player2.getUseValue(card, false, true) * (get.tag(card, "damage") && get.type(card) != "delay" ? 2 : 1);
        }
        return 0.1 + Math.random();
      }).forResult();
    },
    async content(event, trigger, player) {
      const card = event.cards[0];
      player.addGaintag(card, "zxin_wanglie");
      player.addTempSkill(event.name + "_effect", "phaseUseAfter");
      await game.delayx();
    },
    locked: false,
    mod: {
      aiOrder(player, card, num) {
        if (!player.isPhaseUsing() || typeof card !== "object" || num <= 0) {
          return;
        }
        if (get.itemtype(card) == "card" && card.hasGaintag("zxin_wanglie"));
        return num;
      },
    },
    subSkill: {
      effect: {
        charlotte: true,
        onremove(player) {
          player.removeGaintag("zxin_wanglie");
        },
        mod: {
          targetInRange(card, player, target) {
            if (card.cards?.some((cardx) => cardx.hasGaintag("zxin_wanglie"))) {
              return true;
            }
          },
        },
        audio: "zxin_wanglie",
        trigger: {
          player: ["useCard", "useCardAfter"],
        },
        filter(event, player) {
          return player.hasHistory("lose", (evt) => {
            const evtx = evt.relatedEvent || evt.getParent();
            if (event !== evtx) {
              return false;
            }
            return Object.values(evt.gaintag_map).flat().includes("zxin_wanglie");
          });
        },
        silent: true,
        async content(event, trigger, player) {
          if (event.triggername == "useCard") {
            player.logSkill(event.name);
            if (Array.isArray(trigger.directHit)) {
              trigger.directHit.addArray(game.players);
            }
          } else {
            player.addTempSkill("zxin_wanglie_debuff", "phaseUseAfter");
          }
        },
        ai: {
          "directHit_ai": true,
          skillTagFilter(player, tag, arg) {
            if (arg?.card?.cards?.some((card) => card.hasGaintag("zxin_wanglie"))) {
              return true;
            }
          },
        },
        "skill_id": "zxin_wanglie_effect",
        sub: true,
        sourceSkill: "zxin_wanglie",
        forced: true,
        popup: false,
        "_priority": 1,
      },
      debuff: {
        mark: true,
        charlotte: true,
        intro: {
          content: "本阶段不能对其他角色使用牌",
        },
        mod: {
          playerEnabled(card, player, target) {
            if (player !== target) {
              return false;
            }
          },
        },
        "skill_id": "zxin_wanglie_debuff",
        sub: true,
        sourceSkill: "zxin_wanglie",
        "_priority": 0,
      },
    },
    "skill_id": "zxin_wanglie",
    "_priority": 0,
  },
  "zxin_hongyi": {
    audio: "ext:界钟会/audio/skill:4",
    locked: true,
    popup: false,
    trigger: {
      player: "phaseZhunbeiBegin",
    },
    filter(event, player) {
      return player.hasMark("zxin_hongyi");
    },
    maxMark() {
      return 5;
    },
    logAudio: (index) =>
      typeof index === "number"
        ? `ext:界钟会/audio/skill/zxin_hongyi${index}`
        : undefined,
    async cost(event, trigger, player) {
      const num = player.countMark("zxin_hongyi");
      const list = [`摸${get.cnNumber(num)}张牌`, `移去所有“毅”标记并视为使用${num}张无距离限制的普通【杀】`];
      const result = await player
        .chooseControl(["选项一", "选项二"])
        .set("prompt", get.translation(event.skill) + "：请选择一项执行，并于结束阶段执行另一项")
        .set("choiceList", list)
        .set("num", num)
        .set("ai", () => {
          return "选项一";
        })
        .forResult();
      event.result = {
        bool: true,
        cost_data: result.control === "选项一" ? 0 : 1,
      };
    },
    async content(event, trigger, player) {
      player.logSkill("zxin_hongyi", null, null, null, [get.rand(3, 4)]);
      const control = event.cost_data;
      const num = player.countMark("zxin_hongyi");
      if (!num) return;

      if (control == 0) {
        player.draw({ num });
      } else if (control == 1) {
        player.clearMark("zxin_hongyi");
        for (let i = 0; i < num; i++) {
          if (!player.hasUseTarget({ name: "sha" }, false)) break;
          await player.chooseUseTarget({
            name: "sha",
            isCard: true,
            addCount: false,
          }, "nodistance", true, false)
        }
      }


      const phaseId = trigger.getParent("phase");
      player.when({ player: "phaseJieshuBegin" })
        .filter((evt) => evt.getParent("phase") === phaseId)
        .step(async (event2, trigger2, player2) => {
          if (control == 1) {
            await player2.draw({ num });
          } else if (control == 0) {
            player.clearMark("zxin_hongyi");
            for (let i = 0; i < num; i++) {
              if (!player.hasUseTarget({ name: "sha" }, false)) break;
              await player.chooseUseTarget({
                name: "sha",
                isCard: true,
                addCount: false,
              }, "nodistance", true, false)
            }
          }
        });
    },
    marktext: "毅",
    intro: {
      name2: "毅",
      content: "mark",
    },
    group: "zxin_hongyi_mark",
    subSkill: {
      mark: {
        audio: ["ext:界钟会/audio/skill/zxin_hongyi1", "ext:界钟会/audio/skill/zxin_hongyi2"],
        trigger: {
          global: "phaseBefore",
          source: "damageSource",
          player: ["enterGame", "damageEnd"],
        },
        filter(event, player) {
          if (player.countMark("zxin_hongyi") >= get.info("zxin_hongyi").maxMark()) {
            return false;
          }
          return event.name != "phase" || game.phaseNumber == 0;;
        },
        forced: true,
        async content(event, trigger, player) {
          const room = get.info("zxin_hongyi").maxMark() - player.countMark("zxin_hongyi");
          if (room <= 0) return;

          const isDamage = event.triggername === "damageEnd" || event.triggername === "damageSource";
          const gain = isDamage ? trigger.num : 5;
          player.addMark("zxin_hongyi", Math.min(gain, room));
        },
        "skill_id": "zxin_hongyi_mark",
        sub: true,
        sourceSkill: "zxin_hongyi",
        "_priority": 0,
      },
    },
    "skill_id": "zxin_hongyi",
    "_priority": 0,
  },
  "zxin_wuyi": {
    locked: false,
    audio: "ext:界钟会/audio/skill:6",
    init(player, skill) {
      if (!player.storage[skill] || typeof player.storage[skill] !== "object") {
        player.storage[skill] = {
          recordedNames: [],
          usedThisRound: false,
        };
      }
    },
    onremove(player, skill) {
      player.removeAdditionalSkill("zxin_wuyi");
      delete player.storage.zxin_wuyi;
      player.removeTip("zxin_wuyi");
    },
    mark: true,
    marktext: "武",
    intro: {
      content(storage, player, skill) {
        const rec = player.storage[skill]?.recordedNames || [];
        const order = ["sha", "shan", "tao", "jiu"];
        const list = order.filter(name => rec.includes(name));
        return "已使用基本牌：" + (list.length ? list.map(n => get.translation(n)).join("、") : "无");
      },
      markcount(storage, player, skill) {
        return player.storage[skill]?.recordedNames?.length || 0;
      },
    },
    derivation: ["ollongdan", "zxin_chongzhen"],
    group: ["zxin_wuyi_record", "zxin_wuyi_use", "zxin_wuyi_round", "zxin_wuyi_adjust4", "zxin_wuyi_keep"],
    mod: {
      cardUsable(card, player, num) {
        if ((player.storage.zxin_wuyi?.recordedNames?.length || 0) >= 2) return Infinity;
      },
      targetInRange(card, player, target) {
        if ((player.storage.zxin_wuyi?.recordedNames?.length || 0) >= 2) return true;
      },
    },
    subSkill: {
      record: {
        audio: "ext:界钟会/audio/skill:6",
        trigger: {
          player: ["useCard", "respond"],
        },
        firstDo: true,
        forced: true,
        popup: false,
        filter(event, player) {
          const card = event.card;
          if (!card || get.type(card) !== "basic") return false;

          const fromHand = player.getHistory("lose", (evt) => {
            return evt.getParent() === event && evt.hs && evt.hs.length > 0;
          }).length > 0;
          if (!fromHand) return false;

          return !player.storage.zxin_wuyi.recordedNames.includes(get.name(card));
        },
        async content(event, trigger, player) {
          const name = get.name(trigger.card);
          player.storage.zxin_wuyi.recordedNames.push(name);
          player.markSkill("zxin_wuyi");
          player.logSkill("zxin_wuyi");

          if (player.storage.zxin_wuyi.recordedNames.length === 1) {
            const list = player.additionalSkills?.zxin_wuyi || [];
            const toAdd = [];
            if (!list.includes("ollongdan") || !player.hasSkill("ollongdan", null, null, false)) {
              toAdd.push("ollongdan");
            }
            if (!list.includes("zxin_chongzhen") || !player.hasSkill("zxin_chongzhen", null, null, false)) {
              toAdd.push("zxin_chongzhen");
            }
            if (toAdd.length) {
              player.addAdditionalSkill("zxin_wuyi", toAdd);
            }
          }

          if (player.storage.zxin_wuyi.recordedNames.length >= 3) {
            const current = player.countCards("h");
            if (current < 4) {
              await player.draw(4 - current, "nodelay");
            } else if (current > 4) {
              await player.chooseToDiscard("h", true, current - 4, "allowChooseAll");
            }
          }
        },
        "skill_id": "zxin_wuyi_record",
        sub: true,
        sourceSkill: "zxin_wuyi",
        "_priority": 0,
      },
      use: {
        audio: "ext:界钟会/audio/skill:6",
        audio: 2,
        enable: ["chooseToUse", "chooseToRespond"],
        filter(event, player) {
          const st = player.storage.zxin_wuyi;
          if (!st || st.usedThisRound) return false;
          if (st.recordedNames.length < 1) return false;
          if (event.type == "wuxie") return false;
          for (var name of ["sha", "shan"]) {
            if (event.filterCard({ name: name, isCard: true }, player, event)) {
              return true;
            }
          }
          return false;
        },
        chooseButton: {
          dialog(event, player) {
            const vcards = [];
            for (const name of ["sha", "shan"]) {
              const card = { name: name, isCard: true };
              if (event.filterCard(card, player, event)) {
                vcards.push(["基本", "", name]);
              }
            }
            let dialog = ui.create.dialog("武翊", [vcards, "vcard"], "hidden");
            dialog.direct = true;
            return dialog;
          },
          backup(links, player) {
            return {
              filterCard: () => false,
              selectCard: -1,
              viewAs: {
                name: links[0][2],
                isCard: true,
              },
              popname: true,
              precontent() {
                player.logSkill("zxin_wuyi");
                player.storage.zxin_wuyi.usedThisRound = true;
              },
            };
          },
          prompt(links, player) {
            return "武翊：视为使用一张【" + get.translation(links[0][2]) + "】";
          },
        },
        ai: {
          order(item, player) {
            const st = player.storage.zxin_wuyi;
            if (!st || st.usedThisRound || st.recordedNames.length < 1) return 0;
            const event = _status.event;
            if (event.filterCard({ name: "sha" }, player, event)) {
              if (
                !player.hasShan() &&
                !game.hasPlayer(function (current) {
                  return player.canUse("sha", current) && current.hp == 1 && get.effect(current, { name: "sha" }, player, player) > 0;
                })
              ) {
                return 0;
              }
              return 2.95;
            } else {
              return 3.15;
            }
          },
          respondSha: true,
          respondShan: true,
          skillTagFilter(player, tag, arg) {
            const st = player.storage.zxin_wuyi;
            if (arg === "respond" || !st || st.usedThisRound) return false;
            return st.recordedNames.length >= 1;
          },
          result: {
            player: 1,
          },
        },
        "skill_id": "zxin_wuyi_use",
        sub: true,
        sourceSkill: "zxin_wuyi",
        "_priority": 0,
      },
      round: {
        trigger: {
          global: "roundStart",
        },
        forced: true,
        silent: true,
        popup: false,
        async content(event, trigger, player) {
          if (player.storage.zxin_wuyi) {
            player.storage.zxin_wuyi.usedThisRound = false;
          }
        },
        "skill_id": "zxin_wuyi_round",
        sub: true,
        sourceSkill: "zxin_wuyi",
        "_priority": 0,
      },
      adjust4: {
        audio: "ext:界钟会/audio/skill:6",
        trigger: {
          player: "loseAfter",
          global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
        },
        lastDo: true,
        forced: true,
        popup: false,
        filter(event, player) {
          if ((player.storage.zxin_wuyi?.recordedNames?.length || 0) < 3) {
            return false;
          }
          if (event.name == "gain" && event.player == player) {
            return player.countCards("h") > 4;
          }
          const loseData = event.getl(player);
          if (!loseData || !loseData.hs || loseData.hs.length == 0 || player.countCards("h") >= 4) {
            return false;
          }
          let currentEvt = event;
          for (let i = 0; i < 4; i++) {
            if (!currentEvt || typeof currentEvt.getParent !== "function") {
              return true;
            } currentEvt = currentEvt.getParent("zxin_wuyi_adjust4");
            if (!currentEvt || currentEvt.name != "zxin_wuyi_adjust4") {
              return true;
            }
          }
          return false;
        },
        async content(event, trigger, player) {
          const num = 4 - player.countCards("h");
          if (num > 0) {
            await player.draw(num, "nodelay");
          } else {
            await player.chooseToDiscard("h", true, -num, "allowChooseAll");
          }
        },
        "skill_id": "zxin_wuyi_adjust4",
        sub: true,
        sourceSkill: "zxin_wuyi",
        "_priority": 0,
      },
      keep: {
        trigger: {
          player: "changeSkillsAfter",
        },
        forced: true,
        silent: true,
        popup: false,
        lastDo: true,
        filter(event, player) {
          if ((player.storage.zxin_wuyi?.recordedNames?.length || 0) < 1) return false;

          const list = player.additionalSkills?.zxin_wuyi || [];
          const hasL = list.includes("ollongdan") && player.hasSkill("longdan", null, null, false);
          const hasC = list.includes("zxin_chongzhen") && player.hasSkill("zxin_chongzhen", null, null, false);
          const orderOK = list.length === 2 && list[0] === "ollongdan" && list[1] === "zxin_chongzhen";

          if (hasL && hasC && orderOK) return false;
          return true;
        },
        async content(event, trigger, player) {
          player.$removeAdditionalSkills("zxin_wuyi");
          player.addAdditionalSkill("zxin_wuyi", ["ollongdan", "zxin_chongzhen"]);
        },
        "skill_id": "zxin_wuyi_keep",
        sub: true,
        sourceSkill: "zxin_wuyi",
        "_priority": 0,
      },
    },
    "skill_id": "zxin_wuyi",
    "_priority": 0,
  },
  "zxin_cuifeng": {
    mark: true,
    marktext: "摧",
    intro: {
      content(storage, player) {
        return `每轮已使用：${player.storage.zxin_cuifeng_used || 0}/2`;
      },
      markcount(storage, player) {
        return 2 - (player.storage.zxin_cuifeng_used || 0);
      },
    },
    trigger: {
      global: "phaseEnd",
    },
    audio: "ext:界钟会/audio/skill:2",
    forced: false,
    filter(event, player) {
      if ((player.storage.zxin_cuifeng_used || 0) >= 2) return false;
      const current = event.player;
      if (current === player) return false;
      const duel = new lib.element.VCard({ name: "juedou" });
      return player.canUse(duel, current, false);
    },
    async content(event, trigger, player) {
      const current = trigger.player;
      let x = 0;
      game.getGlobalHistory("everything", (evt) => {
        if (evt.name === "respond" && evt.card && evt.card.name === "sha") x++;
      });

      player.storage.zxin_cuifeng_used = (player.storage.zxin_cuifeng_used || 0) + 1;
      player.markSkill("zxin_cuifeng");


      const duel = new lib.element.VCard({ name: "juedou", isCard: true });
      const useEvent = player.useCard(duel, current, false);
      player.storage.zxin_cuifeng_track = { event: useEvent, extra: x };
    },

    check(event, player) {
      const self = _status.event.player;
      if (get.attitude(player, self) >= 0) return false;
      if (self.countCards("h") > player.countCards("h", "sha") + 1) return false;
      if (player.storage.zxin_wuyi?.recordedNames?.length === 3) return true;
      if (player.storage.zxin_wuyi?.recordedNames?.length === 1 && (player.countCards("h", "sha") + player.countCards("h", "shan") + 1) >= self.countCards("h"))
        return player.countCards("h", "sha") + 1 > self.countCards("h");
    },

    group: ["zxin_cuifeng_round", "zxin_cuifeng_track"],
    subSkill: {
      track: {
        charlotte: true,
        trigger: {
          global: ["respond", "damageBegin1"],
        },
        popup: false,
        forced: true,
        lastDo: true,
        filter(event, player, name) {
          const tracked = player.storage.zxin_cuifeng_track;
          if (!tracked || !tracked.event) return false;
          if (!event.getParent((evt) => evt === tracked.event, true)) return false;

          if (name === "damageBegin1") {
            if (!event.card || event.card.name !== "juedou") return false;
          }
          return true;
        },
        async content(event, trigger, player) {
          const tracked = player.storage.zxin_cuifeng_track;
          if (event.triggername === "respond") {
            if (trigger.card && trigger.card.name === "sha") {
              tracked.extra++;
            }
          } else if (event.triggername === "damageBegin1") {
            trigger.num += tracked.extra;
            delete player.storage.zxin_cuifeng_track;
          }
        },
        onremove(player) {
          delete player.storage.zxin_cuifeng_track;
        },
        "skill_id": "zxin_cuifeng_track",
        sub: true,
        sourceSkill: "zxin_cuifeng",
        "_priority": 0,
      },
      round: {
        trigger: {
          global: "roundStart",
        },
        charlotte: true,
        direct: true,
        async content(event, trigger, player) {
          player.storage.zxin_cuifeng_used = 0;
          player.markSkill("zxin_cuifeng");
        },
        "skill_id": "zxin_cuifeng_round",
        sub: true,
        sourceSkill: "zxin_cuifeng",
        "_priority": 0,
      },
    },
    "skill_id": "zxin_cuifeng",
  },
  "zxin_baobian": {
    audio: "rebaobian",
    locked: true,
    forced: true,
    firstDo: true,
    trigger: {
      player: ["damageEnd", "phaseBegin"],
      source: "damageSource",
    },
    filter(event, player, name) {
      if (name === "damageEnd" || name === "damageSource") {
        return event.num > 0;
      }
      return true;
    },
    getIndex(event, player) {
      return event.num || 1;
    },
    derivation: ["sbshensu", "zxin_tiaoxin", "sbpaoxiao"],
    async content(event, trigger, player) {
      const all = ["sbpaoxiao", "zxin_tiaoxin", "sbshensu"];
      player.storage.zxin_baobian ??= [];
      const available = all.filter(s => !player.storage.zxin_baobian.includes(s));

      if (available.length === 0) {
        await player.draw(2, "nodelay");
      } else if (available.length === 1) {
        const chosen = available[0];
        player.storage.zxin_baobian.push(chosen);
        player.addSkill(chosen);
      } else {
        const result = await player.chooseControl(available)
          .set("prompt", "选择获得一个技能")
          .set("ai", () => {
            const order = ["sbshensu", "zxin_tiaoxin", "sbpaoxiao"];
            for (const s of order) {
              if (available.includes(s)) return s;
            }
            return available[0];
          })
          .forResult();

        if (result.control) {
          player.storage.zxin_baobian.push(result.control);
          player.addSkill(result.control);
        }
      }
    },
    init(player) {
      player.storage.zxin_baobian ??= [];
    },
    onremove(player) {
      /*player.storage.zxin_baobian?.forEach(s => player.removeSkill(s));*/
      delete player.storage.zxin_baobian;
    },
    skill_id: "zxin_baobian",
    _priority: 0,
  },
  "zxin_chongzhen": {
    audio: "chongzhen",
    "audioname2": {
      "sp_zxin_zhaoyun1": ["ext:界钟会/audio/skill/zxin_chongzhen1", "ext:界钟会/audio/skill/zxin_chongzhen2"],
    },
    trigger: {
      player: ["useCard", "respond"],
    },
    filter(event, player) {
      if (event.card.name !== "sha" && event.card.name !== "shan") return false;
      if (!event.skill || event.skill.indexOf("fanghun") + event.skill.indexOf("longdan") === -2) return false;
      const target = lib.skill.chongzhen.logTarget(event, player);
      if (!target || !target.isIn()) return false;
      return target.countGainableCards(player, "h") > 0 || target.isIn();
    },
    logTarget(event, player) {
      if (event.name === "respond") return event.source;
      if (event.card.name === "sha") return event.targets[0];
      return event.respondTo[0];
    },
    prompt2(event, player) {
      const target = lib.skill.chongzhen.logTarget(event, player);
      return "获得" + get.translation(target) + "的一张手牌，或对其造成1点伤害";
    },
    async content(event, trigger, player) {
      const target = lib.skill.chongzhen.logTarget(trigger, player);
      if (!target || !target.isIn()) return;

      const canGain = target.countGainableCards(player, "h") > 0;
      const canDamage = target.isIn();
      if (!canGain && !canDamage) return;

      const controls = [];
      if (canGain) controls.push("选项一");
      if (canDamage) controls.push("选项二");

      const result = await player
        .chooseControl(controls)
        .set("prompt", "冲阵：请选择一项")
        .set("choiceList", [
          canGain ? "获得其一张手牌" : '<span style="opacity:0.5">获得其一张手牌</span>',
          canDamage ? "对其造成1点伤害" : '<span style="opacity:0.5">对其造成1点伤害</span>',
        ])
        .set("ai", () => {
          const att = get.attitude(player, target);
          if (att < 0) {
            if (canDamage && target.hp <= 1) return "选项二";
            if (canGain && target.countCards("h") <= 1) return "选项一";
            return controls[controls.length - 1];
          }
          return "选项一";
        })
        .forResult();

      const choice = result.control;


      if (choice === "选项一") {
        await player.gainPlayerCard(target, "h", true);
        if (target.countCards("h") === 0) {
          await player.draw(2);
        }
      } else {
        const damageEvent = target.damage();
        damageEvent._zxin_chongzhen_direct = player;   // ★ 打标记
        await damageEvent;
      }
    },
    group: "zxin_chongzhen_watch",
    subSkill: {
      watch: {
        charlotte: true,
        trigger: {
          global: "dying",
        },
        forced: true,
        firstDo: true,
        popup: false,
        filter(event, player) {
          const reason = event.reason;
          if (!reason || reason.name !== "damage") return false;
          return reason._zxin_chongzhen_direct === player;
        },
        async content(event, trigger, player) {
          await player.draw(2);
        },
        "_priority": 0,
        "skill_id": "zxin_chongzhen_watch",
        sub: true,
        sourceSkill: "zxin_chongzhen",
      },
    },
    ai: {
      combo: "ollongdan",
      mingzhi: false,
      effect: {
        target(card, player, target, current) {
          if (get.tag(card, "respondShan") || get.tag(card, "respondSha")) {
            if (get.attitude(target, player) <= 0) {
              if (current > 0) return;
              if (target.countCards("h") === 0) return 1.6;
              if (target.countCards("h") === 1) return 1.2;
              if (target.countCards("h") === 2) return [0.8, 0.2, 0, -0.2];
              return [0.4, 0.7, 0, -0.7];
            }
          }
        },
      },
    },
    "skill_id": "chongzhen",
  },
  "zxin_zhiyi": {
    audio: "zhiyi",
    locked: true,
    forced: true,
    trigger: {
      global: "phaseJieshuBegin",
    },
    filter(event, player) {
      const used = player.getHistory("useCard", (evt) => evt.card && ["basic", "trick"].includes(get.type(evt.card)));
      const responded = player.getHistory("respond", (evt) => evt.card && ["basic", "trick"].includes(get.type(evt.card)));
      return used.length + responded.length > 0;
    },
    async content(event, trigger, player) {
      const collectCards = () => {
        const list = [];
        player.getHistory("useCard", (evt) => evt.card && ["basic", "trick"].includes(get.type(evt.card))).forEach((evt) => {
          list.push({ name: get.name(evt.card), nature: get.nature(evt.card) });
        });
        player.getHistory("respond", (evt) => evt.card && ["basic", "trick"].includes(get.type(evt.card))).forEach((evt) => {
          list.push({ name: get.name(evt.card), nature: get.nature(evt.card) });
        });
        return list;
      };

      const canUseNow = (c) => {
        const cardData = { name: c.name, isCard: true };
        if (c.nature) cardData.nature = c.nature;
        // 闪、无懈不能主动使用
        if (c.name === "shan" || c.name === "wuxie") return false;
        if (c.name === "tao") return player.hp < player.maxHp;
        if (c.name === "jiu") {
          return !player.getHistory("useCard", (evt) => evt.card.name === "jiu").length;
        }
        const info = get.info(cardData);
        if (info && (info.notarget || info.selectTarget === 0)) return true;
        return game.hasPlayer((cur) => cur !== player && player.canUse(cardData, cur, false));
      };

      const initialList = collectCards();
      if (!initialList.length) return;
      const X = initialList.length;

      const uniqueList = [];
      const seen = new Set();
      for (const c of initialList) {
        const key = c.name + "|" + (c.nature || "");
        if (!seen.has(key)) {
          seen.add(key);
          uniqueList.push(c);
        }
      }

      const option1Available = uniqueList.some(canUseNow);

      // 选项一不可用 → 直接摸牌
      if (!option1Available) {
        await player.draw(X);
        return;
      }

      const choice = await player
        .chooseControl(["选项一", "选项二"])
        .set("prompt", get.prompt("zxin_zhiyi"))
        .set("choiceList", [
          "视为使用一张本回合你使用或打出过的基本牌或普通锦囊牌（无距离限制），若此牌造成了伤害，你执行另一项",
          `摸${X}张牌`,
        ])
        .set("ai", () => {
          if (player.hp < player.maxHp && uniqueList.some((c) => c.name === "tao")) return "选项一";
          if (uniqueList.some((c) => c.name === "sha" && canUseNow(c))) return "选项一";
          if (uniqueList.some((c) => c.name === "juedou" && canUseNow(c))) return "选项一";
          if (uniqueList.some((c) => c.name === "guohe" && canUseNow(c))) return "选项一";
          return "选项二";
        })
        .forResult();

      if (choice.control === "选项一") {
        const usableList = uniqueList.filter(canUseNow);
        let chosen;
        if (usableList.length === 1) {
          chosen = usableList[0];
        } else {
          const entries = usableList.map((c) => {
            const arr = [get.type(c.name), "", c.name];
            if (c.nature) arr.push(c.nature);
            return arr;
          });

          const result = await player
            .chooseButton([
              "选择一张基本牌或普通锦囊牌视为使用",
              [entries, "vcard"],
            ], true)
            .forResult();
          if (!result?.bool || !result.links?.length) return;
          chosen = { name: result.links[0][2], nature: result.links[0][3] };
        }

        const damageBefore = player.getHistory("sourceDamage").length;

        const cardData = { name: chosen.name, isCard: true };
        if (chosen.nature) cardData.nature = chosen.nature;

        await player.chooseUseTarget(
          { ...cardData, nodistance: true },
          `执义：视为使用【${get.translation(chosen.name)}】`,
          false,
          true
        );

        const damageAfter = player.getHistory("sourceDamage").length;
        if (damageAfter > damageBefore) {
          const currentX = collectCards().length;
          await player.draw(currentX);
        }
      } else {
        await player.draw(X);
      }
    },
    "skill_id": "zxin_zhiyi",
    "_priority": 0,
  },
  "zxin_tuifeng": {
    audio: "tuifeng",
    trigger: {
      player: ["phaseBegin", "damageEnd"],
    },
    frequent: true,
    filter(event, player) {
      if (event.name === "damage") return event.num > 0;
      return true;
    },
    async content(event, trigger, player) {
      const card = get.cards(1)[0];
      const next = player.addToExpansion(card, "gain2");
      next.gaintag.add("zxin_tuifeng");
      await next;
      if (trigger.name === "damage" && trigger.cards && trigger.cards.length) {
        await player.gain(trigger.cards, "gain2");
      }
    },
    intro: {
      content: "expansion",
      markcount: "expansion",
    },
    onremove(player) {
      const cards = player.getExpansions("zxin_tuifeng");
      if (cards.length) {
        player.loseToDiscardpile(cards);
      }
    },
    group: ["zxin_tuifeng_zhunbei", "zxin_tuifeng_sha"],
    subSkill: {
      zhunbei: {
        audio: "tuifeng",
        "skill_id": "zxin_tuifeng_zhunbei",
        sub: true,
        sourceSkill: "zxin_tuifeng",
        trigger: {
          player: "phaseZhunbeiBegin",
        },
        firstDo: true,
        filter(event, player) {
          return player.getExpansions("zxin_tuifeng").length > 0;
        },
        forced: true,
        async content(event, trigger, player) {
          const fengCards = player.getExpansions("zxin_tuifeng");
          let chosen;
          if (fengCards.length === 1) {
            chosen = fengCards.slice();
          } else {
            const result = await player
              .chooseCardButton({
                cards: fengCards,
                prompt: "推锋：移去至少1张“锋”，摸两倍数量的牌",
                select: [1, fengCards.length],
                forced: true,
                ai: () => 1,
              })
              .forResult();
            if (!result.bool || !result.links?.length) return;
            chosen = result.links;
          }

          const num = chosen.length;

          await player.loseToDiscardpile(chosen);
          await player.recover();
          await player.draw(num * 2);
          player.storage.zxin_tuifeng_sha = num;
          player.addTip("zxin_tuifeng", "推锋 出杀次数+" + num, "phaseEnd");
        },
      },
      sha: {
        "skill_id": "zxin_tuifeng_sha",
        sub: true,
        sourceSkill: "zxin_tuifeng",
        charlotte: true,
        onremove: true,
        mod: {
          cardUsable(card, player, num) {
            if (card.name === "sha") {
              return num + (player.storage.zxin_tuifeng_sha || 0);
            }
          },
        },
        "_priority": 0,
      },
    },
  },
  "zxin_luochong": {
    audio: "dcluochong",
    trigger: {
      global: "roundStart",
    },
    filter(event, player) {
      return game.hasPlayer((current) => current.countDiscardableCards(player, "hej") > 0);
    },
    direct: true,
    async content(event, trigger, player) {
      if (_status.connectMode) {
        game.broadcastAll(() => {
          _status.noclearcountdown = true;
        });
      }
      const lose_list = [];
      let num = 4 - player.countMark("zxin_luochong");
      let log = false;
      while (num > 0) {
        const result = await player.chooseTarget(get.prompt("zxin_luochong"), `弃置任意名角色区域内的累计至多${num}张牌`, (card, player2, target) => {
          return target.hasCard((card2) => {
            return lib.filter.canBeDiscarded(card2, player2, target, "zxin_luochong");
          }, "hej");
        }).set("ai", (target) => {
          const player2 = _status.event.player;
          const discarded = _status.event.lose_list.find((item) => item[0] === target);
          if (discarded) {
            const num2 = discarded[1].length;
            if (num2 >= 2 && player2.hp + player2.hujia > 2) return 0;
          }
          if (target === player2) {
            if (ui.cardPile.childNodes.length > 80 && player2.hasCard((card) => get.value(card) < 8)) {
              const hasHighThreat = game.hasPlayer((p) =>
                p !== player2 && get.attitude(player2, p) < 0 && get.threaten(p) >= 2.5
              );
              return hasHighThreat ? 3 : 10;
            }
            return 0;
          }

          const eff = get.effect(target, { name: "guohe_copy2" }, player2, player2);
          return eff + get.threaten(target);
        }).set("lose_list", lose_list).forResult();
        if (result.bool) {
          if (!log) {
            player.logSkill("zxin_luochong");
            log = true;
          }
          const target = result.targets[0];
          const { cards: cards2 } = await player.choosePlayerCard(target, true, "hej", [1, num], `选择弃置${get.translation(target)}区域内的牌`, "allowChooseAll").set("filterButton", (button) => {
            const card = button.link;
            const target2 = _status.event.target;
            const player2 = get.player();
            return lib.filter.canBeDiscarded(card, player2, target2, "zxin_luochong");
          }).set("lose_list", lose_list).set("ai", (button) => {
            if (ui.selected.buttons.length > 0) {
              return false;
            }
            const val = get.buttonValue(button);
            if (get.attitude(_status.event.player, _status.event.target) > 0) {
              return -val;
            }
            return val;
          }).forResult();
          num -= cards2.length;
          const index = lose_list.find((item) => item[0] === target);
          if (!index) {
            lose_list.push([target, cards2]);
          } else {
            index[1].addArray(cards2);
          }
          await target.modedDiscard(cards2, player);
        } else {
          break;
        }
      }
      if (_status.connectMode) {
        game.broadcastAll(() => {
          delete _status.noclearcountdown;
          game.stopCountChoose();
        });
      }

      const over = lose_list.find((i) => i[1].length > 2);
      if (over) {
        const choice = await player
          .chooseControl(["选项一", "选项二"])
          .set("prompt", "落宠：请选择一项")
          .set("choiceList", [
            "失去1点体力",
            "此技能可弃置牌数-1",
          ])
          .set("ai", () => {
            if (player.hp <= 2) return "选项二";
            return "选项一";
          })
          .forResult();
        if (choice.control === "选项一") {
          await player.loseHp(1);
        } else {
          game.log(player, "可弃置牌数", "#g-1");
          player.addMark("zxin_luochong", 1, false);
        }
      }
    },
    onremove: true,
    ai: {
      threaten: 2.5,
      effect: {
        target(card, player, target, current) {
          if (get.type(card) === "delay" && current < 0) {
            const current2 = _status.currentPhase;
            if (current2 && current2.getSeatNum() > target.getSeatNum()) {
              return 0.1;
            }
          }
        },
      },
    },
    "skill_id": "zxin_luochong",
    "_priority": 0,
  },
  "zxin_aichen": {
    audio: "dcaichen",
    init(player) {
      game.addGlobalSkill("zxin_aichen_hit");
    },
    onremove(player) {
      if (!game.hasPlayer((current) => current.hasSkill("zxin_aichen", null, null, false), true)) {
        game.removeGlobalSkill("zxin_aichen_hit");
      }
    },
    trigger: {
      player: "phaseDiscardBefore",
      global: "loseAfter",
      target: "useCardToTargeted",
    },
    filter(event, player, name) {
      if (event.name === "phaseDiscard") {
        return ui.cardPile.childNodes.length >= 40;   // ★ > 40 改为 >= 40
      }
      if (name === "useCardToTargeted") {
        return ui.cardPile.childNodes.length < 40 && get.suit(event.card) === "spade";
      }
      if (event.type !== "discard") return false;

      // 找到这次弃置事件
      const discardEvt = event.getParent("discard", true, true);
      if (!discardEvt) return false;

      // 弃置的直接父级必须是落宠
      const parent = discardEvt.parent;
      if (!parent || parent.name !== "zxin_luochong") return false;
      if (parent.player !== player) return false;

      return ui.cardPile.childNodes.length > 80;
    },
    forced: true,
    async content(event, trigger, player) {
      if (trigger.name.indexOf("lose") === 0) {
        const lost = trigger.getl(trigger.player)?.cards?.length || 0;
        if (lost > 0) await player.draw(lost);
      } else if (trigger.name === "phaseDiscard") {
        trigger.cancel();
        game.log(player, "跳过了弃牌阶段");
      } else {
        trigger.directHit.add(player);
        game.log(player, "不可响应", trigger.card);
      }
    },
    group: "zxin_aichen_club",
    subSkill: {
      hit: {
        trigger: {
          player: "dieAfter",
        },
        filter(event, player) {
          return !game.hasPlayer((current) => current.hasSkill("zxin_aichen", null, null, false), true);
        },
        silent: true,
        forceDie: true,
        async content(event, trigger, player) {
          game.removeGlobalSkill("zxin_aichen_hit");
        },
        ai: {
          "directHit_ai": true,
          skillTagFilter(player, tag, arg) {
            return arg && arg.card && arg.target && arg.target.hasSkill("zxin_aichen") && ui.cardPile.childNodes.length < 40 && get.suit(arg.card) === "spade";
          },
        },
        "skill_id": "zxin_aichen_hit",
        sub: true,
        sourceSkill: "zxin_aichen",
        forced: true,
        popup: false,
        "_priority": 1,
      },
      club: {
        sub: true,
        sourceSkill: "zxin_aichen",
        charlotte: true,
        forced: true,
        popup: false,
        silent: true,
        mod: {
          cardUsable(card, player, num) {
            if (ui.cardPile.childNodes.length >= 40 && get.suit(card, player) === "club") {
              return Infinity;
            }
          },
        },
        trigger: {
          player: "useCard",
        },
        filter(event, player) {
          if (ui.cardPile.childNodes.length < 40) return false;
          return get.suit(event.card, player) === "club";
        },
        async content(event, trigger, player) {
          trigger.directHit.addArray(trigger.targets);
          if (trigger.addCount !== false) {
            trigger.addCount = false;
            const stat = player.getStat().card;
            const name = trigger.card.name;
            if (typeof stat[name] === "number") {
              stat[name]--;
            }
          }
        },
      }
    }
  },
  "zxin_shelie": {
    audio: "shelie",
    "audioname2": {
      "sp_shen_lvmeng1": ["ext:界钟会/audio/skill/zxin_shelie1", "ext:界钟会/audio/skill/zxin_shelie2"],
    },
    trigger: {
      player: "phaseDrawBegin",
    },
    frequent: true,
    async content(event, trigger, player) {
      const cards = get.cards(5);
      await player.showCards(cards, `${get.translation(player)}发动了【涉猎】`, true).set("clearArena", false);
      const list = cards.map(card => get.suit(card)).unique();
      const result = await player
        .chooseCardButton(
          "涉猎：选择花色各不相同的牌各一张获得",
          cards,
          list.length,
          true
        )
        .set("filterButton", function (button) {
          if (get.suit(button.link) === "none") return false;
          for (let i = 0; i < ui.selected.buttons.length; i++) {
            if (get.suit(ui.selected.buttons[i].link) === get.suit(button.link)) {
              return false;
            }
          }
          return true;
        })
        .set("ai", function (button) {
          return get.value(button.link, _status.event.player);
        })
        .forResult();
      game.broadcastAll(ui.clear);
      if (result?.links?.length) {
        await player.gain(result.links, "gain2");
        const left = cards.filter(c => !result.links.includes(c));
        if (left.length) {
          await game.cardsDiscard(left);
        }
      } else {
        // 如果没有选中（虽然强制，但防个万一），全部弃置
        if (cards.length) {
          await game.cardsDiscard(cards);
        }
      }
      if (!player.storage.zxin_shelie_inExtra) {
        player.storage.zxin_shelie_suits = [];
        player.addTempSkill("zxin_shelie_tip");
      }
    },
    ai: {
      order: 6,
      result: {
        player: 1,
      },
    },
    group: "zxin_shelie_end",
    subSkill: {
      tip: {
        skill_id: "zxin_shelie_tip",
        sub: true,
        sourceSkill: "zxin_shelie",
        charlotte: true,
        forced: true,
        popup: false,
        silent: true,
        trigger: {
          player: ["useCard", "loseAfter"],
        },
        async content(event, trigger, player) {
          const suits = player.storage.zxin_shelie_suits;
          if (!Array.isArray(suits)) return;
          if (trigger.name === "useCard") {
            const suit = get.suit(trigger.card, player);
            if (suit && suit !== "none" && !suits.includes(suit)) {
              suits.push(suit);
            }
          } else if (trigger.type === "discard") {
            for (const card of trigger.cards2 || []) {
              const suit = get.suit(card, player);
              if (suit && suit !== "none" && !suits.includes(suit)) {
                suits.push(suit);
              }
            }
          }
          const order = ["heart", "diamond", "spade", "club"];
          const str = order
            .filter(suit => suits.includes(suit))
            .map(suit => get.translation(suit))
            .join("");

          if (str) {
            player.addTip("zxin_shelie", `涉猎${str}`);
          }
        },
        onremove(player) {
          player.removeTip("zxin_shelie");
          delete player.storage.zxin_shelie_suits;
        },
      },
      end: {
        skill_id: "zxin_shelie_end",
        sub: true,
        sourceSkill: "zxin_shelie",
        charlotte: true,
        trigger: {
          player: "phaseEnd",
        },
        filter(event, player) {
          const suits = player.storage.zxin_shelie_suits;
          return Array.isArray(suits) && suits.length >= 4;
        },
        async content(event, trigger, player) {
          player.removeSkill("zxin_shelie_tip")
          const result = await player
            .chooseControl(["摸牌阶段", "出牌阶段"])
            .set("prompt", "涉猎：请选择执行一个阶段")
            .set("ai", () => player.countCards("h") <= 2 ? "摸牌阶段" : "出牌阶段")
            .forResult();

          if (result.control === "摸牌阶段") {
            player.storage.zxin_shelie_inExtra = true;
            const next = game.createEvent("phaseDraw");
            next.player = player;
            next.num = 2;
            next.setContent("phaseDraw");
            await next;
            delete player.storage.zxin_shelie_inExtra;
          } else {
            const next = game.createEvent("phaseUse");
            next.player = player;
            next.setContent("phaseUse");
            await next;
          }
        },
      },
    },
    "skill_id": "zxin_shelie",
    "_priority": 0,
  },
  "zxin_gongxin": {
    audio: "gongxin",
    "audioname2": {
      "sp_shen_lvmeng1": ["ext:界钟会/audio/skill/zxin_gongxin1", "ext:界钟会/audio/skill/zxin_gongxin2"],
    },
    enable: "phaseUse",
    usable: 1,
    filterTarget(card, player, target) {
      return target != player && target.countCards("h") > 0;
    },
    async content(event, trigger, player) {
      const { target } = event;
      const handCards = target.getCards("h");

      const result = await player
        .chooseToMove_new("攻心")
        .set("list", [
          [get.translation(target) + "的手牌", handCards],
          [["弃置"], ["获得红桃"], ["置于牌堆顶"]]
        ])
        .set("filterOk", (moved) => {
          const total = moved[1].length + moved[2].length + moved[3].length;
          return total === 1;
        })
        .set("filterMove", (from, to, moved) => {
          const card = from.link || from;
          const isHeart = get.suit(card) === "heart";

          // 1. 拖拽到区域
          if (typeof to === "number") {
            // 绝对防御：拖进获得区(2)的，必须是红桃
            if (to === 2 && !isHeart) return false;
            let currentZone = -1;
            for (let i = 0; i < moved.length; i++) {
              if (moved[i].includes(card)) {
                currentZone = i;
                break;
              }
            }
            if (currentZone > 0) return true;
            const total = moved[1].length + moved[2].length + moved[3].length;
            if (total >= 1 && to >= 1) return false;
            return true;
          }
          if (to) {
            const targetCard = to.link || to;
            const targetIsHeart = get.suit(targetCard) === "heart";
            let cZone = -1, tZone = -1;
            for (let i = 0; i < moved.length; i++) {
              if (moved[i].includes(card)) cZone = i;
              if (moved[i].includes(targetCard)) tZone = i;
            }
            if (cZone === 2 && !isHeart) return false;
            if (tZone === 2 && !targetIsHeart) return false;
            if (tZone === 2 && !isHeart) return false;
            if (cZone === 2 && !targetIsHeart) return false;

            return true;
          }

          return true;
        })
        .set("processAI", (list) => {
          const cards = list[0][1];
          const att = get.attitude(player, target);
          if (att > 0) return false;

          const sorted = cards.slice().sort((a, b) => get.value(b, target) - get.value(a, target));
          const heart = sorted.find(c => get.suit(c) === "heart");

          if (heart) {
            // 拿红桃收益高就获得，否则弃置
            const effGain = get.effect(player, { name: "draw" }, player, player);
            const effDiscard = get.effect(target, { name: "guohe_copy2" }, player, player);
            if (effGain > effDiscard) {
              return [cards.slice().remove(heart), [], [heart], []];
            }
            return [cards.slice().remove(heart), [heart], [], []];
          }
          // 没红桃，弃最高价值的
          const top = sorted[0];
          return [cards.slice().remove(top), [top], [], []];
        })
        .forResult();

      if (!result.bool) return;

      if (result.moved[1].length) {
        await target.discard(result.moved[1]);
      } else if (result.moved[2].length) {
        await player.gain(result.moved[2], target, "give");
      } else if (result.moved[3].length) {
        await player.showCards(result.moved[3], get.translation(player) + "对" + get.translation(target) + "发动了【攻心】");
        await target.lose(result.moved[3], ui.cardPile, "visible", "insert");
      }
    },
    ai: {
      threaten: 1.5,
      result: {
        target(player, target) {
          return -target.countCards("h");
        },
      },
      order: 10,
      expose: 0.4,
    },
    "skill_id": "zxin_gongxin",
    "_priority": 0,
  },
  "zxin_shameng": {
    enable: "phaseUse",
    audio: "shameng",
    usable: 1,
    position: "he",
    selectCard: 2,
    complexCard: true,
    filterCard(card, player) {
      if (get.color(card) === "none") return false;
      const selected = ui.selected.cards;
      if (!selected.length) return true;
      return get.color(selected[0]) === get.color(card);
    },
    selectTarget: 1,
    filterTarget(card, player, target) {
      return target !== player;
    },
    async content(event, trigger, player) {
      const target = event.targets[0];

      // 4. 原有发牌逻辑
      const drawTarget = target.draw(2);
      drawTarget.gaintag.add("zxin_shameng");
      await drawTarget;

      const drawSelf = player.draw(3);
      drawSelf.gaintag.add("zxin_shameng");
      await drawSelf;
    },

    global: "zxin_shameng_tag",
    subSkill: {
      tag: {
        charlotte: true,
        silent: true,
        popup: false,
        forced: true,
        mod: {
          ignoredHandcard(card) {
            if (card.hasGaintag("zxin_shameng")) return true;
          },
          cardDiscardable(card, player, name) {
            if (name === "phaseDiscard" && card.hasGaintag("zxin_shameng")) {
              return false;
            }
          },
        },
      }
    },
    ai: {
      order: 8,
      result: {
        target(player, target) {
          return get.attitude(player, target) > 0 ? 1 : -1;
        },
      },
    },
  },
  "sp_xshanjia": {
    enable: "phaseUse",
    usable: 1,
    audio: "shanjia",
    "audioname2": {
      "sp_caochun1": ["ext:界钟会/audio/skill/sp_shanjia1", "ext:界钟会/audio/skill/sp_shanjia2"]
    },
    async content(event, trigger, player) {
      let lostEquip = 0;
      player.getAllHistory("lose").forEach(evt => {
        if (evt.cards2) {
          lostEquip += evt.cards2.filter(c => get.type(c) === "equip").length;
        }
      });
      const discardNum = 3 - Math.min(lostEquip, 3);
      const next = player.draw(player.maxHp);
      next.gaintag.add("sp_xshanjia");
      await next;
      let hasBasic = false, hasTrick = false, hasEquip = false;

      if (discardNum > 0) {
        const result = await player.chooseToDiscard("he", true, discardNum).set("ai", card => {
          if (get.position(card) === "e") return 10;
          if (card.name === "tao") return -10;
          if (card.name === "wuxie") return -8;
          return 6 - get.value(card);
        }).forResult();

        for (const card of (result.cards || [])) {
          const type = get.type2(card, player);
          if (type === "basic") hasBasic = true;
          if (type === "trick") hasTrick = true;
          if (type === "equip") hasEquip = true;
        }
      }
      if (!hasBasic) {
        const vcard = { name: "sha", isCard: true, storage: { sp_xshanjia: true } };
        if (game.hasPlayer(t => player.canUse(vcard, t, false))) {
          await player.chooseUseTarget(vcard, "是否视为使用一张无距离限制且不计入次数的普通【杀】？", false, false);
        }
      }
      if (!hasTrick) {
        player.addTempSkill("sp_xshanjia_nodis", { player: "phaseUseEnd" });
        player.addTip("sp_xshanjia_nondis", `无距离限制`);
      }
      if (!hasEquip) {
        player.addTempSkill("sp_xshanjia_sha", { player: "phaseUseEnd" });
      }
    },
    mod: {
      ignoredHandcard(card, player) {
        if (card.hasGaintag("sp_xshanjia")) return true;
      }
    },
    ai: {
      threaten: 3,
      order: 9,
      result: { player: 1 },
    },
    group: ["sp_xshanjia_tip", "sp_xshanjia_clear", "sp_xshanjia_use"],
    subSkill: {
      tip: {
        charlotte: true,
        forced: true,
        popup: false,
        trigger: { player: "loseAfter" },
        init(player) {
          player.addTip("sp_xshanjia", "缮甲3");
        },
        onremove(player) {
          player.removeTip("sp_xshanjia");
        },
        filter(event) {
          return event.cards2 && event.cards2.some(c => get.type(c) === "equip");
        },
        async content(event, trigger, player) {
          // 失去装备后重新计算并刷新提示
          let lostEquip = 0;
          player.getAllHistory("lose").forEach(evt => {
            if (evt.cards2) {
              lostEquip += evt.cards2.filter(c => get.type(c) === "equip").length;
            }
          });
          const left = 3 - Math.min(lostEquip, 3);
          if (left > 0) {
            player.addTip("sp_xshanjia", `缮甲${left}`);
          } else {
            player.removeTip("sp_xshanjia");
          }
        }
      },
      clear: {
        charlotte: true,
        forced: true,
        popup: false,
        trigger: {
          player: "phaseAfter"
        },
        async content(event, trigger, player) {
          player.removeGaintag("sp_xshanjia");
        },
        onremove(player) {
          player.removeGaintag("sp_xshanjia");
        }
      },
      nodis: {
        charlotte: true,
        forced: true,
        popup: false,
        mod: {
          targetInRange: () => true,
        },
        onremove(player) {
          player.removeTip("sp_xshanjia_nondis", `缮甲：无距离限制`);
        },
      },
      sha: {
        charlotte: true,
        forced: true,
        popup: false,
        mod: {
          cardUsable(card, player, num) {
            if (card.name === "sha") return num + 1;
          }
        }
      },
      use: {
        trigger: {
          player: "useCard"
        },
        audio: "shanjia",
        "audioname2": {
          "sp_caochun1": ["ext:界钟会/audio/skill/sp_shanjia1", "ext:界钟会/audio/skill/sp_shanjia2"]
        },
        forced: true,
        firstDo: true,
        filter(event) {
          return event.card.name === "sha" && event.card.storage?.sp_xshanjia;
        },
        async content(event, trigger, player) {
          trigger.directHit.addArray(trigger.targets);
        },
        ai: {
          directHit_ai: true,
          skillTagFilter(player, tag, arg) {
            if (arg && arg.card && arg.card.storage?.sp_xshanjia) return true;
          }
        }
      }
    },
    skill_id: "sp_xshanjia",
    _priority: 0,
  },
  "zxin_jiqiao": {
    audio: "jiqiao",
    enable: "phaseUse",
    usable: 1,
    filterCard: true,
    position: "he",
    selectCard: [1, Infinity],
    discard: true,
    filter(event, player) {
      return player.countCards("he") > 0;
    },
    async content(event, trigger, player) {
      const x = event.cards.length;
      const num = x * 2;
      if (!num) return;
      const shownCards = get.cards(num);
      await game.cardsGotoOrdering(shownCards);
      await player.showCards(shownCards, "机巧");
      const gainCards = shownCards.filter(c => get.type2(c) === "trick");
      if (gainCards.length < player.maxHp) {
        const basicCards = shownCards.filter(c => get.type(c) === "basic");
        gainCards.addArray(basicCards);
      }
      const uniqueGainCards = gainCards.unique();
      if (uniqueGainCards.length > 0) {
        const next = player.gain(uniqueGainCards, "draw");
        next.gaintag.add("zxin_jiqiao");
        await next;
      }
    },
    mod: {
      ignoredHandcard(card, player) {
        if (card.hasGaintag("zxin_jiqiao")) {
          return true;
        }
      },
      cardDiscardable(card, player, name) {
        if (name === "phaseDiscard" && card.hasGaintag("zxin_jiqiao")) {
          return false;
        }
      },
    },
    ai: {
      order: 6,
      result: {
        player(player) {
          // 只要手里有非保命牌，AI 就愿意发动
          const badCards = player.getCards("he", c => !["tao", "wuxie", "shan"].includes(c.name));
          return badCards.length > 0 ? 1 : 0;
        }
      },
      threaten: 1.5
    },
    check(card) {
      const player = get.player();
      // 1. 绝对不丢的保命牌
      if (["tao", "wuxie", "shan"].includes(card.name)) return -999;
      // 2. 获取手里所有的“非保命牌”并按价值从低到高排序
      const badCards = player.getCards("he", c => !["tao", "wuxie", "shan"].includes(c.name));
      badCards.sort((a, b) => get.value(a) - get.value(b));
      // 3. 找到当前评估的这张牌，在废牌里排第几（0代表最烂的）
      const index = badCards.indexOf(card);
      // 4. 🌟 核心控制：最多只允许弃置 3 到 4 张！
      let limit = 3;
      // 如果 AI 血量健康（>=4血），可以考虑弃4张；否则弃3张保平安。
      if (player.hp >= 4) {
        limit = 4;
      }// 5. 卡位判定
      if (index !== -1 && index < limit) {
        if (get.type(card) === "equip") return 20 - index; // 装备优先烧（配合玲珑）
        return 10 - get.value(card) - index; // 其他烂牌
      }
      return -999;
    },
    group: "zxin_jiqiao_clear",
    subSkill: {
      clear: {
        charlotte: true,
        forced: true,
        popup: false,
        trigger: {
          player: "phaseAfter"
        },
        async content(event, trigger, player) {
          player.removeGaintag("zxin_jiqiao");
        }
      },
    },
    "skill_id": "zxin_jiqiao",
    "_priority": 0,
  },
  "zxin_linglong": {
    audio: "linglong",
    locked: true,
    forced: true,
    popup: false,
    derivation: ["reqicai", "rejizhi"],
    trigger: {
      player: ["loseAfter", "disableEquipAfter", "enableEquipAfter"],
      global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter", "phaseBefore"],
    },
    filter(event, player) {
      let skills = player.additionalSkills["zxin_linglong"];
      return (skills && skills.length > 0) !== player.hasEmptySlot(5);
    },
    async content(event, trigger, player) {
      player.removeAdditionalSkill("zxin_linglong");
      if (player.hasEmptySlot(5)) {
        player.addAdditionalSkill("zxin_linglong", ["reqicai", "rejizhi"]);
      }
    },
    mark: true,
    marktext: "玲",
    intro: {
      name: "玲珑",
      content: function (storage, player) {
        let lines = [];
        // 1. 第5栏（奇才、集智绑定）
        if (player.hasEmptySlot(5)) {
          lines.push("奇才、集智");
        }
        // 2. 第2栏（八卦阵）
        if (player.getEquips(2).length === 0) {
          lines.push("视为装备【八卦阵】");
        }
        // 3. 第1栏（攻击范围、杀次数）
        if (player.hasEmptySlot(1)) {
          lines.push("攻击范围+1、出杀次数上限+1");
        }
        // 4. 第3、4栏（手牌上限）
        if (player.hasEmptySlot(3) && player.hasEmptySlot(4)) {
          lines.push("手牌上限等于体力上限");
        }
        // 5. 无装备（强命与加伤）
        if (player.countCards("e") === 0) {
          lines.push("杀与普通锦囊不可响应，普通锦囊伤害+1");
        }
        return "当前效果：" + lines.join("、");
      },
    },
    init(player, skill) {
      player.addExtraEquip(skill, "bagua", true, function (p) {
        if (!lib.card.bagua) return false;
        return p.getEquips(2).length === 0;
      });
    },
    onremove(player, skill) {
      player.removeExtraEquip(skill);
    },
    ai: {
      effect: {
        player_use(card, player, target) {
          if (get.type(card) === "equip") {
            return "zeroplayer";
          }
        }
      },
      threaten: 2.5,
      skillTagFilter(player, tag) { return true; }
    },
    mod: {
      attackRange(player, num) {
        if (player.hasEmptySlot(1)) {
          return num + 1;
        }
      },
      cardUsable(card, player, num) {
        if (card.name === "sha" && player.hasEmptySlot(1)) {
          return num + 1;
        }
      },
      maxHandcard(player, num) {
        if (player.hasEmptySlot(3) && player.hasEmptySlot(4)) {
          return player.maxHp;
        }
      },
      aiOrder(player, card, num) {
        if (get.type(card) === "equip") {
          return 0;
        }
      },
    },
    group: ["zxin_linglong_dit", "zxin_linglong_bagua"],
    subSkill: {
      bagua: {
        audio: "linglong",
        "audioname2": {
          "re_jsp_huangyueying": "relinglong",
        },
        inherit: "bagua_skill",
        sourceSkill: "zxin_linglong",
        filter(event2, player2) {
          if (!lib.skill.bagua_skill.filter(event2, player2)) {
            return false;
          }
          if (!player2.hasEmptySlot(2)) {
            return false;
          }
          return true;
        },
        ai: {
          respondShan: true,
          freeShan: true,
          skillTagFilter(player2, tag, arg) {
            if (tag !== "respondShan" && tag !== "freeShan") {
              return;
            }
            if (!player2.hasEmptySlot(2) || player2.hasSkillTag("unequip2")) {
              return false;
            }
            if (!arg || !arg.player) {
              return true;
            }
            if (arg.player.hasSkillTag("unequip", false, {
              target: player2
            })) {
              return false;
            }
            return true;
          },
          effect: {
            target(card2, player2, target2) {
              if (player2 == target2 && get.subtype(card2) == "equip2") {
                if (get.equipValue(card2) <= 7.5) {
                  return 0;
                }
              }
              if (target2.getEquip(2)) {
                return;
              }
              return lib.skill.bagua_skill.ai.effect.target.apply(this, arguments);
            },
          },
        },
        "skill_id": "linglong_bagua",
        equipSkill: true,
        trigger: {
          player: ["chooseToRespondBegin", "chooseToUseBegin"],
        },
        check(event, player) {
          if (!event) {
            return true;
          }
          if (event.ai) {
            const ai2 = event.ai;
            const tmp = _status.event;
            _status.event = event;
            const result = ai2({ name: "shan" }, _status.event.player, event);
            _status.event = tmp;
            return result > 0;
          }
          const type2 = event.name === "chooseToRespond" ? "respond" : "use";
          const evt = event.getParent();
          if (player.hasSkillTag("noShan", null, type2)) {
            return false;
          }
          if (!evt || !evt.card || !evt.player || player.hasSkillTag("useShan", null, type2)) {
            return true;
          }
          if (evt.card && evt.player && player.isLinked() && game.hasNature(evt.card) && get.attitude(player, evt.player._trueMe || evt.player) > 0) {
            return false;
          }
          return true;
        },
        async content(event, trigger, player) {
          trigger.bagua_skill = true;
          const judgeEvent = player.judge("bagua", (card) => get.color(card) === "red" ? 1.5 : -0.5);
          judgeEvent.judge2 = (result2) => result2.bool;
          const result = await judgeEvent.forResult();
          if (result.judge > 0) {
            trigger.untrigger();
            trigger.set("responded", true);
            trigger.result = { bool: true, card: { name: "shan", isCard: true } };
          }
        },
        "_priority": -25,
      },
      dit: {
        forced: true,
        charlotte: true,
        lastDo: true,
        audio: "linglong",
        trigger: {
          player: "useCard",
        },
        filter(event, player) {
          if (player.countCards("e") > 0) return false;
          if (event.card.name === "sha" || get.type(event.card) === "trick") return true;
        },
        async content(event, trigger, player) {
          trigger.directHit.addArray(game.players.filter(target => target !== player));
          if (get.type(trigger.card) === "trick") {
            trigger.baseDamage++;
          };
        },
        "skill_id": "zxin_linglong_dit",
        sub: true,
        sourceSkill: "zxin_linglong",
        "_priority": 0,
      },
    },
    "skill_id": "zxin_linglong",
  },
    "re_zxin_liegong": {
        group: ["re_zxin_liegong_after"],
        audio: "ext:界钟会/audio/skill:2",
        mod: {
            aiOrder(player, card, num) {
                if (num > 0 && card.name === "sha") {
                    return num + 6;
                }
            },
            targetInRange(card, player, target) {
                if (card.name == "sha" && typeof get.number(card) == "number") {
                    if (get.distance(player, target) <= get.number(card)) {
                        return true;
                    }
                }
            },
        },
        trigger: { player: "useCardToTargeted" },
        filter(event, player) {
            if (event.card.name != "sha") {
                return false;
            }
            return (
                event.target.countCards("h") <= player.countCards("h") ||
                event.target.hp >= player.hp
            );
        },
        check(event, player) {
            return get.attitude(player, event.target) <= 0;
        },
        logTarget: "target",
        async content(event, trigger, player) {
            const target = trigger.target;
            const useCardEvent = trigger.getParent("useCard");
            const cond1 = target.countCards("h") <= player.countCards("h");
            const cond2 = target.hp >= player.hp;

            if (cond1) {
                if (useCardEvent) {
                    if (!useCardEvent.directHit) useCardEvent.directHit = [];
                    useCardEvent.directHit.add(target);
                }
                game.log(target, "不能响应", trigger.card);
            }

            if (cond2) {
                if (useCardEvent) {
                    useCardEvent.customArgs = useCardEvent.customArgs || {};
                    const map = useCardEvent.customArgs;
                    map[target.playerid] = map[target.playerid] || {};
                    if (typeof map[target.playerid].extraDamage != "number") {
                        map[target.playerid].extraDamage = 0;
                    }
                    map[target.playerid].extraDamage++;
                }
                game.log(trigger.card, "伤害+1");
            }

            // 乘势：两项条件均满足时，你摸一张牌，且此【杀】结算结束后你弃置目标一张牌
            if (cond1 && cond2) {
                player.popup("乘势");
                await player.draw(1);
                if (useCardEvent) {
                    useCardEvent._re_zxin_liegong_chengshi ??= [];
                    useCardEvent._re_zxin_liegong_chengshi.push(target);
                }
            }
        },
        ai: {
            threaten: 1.6,
            "directHit_ai": true,
        },
        subSkill: {
            after: {
                charlotte: true,
                forced: true,
                popup: false,
                trigger: { player: "useCardAfter" },
                filter(event) {
                    return Array.isArray(event._re_zxin_liegong_chengshi) && event._re_zxin_liegong_chengshi.length > 0;
                },
                async content(event, trigger, player) {
                    const targets = trigger._re_zxin_liegong_chengshi || [];
                    delete trigger._re_zxin_liegong_chengshi;
                    for (const target of targets) {
                        if (player.isIn() && target && target.isIn() && target.countDiscardableCards(player, "he") > 0) {
                            await player.discardPlayerCard(target, "he", true);
                        }
                    }
                },
            },
        },
    },
  "zxin_tieji": {
    audio: "retieji",
    trigger: {
      player: "useCardToPlayered",
    },
    filter(event, player) {
      return event.card.name === "sha" && event.target !== player;
    },
    async cost(event, trigger, player) {
      const target = trigger.target;
      event.result = await player
        .chooseBool(get.prompt("zxin_tieji", target), "令其非锁定技失效且不能响应此【杀】，并摸牌或获得其牌，然后进行判定")
        .set("ai", function () {
          return get.attitude(player, target) < 0;
        })
        .forResult();
    },
    async content(event, trigger, player) {
      const target = trigger.target;
      const useCardEvent = trigger.getParent("useCard");

      game.log(player, "对", target, "发动了", "#g【铁骑】");
      player.line(target, "green");
      target.addTempSkill("fengyin");
      if (useCardEvent) {
        if (!useCardEvent.directHit) useCardEvent.directHit = [];
        useCardEvent.directHit.add(target);
      }
      const result = await player
        .chooseControl(["选项一", "选项二"])
        .set("prompt", "铁骑：请选择一项")
        .set("choiceList", ["摸两张牌", `获得${get.translation(target)}的一张牌`])
        .set("displayIndex", false)
        .set("ai", function () {
          if (target.countCards("he") > 0) return "选项二";
          return "选项一";
        })
        .forResult();

      if (result.control === "选项一") {
        await player.draw(2);
      } else {
        await player.gainPlayerCard(target, "he", true);
      }

      // 判定：其需弃置一张点数与花色均相同的牌，否则此杀伤害+1且不计次数
      const judge = await player.judge().forResult();
      const judgeCard = judge.card;
      const judgeNumber = get.number(judgeCard);
      const judgeSuit = get.suit(judgeCard);
      const same = (card) => get.number(card) === judgeNumber && get.suit(card) === judgeSuit;
      const canDiscard = target.getCards("he").some(same);

      if (canDiscard) {
        await target
          .chooseToDiscard("he", true, same)
          .set("prompt", `铁骑：弃置一张${get.translation(judgeSuit)}花色的${judgeNumber}点数的牌`);
      } else {
        useCardEvent.customArgs = useCardEvent.customArgs || {};
        useCardEvent.customArgs[target.playerid] = useCardEvent.customArgs[target.playerid] || {};
        const extra = useCardEvent.customArgs[target.playerid].extraDamage || 0;
        useCardEvent.customArgs[target.playerid].extraDamage = extra + 1;
        if (useCardEvent.addCount !== false) {
          useCardEvent.addCount = false;
          const stat = player.getStat().card;
          if (typeof stat.sha === "number") stat.sha--;
        }
      }
    },
    
    ai: {
      "directHit_ai": true,
      skillTagFilter(player, tag, arg) {
        return arg && arg.card && arg.card.name === "sha" && arg.target !== player;
      },
      threaten: 2.5,
    },
  },
  /*"zxin_zuilun":{
    audio: 2,
    trigger: {
        global: "phaseJieshuBegin",
    },
    filter(event, player) {
      if(event.player == player){
        return true
      }else if (player.storage.zxin_fuyin_used){
        return true
      } 
      return false
    },
    check(event, player) {
      let num = 0;
      if (player.hasHistory("lose", function(evt) {
        return evt.type == "discard";
      })) {
        num++;
      }
      if (!player.isMinHandcard()) {
        num++;
      }
      if (!player.getStat("damage")) {
        num++;
      }
      if (num == 3) {
        return player.hp >= 2;
      }
      return true;
    },
    prompt(event, player) {
      let num = 3;
      if (player.hasHistory("lose", function(evt) {
        return evt.type == "discard";
      })) {
        num--;
      }
      if (!player.isMinHandcard()) {
        num--;
      }
      if (!player.getStat("damage")) {
        num--;
      }
      return get.prompt("xinfu_zuilun") + "（可获得" + get.cnNumber(num) + "张牌）";
    },
    async content(event, trigger, player) {
      let num = 0;
      const cards2 = get.cards(3);
      await game.cardsGotoOrdering(cards2);
      if (player.hasHistory("lose", function(evt) {
        return evt.type == "discard";
      })) {
        num++;
      }
      if (!player.isMinHandcard()) {
        num++;
      }
      if (!player.getStat("damage")) {
        num++;
      }
      if (num == 0) {
        await player.gain(cards2, "draw");
        return;
      }
      let prompt = "罪论：将" + get.cnNumber(num) + "张牌置于牌堆顶";
      if (num < 3) {
        prompt += "并获得其余的牌";
      }
      const chooseToMove = player.chooseToMove(prompt, true);
      if (num < 3) {
        chooseToMove.set("list", [["牌堆顶", cards2], ["获得"]]);
        chooseToMove.set("filterMove", function(from, to, moved) {
          if (to == 1 && moved[0].length <= _status.event.num) {
            return false;
          }
          return true;
        });
        chooseToMove.set("filterOk", function(moved) {
          return moved[0].length == _status.event.num;
        });
      } else {
        chooseToMove.set("list", [["牌堆顶", cards2]]);
      }
      chooseToMove.set("num", num);
      chooseToMove.set("processAI", function(list) {
        const check = function(card) {
          const player2 = _status.event.player;
          const next = player2.next;
          const att = get.attitude(player2, next);
          const judge = next.getCards("j")[tops.length];
          if (judge) {
            return get.judge(judge)(card) * att;
          }
          return next.getUseValue(card) * att;
        };
        const cards3 = list[0][1].slice(0), tops = [];
        while (tops.length < _status.event.num) {
          list.sort(function(a, b) {
            return check(b) - check(a);
          });
          tops.push(cards3.shift());
        }
        return [tops, cards3];
      });
      let result = await chooseToMove.forResult();
      if (result.bool) {
        const list = result.moved[0];
        cards2.removeArray(list);
        await game.cardsGotoPile(list.reverse(), "insert");
      }
      game.updateRoundNumber();
      if (cards2.length) {
        await player.gain(cards2, "draw");
        return;
      }
      await player.loseHp();
     const chooseTarget = player.chooseTarget(
            "罪论：选择一名其他角色，对其使用一张【决斗】",
            true,
            function(card, player2, target) {
                return target != player2;
            }
        );
        chooseTarget.ai = function(target) {
            return -get.attitude(_status.event.player, target);
        };
        const targetResult = await chooseTarget.forResult();
        if (targetResult.bool) {
            const target = targetResult.targets[0];
            await player.useCard({ name: "juedou", isCard: true }, target, false);
            game.log(player, "罪论：对", target, "使用了决斗");
        }
    },
    "skill_id": "xinfu_zuilun",
    "_priority": 0,
},
  "zxin_fuyin": {
    trigger: {
        player: "damageBegin2"   // ★ 受到伤害时触发
    },
    forced: true,
    locked: true,   // ★ 锁定技
    audio: 2,
    filter: function(event, player) {
        // 只响应杀或决斗的伤害
        if (!event.card || (event.card.name != "sha" && event.card.name != "juedou")) return false;
        /*if (!event.source || player.countCards("h") > event.source.countCards("h")) return false;
        if (player.storage.zxin_fuyin_used === true) return false;
        return true;
    },
    async content(event, trigger, player) {
        // 免疫伤害
        trigger.num--;
        // 记录本回合已发动
        player.storage.zxin_fuyin_used = true;
    },
    onremove: function(player) {
        delete player.storage.zxin_fuyin_used;
        delete player.storage.fuyin_triggered;
    },
    group: ["zxin_fuyin_clear"],
    subSkill: {
        clear: {
            charlotte: true,
            forced: true,
            popup: false,
            trigger: {
              global:"phaseEnd"
            },
            async content(event, trigger, player) {
                delete player.storage.zxin_fuyin_used;
            },
            skill_id: "zxin_fuyin_clear",
            sub: true,
            sourceSkill: "zxin_fuyin",
            _priority: 0
        }
    },
    ai: {
        effect: {
            target: function(card, player, target) {
                if (card.name !== "sha" && card.name !== "juedou") return 1;
                if (target.countCards("h") <= player.countCards("h")) {
                    return [0.1, 0, 0.1, 0];  // AI 知道会被免疫
                }
                return 1;
            }
        }
    },
    "skill_id": "zxin_fuyin",
    "_priority": 0
},*/

  // ===== 张昌蒲 =====
  // 抵诽：锁定技。当你受到伤害后，你令一名角色摸两张牌或弃置一名角色一张牌，
  // 然后你展示所有手牌，若伤害来源不为牌或你手中没有与造成伤害的牌花色相同的牌，你回复1点体力。
  "zxin_difei": {
    audio: "ext:界钟会/audio/skill:2",
    trigger: {
      player: "damageEnd",
    },
    forced: true,
    async content(event, trigger, player) {
      if (player.isDead()) {
        return;
      }
      const result = await player
        .chooseControl(["令一名角色摸两张牌", "弃置一名角色的一张牌"])
        .set("prompt", "抵诽")
        .set("ai", () => {
          const me = get.player();
          if (game.hasPlayer((target) => target !== me && get.attitude(me, target) < 0 && target.countCards("he") > 0)) {
            return 1;
          }
          return 0;
        })
        .forResult();
      if (result.index === 0) {
        const target = await player
          .chooseTarget("抵诽：令一名角色摸两张牌", true)
          .set("ai", (target) => get.attitude(get.player(), target))
          .forResult();
        if (target.bool) {
          await target.targets[0].draw(2);
        }
      } else {
        const target = await player
          .chooseTarget("抵诽：弃置一名角色的一张牌", true)
          .set("ai", (target) => {
            const me = get.player();
            if (get.attitude(me, target) >= 0) {
              return 0;
            }
            return -get.attitude(me, target) * (target.countCards("he") ? 1 : 0);
          })
          .forResult();
        if (target.bool) {
          await player.discardPlayerCard(target.targets[0], "he", true);
        }
      }
      await player.showHandcards();
      let sameSuit = false;
      if (trigger.card) {
        const suit = get.suit(trigger.card, false);
        if (suit != null && player.hasCards("h", { suit })) {
          sameSuit = true;
        }
      }
      if (!sameSuit) {
        await player.recover();
      }
    },
  },
  "zxin_yanjiao": {
    audio: "ext:界钟会/audio/skill:2",
    enable: "phaseUse",
    usable: 1,
    group: ["zxin_yanjiao_effect"],
    filter(event, player) {
      return player.hasCards("h");
    },
    ai: {
      order: 6,
      result: {
        player(player) {
          if (!player.hasCards("h")) {
            return 0;
          }
          return 1 + Math.min(2, player.countCards("h") / 3);
        },
      },
      expose: 0.2,
      threaten: 1.2,
    },
    async content(event, trigger, player) {
      // 花色固定顺序：红桃、方块、黑桃、梅花
      const suitNames = { heart: "红桃", diamond: "方块", spade: "黑桃", club: "梅花" };
      const suits = ["heart", "diamond", "spade", "club"].filter((suit) => player.hasCards("h", { suit }));
      if (!suits.length) {
        return;
      }
      let suit = suits[0];
      if (suits.length > 1) {
        const control = await player
          .chooseControl(suits.map((suitx) => suitNames[suitx]))
          .set("prompt", "严教：请选择一种花色")
          .set("ai", () => {
            const me = get.player();
            let best = 0,
              bestNum = Infinity,
              bestValue = Infinity;
            for (let i = 0; i < suits.length; i++) {
              const handcards = me.getCards("h", { suit: suits[i] });
              const num = handcards.length;
              const value = handcards.reduce((sum, card) => sum + get.value(card, me), 0);
              if (num < bestNum || (num === bestNum && value < bestValue)) {
                bestNum = num;
                bestValue = value;
                best = i;
              }
            }
            return best;
          })
          .forResult();
        if (control.index == null) {
          return;
        }
        suit = suits[control.index];
      }
      const cards = player.getCards("h", { suit });
      const targetResult = await player
        .chooseTarget("严教：选择一名其他角色", (card, playerx, target) => target !== playerx, true)
        .set("ai", (target) => {
          const me = get.player();
          if (get.attitude(me, target) >= 0) {
            return 0;
          }
          return 1 + Math.min(3, target.countCards("h"));
        })
        .forResult();
      if (!targetResult.bool) {
        return;
      }
      const target = targetResult.targets[0];
      await player.give(cards, target);
      await player.draw(cards.length * 2);
      const damageNum = Math.max(1, Math.ceil(cards.length / 2));
      await target.damage(damageNum);

      if (!player.storage.zxin_yanjiao_targets) {
        player.storage.zxin_yanjiao_targets = [];
      }
      if (!player.storage.zxin_yanjiao_targets.includes(target.playerid)) {
        player.storage.zxin_yanjiao_targets.push(target.playerid);
      }
    },
    subSkill: {
      effect: {
        charlotte: true,
        silent: true,
        trigger: {
          global: ["changeHp", "dieAfter"],
          player: "phaseUseBegin",
        },
        forced: true,
        filter(event, player, name) {
          const ids = player.storage?.zxin_yanjiao_targets;
          if (!ids || !ids.length) {
            return false;
          }
          if (name === "phaseUseBegin") {
            return true;
          }
          if (name === "dieAfter") {
            return event.player === player;
          }
          return event.changedHp !== 0 && (event.player === player || ids.includes(event.player?.playerid));
        },
        async content(event, trigger, player) {
          if (trigger.name === "changeHp") {
            await player.draw();
            return;
          }
          delete player.storage.zxin_yanjiao_targets;
        },
      },
    },
  },
  "zxin_longnu": {
    audio: "nzry_longnu",
    zhuanhuanji: true,
    mark: true,
    marktext: "☯",
    group: ["zxin_longnu_choose"],
    intro: {
      content(storage, player, skill) {
        if (storage) {
          return "锁定技，出牌阶段开始时，你减1点体力上限并摸体力上限张牌，然后本阶段内你的锦囊牌均视为无次数限制且伤害+1的雷【杀】";
        }
        return "锁定技，出牌阶段开始时，你失去1点体力并摸三张牌，然后本阶段内你的红色牌均视为无距离限制且不可被响应的火【杀】";
      },
    },
    trigger: { player: "phaseUseBegin" },
    forced: true,
    async content(event, trigger, player) {
      const storage = player.getStorage(event.name, false);
      player.changeZhuanhuanji(event.name);
      if (storage) {
        await player.loseMaxHp();
        const num = player.maxHp;
        if (num > 0) {
          await player.draw(num);
        }
        player.addTempSkill("zxin_longnu_2", "phaseUseAfter");
      } else {
        await player.loseHp();
        await player.draw(3);
        player.addTempSkill("zxin_longnu_1", "phaseUseAfter");
      }
    },
    subSkill: {
      choose: {
        charlotte: true,
        trigger: {
          global: "phaseBefore",
          player: "enterGame",
        },
        filter(event, player) {
          return (event.name !== "phase" || game.phaseNumber === 0) && typeof player.storage.zxin_longnu !== "boolean";
        },
        prompt2(event, player) {
          return `切换【龙怒】为状态${player.storage.zxin_longnu ? "阳" : "阴"}`;
        },
        check: () => Math.random() > 0.5,
        async content(event, trigger, player) {
          player.changeZhuanhuanji("zxin_longnu");
        },
      },
      1: {
        charlotte: true,
        mod: {
          cardname(card, player) {
            if (get.color(card) === "red") {
              return "sha";
            }
          },
          cardnature(card, player) {
            if (get.color(card) === "red") {
              return "fire";
            }
          },
          targetInRange(card) {
            if (get.color(card) === "red") {
              return true;
            }
          },
          cardUsable(card, player, num) {
            if (get.name(card, player) == "sha") {
              return num + 1;
            }
          },
        },
        trigger: { player: "useCard" },
        filter(event, player) {
          return event.card.name === "sha" && game.hasNature(event.card, "fire");
        },
        forced: true,
        silent: true,
        async content(event, trigger, player) {
          trigger.directHit.addArray(game.players);
        },
        ai: {
          directHit_ai: true,
          effect: {
            target(card, player, target, current) {
              if (get.tag(card, "respondSha") && current < 0) {
                return 0.6;
              }
            },
          },
          respondSha: true,
        },
      },
      2: {
        charlotte: true,
        mod: {
          cardname(card, player) {
            if (["trick", "delay"].includes(lib.card[card.name].type)) {
              return "sha";
            }
          },
          cardnature(card, player) {
            if (["trick", "delay"].includes(lib.card[card.name].type)) {
              return "thunder";
            }
          },
          cardUsable(card, player) {
            // card 可能已经被 cardname 改成 sha，只能看物理牌本身
            const list = card.cards && card.cards.length ? card.cards : [card];
            const isTrick = list.every((current) => {
              const info = lib.card[current.name];
              return Boolean(info) && ["trick", "delay"].includes(info.type);
            });
            if (isTrick) {
              return Infinity;
            }
          },
          selectTarget(card, player, range) {
            if (range[1] == -1) {
              return;
            }
            if (get.name(card, player) != "sha") {
              return;
            }
            // 物理锦囊牌没有 card.cards，回退成判断牌本身
            const list = card.cards && card.cards.length ? card.cards : [card];
            const isTrick = list.every((current) => {
              const info = lib.card[current.name];
              return Boolean(info) && ["trick", "delay"].includes(info.type);
            });
            if (isTrick) {
              range[1]++;
            }
          },
        },
        trigger: { player: "useCard" },
        filter(event, player) {
          const card = event.card;
          if (card.name !== "sha" || !game.hasNature(card, "thunder")) {
            return false;
          }
          const list = card.cards && card.cards.length ? card.cards : [card];
          return list.every((current) => {
            const info = lib.card[current.name];
            return Boolean(info) && ["trick", "delay"].includes(info.type);
          });
        },
        forced: true,
        silent: true,
        async content(event, trigger, player) {
          if (trigger.addCount !== false) {
            trigger.addCount = false;
            if (player.stat[player.stat.length - 1].card.sha > 0) {
              player.stat[player.stat.length - 1].card.sha--;
            }
          }
          trigger.baseDamage ??= 1;
          trigger.baseDamage++;
        },
        ai: {
          effect: {
            target(card, player, target, current) {
              if (get.tag(card, "respondSha") && current < 0) {
                return 0.6;
              }
            },
          },
          respondSha: true,
        },
      },
    },
    ai: {
      fireAttack: true,
      halfneg: true,
      threaten: 1.05,
    },
  },
  "zxin_jieying": {
    audio: "nzry_jieying",
    locked: true,
    trigger: {
      player: ["linkBefore", "enterGame"],
      global: "phaseBefore"
    },
    forced: true,
    filter(event, player) {
      if (event.name === "link") {
        return player.isLinked();
      }
      return (event.name != "phase" || game.phaseNumber === 0) && !player.isLinked();
    },
    async content(event, trigger, player) {
      if (trigger.name != "link") {
        await player.link(true);
      } else {
        trigger.cancel();
      }
    },
    mod: {
      maxHandcard(player, num) {
        return num + 2;
      },
    },
    group: ["zxin_jieying_end", "zxin_jieying_selfdmg"],
    global: "zxin_jieying_global",
    subSkill: {
      end: {
        audio: "nzry_jieying",
        trigger: { player: "phaseJieshuBegin" },
        forced: true,
        filter(event, player) {
          return game.hasPlayer(function (current) {
            return current !== player && !current.isLinked();
          });
        },
        async content(event, trigger, player) {
          const result = await player
            .chooseTarget({
              prompt: "结营：令一名其他角色进入连环状态",
              forced: true,
              filterTarget(card, player2, target) {
                return target !== player2 && !target.isLinked();
              },
              ai(target) {
                return -get.attitude(player, target);
              },
            })
            .forResult();
          if (result && result.bool && result.targets && result.targets.length) {
            const target = result.targets[0];
            player.line(target, "wood");
            await target.link(true);
          }
        },
      },
      selfdmg: {
        charlotte: true,
        trigger: {
          player: "damageBegin1"
        },
        forced: true,
        filter(event, player) {
          return event.hasNature() && event.source === player;
        },
        async content(event, trigger, player) {
          trigger.num = Math.max(0, trigger.num - 1);
        },
      },
      global: {
        charlotte: true,
        mod: {
          maxHandcard(player, num) {
            if (!game.hasPlayer((current) => current.hasSkill("zxin_jieying"))) {
              return;
            }
            if (player.hasSkill("zxin_jieying")) {
              return;
            }
            if (player.isLinked()) {
              return num - 2;
            }
          },
        },
      },
    },
    ai: {
      noLink: true,
    },
  },
  "zxin_fejun": {
    audio: "nzry_feijun",
    enable: "phaseUse",
    usable: 1,
    position: "he",
    discard: false,
    lose: false,
    filter(event, player) {
      return player.countCards("he") > 0 && game.hasPlayer(function (current) {
        return current !== player;
      });
    },
    filterCard: true,
    check(card) {
      return 5 - get.value(card);
    },
    async content(event, trigger, player) {
      await player.recast(event.cards);
      // 选择一名其他角色
      const targetResult = await player
        .chooseTarget(
          function (card, player2, target2) {
            return target2 != player2;
          },
          "飞军：选择一名其他角色"
        )
        .set("ai", function (target2) {
          return -get.attitude(player, target2);
        })
        .forResult();
      if (!targetResult.bool) return;
      const target = targetResult.targets[0];
      const list = ["选项一", "选项二"];
      const choiceList = [
        "选项一：令" + get.translation(target) + "交给你一张牌",
        "选项二：弃置" + get.translation(target) + "一张牌并对其造成1点伤害",
      ];
      const { control } = await player
        .chooseControl(list)
        .set("prompt", "飞军：请选择一项")
        .set("choiceList", choiceList)
        .set("displayIndex", false)
        .set("choice", get.attitude(player, target) >= 0 ? "选项一" : "选项二")
        .set("ai", function () {
          return get.event().choice;
        })
        .forResult();
      if (!control) return;
      player.line(target, "green");
      if (control == "选项一") {
        const giveResult = await target
          .chooseToGive({
            target: player,
            prompt: "飞军：交给" + get.translation(player) + "一张牌",
            position: "he",
            selectCard: [1, 1],
            forced: true,
          })
          .set("ai", function (card) {
            return 6 - get.value(card);
          })
          .forResult();
        if (giveResult.bool && giveResult.cards && giveResult.cards.length) {
          await player.gain(giveResult.cards, target, "give");
        }
      } else {
        if (target.countCards("he") > 0) {
          await player.discardPlayerCard(target, "he", true);
        }
        await target.damage(1, player);
      }
    },
    ai: {
      order: 8,
      result: {
        player(player) {
          if (
            game.hasPlayer(function (current) {
              return current !== player && get.attitude(player, current) < 0;
            })
          ) {
            return 1;
          }
        },
        target: -2,
      },
    },
  },
  "zxin_binglve": {
    audio: "nzry_binglve",
    trigger: { player: "zxin_fejunAfter" },
    forced: true,
    async content(event, trigger, player) {
      await player.draw(2);
      await player.recover();
    },
    ai: { combo: "zxin_fejun" },
  },

  // ===== 势周瑜（线下 2026 版）=====
  "zxin_chiyun": {
    audio: "ext:界钟会/audio/skill:2",
    audioname: ["zxin_zhouyu_shadow"],
    trigger: {
      player: "gainAfter",
      global: "loseAsyncAfter",
    },
    filter(event, player) {
      if (!player.countCards("h")) {
        return false;
      }
      // 照抄本体 potchiyun：以「本阶段是否已经获得过牌」为准，gain 与 loseAsync 两种入口都认
      return (
        event.getg?.(player)?.length &&
        lib.phaseName.some(function (phase) {
          return (
            player
              .getHistory("gain", function (evt) {
                return evt.getParent(phase) === event.getParent(phase);
              })
              .map(function (evt) {
                return event.name == "gain" ? evt : evt.getParent();
              })
              .indexOf(event) === 0
          );
        })
      );
    },
    async cost(event, trigger, player) {
      event.result = await player
        .chooseCardTarget({
          prompt: get.prompt(event.skill),
          prompt2: "炽沄：交给一名其他角色任意张手牌",
          filterCard: true,
          allowChooseAll: true,
          selectCard: [1, Infinity],
          filterTarget: lib.filter.notMe,
          position: "h",
          ai1(card) {
            if (ui.selected.cards && ui.selected.cards.length) {
              return 0;
            }
            return 8 - get.value(card);
          },
          ai2(target) {
            const player2 = get.player();
            if (player2.storage.zxin_xiongzi) {
              return get.attitude(player2, target);
            }
            return -get.attitude(player2, target);
          },
        })
        .forResult();
    },
    async content(event, trigger, player) {
      const cards = event.cards;
      const target = event.targets && event.targets[0];
      if (!target || !cards || !cards.length) {
        return;
      }
      await player.give(cards, target);
      const both = !!player.storage.zxin_xiongzi;
      let control = "选项一";
      if (!both) {
        const result = await target
          .chooseControl(["选项一", "选项二"])
          .set("prompt", "炽沄：请选择一项")
          .set("target", player)
          .set("choiceList", [
            "展示你的所有手牌，令" + get.translation(player) + "对你造成1点火焰伤害",
            "令" + get.translation(player) + "摸" + cards.length * 2 + "张牌，然后你进入连环状态",
          ])
          .set("ai", function () {
            const me = get.player();
            if (me.hp <= 1) {
              return "选项一";
            }
            if (me.storage.zxin_chiyun1) {
              return "选项一";
            }
            return me.countCards("h") < 3 ? "选项二" : "选项一";
          })
          .forResult();
        control = result.control || "选项一";
      }
      if (both || control === "选项一") {
        player.line(target, "fire");
        await target.showCards(target.getCards("h"), get.translation(player) + "发动了【炽沄】");
        await target.damage(1, "fire", player);
      }
      if (both || control === "选项二") {
        await player.draw({ num: cards.length * 2 });
        if (target.isIn()) {
          await target.link(true);
        }
      }
    },
    ai: {
      expose: 0.2,
      threaten: 1.5,
    },
  },
  "zxin_yanhui": {
    audio: "ext:界钟会/audio/skill:4",
    audioname: ["zxin_zhouyu_shadow"],
    popup: false,
    trigger: { player: "useCardToPlayered" },
    filter(event, player) {
      if (!event.isFirstTarget) {
        return false;
      }
      return (event.targets || []).some(function (target) {
        return target !== player && target.countCards("he") > 0;
      });
    },
    async cost(event, trigger, player) {
      event.result = await player
        .chooseTarget({
          prompt: get.prompt(event.skill),
          prompt2: "焰洄：弃置一名目标角色的一张牌",
          filterTarget(card, player2, target) {
            const targets = get.event().targets || [];
            return targets.includes(target) && target.countCards("he") > 0;
          },
          ai(target) {
            return -get.attitude(get.player(), target);
          },
        })
        .set(
          "targets",
          (trigger.targets || []).filter(function (target) {
            return target !== player && target.countCards("he") > 0;
          })
        )
        .forResult();
    },
    async content(event, trigger, player) {
      const target = event.targets && event.targets[0];
      if (!target || !target.countCards("he")) {
        return;
      }
      const result = await player
        .discardPlayerCard(target, "he", true, "焰洄：弃置" + get.translation(target) + "的一张牌")
        .forResult();
      if (!result || !result.bool || !result.cards || !result.cards.length) {
        return;
      }
      player.logSkill("zxin_yanhui", target);
      const color = get.color(result.cards[0], target);
      if (color && color !== "unsure") {
        if (!target.hasSkill("zxin_yanhui_ban")) {
          target.addSkill("zxin_yanhui_ban");
        }
        if (!target.storage.zxin_yanhui_ban || !Array.isArray(target.storage.zxin_yanhui_ban.colors)) {
          target.storage.zxin_yanhui_ban = { colors: [], turn: _status.currentPhase };
        }
        target.storage.zxin_yanhui_ban.turn = _status.currentPhase;
        if (!target.storage.zxin_yanhui_ban.colors.includes(color)) {
          target.storage.zxin_yanhui_ban.colors.push(color);
        }
      }
      if (!Array.isArray(player.storage.zxin_yanhui_victims)) {
        player.storage.zxin_yanhui_victims = [];
      }
      if (!player.storage.zxin_yanhui_victims.includes(target)) {
        player.storage.zxin_yanhui_victims.push(target);
      }
      if (!player.hasSkill("zxin_yanhui_used")) {
        // 记录"本阶段"的事件对象，X 统计时用它判断"是否本回合"
        player.storage.zxin_yanhui_phase = trigger.getParent ? trigger.getParent("phase") : null;
        player.addTempSkill("zxin_yanhui_used", "phaseAnyAfter");
        player.when({ global: "phaseAnyEnd" }).step(async function (event2, trigger2, player2) {
          const victims = (player2.storage.zxin_yanhui_victims || []).filter(function (current) {
            return current && current.isIn();
          });
          // X = 本回合失去过手牌的角色数
          // lose 事件的 hs 字段就是这次失去的手牌；再用「阶段事件相同」锁定本回合
          const phaseEvt = player2.storage.zxin_yanhui_phase || null;
          const turn = _status.currentPhase;
          const num = game.countPlayer2(function (current) {
            return current.hasHistory("lose", function (evt) {
              if (!evt.hs || !evt.hs.length) {
                return false;
              }
              const phase = evt.getParent ? evt.getParent("phase") : null;
              if (!phase) {
                return false;
              }
              if (phaseEvt) {
                return phase === phaseEvt;
              }
              return phase.player === turn;
            });
          });
          if (!victims.length && !num) {
            return;
          }
          const both = !!player2.storage.zxin_xiongzi;
          const list = [];
          const choiceList = [];
          if (victims.length) {
            list.push("选项一");
            choiceList.push("对一名本阶段因此被弃置过牌的角色造成1点火焰伤害");
          }
          if (num > 0) {
            list.push("选项二");
            choiceList.push("摸" + num + "张牌");
          }
          if (!list.length) {
            return;
          }
          let control = list[0];
          if (!both && list.length > 1) {
            const result2 = await player2
              .chooseControl(list)
              .set("choiceList", choiceList)
              .set("prompt", "焰洄：请选择一项")
              .set("ai", function () {
                return list[0];
              })
              .forResult();
            control = result2.control || list[0];
          }
          if (both || control === "选项一") {
            if (victims.length) {
              let target2 = victims[0];
              if (victims.length > 1) {
                const result3 = await player2
                  .chooseTarget(function (card, player3, current) {
                    return victims.includes(current);
                  }, "焰洄：对一名本阶段因此被弃置过牌的角色造成1点火焰伤害")
                  .set("ai", function (current) {
                    return get.damageEffect(current, player2, player2, "fire");
                  })
                  .forResult();
                if (result3 && result3.bool && result3.targets && result3.targets.length) {
                  target2 = result3.targets[0];
                }
              }
              if (target2 && target2.isIn()) {
                player2.line(target2, "fire");
                player2.logSkill("zxin_yanhui", target2);
                await target2.damage(1, "fire", player2);
              }
            }
          }
          if (both || control === "选项二") {
            if (num > 0) {
              player2.logSkill("zxin_yanhui");
              await player2.draw({ num: num });
            }
          }
          player2.storage.zxin_yanhui_victims = [];
          delete player2.storage.zxin_yanhui_phase;
        });
      }
    },
    subSkill: {
      used: { charlotte: true },
      ban: {
        audio: false,
        charlotte: true,
        mark: true,
        intro: {
          content(storage) {
            const list = storage && Array.isArray(storage.colors) ? storage.colors : [];
            const names = list.map(function (color) {
              return { red: "红色", black: "黑色", none: "无色" }[color] || color;
            });
            if (!names.length) {
              return "本回合不能使用被焰洄弃置的牌那种颜色";
            }
            return "本回合不能使用或打出" + names.join("、") + "的牌";
          },
        },
        // 进入新回合时自动脱掉，避免头像上的标记长期挂着
        trigger: { global: "phaseBefore" },
        forced: true,
        silent: true,
        filter(event, player) {
          const info = player.storage.zxin_yanhui_ban;
          return !info || info.turn !== _status.currentPhase;
        },
        content(event, trigger, player) {
          player.removeSkill("zxin_yanhui_ban");
        },
        onremove(player) {
          delete player.storage.zxin_yanhui_ban;
        },
        mod: {
          cardEnabled(card, player) {
            const info = player.storage.zxin_yanhui_ban;
            if (!info || !Array.isArray(info.colors) || info.turn !== _status.currentPhase) {
              return;
            }
            const color = get.color(card, player);
            if (color && color !== "unsure" && info.colors.includes(color)) {
              return false;
            }
          },
          cardRespondable(card, player) {
            const info = player.storage.zxin_yanhui_ban;
            if (!info || !Array.isArray(info.colors) || info.turn !== _status.currentPhase) {
              return;
            }
            const color = get.color(card, player);
            if (color && color !== "unsure" && info.colors.includes(color)) {
              return false;
            }
          },
          // 濒死求桃走的是 cardSavable，不补这一条的话被封颜色的【桃】照样能救人
          cardSavable(card, player) {
            const info = player.storage.zxin_yanhui_ban;
            if (!info || !Array.isArray(info.colors) || info.turn !== _status.currentPhase) {
              return;
            }
            const color = get.color(card, player);
            if (color && color !== "unsure" && info.colors.includes(color)) {
              return false;
            }
          },
        },
      },
    },
  },
  "zxin_fentao": {
    audio: "ext:界钟会/audio/skill:2",
    forced: true,
    audioname: ["zxin_zhouyu_shadow"],
    trigger: { global: "damageBegin4" },
    filter(event, player) {
      return event.hasNature() && event.player.isLinked() && player !== event.player;
    },
    logTarget: "player",
    async content(event, trigger, player) {
      const target = event.targets && event.targets[0];
      if (!target || !target.isIn()) {
        return;
      }
      const both = !!player.storage.zxin_xiongzi;
      let control = "选项一";
      if (!both) {
        const result = await target
          .chooseControl(["选项一", "选项二"])
          .set("prompt", get.translation(player) + "对你发动了焚涛：请选择一项")
          .set("choiceList", [
            "令此伤害+1",
            "弃置你的所有手牌",
          ])
          .set("ai", function () {
            const me = get.player();
            if (get.event().num + 1 >= me.getHp() + me.hujia) {
              return "选项二";
            }
            return "选项一";
          })
          .set("num", trigger.num)
          .forResult();
        control = result.control || "选项一";
      }
      if (both || control === "选项一") {
        trigger.num++;
      }
      if (both || control === "选项二") {
        const cards = target.getCards("h");
        if (cards.length) {
          await target.discard(cards);
        }
      }
    },
  },
  "zxin_xiongzi": {
    audio: "ext:界钟会/audio/skill:4",
    limited: true,
    skillAnimation: true,
    animationColor: "fire",
    trigger: { player: "phaseZhunbeiBegin" },
    filter(event, player) {
      if (player.storage.zxin_xiongzi) {
        return false;
      }
      return ["zxin_chiyun", "zxin_yanhui", "zxin_fentao"].some(function (skill) {
        return player.hasSkill(skill, null, null, false);
      });
    },
    async content(event, trigger, player) {
      player.awakenSkill(event.name);
      player.changeSkin({ characterName: "zxin_zhouyu" }, "zxin_zhouyu_shadow");
      player.setStorage("zxin_xiongzi", true, true);
      await player.draw(2);
      const targets = game.filterPlayer(function (target) {
        return target !== player;
      });
      if (targets.length) {
        player.line(targets, "green");
        for (const target of targets) {
          await target.link(true);
        }
      }
    },
    ai: {
      expose: 0.4,
      threaten: 2,
    },
  },
  // 谦节：锁定技——防止横置、免疫延时锦囊、拼点双向封锁（不可发起亦不可被指定）
  "zxin_qianjie": {
    audio: "drlt_qianjie",
    locked: true,
    forced: true,
    trigger: {
      player: "linkBegin",
    },
    filter(event, player) {
      return !player.isLinked();
    },
    async content(event, trigger, player) {
      trigger.cancel();
    },
    mod: {
      targetEnabled(card, player, target) {
        if (get.type(card) === "delay") {
          return false;
        }
      },
    },
    ai: {
      noLink: true,
      // 供 player.canCompare() 判断：不能发起拼点，也不能被指定为拼点目标
      noCompareSource: true,
      noCompareTarget: true,
      effect: {
        target(card) {
          if (card.name === "tiesuo") {
            return "zeroplayertarget";
          }
        },
      },
    },
  },

  // 决堰：回合开始时，你可以废除一个装备栏并摸两张牌，然后获得对应永久效果
  "zxin_jueyan": {
    audio: "drlt_jueyan",
    mark: true,
    marktext: "决",
    intro: {
      name: "决堰",
      nocount: true,
      content(storage, player) {
        const map = {
          equip1: "武器栏已废除：使用【杀】的次数上限+3",
          equip2: "防具栏已废除：摸牌阶段多摸三张牌，手牌上限+3",
          equip3_4: "坐骑栏已废除：使用牌无距离限制",
          equip5: "宝物栏已废除：获得技能【集智】",
        };
        const list = (storage || []).map(function (control) {
          return map[control];
        }).filter(Boolean);
        return list.length ? list.join("；") : "尚未废除装备栏";
      },
    },
    trigger: {
      player: "phaseBegin",
    },
    filter(event, player) {
      return (
        player.hasEnabledSlot(1) ||
        player.hasEnabledSlot(2) ||
        player.hasEnabledSlot(5) ||
        player.hasEnabledSlot("horse")
      );
    },
    async content(event, trigger, player) {
      const { control } = await player
        .chooseToDisable(true)
        .set("ai", function (event, player, list) {
          if (list.includes("equip2")) {
            return "equip2";
          }
          if (
            list.includes("equip5") &&
            player.countCards("h", function (card) {
              return get.type2(card, player) === "trick" && player.hasUseTarget(card);
            }) > 1
          ) {
            return "equip5";
          }
          if (list.includes("equip1")) {
            return "equip1";
          }
          return list[0];
        })
        .forResult();
      if (!control) {
        return;
      }
      // 废除后先摸两张牌，再获得对应效果
      await player.draw(2);
      const gain = {
        equip1: "zxin_jueyan_wuqi",
        equip2: "zxin_jueyan_fangju",
        equip3_4: "zxin_jueyan_zuoqi",
        equip5: "rejizhi",
      }[control];
      if (gain) {
        player.addSkill(gain);
      }
      // 记录已废除的栏位，供主技能标记的提示文本读取
      if (!Array.isArray(player.storage.zxin_jueyan)) {
        player.storage.zxin_jueyan = [];
      }
      if (!player.storage.zxin_jueyan.includes(control)) {
        player.storage.zxin_jueyan.push(control);
      }
    },
    subSkill: {
      wuqi: {
        popup: false,
        charlotte: true,
        forced: true,
        mod: {
          cardUsable(card, player, num) {
            if (card.name === "sha") {
              return num + 3;
            }
          },
        },
      },
      fangju: {
        popup: false,
        charlotte: true,
        forced: true,
        trigger: {
          player: "phaseDrawBegin2",
        },
        filter(event) {
          return !event.numFixed;
        },
        async content(event, trigger, player) {
          trigger.num += 3;
        },
        mod: {
          maxHandcard(player, num) {
            return num + 3;
          },
        },
      },
      zuoqi: {
        popup: false,
        charlotte: true,
        forced: true,
        mod: {
          targetInRange(card, player, target, now) {
            return true;
          },
        },
      },
    },
  },
  // 怀柔：出牌阶段，你可以重铸装备牌（手牌或装备区的装备牌），不限次数
  "zxin_huairou": {
    audio: "drlt_huairou",
    enable: "phaseUse",
    // 手牌中所有装备牌整体重铸，不用选牌
    filter(event, player) {
      return (
        player.countCards("h", function (card) {
          return get.type(card) === "equip";
        }) > 0
      );
    },
    async content(event, trigger, player) {
      // recast 内部完成「置入弃牌堆 + 摸一张」，并记录重铸日志
      const cards = player.getCards("h", function (card) {
        return get.type(card) === "equip";
      });
      if (cards.length) {
        await player.recast(cards);
      }
    },
    ai: {
      order: 1,
      result: {
        player: 1,
      },
    },
  },
  // 破势：觉醒技，准备阶段，若已废除全部装备栏或体力值为1，减1点体力上限并摸两张牌，失去「决堰」并获得「怀柔」
  "zxin_poshi": {
    audio: "drlt_poshi",
    trigger: {
      player: "phaseZhunbeiBegin",
    },
    forced: true,
    juexingji: true,
    skillAnimation: true,
    animationColor: "gray",
    derivation: ["zxin_huairou", "rejizhi"],
    filter(event, player) {
      if (player.hp === 1) {
        return true;
      }
      return (
        !player.hasEnabledSlot(1) && !player.hasEnabledSlot(2) && !player.hasEnabledSlot(5) && !player.hasEnabledSlot("horse")
      );
    },
    async content(event, trigger, player) {
      player.awakenSkill(event.name);
      await player.loseMaxHp();
      await player.draw(2);
      // 只失去「决堰」主技能；已通过决堰获得的栏位效果以独立技能存在，不会随主技能消失
      player.removeSkill("zxin_jueyan");
      player.addSkill("zxin_huairou");
    },
  },
  "zxin_kurou": {
    audio: "ext:界钟会/audio/skill:2",
    trigger: { global: "roundStart" },
    filter(event, player) {
      return player.countCards("he") > 0;
    },
    async cost(event, trigger, player) {
      event.result = await player
        .chooseCardTarget({
          prompt: "苦肉",
          prompt2: "交给一名其他角色任意张牌并失去等量体力",
          filterCard: true,
          position: "he",
          selectCard: [1, Infinity],
          allowChooseAll: true,
          filterTarget: lib.filter.notMe,
          ai1(card) {
            const me = get.player();
            if (me.hp <= 1 && !me.canSave(me)) {
              return 0;
            }
            if (ui.selected.cards && ui.selected.cards.length) {
              return 0;
            }
            const target = ui.selected.targets && ui.selected.targets[0];
            let bonus = 0;
            if (target) {
              const types = target.getCards("h").map((cardx) => get.type2(cardx, target));
              if (!types.includes(get.type2(card, target))) {
                bonus = 0.6;
              }
            }
            return bonus + 1 / Math.max(0.1, get.value(card));
          },
          ai2(target) {
            const me = get.player();
            const att = get.attitude(me, target);
            return att > 0 ? 1 + att : -1 + att;
          },
        })
        .forResult();
    },
    async content(event, trigger, player) {
      const cards = event.cards;
      const target = event.targets && event.targets[0];
      if (!cards || !cards.length || !target) {
        return;
      }
      // 按交出前的对方手牌判断是否包含其缺少类型的牌
      const handTypes = target.getCards("h").map((card) => get.type2(card, target));
      const hasMissing = cards.some((card) => !handTypes.includes(get.type2(card, target)));
      await player.give(cards, target);
      await player.loseHp(cards.length);
      await player.draw(cards.length);
      if (hasMissing) {
        player.storage.zxin_kurou_round = game.roundNumber;
      }
    },
    group: ["zxin_kurou_repeat", "zxin_kurou_gain"],
    subSkill: {
      repeat: {
        audio: "zxin_kurou",
        trigger: { player: "phaseUseBegin" },
        filter(event, player) {
          return player.storage.zxin_kurou_round === game.roundNumber && player.countCards("he") > 0;
        },
        async cost(event, trigger, player) {
          const result = await player
            .chooseCardTarget({
              prompt: "苦肉",
              prompt2: "你可以重复此流程：交给一名其他角色任意张牌并失去等量体力",
              filterCard: true,
              position: "he",
              selectCard: [1, Infinity],
              allowChooseAll: true,
              filterTarget: lib.filter.notMe,
              ai1(card) {
                const me = get.player();
                if (me.hp <= 1 && !me.canSave(me)) {
                  return 0;
                }
                if (ui.selected.cards && ui.selected.cards.length) {
                  return 0;
                }
                return 1 / Math.max(0.1, get.value(card));
              },
              ai2(target) {
                const me = get.player();
                const att = get.attitude(me, target);
                return att > 0 ? 1 + att : -1 + att;
              },
            })
            .forResult();
          if (!result || !result.bool) {
            delete player.storage.zxin_kurou_round;
          }
          event.result = result;
        },
        async content(event, trigger, player) {
          const cards = event.cards;
          const target = event.targets && event.targets[0];
          delete player.storage.zxin_kurou_round;
          if (!cards || !cards.length || !target) {
            return;
          }
          await player.give(cards, target);
          await player.loseHp(cards.length);
          await player.draw(cards.length);
        },
      },
      gain: {
        trigger: { player: "loseHpEnd" },
        audio: "zxin_kurou",
        forced: true,
        locked: false,
        filter(event, player) {
          return player.isIn() && player.hujia < 5 && event.num > 0;
        },
        getIndex: (event) => event.num,
        async content(event, trigger, player) {
          await player.changeHujia(2, null, true);
        },
      },
    },
  },
  "zxin_zhaxiang": {
    audio: "ext:界钟会/audio/skill:2",
    locked: true,
    forced: true,
    trigger: {
      player: "useCard1"
    },
    filter(event, player) {
      if (player !== _status.currentPhase) {
        return false;
      }
      const type = get.type(event.card);
      if (type !== "basic" && type !== "trick") {
        return false;
      }
      const used = player.getHistory("useCard", (evt) => {
        const t = get.type(evt.card);
        return t === "basic" || t === "trick";
      }).length;
      const x = player.getDamagedHp() + 1;
      return x > 0 && used <= x;
    },
    async content(event, trigger, player) {
      if (trigger.addCount !== false) {
        trigger.addCount = false;
        const stat = player.getStat().card;
        const name = trigger.card.name;
        if (typeof stat[name] === "number") {
          stat[name]--;
        }
      }
      trigger.directHit.addArray(game.filterPlayer());
      game.log(trigger.card, "不可被响应");
    },
    group: ["zxin_zhaxiang_draw", "zxin_zhaxiang_mark"],
    mod: {
      targetInRange(card, player) {
        if (player !== _status.currentPhase) {
          return;
        }
        const type = get.type(card);
        if (type !== "basic" && type !== "trick") {
          return;
        }
        const used = player.getHistory("useCard", (evt) => {
          const t = get.type(evt.card);
          return t === "basic" || t === "trick";
        }).length;
        if (used < player.getDamagedHp() + 1) {
          return true;
        }
      },
      cardUsable(card, player) {
        if (player !== _status.currentPhase) {
          return;
        }
        const type = get.type(card);
        if (type !== "basic" && type !== "trick") {
          return;
        }
        const used = player.getHistory("useCard", (evt) => {
          const t = get.type(evt.card);
          return t === "basic" || t === "trick";
        }).length;
        if (used < player.getDamagedHp() + 1) {
          return Infinity;
        }
      },
      maxHandcardFinal(player) {
        return player.maxHp;
      },
    },
    subSkill: {
      draw: {
        audio: "zxin_zhaxiang",
        trigger: { player: "phaseDrawBegin2" },
        forced: true,
        locked: true,
        filter(event, player) {
          return !event.numFixed;
        },
        async content(event, trigger, player) {
          trigger.num += player.getDamagedHp() + 1;
        },
      },
      mark: {
        charlotte: true,
        silent: true,
        firstDo: true,
        trigger: {
          player: ["changeHp", "useCard"],
          global: ["phaseBegin", "phaseAfter"],
        },
        filter(event, player) {
          return player === _status.currentPhase;
        },
        async content(event, trigger, player) {
          const skill = event.name;
          if (event.triggername !== "phaseAfter") {
            const used = player.getHistory("useCard", (evt) => {
              const t = get.type(evt.card);
              return t === "basic" || t === "trick";
            }).length;
            const num = Math.max(0, player.getDamagedHp() + 1 - used);
            player.setMark(skill, num, false);
            player.addTip(skill, `${get.translation(skill)}剩余${num}`);
          } else {
            player.clearMark(skill, false);
            player.removeTip(skill);
          }
        },
        intro: {
          content: "还剩 # 张牌无距离次数限制且不可被响应",
        },
      },
    },
  },
  // 霹雳车：装备技能（使用牌无距离限制、伤害+x、伤害后弃置目标装备区所有牌）
  "zxin_piliche": {
    equipSkill: true,
    forced: true,
    locked: true,
    onremove: true,
    trigger: {
      source: ["damageBegin1", "damageSource"],
      player: ["loseBefore"],
    },
    filter(event, player, name) {
      if (name === "loseBefore") {
        if (event.type === "equip" || event.swapEquip) {
          return false;
        }
        if (event.getParent(2)?.name === "disableEquip") {
          return false;
        }
        if (event.getParent("zxin_polou", true)) {
          return false;
        }
        const card = player.getEquips("zxin_piliche")[0];
        if (!card || !event.cards || !event.cards.includes(card)) {
          return false;
        }
        const num = typeof card.storage?.zxin_durability === "number" ? card.storage.zxin_durability : 3;
        return num > 0;
      }
      if (name === "damageBegin1") {
        return player.getExpansions("zxin_piliche").length > 0;
      }
      return event.player !== player && event.player.isIn() && event.player.countCards("e") > 0;
    },
    logTarget(trigger, player, name) {
      if (name === "damageSource") {
        return trigger.player;
      }
      return false;
    },
    mod: {
      targetInRange(card, player, target) {
        return true;
      },

    },
    ai: {
      threaten: 2.5,
    },
    async content(event, trigger, player) {
      if (event.triggername === "loseBefore") {
        const card = player.getEquips("zxin_piliche")[0];
        if (!card || !trigger.cards || !trigger.cards.includes(card)) {
          return;
        }
        trigger.cards.splice(trigger.cards.indexOf(card), 1);
        const num = typeof card.storage?.zxin_durability === "number" ? card.storage.zxin_durability : 3;
        card.storage.zxin_durability = num - 1;
        game.log(card, "减少了", "#y1点", "#g耐久度");
        return;
      }
      if (event.triggername === "damageBegin1") {
        const num = player.getExpansions("zxin_piliche").length;
        if (num) {
          trigger.num += num;
        }
        return;
      }
      await player.discardPlayerCard(trigger.player, "e", true, trigger.player.countCards("e"));
    },
  },
  // 破橹：回合开始或受到伤害后，选择获得并使用霹雳车 / 摸一张并置牌于霹雳车
  "zxin_polou": {
    audio: "polu",
    locked: true,
    forced: true,
    trigger: {
      global: "phaseBefore",
      player: ["enterGame", "phaseBegin", "damageEnd"],
    },
    filter(event, player, name) {
      if (name === "damageEnd") {
        return event.num > 0;
      }
      if (name === "phaseBefore") {
        return game.phaseNumber === 0;
      }
      return true;
    },
    getIndex(event, player, name) {
      if (name === "damageEnd") {
        return event.num;
      }
      return 1;
    },
    async content(event, trigger, player) {
      let pilicheFrom = null;
      const findPiliche = () => {
        for (const position of ["cardPile", "discardPile"]) {
          const card = get.cardPile((c) => c.name === "zxin_piliche", position);
          if (card) {
            return card;
          }
        }
        for (const zone of ["ej", "he"]) {
          for (const other of game.filterPlayer()) {
            const found = other.getCards(zone, (c) => c.name === "zxin_piliche");
            if (found.length) {
              if (other !== player) {
                pilicheFrom = other;
              }
              return found[0];
            }
          }
        }
        for (const card of ui.special.childNodes) {
          if (card && card.name === "zxin_piliche") {
            return card;
          }
        }
        return null;
      };
      const pilicheEquipped = player.getEquips("zxin_piliche").length > 0;
      let pilicheCard = pilicheEquipped ? null : findPiliche();
      const canCreate = !pilicheEquipped && !pilicheCard && !lib.inpile.includes("zxin_piliche");
      const canGet = !pilicheEquipped && (!!pilicheCard || canCreate);
      const gainPiliche = async () => {
        if (!pilicheCard && canCreate) {
          pilicheCard = game.createCard2("zxin_piliche", "diamond", 9);
          if (typeof pilicheCard.storage.zxin_durability !== "number") {
            pilicheCard.storage.zxin_durability = 3;
          }
          lib.inpile.push("zxin_piliche");
        }
        if (pilicheCard) {
          if (pilicheFrom) {
            await player.gain(pilicheCard, pilicheFrom, "give");
          } else {
            await player.gain(pilicheCard, "gain2");
          }
          if (
            player.hasUseTarget(pilicheCard) &&
            player.getCards("h").includes(pilicheCard) &&
            get.name(pilicheCard, player) === "zxin_piliche"
          ) {
            await player.chooseUseTarget(pilicheCard, true, "nopopup");
          }
        }
      };
      const useOption2 = async () => {
        await player.draw(2);
        if (!player.getEquips("zxin_piliche").length || !player.countCards("he", (c) => c.name !== "zxin_piliche")) {
          return;
        }
        const result = await player
          .chooseCard({
            prompt: "破橹：是否将一张牌置于霹雳车上？",
            position: "he",
            selectCard: 1,
            forced: false,
            filterCard(card) {
              return card.name !== "zxin_piliche";
            },
            ai(card) {
              return 5 - get.value(card, player);
            },
          })
          .forResult();
        if (!result?.bool || !result.cards?.length) {
          return;
        }
        const next = player.addToExpansion(result.cards, player, "give");
        next.gaintag.add("zxin_piliche");
        await next;
      };
      if (event.triggername === "phaseBefore" || event.triggername === "enterGame") {
        if (canGet) {
          await gainPiliche();
        }
        return;
      }
      if (!canGet) {
        await useOption2();
        return;
      }
      const result = await player
        .chooseControl(["选项一", "选项二"])
        .set("prompt", "破橹：请选择一项")
        .set("choiceList", ["获得并使用霹雳车", "摸两张牌并选择是否将一张牌置于霹雳车上"])
        .set("ai", function () {
          const self = _status.event.player;
          if (self.getEquips("equip1").length === 0) {
            return "选项一";
          }
          return "选项二";
        })
        .forResult();
      if (result?.control === "选项一") {
        await gainPiliche();
      } else {
        await useOption2();
      }
    },
  },
  "zxin_piliche_sync": {
    trigger: {
      global: ["gainAfter", "loseAfter", "loseAsyncAfter", "equipAfter", "discardAfter", "cardsDiscardAfter", "addToExpansionAfter"],
    },
    forced: true,
    locked: true,
    silent: true,
    popup: false,
    filter(event, player) {
      return player.getEquips("zxin_piliche").length > 0 || !!(player.tips && player.tips.has("zxin_piliche"));
    },
    async content(event, trigger, player) {
      if (player.getEquips("zxin_piliche").length > 0) {
        player.addTip("zxin_piliche", "霹雳车" + player.getExpansions("zxin_piliche").length);
        return;
      }
      player.removeTip("zxin_piliche");
      const cards = player.getCards("x", (c) => c.hasGaintag("zxin_piliche"));
      if (!cards.length) {
        return;
      }
      await player.loseToDiscardpile(cards);
    },
  },
  "zxin_choulue": {
    mark: true,
    marktext: "筹",
    intro: {
      name: "筹略",
      content(storage, player) {
        const names = (player.storage.zxin_choulue || []).map((entry) => (typeof entry === "string" ? { name: entry } : entry));
        if (!names.length) {
          return "尚未记录造成过伤害的牌";
        }
        return "已记录：" + names.map((entry) => get.translation(entry)).join("、");
      },
    },
    trigger: {
      player: "phaseUseBegin",
    },
    filter(event, player) {
      return game.hasPlayer((current) => current !== player && current.countCards("he") > 0);
    },
    check(event, player) {
      return game.hasPlayer((current) => current !== player && current.countCards("he") > 0 && get.attitude(player, current) < 0);
    },
    async content(event, trigger, player) {
      const targetResult = await player
        .chooseTarget(
          "筹略：选择一名其他角色",
          (card, p, target) => target !== p && target.countCards("he") > 0,
          false
        )
        .set("ai", function (target) {
          const att = get.attitude(player, target);
          return att < 0 ? 1 - att : 0.1 / (1 + get.distance(player, target));
        })
        .forResult();
      if (!targetResult.bool || !targetResult.targets || !targetResult.targets.length) {
        return;
      }
      const target = targetResult.targets[0];
      player.line(target, "green");
      const giveResult = await target
        .chooseToGive({
          target: player,
          prompt: "筹略：交给" + get.translation(player) + "一张牌",
          position: "he",
          selectCard: [1, 1],
          forced: true,
        })
        .set("ai", function (card) {
          return 6 - get.value(card);
        })
        .forResult();
      if (giveResult.bool && giveResult.cards && giveResult.cards.length) {
        await player.gain(giveResult.cards, target, "give");
      }
      const recorded = Array.isArray(player.storage.zxin_choulue) ? player.storage.zxin_choulue : [];
      const usable = recorded
        .map((entry) => (typeof entry === "string" ? { name: entry } : entry))
        .filter((record) => {
          if (record.name === "shan" || record.name === "wuxie") return false;
          if (record.name === "tao") return player.hp < player.maxHp;
          const cardData = { name: record.name, isCard: true };
          if (record.nature) cardData.nature = record.nature;
          const info = get.info(cardData);
          if (info && (info.notarget || info.selectTarget === 0)) return true;
          return game.hasPlayer((current) => player.canUse(cardData, current, false));
        });
      if (!usable.length) {
        return;
      }
      let chosen;
      if (usable.length === 1) {
        chosen = usable[0];
      } else {
        const entries = usable.map((record) => {
          const entry = [get.type(record.name), "", record.name];
          if (record.nature) entry.push(record.nature);
          return entry;
        });
        const result = await player
          .chooseButton(["筹略：选择一张牌视为使用", [entries, "vcard"]], true)
          .forResult();
        if (!result || !result.bool || !result.links || !result.links.length) {
          return;
        }
        chosen = { name: result.links[0][2], nature: result.links[0][3] };
      }
      const cardData = { name: chosen.name, isCard: true };
      if (chosen.nature) cardData.nature = chosen.nature;
      await player.chooseUseTarget(
        cardData,
        "筹略：视为使用【" + get.translation({ name: chosen.name, nature: chosen.nature }) + "】",
        false,
        true
      );
    },
    group: "zxin_choulue_record",
    subSkill: {
      record: {
        charlotte: true,
        forced: true,
        silent: true,
        popup: false,
        trigger: {
          player: "damageEnd",
        },
        filter(event, player) {
          if (!event.card || event.num <= 0) return false;
          const type = get.type(event.card);
          if (type !== "basic" && type !== "trick") return false;
          const name = get.name(event.card);
          const nature = get.nature(event.card) || "";
          return !(player.storage.zxin_choulue || []).some((entry) => {
            const record = typeof entry === "string" ? { name: entry, nature: "" } : entry;
            return record.name === name && (record.nature || "") === nature;
          });
        },
        async content(event, trigger, player) {
          if (!Array.isArray(player.storage.zxin_choulue)) {
            player.storage.zxin_choulue = [];
          }
          player.storage.zxin_choulue.push({
            name: get.name(trigger.card),
            nature: get.nature(trigger.card),
          });
          player.markSkill("zxin_choulue");
        },
      },
    },
    ai: {
      order: 7,
    },
  },
  "zxin_xinghun": {
    enable: "phaseUse",
    usable: 1,
    audio: "ext:界钟会/audio/skill:2",
    filter(event, player) {
      return game.hasPlayer((current) => current !== player);
    },
    async content(event, trigger, player) {
      await player.draw(5);
      const num = Math.min(5, player.countCards("h"));
      if (num <= 0) return;
      const chooseResult = await player
        .chooseCard({
          prompt: `星魂：选择${num}张手牌展示`,
          position: "h",
          selectCard: num,
          forced: true,
          ai(card) {
            return get.name(card) === "sha" ? 15 : 1;
          },
        })
        .forResult();
      if (!chooseResult?.bool || !chooseResult.cards?.length) return;
      const shown = chooseResult.cards.slice();
      await player.showCards(shown, get.translation(player) + "发动了【星魂】");
      const targetResult = await player
        .chooseTarget({
          prompt: "星魂：选择一名其他角色",
          filterTarget: (card, p, target) => target !== p,
          forced: true,
          ai(target) {
            return get.effect(target, { name: "sha" }, _status.event.player, _status.event.player);
          },
        })
        .forResult();
      const target = targetResult?.bool && targetResult.targets?.length ? targetResult.targets[0] : null;
      const used = [];
      if (target) {
        for (const card of shown) {
          if (!target.isIn() || !player.getCards("h").includes(card)) continue;
          if (get.name(card) !== "sha") continue;
          if (!player.canUse(card, target, false, null)) continue;
          await player.useCard({
            card,
            targets: [target],
            addCount: false,
            nodistance: true,
          });
          used.push(card);
        }
      }
      const unused = shown.filter((card) => !used.includes(card));
      if (!unused.length) return;
      const moveResult = await player
        .chooseToMove("星魂：将任意张未使用的展示牌按任意顺序置于牌堆顶", true)
        .set("list", [
          ["牌堆顶", []],
          ["未使用展示牌", unused],
        ])
        .set("processAI", (list) => {
          const handCards = list[1][1].slice();
          const topCards = handCards
            .filter((card) => get.value(card, player) <= 5)
            .sort((a, b) => get.value(a, player) - get.value(b, player));
          return [topCards, handCards.filter((card) => !topCards.includes(card))];
        })
        .forResult();
      if (!moveResult?.bool || !moveResult.moved?.[0]?.length) return;
      const ordered = moveResult.moved[0].filter((card) => player.getCards("h").includes(card));
      if (ordered.length) {
        await player.lose(ordered, ui.cardPile, "insert");
      }
    },
    ai: {
      order: 6,
      result: {
        player: 1,
      },
    },
  },
  "zxin_tiantao": {
    audio: "mbtiantao",
    locked: true,
    forced: true,
    trigger: {
      player: "phaseJieshuBegin",
    },
    async content(event, trigger, player) {
      const positions = ["h", "e", "j"];
      const map = { h: "手牌区", e: "装备区", j: "判定区" };
      const result = await player
        .chooseControl(positions.map((pos) => map[pos]))
        .set("prompt", "天涛：选择一个区域并弃置其中所有的牌")
        .set("ai", (event, player2) => {
          let bestPos = "h";
          let bestScore = -Infinity;
          for (const pos of positions) {
            let score = -get.value(player2.getCards(pos));
            for (const target of game.filterPlayer((current) => current !== player2)) {
              const eff =
                get.effect(target, { name: "guohe_copy", position: pos }, player2, player2) +
                get.effect(target, { name: "sha" }, player2, player2);
              if (eff > 0) score += eff;
            }
            if (score > bestScore) {
              bestScore = score;
              bestPos = pos;
            }
          }
          return map[bestPos];
        })
        .forResult();
      if (!result?.control || result.control === "cancel2") return;
      const pos = positions.find((p) => map[p] === result.control);
      if (!pos) return;
      const ownCards = player.getCards(pos);
      if (ownCards.length) {
        await player.discard(ownCards);
      }
      const count = ownCards.length;
      const targetResult = await player
        .chooseTarget({
          prompt: `天涛：选择任意名其他角色，弃置其${map[pos]}内的${count}张牌并令其失去1点体力`,
          filterTarget: (card, p, target) => target !== p,
          selectTarget: [0, Infinity],
          forced: true,
          ai(target) {
            return (
              get.effect(target, { name: "guohe_copy", position: pos }, player, player) +
              get.effect(target, { name: "sha" }, player, player)
            );
          },
        })
        .forResult();
      if (targetResult?.bool && targetResult.targets?.length) {
        for (const target of targetResult.targets) {
          if (!target.isIn()) continue;
          const n = Math.min(count, target.getDiscardableCards(player, pos).length);
          if (n > 0) {
            await player.discardPlayerCard({ target, position: pos, selectButton: n, forced: true });
          }
          await target.loseHp();
        }
      }
    },
  },
  "zxin_shenpei": {
    audio: "mbshenpei",
    limited: true,
    skillAnimation: true,
    animationColor: "metal",
    derivation: ["zxin_huitian"],
    trigger: {
      player: "dying",
    },
    check(event, player) {
      return !player.canSave(player) || player.countCards("hs", (card) => get.tag(card, "save")) <= -player.hp;
    },
    async content(event, trigger, player) {
      player.awakenSkill(event.name);
      const num = game.getAllGlobalHistory("everything", (evt) => {
        if (evt.name !== "dying" || evt.player !== player) {
          return false;
        }
        return true;
      }).length;
      if (num > 0) {
        await player.recover(player.maxHp - player.hp);
        if (game.hasPlayer((current) => current !== player)) {
          const result = await player
            .chooseTarget(`神霈：选择一名其他角色对其造成${num}点雷电伤害`, true, lib.filter.notMe)
            .set("ai", (target) => get.damageEffect(target, player, player, "thunder"))
            .forResult();
          if (result?.bool && result.targets?.length) {
            player.line(result.targets, "thunder");
            await result.targets[0].damage(num, "thunder", player);
          }
        }
      }
      await player.addSkills("zxin_huitian");
    },
  },
  "zxin_huitian": {
    audio: "mbhuitian",
    mark: true,
    marktext: "回",
    intro: {
      name: "回天",
      content(storage, player) {
        const count = player.storage.zxin_huitian_turns || 0;
        return `已发动回天执行了${count}个回合；每轮开始时，若已执行9个回合，你死亡。`;
      },
      markcount(storage, player) {
        return player.storage.zxin_huitian_turns || 0;
      },
    },
    trigger: {
      global: ["roundStart", "phaseEnd"],
    },
    filter(event, player, name) {
      if (name === "roundStart") {
        return (player.storage.zxin_huitian_turns || 0) >= 9;
      }
      return event.skill !== "zxin_huitian";
    },
    async cost(event, trigger, player) {
      if (event.triggername === "roundStart") {
        event.result = {
          bool: true,
          die: true,
        };
      } else {
        const count = player.storage.zxin_huitian_turns || 0;
        event.result = await player
          .chooseBool("回天：是否摸一张牌并执行一个额外的回合？")
          .set("choice", count < 8)
          .forResult();
      }
    },
    async content(event, trigger, player) {
      if (event.triggername === "roundStart") {
        await player.die();
      } else {
        await player.draw();
        player.storage.zxin_huitian_turns = (player.storage.zxin_huitian_turns || 0) + 1;
        player.updateMark("zxin_huitian");
        player.insertPhase(event.name);
      }
    },
  },
}
