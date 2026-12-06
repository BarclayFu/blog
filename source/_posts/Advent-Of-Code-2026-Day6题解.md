---
title: Advent Of Code 2026 Day6题解
comment: true
date: 2026-12-06 17:37:43
tags:
  - AoC
  - OJ
categories: AoC2026
cover: img/AdventOfCode2026.png
locate: 可能在北极
---

## 题目链接

[Advent of Code 2026 · Day 6](https://adventofcode.com/2026/day/6)

> 按 AoC 的要求，这里不转载原题，题目内容请前往官网查看。

## Part 1

### 解题思路

今天的题就有点费劲了，写了一下午。想出解法还不是太难，但是实现实在是太费劲了，一个不注意就会导致逻辑有点小问题，反正最后是都解出来了。
第一题这里一看题就知道肯定是要建无向图了，这里先按照`input.md`的来解析建无向图。

图建好之后，我们要做的就是一层层往里找了，直到找到最中间的点。可以考虑一下这个图中最特别的点是哪个呢？没错就是四个角，只有四个角节点的度是2，所以我们这里把这四个角找出来。有人可能要问了，这里我们拿到角节点之后怎么往里走呢？以一个角为例子，他的两条路分别通向的下一个节点会有几个度呢？没错各三个。这各三个路径通向的节点中似乎有相同的节点，去掉刚走过来的共同出发节点，另外一个重复节点就是下一层方形的角。所以这里我们只要不断把这个过滤后的角放进队列中就好，当然我们这里在走的时候也要记录下这个出发节点，这样才能去掉交集中这个重复的出发点。

中间的过程都是一样的，我们看走到最中心一层的终止条件是什么，也就是最里层的四个角再往队列里面放的都是相同的这个中心点了，所以这里判断一下如果队列长度为1就说明我们找到这个中心点了，直接停下。

代码如下：

### Java 源码

```java
import java.io.BufferedReader;
import java.io.FileReader;
import java.io.IOException;
import java.util.HashMap;
import java.util.HashSet;
import java.util.Iterator;
import java.util.Map;

public class Q1 {
  public static void main(String[] args) {
    HashMap<Integer, HashSet<Integer>> nodes = new HashMap<>();
    try (BufferedReader br = new BufferedReader(new FileReader("input.txt"))) {
      String line;
      while ((line = br.readLine()) != null) {
        //每个node建图
        String[] parts = line.split("-");
        int key = Integer.parseInt(parts[0]);

        String value = parts[1];
        String[] valueParts = value.split(",");

        for (String part : valueParts) {
          int neighbor = Integer.parseInt(part);
          nodes.computeIfAbsent(key, k -> new HashSet<>()).add(neighbor);
          nodes.computeIfAbsent(neighbor, k -> new HashSet<>()).add(key);
        }
      }
      HashSet<Integer> corners = new HashSet<>();
      for (Map.Entry<Integer, HashSet<Integer>> entry : nodes.entrySet()) {
        HashSet<Integer> values = entry.getValue();
        //找四个角
        if(values.size() == 2){
          corners.add(entry.getKey());
        }
      }
      //找四个角 然后找这个角的两个连接点 这个连接点取交集 去掉来的角本身 剩下的就是内圈的角
      //一直循环下去 直到剩最后一个
      HashSet<Integer> previous = new HashSet<>();

      while(!corners.isEmpty()){
        System.out.println("当前层的角：" + corners);
        if (corners.size() == 1) break;
        HashSet<Integer> next = new HashSet<>();
        HashSet<Integer> current = new HashSet<>();
        for (Integer corner : corners) {
          HashSet<Integer> values = new HashSet<>(nodes.get(corner));
          values.removeAll(previous);
          Iterator<Integer> it = values.iterator();
          Integer first = it.next();
          Integer second = it.next();
          HashSet<Integer> left = nodes.get(first);
          HashSet<Integer> right = nodes.get(second);

          HashSet<Integer> intersection = new HashSet<>(left);
          intersection.retainAll(right);

          intersection.remove(corner);

          intersection.removeAll(corners);
          next.addAll(intersection);

          current.add(first);
          current.add(second);
        }
        corners = next;
        previous = current;
      }

      
    } catch (IOException e) {
      e.printStackTrace();
    }
  }
}
```

## Part 2

### 解题思路

第二题有了第一题的基础，可以复用刚刚我们建好的无向图。这里题其实读起来有点难懂，但是翻译一下其实就是告诉你这里我们要把刚刚建好的图带进坐标系里了————给了我们三个点的坐标，让你根据这三个点来找ID为2026的节点的坐标是啥。所以这里我们可以随机挑一个角作为(0,0)原点，然后以这个算出各个点的相对坐标，然后再根据相对坐标和真实坐标的差距来调整我们对于图的翻转和平移。这样就可以找出2026节点的具体坐标。

既然是方形，所以我们四个角的坐标是可以最早确定的。随机选出的第一个角是原点(0,0),那其他三个角呢，相邻角倒是无所谓，那我们怎么确定哪个角是对角？既然涉及坐标，我们理所当然想到了曼哈顿距离，那曼哈顿距离可以帮我们处理什么呢？除了四个角，里面任意一个点的坐标要怎么求呢？为了方便理解，再次让GPT来帮我们画个图。

<img src="/img/曼哈顿距离.svg" alt="GPT还是太好用了*2" width="500" style="background:#0D285D; padding:12px; border-radius:8px;">

这里看到我们BFS的最短路径其实就是曼哈顿距离，距离原点最远的就是对角的节点，距离就是方形的2倍边长。这样我们通过一次BFS就可以找到这四个点的位置。那如何找到任何一个点的坐标呢，尤其是ID为1，2，3和2026这四个点呢？这里我们可以通过节点到原点和一个相邻节点的曼哈顿距离（BFS最短路径长度）来处理。从原点出发的最短路径，毫无疑问就是`x+y`,那从相邻节点（我们假设相邻节点也是在y轴上，那么这个相邻节点坐标就是(边长,0)）到这个点的最短路径长度是多少？没错就是`边长-x+y`。所以这里就可以解一下这个方程（`dOrigin = x + y`，`dRight = 边长 - x + y`）：

$$
x = \frac{\text{边长} + d_{\text{Origin}} - d_{\text{Right}}}{2}
$$

同理可得：

$$
y = \frac{d_{\text{Origin}} + d_{\text{Right}} - \text{边长}}{2}
$$

通过这两个公式，我们就可以确认任意一个节点的相对坐标。我们分别随意挑选一下原点和相邻节点，然后输出这两个点和其他点的曼哈顿距离Map，并依次计算ID1，2，3，2026的坐标。

既然有了相对坐标，下一步我们就要把这个图摆正了，我们这里以ID为1的节点作为参考，我们先计算一下移动1到真实位置在横纵轴上要怎么做。然后把2和3也按照1的方式移动。如果幸运的话，说不定我们的图不需要旋转，只要平移就可以了呢（是的，并没有）。如果没有的话，说明图还是需要旋转的，这里我们按理是要试8个方向的，但是我这里实在是不想一个个试了，直接把按照1平移的2和3标记一下，观察即可得这个图应该怎么转。

<img src="/img/注意到.png" alt="注意到" width="600" style="background:#ffffff; padding:12px; border-radius:8px;">

注意到这里是要以1原点的话，正好是按照`y=x`对称，所以我们直接交换节点相对坐标的x和y就转到正确的方向了，再以1为标准确定上下左右平移的距离，对2026节点执行相同的操作就是答案。

代码如下：

### Java 源码

```java
import java.io.BufferedReader;
import java.io.FileReader;
import java.io.IOException;
import java.util.ArrayDeque;
import java.util.HashMap;
import java.util.HashSet;
import java.util.Map;
import java.util.Queue;

public class Q2 {
  public static void main(String[] args) {
    HashMap<Integer, HashSet<Integer>> nodes = new HashMap<>();
    try (BufferedReader br = new BufferedReader(new FileReader("input.txt"))) {
      String line;
      while ((line = br.readLine()) != null) {
        //每个node建图
        String[] parts = line.split("-");
        int key = Integer.parseInt(parts[0]);

        String value = parts[1];
        String[] valueParts = value.split(",");

        for (String part : valueParts) {
          int neighbor = Integer.parseInt(part);
          nodes.computeIfAbsent(key, k -> new HashSet<>()).add(neighbor);
          nodes.computeIfAbsent(neighbor, k -> new HashSet<>()).add(key);
        }
      }
      HashSet<Integer> corners = new HashSet<>();
      for (Map.Entry<Integer, HashSet<Integer>> entry : nodes.entrySet()) {
        HashSet<Integer> values = entry.getValue();
        //找四个角
        if(values.size() == 2){
          corners.add(entry.getKey());
        }
      }
      // 随便找一个角作为初始，找它的所有曼哈顿距离，离这个角最远的就是对角，剩下俩是邻角
      Integer start = corners.iterator().next();
      HashMap<Integer,Integer> bfsStart = bfs(nodes, start);
      int max = 0, maxNode = -1;
      for(Map.Entry<Integer,Integer> entry: bfsStart.entrySet()){
        if(entry.getValue() > max) {
          max = entry.getValue();
          maxNode = entry.getKey();
        }
      }
      //找到了最远的对角, 随便选一个邻角作为最右
      corners.remove(start);
      corners.remove(maxNode);
      Integer right = corners.iterator().next();
      HashMap<Integer, Integer> bfsRight = bfs(nodes, right);
      // 曼哈顿距离方程 
      // 任意一个点 距离原点是dOrigin = x + y, 距离最右的点是dRight = 边长 - x + y
      // 2y = dOrigin + dRight - 边长
      // y = (dOrigin + dRight - 边长) / 2;
      // x = (边长 + dOrigin - dRight) / 2；
      // 算出ID 1，2，3的相对位置

      // 67, 27
      int oneX = (max / 2 + bfsStart.get(1) - bfsRight.get(1)) / 2;
      int oneY = (bfsStart.get(1) + bfsRight.get(1) - max / 2) / 2;
      System.out.println(oneX + "," + oneY);

      int twoX = (max / 2 + bfsStart.get(2) - bfsRight.get(2)) / 2;
      int twoY = (bfsStart.get(2) + bfsRight.get(2) - max / 2) / 2;
      System.out.println(twoX + ","+ twoY);

      int threeX = (max / 2 + bfsStart.get(3) - bfsRight.get(3)) / 2;
      int threeY = (bfsStart.get(3) + bfsRight.get(3) - max / 2) / 2;
      System.out.println(threeX + ","+ threeY);
      //The light with ID 1 goes at coordinates 47,30.
      //The light with ID 2 goes at coordinates 29,59.
      //The light with ID 3 goes at coordinates 56,35.
      
      //先根据1平移对正
      int xGap = 47 - oneX;
      int yGap = 30 - oneY;
      
      twoX += xGap;
      twoY += yGap;
      System.out.println(twoX + ","+ twoY);

      threeX += xGap;
      threeY += yGap;
      System.out.println(threeX + ","+ threeY);
      // 2变成(76,12) 3变成(52, 39) 说明不对 还需要改
      // 这里我们就不费劲测试各种了转换了 直接在图里画了一下1,2,3的位置, 一眼可以看出就是以1为原点 关于y=x的对称
      // 所以这里我们再次以1为基准翻转一下 再确定平移
      int temp = oneX;
      oneX = oneY;
      oneY = temp;

      xGap = 47 - oneX;
      yGap = 30 - oneY;

      int x2026 = (max / 2 + bfsStart.get(2026) - bfsRight.get(2026)) / 2;
      int y2026 = (bfsStart.get(2026) + bfsRight.get(2026) - max / 2) / 2;

      temp = x2026;
      x2026 = y2026;
      y2026 = temp;

      x2026 += xGap;
      y2026 += yGap;

      System.out.println("答案是:" + x2026 + ","+ y2026);

    } catch (IOException e) {
      e.printStackTrace();
    }
  }

  private static HashMap<Integer, Integer> bfs(HashMap<Integer, HashSet<Integer>> nodes, int start){
    HashMap<Integer, Integer> res = new HashMap<>();
    Queue<Integer> q = new ArrayDeque<>();

    q.offer(start);
    res.put(start, 0);

    while(!q.isEmpty()){
      int cur = q.poll();
      for(int n : nodes.get(cur)){
        if(!res.containsKey(n)){
          res.put(n, res.get(cur) + 1);
          q.offer(n);
        }
      }
    }

    return res;
  }
}
```
## Copyright Notice

The original puzzles belong to Advent of Code.
All solutions and explanations in this article are my own work.

https://adventofcode.com/2026/about