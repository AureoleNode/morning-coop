# 早安，鸡舍！ · Morning Coop

一间慢节奏的像素鸡舍。撒一把谷子，听几声咕咕，把草地上的蛋捡进篮子。灵感来自一个早晨喂鸡、顺便放松片刻的故事。

## 开始玩

双击 `index.html` 即可打开游戏。如果想用本地网页服务器运行，当前目录中的静态文件可以由任意静态服务器直接提供。

- 点小鸡跟它打招呼。领养时可以挑奶油白、焦糖棕或雾霭蓝，再给它取个名字。
- 撒谷子加快下蛋。三只初始小鸡约在 24、39、54 秒后下第一颗蛋，领养的小鸡约需 32–42 秒。
- 点草地上的蛋逐个捡，或用「收取鸡蛋」一起收。每只鸡会先保留一颗蛋，捡走后再开始下一轮。
- 图鉴会记录奶油蛋、斑点蛋、翡翠蛋和晨光金蛋。三种鸡各有自己的普通蛋，都会偶尔下金蛋。
- 存档留在当前浏览器里。关掉页面也能等鸡下蛋，重新打开就可以捡。

## 游戏数值

| 毛色 | 常规下蛋间隔 | 普通蛋 |
| --- | ---: | --- |
| 奶油白 | 64 秒 | 奶油蛋 |
| 焦糖棕 | 74 秒 | 斑点蛋 |
| 雾霭蓝 | 84 秒 | 翡翠蛋 |

喂一次能饱 45 秒。喂食会把当前剩余时间缩短约 45%，吃饱时收蛋会把下一轮间隔缩短约 30%。每颗蛋有 7% 的机会是金蛋，连续 11 颗普通蛋后，下一颗必定是金蛋。鸡舍最多住 8 只鸡。

## GitHub Pages

项目由静态 HTML、CSS、JavaScript 和 PNG 组成，可以直接部署到 GitHub Pages。推送后，在仓库的 **Settings → Pages** 中选择 **Deploy from a branch → main → / (root)**。所有游戏资源都使用相对路径。

## 美术

小院背景、小鸡与鸡蛋使用内置图像生成工具制作。图片保存在 [assets](./assets/) 中，鸡和蛋的像素图有独立透明底。

<details>
<summary>查看图像生成提示词</summary>

**小院背景**

> Asset type: static panoramic environment background for an original cozy pixel-art browser chicken game. Render a 3:2 landscape image in authentic late-1990s 16-bit pixel art with very crisp square pixels and no gradients, like a carefully handcrafted game map. View: front-facing side view with slight top-down ground plane, idyllic early morning. Composition: large peach-orange circular rising sun at x 72% y 30%, pale buttery cream sky with peach horizontal cloud wisps, distant soft dusty mint green hills, dark desaturated pine green tree line, a small warm terracotta A-frame wooden chicken coop with ivory window/trim and dark open door at x 24% on the LEFT with its feet around y 69%, low rustic reddish picket fences behind, on either side; lower ~31% is FLAT open sage-green meadow with few tiny scattered yellow wildflowers, small tufts, and flat irregular ochre footpath from coop door to lower left and a small ochre patch low right. The center to right open meadow at y 63–90% must be mostly uncluttered for separately overlaid hen sprites. Extend scenery edge-to-edge. Editorial warm earthy palette, olive and forest greens with glowing apricot and warm beige, precise economical pixel clusters, charming cozy farming sim. Keep horizon y~62%, relatively little foreground texture, prioritize clean simple shapes. No characters or animals, no eggs, no lettering, no signage, no borders, no UI, no vignette, no antialiasing, no isometric tiled grid.

**小鸡和鸡蛋**

> One raster sprite atlas for an original cozy morning chicken browser game, 3:2 landscape, 3 columns by precisely 2 rows, pure transparent background, consistent genuine 16-bit game pixel art with large perfectly crisp chunky square pixel clusters, simplified each character ~28x28 logical pixels and dark espresso colored pixel outlines. Exactly SIX isolated objects, one centered in each equal cell, a lot of invisible margin around each. TOP row left to right: round adorable white hen with cream shadows, round adorable cinnamon brown hen, round adorable dusky blue-gray hen. Each hen faces right, with a tiny friendly black eye and highlight, fiery red comb, honey-yellow beak, orange feet, short fanned tail pointing left, and one simple oval wing. Same hen pose, size, base silhouette for all three, no props or shadows on the ground. BOTTOM row left to right: one upright golden beige eggshell egg with bands of warm shading, one upright pinkish terracotta egg with 5 obvious darker speckles, one upright pale jade green egg with small white highlights. Egg sprites same silhouette and orientation, about 75 percent of the hen sprite height. No labels, no grid lines, no frames, no extra objects, no photographic detail, no smoothing or blur. Pixel color palette is warm ecru, peach, cinnamon, terracotta, muted jade green and slate blue. Alpha must be transparent around all six sprites.

</details>
