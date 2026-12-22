// 命名台词只在开场生效，不改变账号和存档的身份。
window.FallenNames=(()=>{
 const table=new Map();
 function add(keys,id,line,kind='echo'){
  for(const key of keys.split('|'))table.set(key,{id,line,kind});
 }
 add('sans|衫斯|杉斯|サンズ',14,'不行。一个人值两份夜班已经够累的了。','refuse');
 add('papyrus|papyru|帕派瑞斯|帕派鲁斯|帕皮瑞斯|パピルス',4,'批准！不过，名字太长的话，记得给感叹号留个座位！！！');
 add('toriel|羊妈|托丽尔|トリエル',3,'孩子，试试自己的名字吧。我的那份，已经绣在围裙上了。','refuse');
 add('asgore|艾斯戈尔|羊爸|アズゴア',11,'这张表需要一个旅人的名字。国王只能在最后一行签字。','refuse');
 add('flowey|小花|フラウィ',0,'嘿！我刚在这格按了个花印，你看不见吗？','refuse');
 add('asriel|艾斯利尔|小羊|アズリエル',10,'……纸背传来很轻的一声「到」。那一行再也写不进字了。','refuse');
 add('undyne|安黛因|アンダイン',7,'喂！想当队长，先用自己的名字报到！','refuse');
 add('alphys|艾菲斯|アルフィー',5,'等、等一下！两个人共用一个名字，我的实验记录就全乱了。','refuse');
 add('gaster|加斯特|盖斯特|ガスター',-1,'','void');
 add('frisk|弗里斯克|福|フリスク',-1,'警告：另一颗心也在坠落。你确定要让它跟过来吗？','warning');
 add('chara|猹|查拉|キャラ',-1,'报名表已被系统标记。','true');
 add('mtt|metta|mett|mettaton|镁塔顿',9,'亲爱的！这是片头字幕，还是我的个人广告？');
 add('tem|temmie|提米|テミー',8,'泥嚎！Temmie 帮泥把名字填到大学申请表上了！');
 add('napsta|blooky|纳普斯特|napstablook',1,'……我可以当你的姓。要是太挤的话，我也能穿过去。');
 add('muffet|玛菲特',6,'借用一次名字，收取两枚甜甜圈。利息是一个洞。');
 add('mercy|宽恕|murder|屠杀',-1,'这是一个名字，还是你已经替他们做好的决定？');
 add('aaaaaa|啊啊啊啊啊啊',-1,'回声长廊把申请表退了回来。理由：重复提交了六次。');
 add('ects',-1,'制作人一栏已经签过了。今天，轮到你来当玩家。');
 add('na|钠',14,'na？不。要拒绝两次的话，请写上两个钠。');
 add('au|金',11,'金色不一定是黄金。但这支笔，确实是我从王座上拆下来的。');
 add('ne|氖',0,'把灯关上。看，连你的名字都在发橙红色的光。');
 add('fe|铁',3,'我把你的名牌贴到冰箱上了。磁铁吸得很牢。');
 add('h2o|水|h₂o',5,'两份氢，一份氧。那个……元素登记处在隔壁。');
 return name=>table.get(name.normalize('NFKC').trim().toLowerCase());
})();
