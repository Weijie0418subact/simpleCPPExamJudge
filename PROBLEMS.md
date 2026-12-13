# 期末考題庫（由原始程式碼逆向還原）

共收錄 **20** 題，依 `c:\Users\weijie\Downloads\末code` 內各檔案邏輯還原題目敘述、輸入輸出規格、範例測資與參考解答。

## 題目目錄

| 題號 | 題目名稱 | 來源檔案 | 難度 | 標籤 |
| :--- | :--- | :--- | :--- | :--- |
| P01 | [最大奇因數](#p01-最大奇因數) | `code.txt` | 基礎 | 數學、迴圈、EOF多筆測資 |
| P02 | [整數最高位數字](#p02-整數最高位數字) | `code (1).txt` | 基礎 | 字串、EOF多筆測資 |
| P03 | [整數反轉](#p03-整數反轉) | `code (2).txt` | 基礎 | 字串、模擬、EOF多筆測資 |
| P04 | [連乘積計算](#p04-連乘積計算) | `code (3).txt` | 基礎 | 迴圈、哨兵值、數學 |
| P05 | [字串轉大寫](#p05-字串轉大寫) | `code (4).txt` | 基礎 | 字串、getline、字元處理 |
| P06 | [移除 HTML 尖括號標籤](#p06-移除 HTML 尖括號標籤) | `code (5).txt` | 中等 | 字串、狀態模擬、getline |
| P07 | [擷取 Email 帳號](#p07-擷取 Email 帳號) | `code (6).txt` | 基礎 | 字串、EOF多筆測資 |
| P08 | [三個字串排序](#p08-三個字串排序) | `code (7).txt` | 基礎 | 字串、排序、vector |
| P09 | [學生成績格式化輸出](#p09-學生成績格式化輸出) | `code (8).txt` | 基礎 | 格式化輸出、EOF多筆測資 |
| P10 | [正方形面積比較](#p10-正方形面積比較) | `code (9).txt` | 基礎 | 條件判斷、格式化輸出、EOF多筆測資 |
| P11 | [隨機擲骰子統計](#p11-隨機擲骰子統計) | `code (10).txt` | 基礎 | 亂數、陣列計數、EOF多筆測資 |
| P12 | [字元種類統計](#p12-字元種類統計) | `code (11).txt` | 基礎 | 字元判斷、計數、EOF |
| P13 | [無窮級數求和](#p13-無窮級數求和) | `code (12).txt` | 中等 | 數學、浮點數、格式化輸出 |
| P14 | [十六進位乘法表](#p14-十六進位乘法表) | `code (13).txt` | 中等 | 巢狀迴圈、進位轉換、格式化輸出 |
| P15 | [正多邊形邊數列舉](#p15-正多邊形邊數列舉) | `code (14).txt` | 基礎 | 因數、迴圈、格式化輸出 |
| P16 | [撲克牌牌型判斷](#p16-撲克牌牌型判斷) | `code (15).txt` | 中等 | map、字串、條件判斷 |
| P17 | [變數賦值與平方計算](#p17-變數賦值與平方計算) | `code (16).txt` | 基礎 | 字元、輸入解析、數學 |
| P18 | [百數最大與最小值](#p18-百數最大與最小值) | `code (17).txt` | 基礎 | 迴圈、極值、EOF多筆測資 |
| P19 | [字串相鄰字元配對](#p19-字串相鄰字元配對) | `code (18).txt` | 基礎 | 字串、滑動視窗、EOF多筆測資 |
| P20 | [回文判斷](#p20-回文判斷) | `code (19).txt` | 基礎 | 字串、reverse、EOF多筆測資 |

---

## P01 最大奇因數

- **來源檔案**：`code.txt`
- **難度**：基礎　｜　**時間限制**：2.0 秒　｜　**標籤**：數學、迴圈、EOF多筆測資

### 題目敘述
給定正整數 a，請找出 a 最大的奇數因數（亦即不斷將 a 除以 2 直到無法被 2 整除為止）。
本題包含多筆測資，請持續讀取輸入直到檔案結尾 (EOF)。

### 輸入說明
每行（或以空白分隔）輸入一個正整數 a（1 <= a < 2^64，需使用 unsigned long long）。

### 輸出說明
針對每筆測資輸出一行，為該整數的最大奇因數。

### 備註
請注意資料型態範圍，a 可能達到 64 位元無號整數上限，建議使用 unsigned long long。

### 範例 1
**範例輸入**
```text
12
64
15
```
**範例輸出**
```text
3
1
15
```

### 範例 2
**範例輸入**
```text
1
1024
99
```
**範例輸出**
```text
1
1
99
```

<details>
<summary>參考解答 (C++)</summary>

```cpp
﻿#include<iostream>
#include<ciso646>
using namespace std;
int main(){
  unsigned long long a;
  while(cin>>a){
    while(1){
    	if(a%2==0){
    		a/=2;
    	}
    	else{
    		cout<<a<<endl;
    		break;
    	}
    }
  }
  return 0;
}
```

</details>

---

## P02 整數最高位數字

- **來源檔案**：`code (1).txt`
- **難度**：基礎　｜　**時間限制**：2.0 秒　｜　**標籤**：字串、EOF多筆測資

### 題目敘述
給定一個整數（可能為正數、負數或極大整數），請輸出該整數的最高位數字（忽略負號 '-'）。
本題包含多筆測資，請持續讀取直到檔案結尾 (EOF)。

### 輸入說明
每筆測資為一個整數 s（以字串形式讀取，可能包含負號與大量位數）。

### 輸出說明
針對每筆測資輸出一行，為該整數的最高位數字。

### 備註
因數字位數可能超過 64 位元整數範圍，建議直接使用字串讀取並判斷首字元是否為 '-'。

### 範例 1
**範例輸入**
```text
12345
-987
0
```
**範例輸出**
```text
1
9
0
```

### 範例 2
**範例輸入**
```text
7
-5
4021
```
**範例輸出**
```text
7
5
4
```

<details>
<summary>參考解答 (C++)</summary>

```cpp
﻿#include<iostream>
#include<ciso646>
#include<cmath>

using namespace std;
int main(){
  string s;
  while(cin>>s){
    if(s[0]=='-')cout<<s[1]<<endl;
    else cout<<s[0]<<endl;
  }
  return 0;
}
```

</details>

---

## P03 整數反轉

- **來源檔案**：`code (2).txt`
- **難度**：基礎　｜　**時間限制**：2.0 秒　｜　**標籤**：字串、模擬、EOF多筆測資

### 題目敘述
給定一個整數，請將它的數字部分反轉後輸出。
若為負數，請保留負號；反轉後若有前導零（例如 1200 反轉為 0021），請去除前導零。若輸入為 0，則直接輸出 0。
本題包含多筆測資，請持續讀取直到 EOF。

### 輸入說明
每筆測資輸入一個整數 s（可能為 0、正整數、負整數或大數）。

### 輸出說明
針對每筆測資輸出一行反轉後的整數結果。

### 備註
建議使用字串處理反轉與去除前導零，可避免溢位問題。

### 範例 1
**範例輸入**
```text
1234
-1200
0
```
**範例輸出**
```text
4321
-21
0
```

### 範例 2
**範例輸入**
```text
1000
-5070
9
```
**範例輸出**
```text
1
-705
9
```

<details>
<summary>參考解答 (C++)</summary>

```cpp
﻿#include<iostream>
#include<ciso646>
#include<algorithm>
#include<string>

using namespace std;
int main(){
  string s;
  while(cin>>s){
    if(s=="0") cout<<0<<endl;
    else if(s[0]=='-'){
    
    cout<<"-";
    s.erase(0,1);
    reverse(s.begin(),s.end());
    while(1){
    	if(s[0]!='0') break; 
    	else s.erase(0,1);}
    cout<<s<<endl;
    
    }
    else {
    reverse(s.begin(),s.end());
      while(1){
    	if(s[0]!='0') break; 
    	else s.erase(0,1);
    }
    cout<<s<<endl;
    	
    }
  }
  return 0;
}
```

</details>

---

## P04 連乘積計算

- **來源檔案**：`code (3).txt`
- **難度**：基礎　｜　**時間限制**：2.0 秒　｜　**標籤**：迴圈、哨兵值、數學

### 題目敘述
請設計程式持續讀取正整數，直到讀到 0 為止（0 為結束標記，不計入乘積）。最後輸出所有讀入正整數的連乘積。
若一開始就輸入 0，則輸出 1。

### 輸入說明
輸入一系列正整數，以空白或換行分隔，最後以 0 結束。

### 輸出說明
輸出一行，為所有正整數的連乘積（使用 unsigned long long）。

### 備註
每次執行僅有一組資料，遇到 0 即停止讀取並輸出總乘積。

### 範例 1
**範例輸入**
```text
2 3 4 0
```
**範例輸出**
```text
24
```

### 範例 2
**範例輸入**
```text
0
```
**範例輸出**
```text
1
```

<details>
<summary>參考解答 (C++)</summary>

```cpp
﻿#include<iostream>
#include<ciso646>
using namespace std;
int main(){
  unsigned long long a=0,sum=1;
  while(1){
  	cin>>a;
    if(a==0)break;
    else{
    	sum*=a;
    }
  }cout<<sum<<endl;
  return 0;
}
```

</details>

---

## P05 字串轉大寫

- **來源檔案**：`code (4).txt`
- **難度**：基礎　｜　**時間限制**：2.0 秒　｜　**標籤**：字串、getline、字元處理

### 題目敘述
請讀取多行文字（每行可能包含空白、數字與標點符號），將每行中的所有小寫英文字母轉換成大寫英文字母，其餘字元維持不變後輸出。
請持續讀取直到 EOF。

### 輸入說明
多行文字輸入，每行以換行符號結尾，直到檔案結束 (EOF)。

### 輸出說明
輸出轉換為全大寫後的每一行文字。

### 備註
因輸入整行可能含有空白字元，請使用 getline(cin, s) 讀取整行。

### 範例 1
**範例輸入**
```text
Hello World!
cpp exam 2026
```
**範例輸出**
```text
HELLO WORLD!
CPP EXAM 2026
```

### 範例 2
**範例輸入**
```text
abcXYZ 123 !@#
Test Line Two
```
**範例輸出**
```text
ABCXYZ 123 !@#
TEST LINE TWO
```

<details>
<summary>參考解答 (C++)</summary>

```cpp
﻿#include<iostream>
#include<ciso646>
#include<string>
using namespace std;
int main(){
  string s;
  while(getline(cin,s)){
    for(int i=0;i<s.length();i++){
    	s[i]=toupper(s[i]);
    }
    cout<<s<<endl;
  }
  return 0;
}
```

</details>

---

## P06 移除 HTML 尖括號標籤

- **來源檔案**：`code (5).txt`
- **難度**：中等　｜　**時間限制**：2.0 秒　｜　**標籤**：字串、狀態模擬、getline

### 題目敘述
給定多行可能含有 HTML 標籤（以 '<' 開頭、'>' 結尾）的字串，請將所有 '<...>' 標籤及其內容移除，只保留標籤以外的文字輸出。
請持續讀取直到 EOF。

### 輸入說明
多行字串輸入，每行可能包含一個或多個以 '<' 與 '>' 包夾的標籤（標籤之間不會緊鄰出現 '><'，且不含巢狀標籤）。

### 輸出說明
針對每行輸入，輸出移除所有尖括號標籤後的文字。

### 備註
可使用布林旗標記錄目前是否位於標籤內部，並以 getline(cin, s) 讀取整行。

### 範例 1
**範例輸入**
```text
<p>Hello World</p>
No tags here.
```
**範例輸出**
```text
Hello World
No tags here.
```

### 範例 2
**範例輸入**
```text
<h1>Title</h1> and <b>bold</b> text
```
**範例輸出**
```text
Title and bold text
```

<details>
<summary>參考解答 (C++)</summary>

```cpp
﻿#include<iostream>
#include<ciso646>
#include<string>
using namespace std;
int main(){
  string s;
  while(getline(cin,s)){
  	bool zt=0;
    for(int i=0;i<s.length();i++){
    	if(s[i]=='<')zt=1;
    	if(s[i-1]=='>')zt=0;
    	if(zt==0)cout<<s[i];
    }cout<<endl;
  }
  return 0;
}
```

</details>

---

## P07 擷取 Email 帳號

- **來源檔案**：`code (6).txt`
- **難度**：基礎　｜　**時間限制**：2.0 秒　｜　**標籤**：字串、EOF多筆測資

### 題目敘述
給定多個電子郵件地址（格式為 使用者名稱@網域名稱），請取出每個電子郵件 '@' 符號之前的使用者名稱並輸出。
本題包含多筆測資，請持續讀取直到 EOF。

### 輸入說明
每筆測資為一個不含空白的電子郵件字串，字串內必定包含 '@' 字元。

### 輸出說明
針對每筆測資輸出一行，為 '@' 之前的使用者帳號部分。

### 備註
可用迴圈逐字元輸出直到遇到 '@' 即 break。

### 範例 1
**範例輸入**
```text
student@university.edu.tw
alice123@gmail.com
```
**範例輸出**
```text
student
alice123
```

### 範例 2
**範例輸入**
```text
user.name@example.org
test_01@mail.com
```
**範例輸出**
```text
user.name
test_01
```

<details>
<summary>參考解答 (C++)</summary>

```cpp
﻿#include<iostream>
#include<ciso646>
#include<string>
using namespace std;
int main(){
  string s;
  while(cin>>s){
    for(int i=0;i<s.size();i++){
    	if(s[i]=='@') break;
    	else cout<<s[i];
    }cout<<endl;
  }
  return 0;
}
```

</details>

---

## P08 三個字串排序

- **來源檔案**：`code (7).txt`
- **難度**：基礎　｜　**時間限制**：2.0 秒　｜　**標籤**：字串、排序、vector

### 題目敘述
每筆測資給定三個以空白分隔的字串，請將這三個字串依照字典序（ASCII 順序）由小到大排序後輸出，字串之間以一個空白隔開。
本題包含多筆測資，請持續讀取直到 EOF。

### 輸入說明
每筆測資包含三個不含空白的字串。

### 輸出說明
針對每筆測資輸出一行，將排序後的三個字串以單一空白隔開。

### 備註
可將三個字串存入陣列或 vector 後使用 sort() 排序。

### 範例 1
**範例輸入**
```text
banana apple cherry
zebra ant cat
```
**範例輸出**
```text
apple banana cherry
ant cat zebra
```

### 範例 2
**範例輸入**
```text
c b a
10 2 1
```
**範例輸出**
```text
a b c
1 10 2
```

<details>
<summary>參考解答 (C++)</summary>

```cpp
﻿#include<iostream>
#include<ciso646>
#include<algorithm>
#include<vector>
using namespace std;
int main(){
  vector<string> v(3);
  while(cin>>v[0]>>v[1]>>v[2]){
    sort(v.begin(),v.end());
    cout<<v[0]<<" "<<v[1]<<" "<<v[2]<<endl;
  }
  return 0;
}
```

</details>

---

## P09 學生成績格式化輸出

- **來源檔案**：`code (8).txt`
- **難度**：基礎　｜　**時間限制**：2.0 秒　｜　**標籤**：格式化輸出、EOF多筆測資

### 題目敘述
輸入多位學生的姓名與中文、英文成績，請依規定格式輸出每位學生的成績資訊。
每位學生輸出兩行：
<姓名>的中文成績為<中文成績>
<姓名>的英文成績為<英文成績>
若有多位學生，請在兩位學生之間輸出一行 20 個減號 '--------------------' 作為分隔線（第一筆之前與最後一筆之後不需分隔線）。

### 輸入說明
每筆測資依序輸入學生姓名（不含空白）、中文成績（整數）、英文成績（整數），持續讀取直到 EOF。

### 輸出說明
依題意格式輸出每位學生的中英文成績，多筆之間以 '--------------------' 分隔。

### 備註
請特別注意分隔線為剛好 20 個 '-'，且只在第二筆及之後的資料前輸出。

### 範例 1
**範例輸入**
```text
小明 85 90
小華 72 88
```
**範例輸出**
```text
小明的中文成績為85
小明的英文成績為90
--------------------
小華的中文成績為72
小華的英文成績為88
```

### 範例 2
**範例輸入**
```text
Alice 100 95
```
**範例輸出**
```text
Alice的中文成績為100
Alice的英文成績為95
```

<details>
<summary>參考解答 (C++)</summary>

```cpp
﻿#include<iostream>
using namespace std;


int main(){
	
	bool first=0;
	string s="";
	int a,b;
	while(cin>>s>>a>>b){
		if(first!=1) first=1;
		else cout<<"--------------------\n";
		cout<<s<<"的中文成績為"<<a<<endl;
		cout<<s<<"的英文成績為"<<b<<endl;
		
	
}}
```

</details>

---

## P10 正方形面積比較

- **來源檔案**：`code (9).txt`
- **難度**：基礎　｜　**時間限制**：2.0 秒　｜　**標籤**：條件判斷、格式化輸出、EOF多筆測資

### 題目敘述
每筆測資給定兩個正方形的名稱與邊長，請比較兩者面積大小。
若兩正方形面積相等，輸出：
兩個正方形面積一樣大
若第一個正方形較大，輸出：
正方形<名稱1> 面積比較大
若第二個正方形較大，輸出：
正方形<名稱2> 面積比較大
請持續讀取直到 EOF。

### 輸入說明
每筆測資依序為 name1 len1 name2 len2，其中名稱為不含空白的字串，邊長為整數。

### 輸出說明
針對每筆測資輸出一行比較結果。

### 備註
請注意輸出字串「正方形<名稱> 面積比較大」中，<名稱> 與「面積比較大」之間有一個半形空白。

### 範例 1
**範例輸入**
```text
A 5 B 3
C 4 D 4
```
**範例輸出**
```text
正方形A 面積比較大
兩個正方形面積一樣大
```

### 範例 2
**範例輸入**
```text
甲 2 乙 10
```
**範例輸出**
```text
正方形乙 面積比較大
```

<details>
<summary>參考解答 (C++)</summary>

```cpp
﻿#include<iostream>
using namespace std;
//正方形面積比較大兩個正方形面積一樣大正方形面積比較大

int main(){
	string name1,name2;
	int len1,len2;
	while(cin>>name1>>len1){
	cin>>name2>>len2;
	if(len1==len2) cout<<"兩個正方形面積一樣大"<<endl;
	else if(len1>len2){
		cout<<"正方形"<<name1<<" 面積比較大"<<endl;
	}
	else cout<<"正方形"<<name2<<" 面積比較大"<<endl;}
	return 0;
}
```

</details>

---

## P11 隨機擲骰子統計

- **來源檔案**：`code (10).txt`
- **難度**：基礎　｜　**時間限制**：2.0 秒　｜　**標籤**：亂數、陣列計數、EOF多筆測資

### 題目敘述
給定一個亂數種子整數 x，請呼叫 C/C++ 標準函式庫的 srand(x) 設定種子，接著連續呼叫 300 次 rand() % 6 來模擬擲出 0 到 5 點的結果。
請統計 0、1、2、3、4、5 各自出現的次數，並依序以空白隔開輸出這 6 個統計次數。
本題包含多筆測資，請持續讀取直到 EOF。

### 輸入說明
每筆測資為一個整數 x（亂數種子）。

### 輸出說明
針對每筆測資輸出一行，包含 6 個整數（依序為點數 0 到 5 出現的次數），以單一空白隔開。

### 備註
本題標準輸出依據 C/C++ <cstdlib> 的 srand(x) 與 rand() % 6（Windows MinGW/UCRT64 環境）產生。

### 範例 1
**範例輸入**
```text
1
42
```
**範例輸出**
```text
50 33 54 53 48 62
46 56 43 56 45 54
```

### 範例 2
**範例輸入**
```text
0
100
```
**範例輸出**
```text
37 50 47 47 58 61
44 59 57 54 43 43
```

<details>
<summary>參考解答 (C++)</summary>

```cpp
﻿#include<iostream>
#include<ciso646>
#include<cstdlib>
using namespace std;
int main(){
  
  int x,arr[301];
  while(cin>>x){
    srand(x);
    int a=0,b=0,c=0,d=0,e=0,f=0;
    for(int i=1;i<=300;i++){
    	arr[i]=rand()%6;
    	if(arr[i]%6==0){
    		a++;
    	}
    	else if(arr[i]%6==1){
    		b++;
    	}
    	else if(arr[i]%6==2){
    		c++;
    	}
    	else if(arr[i]%6==3){
    		d++;
    	}
    	else if(arr[i]%6==4){
    		e++;
    	}
    	else if(arr[i]%6==5){
    		f++;
    	}
    }
    cout<<a<<" "<<b<<" "<<c<<" "<<d<<" "<<e<<" "<<f<<endl;
  }
  return 0;
}
/*
擲出點有次
*/
```

</details>

---

## P12 字元種類統計

- **來源檔案**：`code (11).txt`
- **難度**：基礎　｜　**時間限制**：2.0 秒　｜　**標籤**：字元判斷、計數、EOF

### 題目敘述
讀取全部輸入內容直到檔案結束 (EOF)，統計所有輸入中英文字母大寫 ('A'-'Z')、英文字母小寫 ('a'-'z') 與數字字元 ('0'-'9') 各自出現的總次數，最後依序輸出三行統計結果。

### 輸入說明
多組字串或文字輸入直到檔案結束 (EOF)。

### 輸出說明
輸出固定三行：
大寫字元有<upper>個
小寫字元有<lower>個
數字字元有<digit>個

### 備註
其他非英數字元（如空白、標點符號）不列入這三類統計。

### 範例 1
**範例輸入**
```text
Hello2026
```
**範例輸出**
```text
大寫字元有1個
小寫字元有4個
數字字元有4個
```

### 範例 2
**範例輸入**
```text
ABC def 12345 !
```
**範例輸出**
```text
大寫字元有3個
小寫字元有3個
數字字元有5個
```

<details>
<summary>參考解答 (C++)</summary>

```cpp
﻿#include<iostream>
using namespace std;
int main(){
	int upper=0,lower=0,digit=0;
	string s;
	while(cin>>s){
		for(int i=0;i<s.length();i++){
		if('0'<=s[i]&&s[i]<='9'){
			digit++;
		}
		else 	if('A'<=s[i]&&s[i]<='Z'){
			upper++;
		}
		else	if('a'<=s[i]&&s[i]<='z'){
			lower++;
		}
		}
	
	
	}cout<<"大寫字元有"<<upper<<"個"<<endl;
	cout<<"小寫字元有"<<lower<<"個"<<endl;
	cout<<"數字字元有"<<digit<<"個"<<endl;
	return 0;
}
```

</details>

---

## P13 無窮級數求和

- **來源檔案**：`code (12).txt`
- **難度**：中等　｜　**時間限制**：2.0 秒　｜　**標籤**：數學、浮點數、格式化輸出

### 題目敘述
給定兩個實數 a 與 b（滿足 |b| < 1），請計算下列無窮級數的和：
S = Σ_{n=1}^{∞} (1 + n * a) * b^n
由無窮等比級數與差比級數公式可知：
S = b / (1 - b) + (a * b) / ((1 - b) * (1 - b))
請將計算結果輸出至小數點後第 4 位。
本題包含多筆測資，請持續讀取直到 EOF。

### 輸入說明
每筆測資包含兩個浮點數 a 與 b（|b| < 1）。

### 輸出說明
針對每筆測資輸出一行，四捨五入至小數點後第 4 位（使用 fixed << setprecision(4)）。

### 備註
請使用 double 型別進行運算。

### 範例 1
**範例輸入**
```text
1 0.5
2 0.25
```
**範例輸出**
```text
3.0000
1.2222
```

### 範例 2
**範例輸入**
```text
0 0.5
3 0
```
**範例輸出**
```text
1.0000
0.0000
```

<details>
<summary>參考解答 (C++)</summary>

```cpp
﻿#include<iostream>
#include<ciso646>
#include<iomanip>
using namespace std;
int main(){
  double a,b;
  while(cin>>a>>b){
  	double ans=b/(1.0-b)+(a*b)/((1.0-b)*(1.0-b));
    cout<<fixed<<setprecision(4)<<ans<<endl;
  }
  return 0;
}
```

</details>

---

## P14 十六進位乘法表

- **來源檔案**：`code (13).txt`
- **難度**：中等　｜　**時間限制**：2.0 秒　｜　**標籤**：巢狀迴圈、進位轉換、格式化輸出

### 題目敘述
給定一個正整數 n（1 <= n <= 15），請輸出 n x n 的十六進位乘法表。
表中第 i 列第 j 欄的值為 i * j（1 <= i, j <= n），請以大寫十六進位表示，若不足兩位數（小於等於 15）請在前面補一個 '0'（例如 01, 0A, 10, E1）。同一列相鄰數字以單一空白隔開，行尾不要有多餘空白。
本題包含多筆測資，請持續讀取直到 EOF。

### 輸入說明
每筆測資為一個整數 n（1 <= n <= 15）。

### 輸出說明
針對每筆測資輸出 n 行，每行 n 個兩位大寫十六進位數字，以單一空白分隔。

### 備註
在 C++ 中可使用 uppercase 與 hex 控制字元搭配條件判斷補零。

### 範例 1
**範例輸入**
```text
3
```
**範例輸出**
```text
01 02 03
02 04 06
03 06 09
```

### 範例 2
**範例輸入**
```text
4
```
**範例輸出**
```text
01 02 03 04
02 04 06 08
03 06 09 0C
04 08 0C 10
```

<details>
<summary>參考解答 (C++)</summary>

```cpp
﻿#include<iostream>
#include<ciso646>
using namespace std;
int main(){
  int n;
  while(cin>>n){
    for(int i=1;i<=n;i++){
    	for(int j=1;j<=n;j++){
    		if((i*j)>15)cout<<uppercase<<hex<<i*j;
    		else cout<<0<<uppercase<<hex<<i*j;
    		if(j<n) cout<<" ";
    	}if(i<=n) cout<<"\n";
    }
  }
  return 0;
}
```

</details>

---

## P15 正多邊形邊數列舉

- **來源檔案**：`code (14).txt`
- **難度**：基礎　｜　**時間限制**：2.0 秒　｜　**標籤**：因數、迴圈、格式化輸出

### 題目敘述
給定一個大於等於 3 的整數 a，請由小到大找出所有大於等於 3 且能整除 a 的因數 i，並依序輸出「正<i>多邊形」。
若輸入有多筆測資，請在兩筆測資的輸出之間空一行。
本題包含多筆測資，請持續讀取直到 EOF。

### 輸入說明
每筆測資為一個整數 a（a >= 3）。

### 輸出說明
針對每筆測資，由小到大每個符合條件的因數 i 輸出一行「正<i>多邊形」；多筆測資之間以一個空行分隔。

### 備註
請注意第一筆測資前不要多輸出空行，僅在第二筆及之後的測資輸出前先印出換行。

### 範例 1
**範例輸入**
```text
12
9
```
**範例輸出**
```text
正3多邊形
正4多邊形
正6多邊形
正12多邊形

正3多邊形
正9多邊形
```

### 範例 2
**範例輸入**
```text
6
```
**範例輸出**
```text
正3多邊形
正6多邊形
```

<details>
<summary>參考解答 (C++)</summary>

```cpp
﻿#include<iostream>
using namespace std;
int main(){
	int a;bool h=0;
	while(cin>>a){
		if(h)cout<<"\n";
		h=1;
			for(int i=3;i<=a;i++){
		  if(a%i==0)cout<<"正"<<i<<"多邊形"<<endl;
		}
	} 
	return 0;
}
```

</details>

---

## P16 撲克牌牌型判斷

- **來源檔案**：`code (15).txt`
- **難度**：中等　｜　**時間限制**：2.0 秒　｜　**標籤**：map、字串、條件判斷

### 題目敘述
給定 5 張撲克牌（每張牌以 2 個字元表示：第 1 個字元為花色，第 2 個字元為點數，如 SA, H9, DT, CK），請根據 5 張牌中「同一點數出現的最大次數 max_cnt」進行牌型分類：
- 若 max_cnt == 4，輸出「鐵支」
- 若 max_cnt == 3，輸出「葫蘆或三條」
- 若 max_cnt == 2，輸出「一對或兩對」
- 其餘情況（max_cnt == 1），輸出「都不是」
本題包含多筆測資，請持續讀取直到 EOF。

### 輸入說明
每筆測資輸入 5 個以空白分隔的兩字元撲克牌字串（點數位於索引 1）。

### 輸出說明
針對每筆測資輸出一行牌型判斷結果。

### 備註
可用 map<char, int> 統計 c[i][1] 出現的次數並取最大值。

### 範例 1
**範例輸入**
```text
SA HA DA CA S2
S3 H3 D3 CK DK
```
**範例輸出**
```text
鐵支
葫蘆或三條
```

### 範例 2
**範例輸入**
```text
S2 H5 D7 C9 SJ
SA HA S3 D8 CK
```
**範例輸出**
```text
都不是
一對或兩對
```

<details>
<summary>參考解答 (C++)</summary>

```cpp
﻿#include<iostream>
#include<ciso646>
#include<string>
#include<map>
#include<algorithm>
using namespace std;
int main(){
  string c[5];
  while(cin>>c[0]>>c[1]>>c[2]>>c[3]>>c[4]){
    map<char,int> cnt;
    int max_cnt=0;
    for(int i=0;i<5;i++){
    	char rank=c[i][1];
    	cnt[rank]++;
    	max_cnt=max(max_cnt,cnt[rank]);
    }
    if(max_cnt==4){
    	cout<<"鐵支\n";
    }else if(max_cnt==3){
    	cout<<"葫蘆或三條\n";
    }
    else if(max_cnt==2){
    	cout<<"一對或兩對\n";
    }else{
    	
    	cout<<"都不是\n";
    }
  }
  return 0;
}
```

</details>

---

## P17 變數賦值與平方計算

- **來源檔案**：`code (16).txt`
- **難度**：基礎　｜　**時間限制**：2.0 秒　｜　**標籤**：字元、輸入解析、數學

### 題目敘述
給定多筆「變數=數值」格式的賦值算式（例如 a=5 或 x=-3），變數名稱為單一字元，中間為等號 '='，右側為整數 c。
請輸出該變數的數值及其平方，格式為：
<變數>的數值為<c>，平方為<c*c>
本題包含多筆測資，請持續讀取直到 EOF。

### 輸入說明
每筆測資為 <char>=<int>（等號前後皆無空白）。

### 輸出說明
針對每筆測資輸出一行，注意句中逗號為全形逗號「，」。

### 備註
可使用 char a, b; int c; cin >> a >> b >> c; 直接讀取並略過 '='。

### 範例 1
**範例輸入**
```text
a=5
x=-3
```
**範例輸出**
```text
a的數值為5，平方為25
x的數值為-3，平方為9
```

### 範例 2
**範例輸入**
```text
n=0
k=12
```
**範例輸出**
```text
n的數值為0，平方為0
k的數值為12，平方為144
```

<details>
<summary>參考解答 (C++)</summary>

```cpp
﻿#include<iostream>
#include<ciso646>
using namespace std;
int main(){
  char a,b;int c;
  while(cin>>a>>b>>c){
    cout<<a<<"的數值為"<<c<<"，平方為"<<c*c<<endl;
  }
  return 0;
}
/*
的數值為，平方為
*/
```

</details>

---

## P18 百數最大與最小值

- **來源檔案**：`code (17).txt`
- **難度**：基礎　｜　**時間限制**：2.0 秒　｜　**標籤**：迴圈、極值、EOF多筆測資

### 題目敘述
每筆測資包含剛好 100 個整數，請找出這 100 個整數中的最大值 (Max) 與最小值 (Min)，並依格式「Max=<最大值> Min=<最小值>」輸出。
本題包含多筆測資，請持續讀取直到 EOF。

### 輸入說明
每筆測資為 100 個以空白或換行分隔的整數。

### 輸出說明
針對每筆測資輸出一行：Max=<最大值> Min=<最小值>。

### 備註
每組固定讀取 100 個整數，若外層為 while(cin >> x)，內層迴圈執行 99 次即可。

### 範例 1
**範例輸入**
```text
18 73 98 9 33 16 64 98 58 61 84 49 27 13 63 4 50 56 78 98
99 1 90 58 35 93 30 76 14 41 4 3 4 84 70 2 49 88 28 55
93 4 68 29 98 57 64 71 30 45 30 87 29 98 59 38 3 54 72 83
13 24 81 93 38 16 96 43 93 92 65 55 65 86 25 39 37 76 64 65
51 76 5 62 32 96 52 54 86 23 47 71 90 100 87 95 48 12 57 85
```
**範例輸出**
```text
Max=100 Min=1
```

### 範例 2
**範例輸入**
```text
478 383 470 369 -443 -407 -414 -131 355 -327 253 328 185 374 -185 -243 120 -283 121 -464
95 197 -338 -59 153 -98 322 240 380 21 472 -120 57 458 -45 14 -226 422 -464 391
-472 -128 -24 454 -174 429 -111 -67 413 405 38 -332 73 -319 -259 -264 -476 -320 -168 -323
-361 22 22 -132 26 190 73 -314 415 -44 315 -76 252 37 428 430 281 -128 308 107
-138 -130 379 484 -44 -335 477 272 -91 232 256 -28 170 43 -245 1 -215 447 10 12
```
**範例輸出**
```text
Max=484 Min=-476
```

<details>
<summary>參考解答 (C++)</summary>

```cpp
﻿#include<iostream>
#include<ciso646>
#include<cmath>
using namespace std;
int main(){
  int x;
  while(cin>>x){
    int mx=x,mn=x;
    for(int i=1;i<100;i++){
    	cin>>x;
    	if(x>mx)mx=x;
    	if(x<mn)mn=x;
    }cout<<"Max="<<mx<<" Min="<<mn<<endl;
  }
  return 0;
}
```

</details>

---

## P19 字串相鄰字元配對

- **來源檔案**：`code (18).txt`
- **難度**：基礎　｜　**時間限制**：2.0 秒　｜　**標籤**：字串、滑動視窗、EOF多筆測資

### 題目敘述
給定一個不含空白的字串 s，請依序輸出字串中所有長度為 2 的相鄰子字串（即 s[0]s[1]、s[1]s[2]、...），相鄰兩組配對之間以單一空白隔開。
若字串長度為 1，則輸出空行。
本題包含多筆測資，請持續讀取直到 EOF。

### 輸入說明
每筆測資為一個不含空白的字串 s。

### 輸出說明
針對每筆測資輸出一行，將所有相鄰字元配對以單一空白分隔輸出。

### 備註
注意相鄰配對是滑動步長為 1（重疊配對），例如 abcd 會輸出 ab bc cd。

### 範例 1
**範例輸入**
```text
abcd
12345
```
**範例輸出**
```text
ab bc cd
12 23 34 45
```

### 範例 2
**範例輸入**
```text
a
xy
```
**範例輸出**
```text

xy
```

<details>
<summary>參考解答 (C++)</summary>

```cpp
﻿#include<iostream>
#include<ciso646>
#include<string>
using namespace std;
int main(){
  string s;
  while(cin>>s){
    for(int i=0;i<s.size();i++){
    	if((i+1)<s.size()) cout<<s[i]<<s[i+1];
    	//i+=1;
    	if((i+2)<s.size()) cout<<" ";
    }cout<<endl;
  }
  return 0;
}
```

</details>

---

## P20 回文判斷

- **來源檔案**：`code (19).txt`
- **難度**：基礎　｜　**時間限制**：2.0 秒　｜　**標籤**：字串、reverse、EOF多筆測資

### 題目敘述
給定一個不含空白的字串 s，請判斷它是否為回文（正著讀與反著讀皆相同）。
若是回文，輸出「<s>是回文」；否則輸出「<s>不是回文」。
本題包含多筆測資，請持續讀取直到 EOF。

### 輸入說明
每筆測資為一個不含空白的字串 s。

### 輸出說明
針對每筆測資輸出一行判斷結果：<s>是回文 或 <s>不是回文。

### 備註
原始檔案 code (19).txt 缺少 #include<algorithm>（std::reverse 所需標頭檔），參考解答已補上以確保在嚴格標準下可正常編譯。

### 範例 1
**範例輸入**
```text
aba
abc
```
**範例輸出**
```text
aba是回文
abc不是回文
```

### 範例 2
**範例輸入**
```text
12321
a
racecar
```
**範例輸出**
```text
12321是回文
a是回文
racecar是回文
```

<details>
<summary>參考解答 (C++)</summary>

```cpp
﻿#include<iostream>
#include<ciso646>
#include<string>
#include<algorithm>
using namespace std;
int main(){
  string s,d;
  while(cin>>s){
    d=s;
    reverse(s.begin(),s.end());
    if(s==d) cout<<d<<"是回文"<<endl;
    else cout<<d<<"不是回文"<<endl;
  }
  return 0;
}
/*
#include<iostream>
using namespace std;
int main(){
	....不是回文
	return 0;
}
*/
```

</details>
