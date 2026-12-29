import { lib } from "../../../noname.js";

/**
 * 给某个技能绑定"某皮肤专属语音 + 台词"
 *
 * @param {string} skillId     技能 id
 * @param {string} playerName  武将/皮肤 id（如 "sp_zxin_jiangwei"）
 * @param {string[]} audioFiles 音频路径列表
 * @param {string[]} [lines]    对应台词（可选）
 */
export function bindVoice(skillId, playerName, audioFiles, lines) {
  const skill = lib.skill[skillId];
  if (!skill) {
    console.warn("❌ 技能 " + skillId + " 不存在");
    return;
  }

  // 加入 audioname 白名单
  if (!skill.audioname) skill.audioname = [];
  if (!skill.audioname.includes(playerName)) {
    skill.audioname.push(playerName);
  }

  // 挂到 audioname2
  if (!skill.audioname2) skill.audioname2 = {};
  skill.audioname2[playerName] = audioFiles;

  // 台词注入
  for (let i = 0; i < audioFiles.length; i++) {
    const key = "#" + audioFiles[i].replace(/\.mp3$/, "");
    if (lines && lines[i]) {
      lib.translate[key] = lines[i];
    }
  }
}