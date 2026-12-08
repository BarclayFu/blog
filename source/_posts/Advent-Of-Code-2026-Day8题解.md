---
title: Advent Of Code 2026 Day8题解
comment: true
date: 2026-12-08 22:38:55
tags:
  - AoC
  - OJ
categories: AoC2026
cover: img/AdventOfCode2026.png
locate: 可能在北极
---

## 题目链接

[Advent of Code 2026 · Day 8](https://adventofcode.com/2026/day/8)

> 按 AoC 的要求，这里不转载原题，题目内容请前往官网查看。

## Part 1

### 解题思路

非常简单的模拟即可，不加赘述。因为输入太过简单，甚至不必要从文件中读取，直接手打就行了。

代码如下：

### Java 源码

```java
public class Q1 {
  public static void main(String[] args) {
    StringBuilder sb = new StringBuilder();
    sb.append("jshtfdmc");
    int p = 1;
    while (sb.length() < 1361) {
      String s = sb.substring(p - 1, p - 1 + p);
      p++;
      String reversed = new StringBuilder(s).reverse().toString();
      sb.append(reversed);
    }
    System.out.println(sb.substring(1345 - 1, 1360));
  }
}
```

## Part 2

### 解题思路

看到这个10^14级别的数字，就别想着模拟了。这东西浅算一下，就算一个字符1B都是奔着100TB的占用去的。一般人电脑肯定没这么大的内存，所以肯定是有一些规律让我们找的。

首先我们知道这个是第n步加n个数字，所以用等差数列的求和公式就可以算出每走n步后现在的长度。或者反推给定的长度是在第几步实现的。有了这个基础，我们就要想位置p的字符是从哪个字符转换过来的。这里我们假设第n步，我们从第n个字符开始取，连续取n个。那么这一步中，如果直接加上去（不反转）新的第一个字符的上一步位置就是n，第二个是`n + 1`以此类推，最后一个就是`2n - 1`。但是题里要求要反过来一下，那么这一步的第一个位置就是`2n - 1`，最后一个是`n`。因为新增部分的第一个字符对应的位置是`2n - 1`，所以如果我们想找新增部分的第k个字符对应的原始位置，只需要从`2n - 1`往前移动`k - 1`个位置即可。所有这里我们可以写出一个公式`origin = 2n - 1 - (k - 1)`。看起来这个公式里就差k了，k也就是p在上一步长度之后加上的相对位置，也就是`p-last`。直接代入就是`p（上一个位置） = 2 * n - (p - last)`然后一直找到seed内的最原始位置就是结果。

代码如下：

### Java 源码

```java
public class Q2 {
  public static void main(String[] args) {
    // 等差数列求和 第N步长度是
    // length = n * (n + 1) / 2
    String s = "jshtfdmc";
    for(long i = 100000000001345L; i < 100000000001345L + 16;i++){
      // 复制一下i
      long last = i;
      long p = i;
      while(p > 8){
        //通过长度 确定现在这个位置是第几step得到的
        // n平方 + n / 2 + 8 直接无视 n / 2 之后再补
        long n = (long) Math.floor(Math.sqrt((p - 8) * 2));
        while(n * (n + 1) / 2 + 8 < p){
          n++;
        }
        // 通过step 算上一步的长度 这样用 现在的位置-上一步的长度 就是相对位置k
        last = 8 + n * (n - 1) / 2;
        // p = 2n - k
        p = 2 * n - (p - last);
        // 一直更新 直到找到最开始seed长度内的位置
      }
      System.out.print(s.charAt((int)p - 1));
    }
  }
}
```
## Copyright Notice

The original puzzles belong to Advent of Code.
All solutions and explanations in this article are my own work.

https://adventofcode.com/2026/about