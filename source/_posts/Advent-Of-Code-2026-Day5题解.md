---
title: Advent Of Code 2026 Day5题解
comment: true
date: 2026-12-05 19:30:49
tags:
  - AoC
  - OJ
categories: AoC2026
cover: img/AdventOfCode2026.png
locate: 可能在北极
---
## 题目链接

[Advent of Code 2026 · Day 5](https://adventofcode.com/2026/day/5)

> 按 AoC 的要求，这里不转载原题，题目内容请前往官网查看。

## Part 1

### 解题思路

题目只要求最多三次操作，而且这里没说不可以选之前选过的按钮，所以就是直接排列组合+模拟+HashSet对结果去个重就行。
这里`input.md`一共就这几个指令，也不费事去读取了，直接手写就行了。笔者这里每个按钮都写了个方法，问了AI似乎有更优雅的写法，这里就不贴了。

代码如下：

### Java 源码

```java
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;

public class Q1 {
  //我们这里就不读了 直接转成9个方法
  // [oct] [*5] [bksp] [1->9] [6] [*7] [0->7] [/3] [1]
  public static void main(String[] args) {
    List<String> operations = new ArrayList<>();
    operations.add("oct");
    operations.add("*5");
    operations.add("bksp");
    operations.add("1->9");
    operations.add("6");
    operations.add("*7");
    operations.add("0->7");
    operations.add("/3");
    operations.add("1");
    List<List<String>> paths = new ArrayList<>();
    for(int i = 0; i < operations.size(); i++) {
      List<String> path = new ArrayList<>();
      path.add(operations.get(i));
      for(int j = 0; j < operations.size(); j++) {
        path.add(operations.get(j));
        for(int k = 0; k < operations.size(); k++) {
          path.add(operations.get(k));
          paths.add(new ArrayList<>(path));
          path.remove(path.size() - 1);
        }
        path.remove(path.size() - 1);
      }
    }
    HashSet<Long> results = new HashSet<>();
    for(List<String> path : paths) {
      long result = 0;
      for(String op : path) {
        switch(op) {
          case "oct":
            result = oct(result);
            break;
          case "*5":
            result = multiplyBy5(result);
            break;
          case "bksp":
            result = bksp(result);
            break;
          case "1->9":
            result = oneToNine(result);
            break;
          case "6":
            result = six(result);
            break;
          case "*7":
            result = multiplyBy7(result);
            break;
          case "0->7":
            result = zeroToSeven(result);
            break;
          case "/3":
            result = divideBy3(result);
            break;
          case "1":
            result = one(result);
            break;
        }
        results.add(result);
      }
    }
    long res = 0;
    for(long r : results) {
      res += r;
    }
    System.out.println(res);
  }

  private static long oct(long n) {
    return Long.parseLong(Long.toString(n, 8));
  }

  private static long multiplyBy5(long n) {
    return n * 5;
  }

  private static long bksp(long n) {
    return n / 10;
  }

  private static long oneToNine(long n) {
    return Long.parseLong(Long.toString(n).replace('1', '9'));
  }

  private static long six(long n) {
    if(n == 0) return 6;
    return n * 10 + 6;
  }

  private static long multiplyBy7(long n) {
    return n * 7;
  }

  private static long zeroToSeven(long n) {
    return Long.parseLong(Long.toString(n).replace('0', '7'));
  }


  private static long divideBy3(long n) {
    return n / 3;
  }

  private static long one(long n) {
    if(n == 0) return 1;
    return n * 10 + 1;
  }
}
```

## Part 2

### 解题思路

第二题这里不限制操作的次数了但是限制了最高数字是四位数，所以这里就不直接三层for循环了，直接换BFS走所有可能结果+HashSet去个重就行。这里的思路其实也比较容易理解，就是把每个数字通过**操作**这个**路径**，走到另一个数字。一些操作可能会指向自己，比如这里0`*5`之后仍然是0或者超过4位数后不变，这种在BSF走的时候就因为指向自己没有往队列里放新的节点（HashSet在这里记录去重），自己就结束不往下走了。这样走完把HashSet里的结果累加就是答案。

代码如下：

### Java 源码

```java
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Queue;

public class Q2 {
  //我们这里就不读了 直接转成9个方法
  // [oct] [*5] [bksp] [1->9] [6] [*7] [0->7] [/3] [1]
  public static void main(String[] args) {
    List<String> operations = new ArrayList<>();
    operations.add("oct");
    operations.add("*5");
    operations.add("bksp");
    operations.add("1->9");
    operations.add("6");
    operations.add("*7");
    operations.add("0->7");
    operations.add("/3");
    operations.add("1");
    HashSet<Long> results = new HashSet<>();
    Queue<Long> q = new ArrayDeque<>();
    q.offer(0L);
    results.add(0L);

    while(!q.isEmpty()){
      long cur = q.poll();
      for(String op : operations) {
        long result = cur;
        switch(op) {
          case "oct":
            result = oct(result);
            break;
          case "*5":
            result = multiplyBy5(result);
            break;
          case "bksp":
            result = bksp(result);
            break;
          case "1->9":
            result = oneToNine(result);
            break;
          case "6":
            result = six(result);
            break;
          case "*7":
            result = multiplyBy7(result);
            break;
          case "0->7":
            result = zeroToSeven(result);
            break;
          case "/3":
            result = divideBy3(result);
            break;
          case "1":
            result = one(result);
            break;
        }
        if (result > 9999){
          result = cur;
        }
        if(!results.contains(result)) {
          results.add(result);
          q.offer(result);
        }
      }
    }

    long res = 0;
    for(long r : results) {
      res += r;
    }
    System.out.println(res);
  }

  private static long oct(long n) {
    return Long.parseLong(Long.toString(n, 8));
  }

  private static long multiplyBy5(long n) {
    return n * 5;
  }

  private static long bksp(long n) {
    return n / 10;
  }

  private static long oneToNine(long n) {
    return Long.parseLong(Long.toString(n).replace('1', '9'));
  }

  private static long six(long n) {
    if(n == 0) return 6;
    return n * 10 + 6;
  }

  private static long multiplyBy7(long n) {
    return n * 7;
  }

  private static long zeroToSeven(long n) {
    return Long.parseLong(Long.toString(n).replace('0', '7'));
  }


  private static long divideBy3(long n) {
    return n / 3;
  }

  private static long one(long n) {
    if(n == 0) return 1;
    return n * 10 + 1;
  }
}
```
## Copyright Notice

The original puzzles belong to Advent of Code.
All solutions and explanations in this article are my own work.

https://adventofcode.com/2026/about