---
title: Advent Of Code 2026 Day11题解
comment: true
date: 2026-12-12 16:55:02
tags:
  - AoC
  - OJ
categories: AoC2026
cover: img/AdventOfCode2026.png
locate: 可能在北极
---

## 题目链接

[Advent of Code 2026 · Day 11](https://adventofcode.com/2026/day/11)

> 按 AoC 的要求，这里不转载原题，题目内容请前往官网查看。

## Part 1

### 解题思路

没啥好说的，模拟即可

代码如下：

### Java 源码

```java
import java.io.BufferedReader;
import java.io.FileReader;
import java.io.IOException;

public class Q1 {
  public static void main(String[] args) {
    long res = 2026;
    try (BufferedReader br = new BufferedReader(new FileReader("input.txt"))) {
      String line;
      while ((line = br.readLine()) != null) {
        String[] split = line.split(" ");
        if (split.length == 5) {
          if (split[3].equals("+")) {
            res += Long.parseLong(split[4]);
          } else {
            res = Long.parseLong(split[2]) - res;
          }
        } else {
          long Y = Long.parseLong(split[8]);
          if (split[7].equals("<")) {
            if (res < Y) {
              if (split[3].equals("+")) {
                res += Long.parseLong(split[4]);
              } else {
                res = Long.parseLong(split[2]) - res;
              }
            }
          } else if (split[7].equals(">")) {
            if (res > Y) {
              if (split[3].equals("+")) {
                res += Long.parseLong(split[4]);
              } else {
                res = Long.parseLong(split[2]) - res;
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

## Part 2

### 解题思路

第二题也不是很难想，从最下面往上反推就可以。但是如果直接一个个算的话，无论什么数据结构存肯定是超时的。笔者最开始是直接Queue来处理，后来换成HashSet去重，但是还是会溢出。这里把第一版的代码贴一下：

### Java 源码

```java
import java.io.BufferedReader;
import java.io.FileReader;
import java.io.IOException;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

public class Q2 {
  public static void main(String[] args) {
    Set<Long> set = new HashSet<>();
    set.add(2026L);
    try (BufferedReader br = new BufferedReader(new FileReader("input.txt"))) {
      String line1;
      List<String> ls = new ArrayList<>();
      while ((line1 = br.readLine()) != null) {
        ls.add(line1);
      }
      for (int i = ls.size() - 1; i >= 0; i--) {
        System.out.println("第" + (172 - i) + "轮:" + set.size());
        String line = ls.get(i);
        String[] split = line.split(" ");
        if (split.length == 5) {
          if (split[3].equals("+")) {
            long add = Long.parseLong(split[4]);
            HashSet<Long> now = new HashSet<>();
            for (long cur : set) {
              cur -= add;
              now.add(cur);
            }
            set = now;
          } else {
            long minus = Long.parseLong(split[2]);
            HashSet<Long> now = new HashSet<>();
            for (long cur : set) {
              cur = minus - cur;
              now.add(cur);
            }
            set = now;
          }
        } else {
          long Y = Long.parseLong(split[8]);
          long add = 0;
          long minus = 0;
          if (split[3].equals("+")) {
            add = Long.parseLong(split[4]);
          } else {
            minus = Long.parseLong(split[2]);
          }
          if (split[7].equals("<")) {
            HashSet<Long> now = new HashSet<>();
            for (long cur : set) {
              if (cur >= Y) {
                now.add(cur);
              }
              if (split[3].equals("+")) {
                cur -= add;
              } else {
                cur = minus - cur;
              }
              if (cur < Y) {
                now.add(cur);
              }
            }
            set = now;
          } else if (split[7].equals(">")) {
            HashSet<Long> now = new HashSet<>();
            for (long cur : set) {
              if (cur <= Y) {
                now.add(cur);
              }
              if (split[3].equals("+")) {
                cur -= add;
              } else {
                cur = minus - cur;
              }
              if (cur > Y) {
                now.add(cur);
              }
            }
            set = now;
          }
        }
      }

      System.out.println(set.size());
    } catch (IOException e) {
      e.printStackTrace();
    }
  }
}
```
### 解题思路（通过版）

为了优化上面的代码，我们就要重新审视一下具体的指令到底在做什么。其实可以总结成两个行为：平移 或者 根据某个点进行翻转。所以我们可以通过区间进行优化。对于加的逻辑，整体平移即可；对于减的逻辑，整体翻转。对于含`If`的，要进行判断来去掉一些不合要求的区间。同时，每条指令执行之后，要进行区间合并（这个可以参考LeetCode上的区间合并原题）。笔者一开始忘记进行区间合并了，导致后期还是会溢出。

### Java 源码

```java
import java.io.BufferedReader;
import java.io.FileReader;
import java.io.IOException;
import java.util.ArrayList;
import java.util.List;

public class Q2Pass {
  public static void main(String[] args) {
    List<long[]> res = new ArrayList<>();
    res.add(new long[] { 2026, 2026 });
    // 区间优化
    try (BufferedReader br = new BufferedReader(new FileReader("input.txt"))) {
      String line1;
      List<String> ls = new ArrayList<>();
      while ((line1 = br.readLine()) != null) {
        ls.add(line1);
      }
      for (int i = ls.size() - 1; i >= 0; i--) {
        System.out.println("第" + (172 - i) + "轮");
        String line = ls.get(i);
        String[] split = line.split(" ");
        if (split.length == 5) {
          if (split[3].equals("+")) {
            long add = Long.parseLong(split[4]);
            List<long[]> now = new ArrayList<>();
            for (long[] cur : res) {
              now.add(new long[] { cur[0] - add, cur[1] - add });
            }
            res = now;
          } else {
            long minus = Long.parseLong(split[2]);
            List<long[]> now = new ArrayList<>();
            for (long[] cur : res) {
              long small = Math.min(minus - cur[0], minus - cur[1]);
              long big = Math.max(minus - cur[0], minus - cur[1]);
              now.add(new long[] { small, big });
            }
            res = now;
          }
        } else {
          long Y = Long.parseLong(split[8]);
          long add = 0;
          long minus = 0;
          if (split[3].equals("+")) {
            add = Long.parseLong(split[4]);
          } else {
            minus = Long.parseLong(split[2]);
          }
          if (split[7].equals("<")) {
            List<long[]> now = new ArrayList<>();
            for (long[] cur : res) {
              long l = cur[0];
              long r = cur[1];

              // 情况一：没有执行指令
              long nl = Math.max(l, Y);
              long nr = r;
              if (nl <= nr) {
                now.add(new long[] { nl, nr });
              }

              // 情况二：执行了指令，先进行逆运算
              if (split[3].equals("+")) {
                nl = l - add;
                nr = r - add;
              } else {
                nl = minus - r;
                nr = minus - l;
              }

              // 再检查执行条件 acc < Y
              nr = Math.min(nr, Y - 1);

              if (nl <= nr) {
                now.add(new long[] { nl, nr });
              }
            }
            res = now;
          } else if (split[7].equals(">")) {
            List<long[]> now = new ArrayList<>();

            for (long[] cur : res) {
              long l = cur[0];
              long r = cur[1];

              // 情况一：没有执行指令
              long nl = l;
              long nr = Math.min(r, Y);

              if (nl <= nr) {
                now.add(new long[] { nl, nr });
              }

              // 情况二：执行了指令
              if (split[3].equals("+")) {
                nl = l - add;
                nr = r - add;
              } else {
                nl = minus - r;
                nr = minus - l;
              }

              // 再检查执行条件 acc > Y
              nl = Math.max(nl, Y + 1);

              if (nl <= nr) {
                now.add(new long[] { nl, nr });
              }
            }

            res = now;
          }

        }
        res = merge(res);
      }

      long ans = 0;
      for (long[] pair : res) {
        ans += pair[1] - pair[0] + 1;
      }
      System.out.println(ans);
    } catch (IOException e) {
      e.printStackTrace();
    }
  }

  static List<long[]> merge(List<long[]> res) {
    res.sort((a, b) -> Long.compare(a[0], b[0]));

    List<long[]> merged = new ArrayList<>();

    for (long[] cur : res) {
      if (merged.isEmpty()) {
        merged.add(cur);
        continue;
      }

      long[] last = merged.get(merged.size() - 1);

      if (cur[0] <= last[1] + 1) {
        last[1] = Math.max(last[1], cur[1]);
      } else {
        merged.add(cur);
      }
    }

    return merged;
  }
}
```

## Copyright Notice

The original puzzles belong to Advent of Code.
All solutions and explanations in this article are my own work.

https://adventofcode.com/2026/about