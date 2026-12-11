# 硅谷晨栖 · DAWN.EXE

[进入圣克拉拉杏园](https://aureolenode.github.io/morning-coop/) · [硅谷鸡舍调研与设计笔记](./FIELDNOTES.md)

一座近未来硅谷的像素果园。灵感来自 Dario 清晨喂鸡的习惯。六种鸡会在草地上散步、停步和低头啄食。点草地可选撒粮位置，也可用按钮把鸡群唤到中央。开启系统的减少动态效果设置后，鸡群会静止。打开链接即可玩，也可以双击本地 `index.html`。进度留在同一浏览器中，旧版的鸡、名字、篮子和日记会随存档沿用。

## 第一次送蛋

撒一把谷子，等第一轮三颗蛋落进篮中。在「邻里骑行」里挑一站。每站需要两个颜色，每颗蛋只能送一次，所以第一次拜访得有所取舍。送达后可以领养新品种，翻开骑行手账能读到这一站的见闻。以后再去仍可带回种子。

| 目的地 | 礼盒 | 首访后开放领养 |
| --- | --- | --- |
| 杏园早餐桌 | 奶油蛋、斑点蛋各一颗 | 丝羽乌骨鸡，普通产蛋时有 14% 概率得到金蛋 |
| 社区菜园 | 奶油蛋、翡翠蛋各一颗 | 黑铜马朗，基础产蛋间隔 56 秒 |
| 林边木工坊 | 斑点蛋、翡翠蛋各一颗 | 银边波兰鸡，进食后等蛋剩余时间缩至约 35% |

白来航、斑羽苏塞克斯和蓝色柯钦是初始鸡种。小院同时容纳八只，住满后可把指定的一只送去果园托养。领养窗口也可以接回托养的鸡。

## 果园试种畦

只有一块地。三叶草 40 秒成熟，收割后让每只正在等蛋的鸡提前 15 秒。荞麦要等 90 秒，收割后下一颗新产的蛋必为金蛋。起步有一包种子，之后每送一盒蛋补一包。作物会等你回来采收，鸡窝也会各自留一颗蛋。

## 运行与美术

静态 HTML、CSS 和 JavaScript，无构建依赖。GitHub Pages 使用 `main` 根目录。果园全景、六只鸡的独立立绘和植物标本采用内置 ImageGen 生成，[游戏素材](./assets/) 随项目分发。

<details><summary>杏园初版美术提示词</summary>

**杏园晨景**

> Original high-end indie game environment panorama, 2.4:1 very wide. Santa Clara Valley apricot orchard at luminous misty dawn, 1910 California Arts and Crafts estate. Fine-grained high-resolution pixel illustration with jewel-like foliage and exquisitely detailed timber, curated antique lithograph palette (celadon, ochre gold, deep eucalyptus and smoky teal). Looking gently down across a sunlit meadow with short warm grassy lawn occupying bottom 42% for walking sprites, a beautiful dark redwood glazed Victorian chicken pavilion with copper hipped roof and nesting doors at far left third, dry stone walls, apricot boughs overhanging upper-left framing brilliant distant layered California hills, winding gravel orchard walk, tiny raised herb beds on right. Painterly atmospheric perspective, sophisticated soft low-angle shafts of light, no cartoon outlines. Level ground from x10 to95 at y65-94%. Panoramic composition; no UI no letters no birds no figures. Museum-quality detailed miniature landscape, subtle visible fine square pixels, not blurry or coarse. Full bleed.

**六只鸡**

> A game production sprite sheet of precisely SIX DIFFERENT individual adult hens, arranged in exact equal 3-column by 2-row uniform invisible grid on entirely transparent background, horizontal 3:2 image. Each hen centered and isolated in its own cell with 14% padding. All hens full body face right. Sophisticated fine detailed 64-bit pixel art with restrained earthy jewel colors, gentle dark outlines, small expressive eyes, elegant anatomically distinct handsome silhouettes, not chibi. TOP LEFT white leghorn with tall red comb, slender body, high cream tail. TOP CENTER chestnut speckled Sussex with white tipped brown patterned plumage. TOP RIGHT slate blue cochin, exceptionally round with abundant feathered feet. BOTTOM LEFT ivory Silkie hen with fluffy pompom crest dark face fluffy feet. BOTTOM CENTER black copper Marans hen with black iridescent body and copper ruff. BOTTOM RIGHT silver laced Polish hen with a magnificent large silver feather crest and black-and-white laced plumage. Same scale. Strong individuality of feather pattern, stance, crest, silhouette. No ground shadows, no background, no captions, no extra animals or accessories.

**植物标本**

> A two-panel botanical specimen plate on uniform warm ivory paper, horizontal 3:2. Left half centered single bushy red clover botanical sprig with three-lobed green leaves, lavender-pink flower heads and fine roots. Right half centered single elegant flowering buckwheat stalk with white flowers, triangular sage green leaves and delicate ochre roots. Beautifully detailed 19th-century French botanical copperplate engraving with delicate watercolor, antique horticultural album. Two plants isolated in separate exactly equal halves with clear gap, clean ivory background, generous blank margins. No lettering, numbers, labels, borders, objects or lines separating halves.

</details>

## 远程观察窗

右上角的「静观」可收起手账和名字，仍可用按钮或点草地撒粮。退出静观后可以继续收集鸡蛋。蓝莓使用新立绘，六个品种都有抬头、迈步和低头啄食的独立画面。动作在本地运行，页面隐藏后暂停，产蛋和种植继续按存档时钟结算。

全景为 [valley-dawn.jpg](./assets/valley-dawn.jpg)，蓝莓为 [blueberry.png](./assets/blueberry.png)。走路和啄食帧分别置于 assets 下的 walk 和 peck 系列。

<details><summary>DAWN.EXE 美术提示词</summary>

> Wide 2.4:1 panoramic indie pixel-art game background, edit this orchard scenery into a tranquil, exquisite near-future Silicon Valley orchard at first light. Preserve the original camera geometry, apricot orchard, beautiful greenhouse coop left, low stone wall and open lawn. Replace distant scenery with layered mountains and a very discernible cluster of translucent slender luminous tech towers with silent skytram crossing between them at right. Blue-violet predawn sky transitioning to luminous pink apricot sunrise, warm lane of light across sage-green foreground pasture, subtle thin mint colored light built into the greenhouse roofline and a few tiny amber lit windows. Ground remains very legible, quiet and free of objects along lower 33%. Detailed cinematic pixel painting. No lettering or UI or chickens, no grid overlay. Full bleed.

> Edit the provided six-breed sprite atlas. Preserve equal 3-column 2-row grid and all identities in same order. Create a PECKING frame for each hen. All six face right, head fully DOWN with beak touching the ground at the same level as toes; tails lifted, legs planted, neck curved forward under shoulders. Top right slate blue hen MUST have simpler medium-blue plumage, distinct head separated from body, light blue-grey neck, warm orange beak, bright dark eye, little red comb, two visible orange toes, no exaggerated giant feather clusters. Copy coloration of other five reference hens. No painted ground or shadows, transparent alpha outside the silhouettes. Generous clear margin inside each of six equal cells, no part touches cell border. Anatomically convincing pixel illustrations.

> One isolated standing female slate-blue Cochin hen facing right for game sprite. A gentle charming character called Blueberry. Reference top right hen for general family of style, but simplify radically for game readability at 50 pixels: spacious clear silhouette, raised DISTINCT small head projecting ahead of medium plump body, smooth pale slate neck against darker indigo folded oval wing and curved blue tail, sparse soft ankle feathers, two clearly visible ochre legs and feet, small coral red comb, friendly prominent round dark eye with white glint, tapered honey yellow beak. Only three or four broad feather groupings, no knobbly shaggy lumps. Normal hen, no crown, no costumes. Full body, soft refined pixel art, ample padding pure transparent surrounding area, no cast shadow, no text.

步态补帧以六种鸡的站姿和蓝莓新立绘为参照，绘制交错迈步的全身侧视姿势。蓝莓的独立啄食帧沿用淡色颈羽、深蓝翅膀和圆眼。

</details>
