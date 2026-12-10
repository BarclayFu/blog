---
title: Advent Of Code 2026 Day10题解
comment: true
date: 2026-12-10 16:51:16
tags:
  - AoC
  - OJ
categories: AoC2026
cover: img/AdventOfCode2026.png
locate: 可能在北极
---

## 题目链接

[Advent of Code 2026 · Day 10](https://adventofcode.com/2026/day/10)

> 按 AoC 的要求，这里不转载原题，题目内容请前往官网查看。

## Part 1

### 解题思路

第一题这里读完题基本就知道肯定是DFS+回溯了。解题过程也非常典型，就是从车`@`的位置出发，然后上下左右去找路即可，遇到不可走的方向就返回，可走就一直走下去，直到走到`S`位置。这里我们要找每辆车的最短路，所以一旦发现现有路径超过已经发现的路径，直接剪枝不走就可以。找到每辆车的路径长度之后求和，然后每个图的和相乘就是答案。

代码如下：

### Java 源码

```java
import java.io.BufferedReader;
import java.io.FileReader;
import java.io.IOException;
import java.util.ArrayList;
import java.util.List;

public class Q1 {
  public static void main(String[] args) {
    try (BufferedReader br = new BufferedReader(new FileReader("input.txt"))) {
      String line;
      long res = 1L;
      for (int block = 0; block < 5; block++) {
        List<char[]> map = new ArrayList<>();
        while ((line = br.readLine()) != null && !line.isEmpty()) {
          char[] cur = line.toCharArray();
          map.add(cur);
        }
        char[][] grid = map.toArray(new char[0][]);
        int x = grid.length, y = grid[0].length;
        long sum = 0;
        for (int i = 0; i < x; i++) {
          for (int j = 0; j < y; j++) {
            if (grid[i][j] == '@') {
              dfs(i, j, grid, 0);
              sum += minPath;
              minPath = Integer.MAX_VALUE;
            }
          }
        }
        res *= sum;
      }
      System.out.println(res);
    } catch (IOException e) {
      e.printStackTrace();
    }
  }

  private static int minPath = Integer.MAX_VALUE;

  private static void dfs(int i, int j, char[][] grid, int path) {
    if (i < 0 || j < 0 || i >= grid.length || j >= grid[0].length || grid[i][j] == '#') {
      return;
    }

    if (grid[i][j] == 'S') {
      minPath = Math.min(minPath, path);
      return;
    }

    if (path > minPath)
      return;

    char temp = grid[i][j];
    grid[i][j] = '#';

    dfs(i + 1, j, grid, path + 1);
    dfs(i - 1, j, grid, path + 1);
    dfs(i, j + 1, grid, path + 1);
    dfs(i, j - 1, grid, path + 1);

    grid[i][j] = temp;
  }

}
```

## Part 2

### 解题思路

第二题这里的思路其实不是很难想，BFS下去试就行，直到车都能走到`S`就是答案。但是图一旦大了之后，深度越大，可能性就呈指数上升。这里我们跑第一个图是没问题的，第二个就开始慢了。所以最后的题解应该不是用这种方式。但是还是先贴一下代码。之后再更新一版本能通过答案验证的代码。

代码如下：

### Java 源码

```java
import java.io.BufferedReader;
import java.io.FileReader;
import java.io.IOException;
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashSet;
import java.util.List;
import java.util.Queue;

public class Q2 {
  public static void main(String[] args) {
    try (BufferedReader br = new BufferedReader(new FileReader("input.txt"))) {
      String line;
      long res = 1L;
      for (int block = 0; block < 5; block++) {
        List<char[]> map = new ArrayList<>();
        while ((line = br.readLine()) != null && !line.isEmpty()) {
          char[] cur = line.toCharArray();
          map.add(cur);
        }
        char[][] grid = map.toArray(new char[0][]);
        int x = grid.length, y = grid[0].length;
        char[][] cur = new char[x][y];
        shelter = new char[x][y];
        for (int i = 0; i < x; i++) {
          for (int j = 0; j < y; j++) {
            if (grid[i][j] == '@') {
              cur[i][j] = '@';
              shelter[i][j] = '.';
            } else if (grid[i][j] == 'S') {
              cur[i][j] = '.';
              shelter[i][j] = '@';
            } else {
              cur[i][j] = '.';
              shelter[i][j] = '.';
            }
          }
        }
        res *= bfs(cur, grid);
        System.out.println(res);
      }
      System.out.println(res);
    } catch (IOException e) {
      e.printStackTrace();
    }
  }

  private static char[][] shelter;

  private static int bfs(char[][] cur, char[][] grid) {

    Queue<char[][]> queue = new ArrayDeque<>();
    HashSet<String> visited = new HashSet<>();

    queue.offer(cur);
    visited.add(charToString(cur));

    int path = 0;

    while (!queue.isEmpty()) {
      int size = queue.size();

      for (int i = 0; i < size; i++) {
        char[][] now = queue.poll();

        if (Arrays.deepEquals(now, shelter)) {
          return path;
        }

        // 尝试四种指令
        for (int dir = 0; dir < 4; dir++) {
          char[][] next = move(now, dir, grid);

          String key = charToString(next);

          if (visited.add(key)) {
            queue.offer(next);
          }
        }
      }
      path++;
    }

    return -1;
  }

  private static String charToString(char[][] cur) {
    StringBuilder sb = new StringBuilder();
    for (char[] row : cur) {
      sb.append(row);
    }
    return sb.toString();
  }

  private static char[][] move(char[][] cur, int dir, char[][] grid) {
    int[][] dirs = new int[][] {
        { 0, 1 }, { 0, -1 }, { 1, 0 }, { -1, 0 }
    };
    int x = cur.length, y = cur[0].length;
    int di = dirs[dir][0];
    int dj = dirs[dir][1];

    // 深拷贝，避免影响原来的状态
    char[][] next = new char[x][y];
    for (int i = 0; i < x; i++) {
      next[i] = cur[i].clone();
    }

    for (int a = 0; a < x; a++) {
      for (int b = 0; b < y; b++) {

        int i = di == 1 ? x - 1 - a : a;
        int j = dj == 1 ? y - 1 - b : b;

        if (next[i][j] != '@')
          continue;

        int ni = i + di;
        int nj = j + dj;

        // 判断边界
        if (ni < 0 || nj < 0 || ni >= x || nj >= y)
          continue;

        // 判断障碍物
        if (grid[ni][nj] == '#')
          continue;

        // 判断是否有其他车辆
        if (next[ni][nj] == '@')
          continue;

        // 移动车辆
        next[ni][nj] = '@';
        next[i][j] = '.';
      }
    }

    return next;
  }

}
```
## Copyright Notice

The original puzzles belong to Advent of Code.
All solutions and explanations in this article are my own work.

https://adventofcode.com/2026/about