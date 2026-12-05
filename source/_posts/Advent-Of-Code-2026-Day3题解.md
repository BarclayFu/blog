---
title: Advent Of Code 2026 Day3题解
comment: true
date: 2026-12-05 18:03:57
tags:
  - AoC
  - OJ
categories: AoC2026
cover: img/AdventOfCode2026.png
locate: 可能在北极
---
## 题目链接

[Advent of Code 2026 · Day 3](https://adventofcode.com/2026/day/3)

> 按 AoC 的要求，这里不转载原题，题目内容请前往官网查看。

## Part 1

### 解题思路

暴力。注意到`input.txt`的文件是`141*141`大小的字符串，所以最大的正方形也就是`141*141`的，最小的是`2*2`的。按照边长遍历统计即可。

代码如下：

### Java 源码

```java
import java.io.BufferedReader;
import java.io.FileReader;
import java.io.IOException;

public class Q1 {
  public static void main(String[] args) {
    char[][] map = new char[141][141];
    try (BufferedReader br = new BufferedReader(new FileReader("input.txt"))) {
      String line;
      int row = 0;
      while ((line = br.readLine()) != null) {
        map[row++] = line.toCharArray();
      }
      int res = 0;
      // 正方形长度
      for(int k = 2; k <= 141; k++){
        for(int i = 0; i <= 141 - k; i++){
          for(int j = 0; j <= 141 - k; j++){
            // 检查是否为正方形
            if(map[i][j] == '#' && map[i][j + k - 1] == '#' && map[i + k - 1][j] == '#' && map[i + k - 1][j + k - 1] == '#'){
              res++;
            }
          }
        }
      }
      System.out.println(res);
    } catch (IOException e) {
      e.printStackTrace();
    }
  }
}
```

## Part 2

### 解题思路

下一题这里要求统计旋转的正方形，这里我们就要翻译一下旋转的含义。其实就是加上偏移量和投影长度。看文字有点抽象，这里让我们的好朋友GPT6.2帮我们生成一下图片。

<img src="/img/AoCDay3.svg" alt="GPT还是太好用了" width="600" style="background:#ffffff; padding:12px; border-radius:8px;">

这样就很好理解了，这里我们可以从偏移量为0（也就是不偏移的普通正方形）开始计数。不偏移的话，d也就是长方形的边长，而边长至少是1，所以`d`从1开始。这里边界也很好理解，因为整个矩阵的大小是141，所以这里`z`要小于141。`d`这里小于`141-z`，是因为我们可以看一下上图的正方形其实是内接于一个边长为`d+z`的大正方形的。所以要让`d+z < 141`。里面的`i`和`j`的边界也可以从这个大正方形的角度考虑，由于我们选择内接正方形最上方的顶点作为起点 `(i, j)`，整个正方形会向下延伸`d + z`格、向左延伸`z`格、向右延伸`d`格。所以`i`可以从第零行开始，但是最大要留出`d+z`的位置。`j`就只能从`z`开始，最大留一下右侧的`d`格。

代码如下：

### Java 源码

```java
import java.io.BufferedReader;
import java.io.FileReader;
import java.io.IOException;
public class Q2 {
  public static void main(String[] args) {
    char[][] map = new char[141][141];
    try (BufferedReader br = new BufferedReader(new FileReader("input.txt"))) {
      String line;
      int row = 0;
      while ((line = br.readLine()) != null) {
        map[row++] = line.toCharArray();
      }
      int res = 0;
      //正方形偏移量
      for(int z = 0;z < 141;z++){
        // 正方形水平投影长度
        for(int d = 1; d < 141 - z; d++){
          for(int i = 0; i < 141 - d - z; i++){
            for(int j = z; j < 141 - d ; j++){
              // 检查是否为正方形
              if(map[i][j] == '#' && map[i + z][j + d] == '#' && map[i + d][j - z] == '#' && map[i + d + z][j + d - z] == '#'){
                res++;
              }
            }
          }
        }
      }
      
      System.out.println(res);
    } catch (IOException e) {
      e.printStackTrace();
    }
  }
}
```
## Copyright Notice

The original puzzles belong to Advent of Code.
All solutions and explanations in this article are my own work.

https://adventofcode.com/2026/about