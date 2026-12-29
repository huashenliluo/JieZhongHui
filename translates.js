import { lib, game, ui, get, ai, _status } from "../../../noname.js";
export const translates = {
    // 技能名称翻译
    // 界钟会
    zxin_quanji: "权计",
    zxin_zili: "自立",
    zxin_paiyi: "排异",
    zxin_paiyi_backup: "排异",

    // 星黄忠
    zxin_shidi: "势敌",
    zxin_yishi: "义释",
    zxin_qishe: "骑射",
    zxin_qishe_backup: "骑射",

    // 张春华
    zxin_jueqing: "绝情",
    zxin_jueqing_rewrite: "绝情·改",
    zxin_shangshi: "伤逝",
    zxin_jianmie: "翦灭",

    // 沙摩柯
    zxin_jili: "蒺藜",

    // 谋关羽
    zxin_wusheng: "武圣",
    zxin_yijue: "义绝",

    // SP貂蝉
    zxin_lihun: "离魂",
    zxin_biyue: "闭月",

    // 武诸葛亮
    zxin_jincui: "尽瘁",
    zxin_qingshi: "情势",
    zxin_zhizhe: "智哲",

    // 曹纯
    sp_shanjia: "缮甲",
    sp_xshanjia: "缮甲",

    // 神赵云
    zxin_juejing: "绝境",
    zxin_longhun: "龙魂",
    zxin_zhanjiang: "斩将",

    // 神庞统
    sp_luansuo: "鸾锁",
    sp_fengliao: "凤燎",
    sp_kunyu: "鹍浴",

    // 麴义
    sp_fuqi: "伏骑",
    sp_jiaozi: "骄恣",

    // 马良
    zxin_zishu: "自书",
    zxin_yingyuan: "应援",

    // SP姜维
    zxin_kunfen: "困奋",
    zxin_fengliang: "逢亮",
    zxin_tiaoxin: "挑衅",

    // 马元义
    zxin_jibing: "集兵",
    zxin_wangjing: "往京",
    zxin_moucuan: "谋篡",
    zxin_binghuo: "兵祸",

    // 神郭嘉
    zxin_shuishi: "慧识",
    zxin_stianyi: "天翊",
    zxin_zuoxing: "佐幸",
    zxin_sghuishi: "辉逝",

    // 留赞
    zxin_fenyin: "奋音",
    zxin_liji: "力激",

    // 周宣
    zxin_wumei: "寤寐",
    zxin_zhanmeng: "占梦",

    // 神孙策
    zxin_yingba: "英霸",
    zxin_scfuhai: "覆海",
    zxin_pinghe: "冯河",

    // 势小乔
    zxin_heyun: "合韵",
    zxin_yinhui: "音洄",

    // 神张飞
    zxin_shencai: "神裁",
    zxin_xunshi: "巡使",

    // 张恭
    zxin_qianxin: "遣信",
    zxin_zhenxing: "镇行",

    // 刘琦
    zxin_wenji: "问计",
    zxin_tunjiang: "屯江",

    // 谋黄忠
    zxin_liegong: "烈弓",

    // 势陈到
    zxin_wanglie: "往烈",
    zxin_hongyi: "弘毅",

    // 势赵云
    zxin_wuyi: "武翊",
    zxin_cuifeng: "摧锋",

    // 夏侯霸
    zxin_baobian: "豹变",

    // SP赵云
    zxin_chongzhen: "冲阵",

    // 张翼
    zxin_zhiyi: "执义",

    // 李通
    zxin_tuifeng: "推锋",

    // 滕芳兰
    zxin_luochong: "落宠",
    zxin_aichen: "哀尘",

    // 神吕蒙
    zxin_shelie: "涉猎",
    zxin_gongxin: "攻心",

    // SP黄月英
    zxin_jiqiao: "机巧",
    zxin_linglong: "玲珑",

    // 界马超
    zxin_tieji: "铁骑",

    // 张昌蒲
    zxin_difei: "抵诽",
    zxin_yanjiao: "严教",

    // 神刘备
    zxin_longnu: "龙怒",
    zxin_jieying: "结营",

    // 王平
    zxin_fejun: "飞军",
    zxin_binglve: "兵略",

    // 势周瑜
    zxin_chiyun: "炽沄",
    zxin_yanhui: "焰洄",
    zxin_fentao: "焚涛",
    zxin_xiongzi: "雄姿",

    // 界黄忠
    re_zxin_liegong: "烈弓",

    // 陆抗
    zxin_qianjie: "谦节",
    zxin_jueyan: "决堰",
    zxin_poshi: "破势",
    zxin_huairou: "怀柔",

    // 谋黄盖
    zxin_kurou: "苦肉",
    zxin_zhaxiang: "诈降",

    // 刘晔
    zxin_polou: "破橹",
    zxin_choulue: "筹略",

    // 神姜维
    zxin_xinghun: "星魂",
    zxin_tiantao: "天涛",
    zxin_shenpei: "神霈",
    zxin_huitian: "回天",

    // 已注释武将：诸葛瞻
    zxin_zuilun: "罪论",
    zxin_fuyin: "父荫",
    zxin_fuyin_awakened: "父荫·改",
    // 已注释技能
    /* zxin_manyon: "蛮勇",*/
    /*zxin_shameng: "歃盟",*/

    // 技能描述翻译
    // 界钟会
    zxin_quanji_info: "你可于以下时机发动“权计”：1.出牌阶段结束时（需手牌数大于等于体力值）；2.受到1点伤害后；3.其他角色获得你的牌后。你摸两张牌，然后令当前回合角色将一张手牌置于你的武将牌上，称为“权”；你的手牌上限+X（X为“权”的数量）。",
    zxin_zili_info: `觉醒技，每个准备阶段开始时，若“权”的数量大于等于2，你摸两张牌并回复1点体力，然后你获得技能${get.poptip("zxin_paiyi")}`,
    zxin_paiyi_info: "出牌阶段限一次，你可以移去武将牌上一张“权”，然后令一名角色摸两张牌。若该角色为你，你回复1点体力，然后你可以对任意名手牌数小于你的角色造成1点伤害；若该角色不为你且其手牌数大于你，你对其造成2点伤害。",

    // 星黄忠
    zxin_shidi_info: "锁定技，你的回合内，计算与其他角色距离-1，出杀次数+1，你使用的黑色【杀】不可被响应；你的回合外，其他角色计算与你距离+1，你不能响应其他角色对你使用的红色【杀】，且受到红色【杀】的伤害后摸一张牌。准备与结束阶段，你摸一张牌。",
    zxin_yishi_info: "当你对其他角色造成伤害时，你可以防止此伤害。若其装备区或判定区有牌，获得其中至多等同于伤害值的牌；否则你弃置其等同于伤害值的手牌，然后摸等量张牌。",
    zxin_qishe_info: "你可以将一张装备牌当【酒】或【杀】使用，你的手牌上限+X（X为你装备区内牌的数量）。",

    // 张春华
    zxin_jueqing_info: "当你对其他角色造成非传导伤害时，你可以令此伤害翻倍，然后失去等量体力。若如此做，伤害结算结束后你修改【绝情】。",
    zxin_jueqing_rewrite_info: "锁定技，你即将造成的伤害视为失去体力。",
    zxin_shangshi_info: "当你的手牌数小于X时，你可以摸至X张（X为你已损失体力值）。",
    zxin_jianmie_info: "出牌阶段限一次，你可以选择一名其他角色，你与其同时选择一个颜色，然后弃置各自选择颜色的手牌，若你/其以此法弃置了更多手牌，则你/其视为对其/你使用一张【决斗】。若你以此法弃置了牌，则本回合你使用与弃置牌颜色不同的牌无次数限制。",

    // 沙摩柯
    zxin_jili_info: "当你于一回合内使用或打出的牌数达到X时，你可以摸X+1张牌（X为你的攻击范围）。出牌阶段限一次，你可以弃置至少一张牌，然后从弃牌堆中获得攻击范围与弃置牌数相等的武器牌（若有多张则选择一张）；若弃牌堆中没有符合条件的武器牌，你摸等量张牌。然后本回合你使用【杀】的次数+1。",

    // 谋关羽
    zxin_wusheng_info: "你可以将一张手牌当作【杀】使用或打出。出牌阶段开始时，你可以指定一名其它角色。此阶段：你对其使用【杀】无距离限制、无次数限制且不计入限制的次数；使用【杀】指定其为目标后，摸两张牌；你对其使用三张【杀】后，不可再指定其为你使用【杀】的目标。",
    zxin_yijue_info: "锁定技，每名其他角色每局游戏限一次，当你受到其它角色造成的伤害时，若此伤害会令你进入濒死状态，防止此伤害，然后本回合其不能对你使用牌。当你对曾以此法防止过伤害的角色造成伤害时，若此伤害会令其进入濒死状态，防止此伤害，然后本回合你不能对其使用牌。",

    // SP貂蝉
    zxin_lihun_info: "出牌阶段限一次，你可以弃置一张手牌，然后获得一名其他角色的所有牌。若该角色为男性，本阶段你对其造成的伤害+1。出牌阶段结束时，若其未死亡，你须交给其等同于其体力值张牌，然后翻面。",
    zxin_biyue_info: "结束阶段，你可以摸一张牌，若你没有手牌，则改为摸两张牌。",

    // 武诸葛亮
    zxin_jincui_info: "锁定技，游戏开始时，你将手牌摸至七张。准备阶段或结束阶段，将体力值回复至体力上限，然后观看牌堆顶X张牌，将其以任意顺序置于牌堆顶或牌堆底（X为你的体力值）。",
    zxin_qingshi_info: "你于出牌阶段内使用牌时，若你手牌中有同名牌，你可以选择一项：令此牌不可响应且造成的伤害+1；令任意名其他角色各摸一张牌；摸体力值张牌，且本回合不能再选择此选项。",
    zxin_zhizhe_info: "限定技，出牌阶段，你可复制一张手牌并获得之。此牌不计入手牌上限，且不可于弃牌阶段弃置。当你使用或打出此牌后，本回合不能再使用或打出此牌。当此牌不因重铸而进入弃牌堆或被其他角色获得后，你收回此牌。",

    // 曹纯
    sp_shanjia_info: "游戏开始时，你获得3枚“损”标记。当你失去一张装备牌后，你失去1枚“损”标记。出牌阶段限一次，你可以摸X张牌（X为3+本局游戏你失去的装备牌数），然后你可以使用一张不计入限制次数的【杀】，本阶段你使用下X张手牌时弃置一张牌（X为你拥有的“损”标记数）。本阶段结束时，若你本阶段未因此法弃置过非装备牌，则你可以视为使用一张无距离限制且不可被响应的【杀】。",
    sp_xshanjia_info: "出牌阶段限一次，你可以摸体力值上限张牌然后弃置3-X张牌（X为你本局游戏失去的装备数且至多为3），这些牌不计入你的手牌上限，若你未以此法弃置：基本牌，你可以视为使用一张无距离限制且不计入限制次数的普通【杀】；锦囊牌：此阶段你使用牌无距离限制；装备牌：此阶段你的出杀次数+1。",

    // 神赵云
    zxin_juejing_info: "锁定技，你跳过摸牌阶段且不能失去体力上限。你的手牌数始终为X（X初始为4）。回合开始时，你将体力值调整为1，然后令X增加你因此失去的体力值数。当你进入或脱离濒死后，X+1。",
    zxin_longhun_info: "你可以将同花色的一至两张牌按下列规则使用或打出：红桃当【桃】，方块当火【杀】，梅花当【闪】，黑桃当【无懈可击】。若你以此法转化了两张牌，则此牌回复值或伤害值+1，且你可以弃置一名角色的一张牌。",
    zxin_zhanjiang_info: "准备阶段，若场上有【青釭剑】，你可以获得之。",

    // 神庞统
    sp_luansuo_info: "锁定技，你的回合内，所有角色不能弃置手牌。你的回合开始时，所有角色的当前手牌均视为无色的【铁索连环】直到有与原牌花色相同的牌进入弃牌堆或回合结束。",
    sp_fengliao_info: "锁定技，转换技，当你使用牌指定唯一目标时，阳：你令目标摸两张牌；阴：你对目标造成2点火焰伤害。",
    sp_kunyu_info: "锁定技，你的体力上限始终为1。你死亡时，将牌堆中的一张火属性伤害牌移出游戏，然后防止死亡并将体力值回复至1点。",

    // 麴义
    sp_fuqi_info: "锁定技，你与其距离为1的其他角色非锁定技失效且不能响应你使用的牌。摸牌阶段，你多摸X张牌（X为受伏骑影响角色数*2）。",
    sp_jiaozi_info: "锁定技，当你造成伤害时，若你的手牌数为全场最多，此伤害+1。",

    // 马良
    zxin_zishu_info: "锁定技，你的回合内，当你不因此技能获得牌后，摸一张牌；你的回合外，当你获得牌后，弃置一张牌。",
    zxin_yingyuan_info: "当你于回合内使用的牌置入弃牌堆后，你可以将此牌交给一名角色并摸一张牌（若为自己，不摸牌且每回合次数至多为你的体力值上限）。相同牌名每回合限一次。",

    // SP姜维
    zxin_kunfen_info: "锁定技，结束阶段，你失去1点体力，然后摸两张牌。",
    zxin_fengliang_info: `觉醒技，当你进入濒死状态时，你增加1点体力上限并将体力回复至体力上限，然后修改【困奋】并获得${get.poptip("zxin_tiaoxin")}、${get.poptip("bazhen")}、${get.poptip("ollongdan")}。`,
    zxin_tiaoxin_info: "出牌阶段限一次，你可以选择一名手牌或装备区有牌的其他角色。其可以选择对你使用一张【杀】；若其未使用或此杀未对你造成伤害，你弃置其一张牌，然后你将此技能修改为出牌阶段限两次。",

    // 马元义
    zxin_jibing_info: `摸牌阶段开始时，你将牌堆顶的两张牌置于武将牌上，称为“兵”。当你需要使用或打出【杀】或【闪】时，你可以将一张“兵”牌当做【杀】或【闪】使用或打出。当一名角色因${get.poptip("zxin_binghuo")}进行判定时，判定牌生效前，你可以失去1点体力，然后打出一张“兵”牌代替之。`,
    zxin_wangjing_info: `当你通过${get.poptip("zxin_jibing")}转化使用或打出【杀】或【闪】时，若对方体力值大于等于你，你摸两张牌。`,
    zxin_moucuan_info: `觉醒技，准备阶段开始时，若你的“兵”数大于等于3，你获得${get.poptip("zxin_binghuo")}。`,
    zxin_binghuo_info: `结束阶段，若你本回合使用或打出过${get.poptip("zxin_jibing")}转化的牌，你可以选择一名其他角色判定，若结果为黑色，其受到2点雷电伤害。`,

    // 神郭嘉
    zxin_shuishi_info: "出牌阶段限一次，你可以展示牌堆顶五张牌，若你的体力上限小于10，则增加X点体力上限（X为获得牌中包含的花色数）；然后你将这些牌交给一名角色，若其手牌数为全场最多，则其加1点体力上限并回复1点体力。",
    zxin_stianyi_info: `觉醒技，准备阶段，若所有存活角色在本局游戏中均受到过伤害，你加2点体力上限并回复1点体力，然后令一名角色获得技能${get.poptip("zxin_zuoxing")}。`,
    zxin_zuoxing_info: "出牌阶段，若令你获得此技能的角色存活且体力上限大于1，你可以令其减1点体力上限，然后你视为使用一张本回合未以此法使用过的普通锦囊牌。",
    zxin_sghuishi_info: "限定技，出牌阶段，若你的体力上限大于2，你可以减2点体力上限并选择一名角色，令其摸四张牌且该角色当前未触发的觉醒技视为满足觉醒条件。",

    // 留赞
    zxin_fenyin_info: "锁定技，一名角色的回合内，当一张牌进入弃牌堆后，若本回合没有过与此牌花色相同的卡牌进入过弃牌堆，则你摸两张牌。",
    zxin_liji_info: "出牌阶段限X+1次，你可以弃置一张牌并对一名其他角色造成1点伤害。（X为本回合进入过弃牌堆的卡牌数除以8，若当前回合开始时存活角色数小于5则改为除以4，向上取整）",

    // 周宣
    zxin_wumei_info: "每轮限一次。回合开始前，你可令一名角色摸一张牌并执行一个额外回合。",
    zxin_zhanmeng_info: "当你使用牌时，你可以选择本回合未选择过的一项：1.上一回合内，若没有同名牌被使用过，你获得一张非伤害牌；2.下一回合内，当同名牌首次被使用后，你获得一张伤害牌；3.弃置一名其他角色两张牌并令其失去1点体力。",

    // 神孙策
    zxin_yingba_info: "出牌阶段限一次，你可以选择一名体力值上限大于1的其他角色，令其失去1点体力，减少1点体力上限并获得“平定”标记，然后你减少1点体力上限。你对拥有“平定”标记的角色使用牌没有距离限制且不计入次数/没有次数限制）。",
    zxin_scfuhai_info: "锁定技，拥有“平定”标记的角色不能响应你对其使用的牌。你使用牌指定有“平定”标记的角色为目标时，摸一张牌（每回合你至多以此法获得四张牌）。拥有“平定”标记的角色死亡时，你增加X点体力上限并摸X张牌（X为其拥有的“平定”标记数）。",
    zxin_pinghe_info: `锁定技，你的手牌数上限等于体力上限。当你受到其他角色造成的伤害时，若你有手牌且体力上限大于1，则防止本次伤害，然后减少1点体力值上限并选择一项：1.将1张牌交给一名其他角色；2.重铸1张牌。若你拥有技能${get.poptip("zxin_yingba")}，令伤害来源获得1个“平定”标记。`,

    // 势小乔
    zxin_heyun_info: "出牌阶段限两次，你可选择一名与你有相同技能的角色，然后你失去一个技能并令其摸两张牌。",
    zxin_yinhui_info: "每轮开始时，你可清除因此获得的技能，然后你选择一名其他角色当前拥有的一个技能获得之。",

    // 神张飞
    zxin_shencai_info: "出牌阶段限一次，你可以令一名其他角色判定。你获得此判定牌，然后若此判定牌包含以下要素中的任意一个，则其失去已有的下列效果，并获得对应的效果：体力：当其受到伤害后，其失去等量的体力；武器：其不能使用牌响应【杀】；打出：当其失去手牌后，其再随机弃置一张手牌（不嵌套触发）；距离：其结束阶段开始时，其翻面；若均不包含，你获得其区域里的一张牌，其获得一枚“死”并获得如下效果：其角色手牌上限- X、其回合结束时，若X大于场上存活人数，则其死亡（X为其“死”标记数）。出牌阶段开始时，你从牌堆中随机获得一张多目标锦囊牌或【丈八蛇矛】。",
    zxin_xunshi_info: "锁定技，你的多目标锦囊牌均视为无色【杀】；当你使用无色牌时（这些牌无距离与次数限制且可以额外指定任意个目标），你令【神裁】的次数使用次数上限+1（至多加至5）。",

    // 张恭
    zxin_qianxin_info: "出牌阶段限两次，你可以将一张牌置于一名其他角色的武将牌上，称为“信”（每名角色至多拥有1张“信”）。拥有“信”的角色准备阶段选择一项：1.弃置“信”，令你摸三张牌并回复1点体力；2.获得“信”，本回合手牌上限-3。",
    zxin_zhenxing_info: "结束阶段或当你受到1点伤害后，你可以观看牌堆顶三张牌，然后选择其中一种花色的所有牌获得，其余牌以原顺序放回牌堆顶。",

    // 刘琦
    zxin_wenji_info: "出牌阶段限一次，你可以选择一名有牌的其它角色并选择一种牌的类型，令其交给你一张牌。若其交给你的牌类型不符，其非锁定技失效且失去1点体力。你于此阶段使用同类型牌不可被响应且摸一张牌。",
    zxin_tunjiang_info: "结束阶段，若你未于本回合的出牌阶段内造成过伤害，则你可以摸X张牌（X为场上势力数+2）。",

    // 谋黄忠
    zxin_liegong_info: "当你使用牌或成为其他角色使用牌的目标后，你记录此牌花色。当你使用【杀】指定目标后，你可以展示牌堆顶X张牌（X为已记录花色数减1），每有一张展示牌与已记录花色相同，此【杀】伤害+1，且直到当前回合结束，目标不能使用与你已记录花色相同的牌，此【杀】结算后，你从牌堆获得每种已记录花色各一张牌，然后清除记录。出牌阶段限一次，你可以将一张与已记录花色不同的牌当不计入限制次数的普通【杀】使用。",

    // 势陈到
    zxin_wanglie_info: "出牌阶段开始时，你可以选择一张手牌，你于此阶段使用此牌无距离限制且不可被响应。你使用此牌结算后，不能再于本阶段对其他角色使用牌。",
    zxin_hongyi_info: "锁定技，游戏开始时，你获得5枚“毅”标记；你造成或受到1点伤害后，获得1枚“毅”标记（上限5枚）。准备阶段开始时，若你有“毅”标记，你选择一项执行，并于结束阶段执行另一项：1.摸X张牌；2.移去所有“毅”标记并视为使用X张无距离限制的普通【杀】（X为准备阶段时“毅”标记数）。",

    // 势赵云
    zxin_wuyi_info: `若你从手牌中使用或打出基本牌的牌名数为：1.你视为拥有${get.poptip("ollongdan")}、${get.poptip("zxin_chongzhen")}，且每轮限一次，你可以视为使用或打出一张【杀】或【闪】；2.你使用牌无距离和次数限制；3.你的手牌数始终为4。`,
    zxin_cuifeng_info: "每轮限两次，每回合结束时，你可以视为对当前回合角色使用一张【决斗】，此【决斗】伤害值+X（X为本回合所有角色打出【杀】的次数，含本次决斗过程中打出的【杀】）。",

    // 夏侯霸
    zxin_baobian_info: `锁定技，回合开始，或当你造成或受到1点伤害后，你从${get.poptip("sbshensu")}、${get.poptip("sbpaoxiao")}、${get.poptip("zxin_tiaoxin")}中选择一个获得。若你已获得全部技能，则改为摸两张牌。`,

    // SP赵云
    zxin_chongzhen_info: `当你使用或打出由${get.poptip("ollongdan")}转化的【杀】或【闪】时，你可以选择一项：1.获得对方的一张手牌；2.对其造成1点伤害。若其因此失去了最后一张手牌或进入濒死，你摸两张牌。`,

    // 张翼
    zxin_zhiyi_info: "锁定技，若你于一个回合内使用或打出过基本牌或普通锦囊牌，则此回合的结束阶段，你选择一项：1.视为使用一张本回合你使用或打出过的基本牌或普通锦囊牌（无距离限制），若此牌造成了伤害，你执行另一项；2.摸X张牌（X为你本回合使用或打出过基本牌或普通锦囊牌的次数）。",

    // 李通
    zxin_tuifeng_info: "回合开始或当你受到伤害后，你可以将牌堆顶一张牌置于武将牌上，称为“锋”，且你获得对你造成伤害的牌。准备阶段，你移去至少1张“锋”并回复1点体力，摸两倍数量的牌，本回合你可以多使用X张【杀】（X为你以此法移去的“锋”数）。",

    // 滕芳兰
    zxin_luochong_info: "每轮游戏开始时，你可以弃置任意名角色区域内共计至多4张牌。若你弃置了同一名角色区域内超过两张牌，你选择一项：1.失去1点体力；2.此技能可弃置牌数-1。",
    zxin_aichen_info: `锁定技，若牌堆剩余牌数：大于80，当你因${get.poptip("zxin_luochong")}弃置一名角色区域内的牌后，你摸等量的牌；大于等于40，你跳过弃牌阶段且你使用梅花牌无次数限制且不可被响应；小于40，你不能响应黑桃牌。`,

    // 神吕蒙
    zxin_shelie_info: "摸牌阶段开始时，你可以亮出牌堆顶的五张牌，然后获得其中花色不相同的牌各一张，其余的牌置入弃牌堆。回合结束时，若你于本回合内使用或弃置的牌包含四种花色，你可以执行一个额外的摸牌阶段或出牌阶段。",
    zxin_gongxin_info: "出牌阶段限一次，你可以观看一名其他角色的手牌，然后选择一项：1.弃置其中一张；2.获得其中一张红桃牌；3.将其中一张置于牌堆顶。",

    // SP黄月英
    zxin_jiqiao_info: "出牌阶段限一次，你可以弃置任意张牌，然后展示牌堆顶两倍的牌，获得其中的锦囊牌，若你获得的锦囊牌数小于你的体力值上限，你额外获得其中的基本牌。这些牌本回合不计入手牌上限。",
    zxin_linglong_info: `锁定技，若你未装备：武器牌，你的攻击范围+1且出杀次数+1；防具牌，你视为装备着【八卦阵】；坐骑牌，你的手牌上限等于体力上限；宝物牌，你视为拥有${get.poptip("reqicai")}与${get.poptip("rejizhi")}。若以上均满足，你使用【杀】和普通锦囊牌不可被其他角色响应且普通锦囊牌造成的伤害+1。`,

    // 界马超
    zxin_tieji_info: "当你使用【杀】指定一名角色为目标后，你可以令其非锁定技失效且不能响应此【杀】，并选择一项：1.摸两张牌；2.获得其一张牌。然后你进行判定，其需弃置一张与判定牌点数、花色均相同的牌，否则此【杀】伤害+1且不计入限制的次数。",

    // 张昌蒲
    zxin_difei_info: "锁定技，当你受到伤害后，你令一名角色摸两张牌或弃置一名角色一张牌，然后展示所有手牌，若伤害来源不为牌或你手中没有与造成伤害的牌花色相同的牌，则你回复1点体力。",
    zxin_yanjiao_info: "出牌阶段限一次，你可以将手牌中一种花色的所有牌交给一名其它角色，然后你摸两倍数量的牌并对其造成X点伤害（X为你交出的牌数的一半，向上取整）。直到你的下一个出牌阶段开始前，你与其体力值发生变化时，你摸一张牌。",

    // 神刘备
    zxin_longnu_info: `转换技，锁定技，游戏开始时你可以转换此技能状态，出牌阶段开始时，阳：你失去1点体力并摸三张牌，此阶段你的出杀次数+1，且红色牌只能当无距离限制且不可被响应的火【杀】使用；阴：你失去1点体力上限并摸当前体力上限张牌，此阶段你的锦囊牌只能当无次数限制、伤害+1且可以额外指定一个目标的雷【杀】使用。`,
    zxin_jieying_info: "锁定技，你始终处于连环状态，你的手牌上限+2；处于连环状态的其他角色手牌上限-2；结束阶段，你令一名其他角色进入连环状态；你受到自己造成的属性伤害-1。",

    // 王平
    zxin_fejun_info: "出牌阶段限一次，你可以重铸一张牌，然后选择一名其他角色并选择一项：1.令其交给你一张牌；2.弃置其一张牌并对其造成1点伤害。",
    zxin_binglve_info: `锁定技，当你发动${get.poptip("zxin_fejun")}后，你摸两张牌并回复1点体力。`,

    // 势周瑜
    zxin_chiyun_info: "你每阶段首次获得牌后，你可以交给一名其他角色任意张牌，其选择一项：1.展示所有手牌，你对其造成1点火焰伤害；2.你摸交给其两倍数量的牌，然后横置其。",
    zxin_yanhui_info: "你使用牌指定目标时，可以弃置一名目标角色的一张牌，其本回合不能使用此颜色的牌。此阶段结束时，你选择一项：1.对一名本回合因此被弃置过牌的角色造成1点火焰伤害；2.摸X张牌（X为本回合失去过手牌的角色数）。",
    zxin_fentao_info: "锁定技，横置的其他角色受到属性伤害时，其选择一项：1.令此伤害+1；2.弃置所有手牌。",
    zxin_xiongzi_info: "限定技，准备阶段，你可以令你的技能改为执行所有选项，然后你摸两张牌并横置所有其他角色。",

    // 界黄忠
    re_zxin_liegong_info: `你使用【杀】可选择此杀点数距离内的角色为目标。当你使用【杀】指定一个目标后，你可以根据下列条件执行对应效果：1.目标手牌数小于等于你的手牌数，此【杀】不可被响应；2.目标体力值大于等于你的体力值，此【杀】伤害+1；${get.poptip("rule_chengshi")}：你摸一张牌，且此【杀】结算结束后，你弃置目标一张牌。`,

    // 陆抗
    zxin_qianjie_info: "锁定技，当你横置时，防止之。你不能成为延时锦囊牌的目标。你不能发起拼点且其他角色不能与你拼点。",
    zxin_jueyan_info: `回合开始时，你可以废除一个装备栏并摸两张牌，然后获得对应效果：武器栏，你使用【杀】的次数上限+3；防具栏，摸牌阶段多摸三张牌且手牌上限+3；坐骑栏，你使用牌无距离限制；宝物栏，你获得技能${get.poptip("rejizhi")}。`,
    zxin_poshi_info: `觉醒技，准备阶段，若你已废除全部装备栏或你的体力值为1，你减1点体力上限并摸两张牌，失去${get.poptip("zxin_jueyan")}并获得${get.poptip("zxin_huairou")}。`,
    zxin_huairou_info: "出牌阶段，你可以重铸手牌中所有装备牌。",

    // 谋黄盖
    zxin_kurou_info: "每轮开始时，你可以交给一名其他角色任意张牌，失去等量体力并摸等量牌，若你交出的牌中有对方手牌中缺少类型的牌，则你本轮的出牌阶段开始时，你可以重复此流程。当你失去1点体力后，你获得2点护甲。",
    zxin_zhaxiang_info: "锁定技，摸牌阶段，你多摸x张牌。你于回合内使用的前x张基本牌或普通锦囊牌无距离和次数限制、不可被响应且不计入限制的次数（x为你已损失体力值+1）。你的手牌上限始终等于你的体力上限。",

    // 刘晔
    zxin_polou_info: `锁定技，游戏开始时，你装备${get.poptip("zxin_piliche")}。回合开始时或当你受到1点伤害后，你选择一项：1.获得并使用${get.poptip("zxin_piliche")}；2.摸两张牌并选择是否将一张牌置于${get.poptip("zxin_piliche")}上。`,
    zxin_choulue_info: "出牌阶段开始时，你可以令一名其他角色交给你一张牌，然后你可以视为使用一张对你造成过伤害的基本牌或普通锦囊牌。",

    // 神姜维
    zxin_xinghun_info: "出牌阶段限一次，你可以摸五张牌并展示五张手牌，然后选择一名其他角色对其依次使用展示牌中所有的【杀】，流程结束后，你可将任意张展示牌中未使用的牌按任意顺序置于牌堆顶。",
    zxin_tiantao_info: "锁定技，结束阶段，你选择一个区域并弃置其中所有的牌，然后选择任意名其他角色弃置其相同区域内的等量张牌并令其失去1点体力。",
    zxin_shenpei_info: `限定技，当你进入濒死时，你可以回复体力至体力上限，然后对一名其他角色造成X点雷电伤害并获得${get.poptip("zxin_huitian")}（X为你本局游戏进入过濒死状态的次数）。`,
    zxin_huitian_info: "一名角色的回合结束时，若该回合不为回天触发的回合，你可以摸一张牌并执行一个额外的回合。每轮开始时，若你发动回天执行了9个回合，你死亡。",

    // 已注释技能
    /*zxin_manyon_info: "锁定技，摸牌阶段你多摸x张牌，且出牌阶段使用杀的次数+X（X为你当前攻击范围的一半且向上取整）。",*/
    /*zxin_shameng_info: "出牌阶段限一次，你可以弃置两张颜色相同的手牌并选择一名其他角色。该角色摸两张牌，然后你摸三张牌。这些牌不计入手牌上限。",*/
    /*zxin_zuilun_info: "结束阶段，你可以观看牌堆x张牌（x初始为3，每通过罪论获得三张牌则+1），然后你每满足以下一项条件便保留一张，然后将剩余的牌按任意顺序放回牌堆顶：1.你与此回合内造成过伤害；2.你于此回合内未弃置过牌；3.手牌数为全场最少。若均不满足，你与一名其他角色失去一点体力。",
    zxin_fuyin_info: "锁定技，每回合限一次，当你成为其他角色使用的【杀】或【决斗】的目标后，若你的手牌数小于该角色手牌数，此牌对你无效。当【罪论】观看数达到7后，你修改【父荫】。",
    zxin_fuyin_awakened_info:"锁定技，每回合限一次，当你成为其他角色使用的【杀】或【决斗】的目标后，若你的手牌数小于或等于该角色手牌数，此牌对你无效且你摸两张牌。,*/

    // 语音台词翻译
    // 界钟会
    "#ext:界钟会/audio/die/zxin_zhonghui:die": "伯约，我已无力回天......",
    "#ext:界钟会/audio/die/zxin_zhonghui1:die": "非吾不能，天亡我也！",
    "#ext:界钟会/audio/die/zxin_zhonghui2:die": "贪如火，不遏则燎原，欲如水，不遏则滔天......",
    "#ext:界钟会/audio/die/zxin_zhonghui3:die": "父亲！吾能自知，却终不能自制......",
    "#ext:界钟会/audio/skill/zxin_quanji1": "避其锋芒，权且忍让。",
    "#ext:界钟会/audio/skill/zxin_quanji2": "备兵驯马，以待战机。",
    "#ext:界钟会/audio/skill/zxin_quanji3": "权宜之计，不急一时。",
    "#ext:界钟会/audio/skill/zxin_quanji4": "君子报仇，十年不晚！",
    "#ext:界钟会/audio/skill/zxin_quanji5": "世无可抵，则深隐而待时。",
    "#ext:界钟会/audio/skill/zxin_quanji6": "审轻重然后动，量得失以居身。",
    "#ext:界钟会/audio/skill/zxin_quanji7": "缓急不在一时，吾等慢慢来过。",
    "#ext:界钟会/audio/skill/zxin_quanji8": "善算轻重，权审其宜。",
    "#ext:界钟会/audio/skill/zxin_zili1": "千载一时，鼎足而立！",
    "#ext:界钟会/audio/skill/zxin_zili2": "金鳞岂是池中之物？",
    "#ext:界钟会/audio/skill/zxin_zili3": "吾为王者，何居人下！",
    "#ext:界钟会/audio/skill/zxin_zili4": "顺应天时，随我举事！",
    "#ext:界钟会/audio/skill/zxin_zili5": "占据蜀地，自立为主！",
    "#ext:界钟会/audio/skill/zxin_zili6": "吾有伯约相助，复有何惧？！",
    "#ext:界钟会/audio/skill/zxin_zili7": "吾功名盖世，岂可复为人下？",
    "#ext:界钟会/audio/skill/zxin_zili8": "天赐良机，不取何为？",
    "#ext:界钟会/audio/skill/zxin_paiyi1": "艾命不尊，死有余辜",
    "#ext:界钟会/audio/skill/zxin_paiyi2": "非我族类，其心必异",
    "#ext:界钟会/audio/skill/zxin_paiyi3": "你只是我的绊脚石罢了！",
    "#ext:界钟会/audio/skill/zxin_paiyi4": "一川之地，岂容二虎？",
    "#ext:界钟会/audio/skill/zxin_paiyi5": "艾命不除，则必为大患！",
    "#ext:界钟会/audio/skill/zxin_paiyi6": "哼！贻人口实，汝命不久矣！",
    "#ext:界钟会/audio/skill/zxin_paiyi7": "坏吾大计者，罪死不赦！",
    "#ext:界钟会/audio/skill/zxin_paiyi8": "攻讦此子，获咎以除！",

    // 星黄忠
    "#ext:界钟会/audio/die/sp_zxin_huangzhong:die": "关云长义释黄某，吾又安忍射之......",

    // 张春华
    "#ext:界钟会/audio/die/zxin_zhangchunhua:die": "仲达负我！",

    // 沙摩柯
    "#ext:界钟会/audio/die/zxin_shamoke:die": "啊，我竟然会......",

    // 谋关羽
    "#ext:界钟会/audio/die/zxin_guanyu:die": "大哥，翼德，来生再于桃园，论豪情壮志......",
    "#ext:界钟会/audio/skill/zxin_wusheng1": "千军斩将而回，于某又有何难？",
    "#ext:界钟会/audio/skill/zxin_wusheng2": "关某既出，敌将定皆披靡。",
    "#ext:界钟会/audio/skill/zxin_wusheng3": "对敌岂遵一招一式！",
    "#ext:界钟会/audio/skill/zxin_yijue1": "承君之恩，今日尽报。",
    "#ext:界钟会/audio/skill/zxin_yijue2": "下次沙场相见，关某定不留情。",

    // SP貂蝉
    "#ext:界钟会/audio/die/zxin_diaochan:die": "父亲大人，对不起......",

    // 武诸葛亮
    "#ext:界钟会/audio/die/zxin_zhugeliang:die": "天下事，了犹未了，终以不了了之......",
    "#ext:界钟会/audio/die/zxin_zhugeliang1:die": "一别隆中三十载，归来犹唱梁甫吟......",
    "#ext:界钟会/audio/skill/zxin_jincui3": "此身抱薪，可付丹鼎，五十四年春秋昭炎汉长明。",
    "#ext:界钟会/audio/skill/zxin_jincui4": "南征北伐，誓还旧都，二十四代王业不偏安一隅。",
    "#ext:界钟会/audio/skill/zxin_qingshi3": "平二川，定三足，恍愧草堂梦里，挥斥千古风流。",
    "#ext:界钟会/audio/skill/zxin_qingshi4": "战群儒，守空城，今摆乱石八阵，笑谈将军死生。",
    "#ext:界钟会/audio/skill/zxin_zhizhe3": "三顾之谊铭心，隆中之言在耳，请托臣讨贼兴复之效。",
    "#ext:界钟会/audio/skill/zxin_zhizhe4": "著大义于四海，揽天下之弼士，诚如是，则汉室可兴。",

    // 曹纯
    "#ext:界钟会/audio/die/sp_caochun:die": "银甲在身，竟败于你手......",
    "#ext:界钟会/audio/die/sp_caochun1:die": "纯，终不负重望......",

    // 神赵云
    "#ext:界钟会/audio/die/sp_shen_zhaoyun:die": "血染鳞甲，龙坠九天......",
    "#ext:界钟会/audio/skill/zxin_longhun_tao": "潜龙于渊，涉灵愈伤。",
    "#ext:界钟会/audio/skill/zxin_longhun_sha": "千里一怒，红莲灿世。",
    "#ext:界钟会/audio/skill/zxin_longhun_wuxie": "金甲映日，驱邪祛秽。",
    "#ext:界钟会/audio/skill/zxin_longhun_shan": "腾龙行云，首尾不见。",

    // 神庞统
    "#ext:界钟会/audio/die/sp_shen_pangtong:die": "心怀英雄志，何堪寂寥乡。",
    "#ext:界钟会/audio/die/sp_shen_pangtong1:die": "孔明，好酒，好酒！",
    "#ext:界钟会/audio/skill/sp_luansuo1": "红弯锁瞳日，三千练实腾空起，此物最相思！",
    "#ext:界钟会/audio/skill/sp_luansuo2": "玉壶妆梧桐，醴泉映东风，火凤归来耀长安！",
    "#ext:界钟会/audio/skill/sp_fengliao1": "灯火映阑珊，谁家麒麟入梦，吹落繁星如雨？",
    "#ext:界钟会/audio/skill/sp_fengliao2": "长空琼宇飞玉屑，千树黄金缕，万里起福灯。",
    "#ext:界钟会/audio/skill/sp_kunyu1": "醒又醉，醉复眠，迟日江山如画，何人不流连？",
    "#ext:界钟会/audio/skill/sp_kunyu2": "歌一曲，酒一觞，邀君醉琼浆，东风盈暖房。",

    // 麴义
    "#ext:界钟会/audio/die/sp_quyi:die": "为主公戎马一生，主公为何如此对我......",
    "#ext:界钟会/audio/die/sp_quyi1:die": "主公！我无异心啊......",
    "#ext:界钟会/audio/skill/sp_fuqi1": "白马？不足挂齿！",
    "#ext:界钟会/audio/skill/sp_fuqi2": "掌握之中，岂可逃之！",
    "#ext:界钟会/audio/skill/sp_jiaozi1": "数战之功，吾应得此赏！",
    "#ext:界钟会/audio/skill/sp_jiaozi2": "无我出力，怎会连胜！",

    // 马良
    "#ext:界钟会/audio/die/zxin_maliang:die": "皇叔为何不听我之言！",
    "#ext:界钟会/audio/skill/zxin_zishu1": "愿两国结万世之好。",
    "#ext:界钟会/audio/skill/zxin_zishu2": "以河为界，不犯秋毫。",
    "#ext:界钟会/audio/skill/zxin_yingyuan1": "诸位，皆是我大汉之栋梁。",
    "#ext:界钟会/audio/skill/zxin_yingyuan2": "这般，我便笑纳了。",

    // SP姜维
    "#ext:界钟会/audio/die/sp_zxin_jiangwei:die": "伯约已尽力而为，奈何大汉国运衰微......",
    "#ext:界钟会/audio/die/sp_zxin_jiangwei1:die": "蜀军大势已去，空留麒麟之殇……",
    "#ext:界钟会/audio/skill/zxin_kunfen1": "潜麟虽困，其志犹宏！",
    "#ext:界钟会/audio/skill/zxin_kunfen2": "困守非良策，奋战突险围！",
    "#ext:界钟会/audio/skill/zxin_fengliang1": "恩逢义师，得展宏图！",
    "#ext:界钟会/audio/skill/zxin_fengliang2": "皓月出山，引凤投灵！",
    "#ext:界钟会/audio/skill/zxin_tiaoxin1": "今日天公作美，怎能不战而退？",
    "#ext:界钟会/audio/skill/zxin_tiaoxin2": "贼将无胆，何不早降！",
    "#ext:界钟会/audio/skill/zxin_tiaoxin3": "撤营百步，汝敢来追？",
    "#ext:界钟会/audio/skill/zxin_tiaoxin4": "藏头露尾，可是大丈夫所为？",

    // 马元义
    "#ext:界钟会/audio/die/zxin_mayuanyi:die": "唐周，无耻！",

    // 神郭嘉
    "#ext:界钟会/audio/die/sp_shen_guojia:die": "可叹桢干命也迂......",
    "#ext:界钟会/audio/die/sp_shen_guojia1:die": "行将就木，良谋难施......",
    "#ext:界钟会/audio/die/sp_shen_guojia2:die": "主公，珍重......",
    "#ext:界钟会/audio/skill/zxin_shuishi1": "不过星霭云雾，岂可当我七窍清明？",
    "#ext:界钟会/audio/skill/zxin_shuishi2": "星辰虽小，难掩其明。",
    "#ext:界钟会/audio/skill/zxin_shuishi3": "慧眼当识明主，愚忠不可久存。",
    "#ext:界钟会/audio/skill/zxin_shuishi4": "智者审于量主，方可百举百全。",
    "#ext:界钟会/audio/skill/zxin_stianyi1": "此诚天赐余之主也。",
    "#ext:界钟会/audio/skill/zxin_stianyi2": "天赐明主，吾自择之。",
    "#ext:界钟会/audio/skill/zxin_stianyi3": "何需寻觅万千，明主已近在眼前。",
    "#ext:界钟会/audio/skill/zxin_stianyi4": "奉君为主，愿从辅翊。",
    "#ext:界钟会/audio/skill/zxin_zuoxing1": "吾计均已言明，主公可自择而行。",
    "#ext:界钟会/audio/skill/zxin_zuoxing2": "君以国士待吾，吾自以国士报之。",
    "#ext:界钟会/audio/skill/zxin_zuoxing3": "有吾在旁辅佐，主公尽可施为。",
    "#ext:界钟会/audio/skill/zxin_zuoxing4": "此乃天助，主公万勿失其时也。",
    "#ext:界钟会/audio/skill/zxin_sghuishi1": "殚思极虑，以临制变。",
    "#ext:界钟会/audio/skill/zxin_sghuishi2": "沥血书辞，以效区区之忠。",
    "#ext:界钟会/audio/skill/zxin_sghuishi3": "破此败兵之将，何需吹灰之力。",
    "#ext:界钟会/audio/skill/zxin_sghuishi4": "共行此策，必获大捷。",

    // 留赞
    "#ext:界钟会/audio/die/zxin_liuzan:die": "若因病困此，命矣......",

    // 周宣
    "#ext:界钟会/audio/die/zxin_zhouxuān:die": "人生如梦，假时亦真......",

    // 神孙策
    "#ext:界钟会/audio/die/sp_shen_sunce:die": "无耻小人！胆敢暗算于我......",

    // 势小乔
    "#ext:界钟会/audio/die/zxin_xiaoqiao:die": "何其壮哉，何其哀哉......",
    "#ext:界钟会/audio/skill/zxin_heyun1": "我有一曲雅乐，随江遥助君威。",
    "#ext:界钟会/audio/skill/zxin_heyun2": "江东岂独郎才，曲高亦能和之。",
    "#ext:界钟会/audio/skill/zxin_yinhui1": "夜夜听水观澜，仿其声而弄此琴。",
    "#ext:界钟会/audio/skill/zxin_yinhui2": "日日闻弦聆音，自知此韵何意。",

    // 神张飞
    "#ext:界钟会/audio/die/sp_shen_zhangfei:die": "尔等，欲复斩我头乎？",

    // 张恭
    "#ext:界钟会/audio/die/zxin_zhanggong:die": "大漠孤烟，孤立无援啊......",

    // 刘琦
    "#ext:界钟会/audio/die/sp_zxin_liuqi:die": "父亲，孩儿来见您了.....",

    // 谋黄忠
    "#ext:界钟会/audio/die/zxin_huangzhong:die": "弦断弓藏，将老孤亡......",

    // 势陈到
    "#ext:界钟会/audio/die/zxin_chendao:die": "先帝功业，终止于此乎？",
    "#ext:界钟会/audio/skill/zxin_hongyi1": "非弘不能胜其重，非毅无以致其远。",
    "#ext:界钟会/audio/skill/zxin_hongyi2": "士不可以不弘毅，任重而道远。",
    "#ext:界钟会/audio/skill/zxin_hongyi3": "纵具万险，亦需一试。",
    "#ext:界钟会/audio/skill/zxin_hongyi4": "路虽千里，行则将至。",

    // 势赵云
    "#ext:界钟会/audio/die/zxin_zhaoyun:die": "吾平生未有败事，岂料今日......呃......",
    "#ext:界钟会/audio/skill/zxin_wuyi1": "此战胜已在胸，自立不败之地！",
    "#ext:界钟会/audio/skill/zxin_wuyi2": "见吾银枪白马，当知胜负已分！",
    "#ext:界钟会/audio/skill/zxin_wuyi3": "勇略已超天下将，再斥心气问天高！",
    "#ext:界钟会/audio/skill/zxin_wuyi4": "百战征袍不染，枪破万军无还！",
    "#ext:界钟会/audio/skill/zxin_wuyi5": "海角终有尽，天涯必可及！",
    "#ext:界钟会/audio/skill/zxin_wuyi6": "年少自仗心胆，扬名岂须待时？",
    "#ext:界钟会/audio/skill/zxin_cuifeng1": "七破绝境，此枪砥砺更利！",
    "#ext:界钟会/audio/skill/zxin_cuifeng2": "凡吾枪所向，必一往无前！",

    // 夏侯霸
    "#ext:界钟会/audio/die/zxin_xiahouba:die": "弃魏投蜀，死而无憾.....",

    // SP赵云
    "#ext:界钟会/audio/die/sp_zxin_zhaoyun:die": "魂归在何处，仰天长问三两声。",
    "#ext:界钟会/audio/die/sp_zxin_zhaoyun1:die": "白马常战沙场，岂无失蹄之时......",
    "#ext:界钟会/audio/skill/zxin_chongzhen1": "往来沙场，如若无人！",
    "#ext:界钟会/audio/skill/zxin_chongzhen2": "单枪匹马，直冲敌阵！",

    // 张翼
    "#ext:界钟会/audio/die/zxin_zhangyi:die": "惟愿百姓，不受此乱所害......",

    // 李通
    "#ext:界钟会/audio/die/zxin_litong:die": "战死沙场，快哉......",

    // 滕芳兰
    "#ext:界钟会/audio/die/zxin_tengfanglan:die": "今生缘尽，来世两宽......",

    // 神吕蒙
    "#ext:界钟会/audio/die/sp_shen_lvmeng:die": "劫数难逃，我们别无选择......",
    "#ext:界钟会/audio/die/sp_shen_lvmeng1:die": "世间因果，皆起恩怨二字......",
    "#ext:界钟会/audio/skill/zxin_shelie1": "森罗万法，吾皆有所长！",
    "#ext:界钟会/audio/skill/zxin_shelie2": "以古为鉴，天地轮回皆可参。",
    "#ext:界钟会/audio/skill/zxin_gongxin1": "心战胜，则无往不胜！",
    "#ext:界钟会/audio/skill/zxin_gongxin2": "君无顺民，将无忠士，汝将以何为战？",

    // SP黄月英
    "#ext:界钟会/audio/die/sp_huangyueying:die": "只恨未能再助夫君了......",

    // 界马超
    "#ext:界钟会/audio/die/zxin_machao:die": "请将我，葬在西凉......",

    // 张昌蒲
    "#ext:界钟会/audio/die/zxin_zhangchangpu:die": "钟氏门楣，待我儿光耀......",
    "#ext:界钟会/audio/skill/zxin_difei1": "称病不见，待其自露马脚。",
    "#ext:界钟会/audio/skill/zxin_difei2": "孙氏之诽，伤不到我分毫。",
    "#ext:界钟会/audio/skill/zxin_yanjiao1": "此篇未记，会儿便不可嬉戏。",
    "#ext:界钟会/audio/skill/zxin_yanjiao2": "母亲虽严，却皆为汝好。",

    // 神刘备
    "#ext:界钟会/audio/die/sp_shen_liubei:die": "桃园依旧，来世再结......",

    // 王平
    "#ext:界钟会/audio/die/zxin_wangping:die": "无当飞军，也有困于深林之时......",

    // 势周瑜
    "#ext:界钟会/audio/die/zxin_zhouyu:die": "大业终有成时，只恨未与伯符共见呐......",
    "#ext:界钟会/audio/die/zxin_zhouyu_shadow:die": "恨瑜以有涯之生，终难尽无穷之志......",
    "#ext:界钟会/audio/skill/zxin_chiyun1": "孙郎既有凌霄壮魄，瑜当馈以展志青天。",
    "#ext:界钟会/audio/skill/zxin_chiyun2": "但凭瑜之能器，成江东壁才之愿。",
    "#ext:界钟会/audio/skill/zxin_chiyun_zxin_zhouyu_shadow1": "以此剑锋，送雄兵随江而去！",
    "#ext:界钟会/audio/skill/zxin_chiyun_zxin_zhouyu_shadow2": "掌中星火，成燎原焚天之势。",
    "#ext:界钟会/audio/skill/zxin_yanhui1": "既有夺城之力，所图岂在一方！",
    "#ext:界钟会/audio/skill/zxin_yanhui2": "你我同心共志，天下垂手可得！",
    "#ext:界钟会/audio/skill/zxin_yanhui3": "引子敬而定宏图，振长策共吞天下！",
    "#ext:界钟会/audio/skill/zxin_yanhui4": "闻弦而知雅意，抚瑶琴以会群英！",
    "#ext:界钟会/audio/skill/zxin_yanhui_zxin_zhouyu_shadow1": "你我皆图此计，定是万无一失。",
    "#ext:界钟会/audio/skill/zxin_yanhui_zxin_zhouyu_shadow2": "且看吾略，如何速定九州。",
    "#ext:界钟会/audio/skill/zxin_yanhui_zxin_zhouyu_shadow3": "孟德自持势众，亦难撼动江东！",
    "#ext:界钟会/audio/skill/zxin_yanhui_zxin_zhouyu_shadow4": "天下英雄尽出我辈，瑜自信独领风流！",
    "#ext:界钟会/audio/skill/zxin_fentao1": "以你我长志雄才，席卷九州！",
    "#ext:界钟会/audio/skill/zxin_fentao2": "江东星火，终要席卷天下！",
    "#ext:界钟会/audio/skill/zxin_fentao_zxin_zhouyu_shadow1": "孟德无需忧败，你我许都再会。",
    "#ext:界钟会/audio/skill/zxin_fentao_zxin_zhouyu_shadow2": "曹公何须马革？三江亦可葬君！",
    "#ext:界钟会/audio/skill/zxin_xiongzi1": "九州犹在，试问谁主沉浮？",
    "#ext:界钟会/audio/skill/zxin_xiongzi2": "以吾一人薪火，焚没百万庸贼。",
    "#ext:界钟会/audio/skill/zxin_xiongzi3": "纵有波汹浪涌，岂阻江海奔流？",
    "#ext:界钟会/audio/skill/zxin_xiongzi4": "雄图尽展，坐清天下归吴。",

    // 界黄忠
    "#ext:界钟会/audio/die/re_zxin_huangzhong:die": "把我的弓，拿来，呃",
    "#ext:界钟会/audio/skill/re_zxin_liegong1": "弓不离手，自有转机",
    "#ext:界钟会/audio/skill/re_zxin_liegong2": "箭阵开道，所向无敌",

    // 陆抗
    "#ext:界钟会/audio/die/zxin_lukang:die": "吾即亡矣，吴又能存几时……",

    // 谋黄盖
    "#ext:界钟会/audio/die/zxin_huanggai:die": "哈哈哈哈，公瑾计成，老夫死也无憾了……",
    "#ext:界钟会/audio/skill/zxin_kurou1": "既不能破，不如依张子布之言，投降便罢！",
    "#ext:界钟会/audio/skill/zxin_kurou2": "周瑜小儿！破曹不得，便欺吾三世老臣乎？",
    "#ext:界钟会/audio/skill/zxin_zhaxiang1": "江东六郡之卒，怎敌丞相百万雄师！",
    "#ext:界钟会/audio/skill/zxin_zhaxiang2": "闻丞相虚心纳士，盖愿率众归降！",

    // 刘晔
    "#ext:界钟会/audio/die/zxin_liuye:die": "唉，于上不能佐君主，于下不能亲同僚，吾愧为佐世人臣……",

    // 神姜维
    "#ext:界钟会/audio/die/sp_shen_jiangwei:die": "身陨何妨作星斗，与日同天卫九州。",
    "#ext:界钟会/audio/skill/zxin_xinghun1": "仰观紫微知兴替，俯察将星照铁衣。",
    "#ext:界钟会/audio/skill/zxin_xinghun2": "既晓九星所向，傲破万难独前。",

    // 已注释武将：陈震
    "#ext:界钟会/audio/die/zxin_chenzhen:die": "震不负丞相所托......",

};
