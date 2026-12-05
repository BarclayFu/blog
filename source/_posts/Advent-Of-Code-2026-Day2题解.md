---
title: Advent Of Code 2026 Day2题解
comment: true
date: 2026-12-05 17:31:17
tags:
  - AoC
  - OJ
categories: AoC2026
cover: img/AdventOfCode2026.png
locate: 可能在北极
---

## 题目链接

[Advent of Code 2026 · Day 2](https://adventofcode.com/2026/day/2)

> 按 AoC 的要求，这里不转载原题，题目内容请前往官网查看。

## Part 1

### 解题思路

简单的模拟。路标按照`roygbv`的顺序排列，机器人按照`input.txt`中指令的顺序走。我们给路标顺序先编个号，如果下一个指令的目标是机器人所在位置的后面（比如机器人现在在r，下一个指令在y），那么目标直接减去现在位置就行。如果是在之前，那就相当于走到下一个`roygbv`中了，所以要加六再减。

代码如下：

### Java 源码

```java
import java.io.BufferedReader;
import java.io.FileReader;
import java.io.IOException;
import java.util.HashMap;

public class Q1 {
  public static void main(String[] args) {
    HashMap<Character, Integer> map = new HashMap<>();
    map.put('r', 0);
    map.put('o', 1);
    map.put('y', 2);
    map.put('g', 3);
    map.put('b', 4);
    map.put('v', 5);
    char p = 'r';
    long res = 0L;
    try (BufferedReader br = new BufferedReader(new FileReader("input.txt"))) {
      String line = br.readLine();
      for (char c : line.toCharArray()) {
        int cur = map.get(p);
        int next = map.get(c);
        if (next > cur) {
          res += next - cur;
        } else {
          res += 6 - cur + next;
        }
        p = c;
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

贪婪。为了使距离尽量大，我们首先要尽量先走所有相同的指令。机器人从`r`出发，所以我们要先找出`r`的数量,两个r之间的距离是最远的6。`r`走完之后，我们就希望找离`r`最远的，所以选择距离为5的`v`，并且走完所有的`v`。以此类推，走完这几个指令即可。注意，这里因为给的`input.txt`并没有`b`，所以`v`走完之后要直接选择`g`，这也导致这个距离是4。

代码如下：

### Java 源码

```java
import java.io.BufferedReader;
import java.io.FileReader;
import java.io.IOException;

public class Q2 {
  public static void main(String[] args) {
    long res = 0L;
    try (BufferedReader br = new BufferedReader(new FileReader("input.txt"))) {
      String line = br.readLine();
      long r = 0, o = 0, y = 0, g = 0, v = 0;
      for (char c : line.toCharArray()) {
        switch (c) {
          case 'r':
            r++;
            break;
          case 'o':
            o++;
            break;
          case 'y':
            y++;
            break;
          case 'g':
            g++;
            break;
          case 'v':
            v++;
            break;
        }
      }
      // r可以一直转 转到没有 只能选v（这一步是5） v一直转 转到最后只能选g（没有b 跳过只能选g 这一步是4）
      // g一直转 转到最后只能选y（这一步仍然是5） y一直转 转到最后只能选o（这一步仍然是5）
      res = (r + o - 1 + y - 1 + g - 1 + v - 1) * 6 + 5 + 4 + 5 + 5;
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