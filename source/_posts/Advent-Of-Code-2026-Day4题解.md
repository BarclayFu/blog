---
title: Advent Of Code 2026 Day4题解
comment: true
date: 2026-12-05 19:06:13
tags:
  - AoC
  - OJ
categories: AoC2026
cover: img/AdventOfCode2026.png
locate: 可能在北极
---
## 题目链接

[Advent of Code 2026 · Day 4](https://adventofcode.com/2026/day/4)

> 按 AoC 的要求，这里不转载原题，题目内容请前往官网查看。

## Part 1

### 解题思路

这道题也是每个长度都试一下，第一个符合条件的指令循环就是最小的，累加下来就是答案。这里我们在遍历长度的时候先构造一个`char[]`数组。然后如果是`?`就先跳过去不管，因为这个填啥都行，就等下一个循环如果遇到需要填值再填就行。这里是指令循环，所以要`index = i % k`来回到循环的序号中。如果发现新的位置不是`?`并且和之前的已经填过的冲突了，说明这个指令循环不合要求，直接跳过试下一个长度。

代码如下：

### Java 源码

```java
import java.io.BufferedReader;
import java.io.FileReader;
import java.io.IOException;

public class Q1 {
  public static void main(String[] args) {
    try (BufferedReader br = new BufferedReader(new FileReader("input.txt"))) {
      int res = 0;
      String line;
      while ((line = br.readLine()) != null) {
        char[] chars = line.toCharArray();
        // 每个长度都测试一下，最长也就和chars.length一样
        outer: for (int k = 1; k <= chars.length; k++) {
          char[] pattern = new char[k];
          for (int i = 0; i < line.length(); i++) {
            char c = line.charAt(i);
            if (c == '?')
              continue;
            int index = i % k;
            if (pattern[index] == 0) {
              pattern[index] = c;
            } else if (pattern[index] != c) {
              continue outer; // 不匹配，尝试下一个长度
            }
          }
          res += k;
          break; // 找到一个就行了，k越小越好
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

和上题完全一样，就是这次是把整个`input.txt`作为一行处理，笔者这里直接把字符串拼接了一下，然后还是用上面的老逻辑。跑一下发现可以跑耶。那还说啥了，直接提交（懒。

代码如下：

### Java 源码

```java
import java.io.BufferedReader;
import java.io.FileReader;
import java.io.IOException;

public class Q2 {
  public static void main(String[] args) {
    try (BufferedReader br = new BufferedReader(new FileReader("input.txt"))) {
      int res = 0;
      StringBuilder sb = new StringBuilder();
      String line;
      while ((line = br.readLine()) != null) {
        sb.append(line);
      }
      char[] chars = sb.toString().toCharArray();
      // 每个长度都测试一下，最长也就和chars.length一样
      outer: for (int k = 1; k <= chars.length; k++) {
        char[] pattern = new char[k];
        for (int i = 0; i < sb.length(); i++) {
          char c = sb.charAt(i);
          if (c == '?')
            continue;
          int index = i % k;
          if (pattern[index] == 0) {
            pattern[index] = c;
          } else if (pattern[index] != c) {
            continue outer; // 不匹配，尝试下一个长度
          }
        }
        res += k;
        break; // 找到一个就行了，k越小越好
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