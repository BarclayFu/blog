---
title: Advent Of Code 2026 Day7题解
comment: true
date: 2026-12-07 17:20:40
tags:
  - AoC
  - OJ
categories: AoC2026
cover: img/AdventOfCode2026.png
locate: 可能在北极
---

今天的首页似乎有点问题，第八题跑到了第五题和第六题中间。（这也是圣诞魔法吗

<img src="/img/AoC2026Day7.png" alt="插队的第八题😤">


## 题目链接

[Advent of Code 2026 · Day 7](https://adventofcode.com/2026/day/7)

> 按 AoC 的要求，这里不转载原题，题目内容请前往官网查看。

## Part 1

### 解题思路

第一题很简单，我们这里直接用最懒的方式暴力解题就可以————把每行分解一下，先把含`at`绝对坐标的都确定，然后相对位置和中点的语句也都检查下是否已经有记录的点，如果有的话就计算出来放进循环里。直到我们发现`SHOVEL`的坐标就OK了。Eric第一题明显放水了，这里这样无脑暴力就是可以拿到`SHOVEL`的坐标。

代码如下：

### Java 源码

```java
import java.io.BufferedReader;
import java.io.FileReader;
import java.io.IOException;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;

public class Q1 {
  public static void main(String[] args) {
    try (BufferedReader br = new BufferedReader(new FileReader("input.txt"))) {
      HashMap<String, int[]> map = new HashMap<>();
      List<String> toGo = new ArrayList<>();
      String line;
      while ((line = br.readLine()) != null) {
        String[] words = line.split(" ");
        // 一共有这几种写法 判断下每个点给的是相对位置还是具体的坐标
        // A is at 10606,13707
        // B is +17,-161 from A
        // SHOVEL is between F and C
        if (words[2].equals("at")) {
          String[] xy = words[3].split(",");
          map.put(words[0], new int[] { Integer.parseInt(xy[0]), Integer.parseInt(xy[1]) });
        } else if (words[3].equals("from") && map.containsKey(words[4])) {
          String[] adds = words[2].split(",");
          int[] p = map.get(words[4]);
          map.put(words[0], new int[] { p[0] + Integer.parseInt(adds[0]), p[1] + Integer.parseInt(adds[1]) });
        } else if (words[2].equals("between") && map.containsKey(words[3]) && map.containsKey(words[5])) {
          int[] p1 = map.get(words[3]);
          int[] p2 = map.get(words[5]);
          map.put(words[0], new int[] { (p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2 });
        } else {
          toGo.add(line);
        }
      }
      if (map.containsKey("SHOVEL")) {
        int[] res = map.get("SHOVEL");
        System.out.println(res[0] + "," + res[1]);
      }

      while (!toGo.isEmpty()) {
        List<String> toRemove = new ArrayList<>();
        for (String s : toGo) {
          String[] words = s.split(" ");
          if (words[3].equals("from") && map.containsKey(words[4])) {
            String[] adds = words[2].split(",");
            int[] p = map.get(words[4]);
            map.put(words[0], new int[] { p[0] + Integer.parseInt(adds[0]), p[1] + Integer.parseInt(adds[1]) });
            toRemove.add(s);
          } else if (words[2].equals("between") && map.containsKey(words[3]) && map.containsKey(words[5])) {
            int[] p1 = map.get(words[3]);
            int[] p2 = map.get(words[5]);
            map.put(words[0], new int[] { (p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2 });
            toRemove.add(s);
          }
        }
        toGo.removeAll(toRemove);
        if (map.containsKey("SHOVEL")) {
          int[] res = map.get("SHOVEL");
          System.out.println(res[0] + "," + res[1]);
          break;
        }
      }

    } catch (IOException e) {
      e.printStackTrace();
    }
  }
}
```

## Part 2

### 解题思路

第二题明显使用上面的暴力就不太行了，笔者这里还试着加了一些`假设中点和between的一个点已知，来算另一个点`的逻辑；以及`from这里的互相计算`，结果还是剩余了很多语句没有处理，如果按照上面的逻辑计算是会永远循环的。所以这里我们就要换思路了。这里就靠AI帮忙写了最终的版本。

思路其实和AI一聊就比较好理解了。我们上一版本之所以可以暴力解题，是因为刚好`SHOVEL`所在的坐标是可以被逐条处理到的，但是如果有多条关系，这个就没法处理了。所以这里需要使用增广矩阵进行计算（bro远古的记忆似乎有些解冻了，但是并没完全解冻hh）。

我们先把所有的语句都翻译一下，比如`A is at 10,20`可以翻译成`A = (10,20)`;`B is +4,+2 from C`可以翻译成`B - C = (4,2)`;`A is between B and C`可以翻译成`2A - B - C = 0`。这样我们就可以把翻译之后的语句都带进增广矩阵。再次让GPT画个图：

<img src="/img/增广矩阵.svg" alt="初始增广矩阵" width="600" style="background:#ffffff; padding:12px; border-radius:8px;">
转换之后就变成下图：
<img src="/img/高斯消元后的矩阵.svg" alt="高斯消元后的矩阵" width="600" style="background:#ffffff; padding:12px; border-radius:8px;">

这样就可以计算出各个点的坐标。代码的工作基本就是把这个逻辑实现一下，这里不再赘述，直接贴AI的结果了。

代码如下：

### Java 源码

```java
import java.io.BufferedReader;
import java.io.FileReader;
import java.io.IOException;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;

public class Q2 {

  static final double EPS = 1e-9;

  public static void main(String[] args) {
    try (BufferedReader br = new BufferedReader(new FileReader("input.txt"))) {

      HashMap<String, Integer> map = new HashMap<>();
      List<String> lines = new ArrayList<>();

      String line;

      // 1. 给所有出现的点分配下标
      while ((line = br.readLine()) != null) {
        line = line.trim();
        if (line.isEmpty())
          continue;

        lines.add(line);
        String[] words = line.split("\\s+");

        map.computeIfAbsent(words[0], k -> map.size());

        if (words[2].equals("between")) {
          map.computeIfAbsent(words[3], k -> map.size());
          map.computeIfAbsent(words[5], k -> map.size());
        } else if (words[3].equals("from")) {
          map.computeIfAbsent(words[4], k -> map.size());
        }
      }

      int n = map.size();
      int m = lines.size();

      // 2. 创建增广矩阵
      double[][] matrix = new double[m][n + 2];

      // 3. 填充矩阵
      for (int i = 0; i < m; i++) {
        String[] words = lines.get(i).split("\\s+");
        int a = map.get(words[0]);

        if (words[2].equals("at")) {
          // A = (x, y)
          String[] xy = words[3].split(",");

          matrix[i][a] = 1;
          matrix[i][n] = Integer.parseInt(xy[0]);
          matrix[i][n + 1] = Integer.parseInt(xy[1]);

        } else if (words[3].equals("from")) {
          // A - B = (dx, dy)
          int b = map.get(words[4]);
          String[] xy = words[2].split(",");

          matrix[i][a] += 1;
          matrix[i][b] -= 1;
          matrix[i][n] = Integer.parseInt(xy[0]);
          matrix[i][n + 1] = Integer.parseInt(xy[1]);

        } else if (words[2].equals("between")) {
          // 2A - B - C = 0
          int b = map.get(words[3]);
          int c = map.get(words[5]);

          matrix[i][a] += 2;
          matrix[i][b] -= 1;
          matrix[i][c] -= 1;
        }
      }

      // 4. 高斯消元
      int[] pivot = gaussian(matrix, n);

      // 5. 找到 X 所对应的行
      if (!map.containsKey("X")) {
        throw new IllegalStateException("不存在 X");
      }

      int xIndex = map.get("X");
      int row = pivot[xIndex];

      if (row == -1) {
        throw new IllegalStateException("X 无法唯一确定");
      }

      // 检查 X 是否还依赖其他未知数
      for (int j = 0; j < n; j++) {
        if (j != xIndex &&
            Math.abs(matrix[row][j]) > EPS) {
          throw new IllegalStateException("X 无法唯一确定");
        }
      }

      System.out.println(
          Math.round(matrix[row][n]) + "," +
              Math.round(matrix[row][n + 1]));

    } catch (IOException e) {
      e.printStackTrace();
    }
  }

  static int[] gaussian(double[][] matrix, int n) {
    int m = matrix.length;

    // 记录每个未知数的主元在哪一行
    int[] pivot = new int[n];
    Arrays.fill(pivot, -1);

    int row = 0;

    for (int col = 0; col < n && row < m; col++) {

      // 1. 寻找当前列最合适的主元
      int best = row;

      for (int i = row + 1; i < m; i++) {
        if (Math.abs(matrix[i][col]) > Math.abs(matrix[best][col])) {
          best = i;
        }
      }

      // 当前列没有可用主元，跳过
      if (Math.abs(matrix[best][col]) < EPS) {
        continue;
      }

      // 2. 交换两行
      double[] temp = matrix[row];
      matrix[row] = matrix[best];
      matrix[best] = temp;

      // 3. 将主元变成 1
      double divisor = matrix[row][col];

      for (int j = col; j < n + 2; j++) {
        matrix[row][j] /= divisor;
      }

      // 4. 将当前列的其他元素变成 0
      for (int i = 0; i < m; i++) {
        if (i == row)
          continue;

        double factor = matrix[i][col];

        if (Math.abs(factor) < EPS)
          continue;

        for (int j = col; j < n + 2; j++) {
          matrix[i][j] -= factor * matrix[row][j];
        }
      }

      pivot[col] = row;
      row++;
    }

    // 检查是否存在矛盾方程
    for (int i = row; i < m; i++) {
      if (Math.abs(matrix[i][n]) > EPS ||
          Math.abs(matrix[i][n + 1]) > EPS) {
        throw new IllegalStateException("方程组无解");
      }
    }

    return pivot;
  }
}
```
## Copyright Notice

The original puzzles belong to Advent of Code.
All solutions and explanations in this article are my own work.

https://adventofcode.com/2026/about