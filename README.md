# 🎮 Mini Oyunlar

Sadə HTML, CSS və JavaScript ilə yazılmış mini oyunlar saytı. Telefon və kompüterdə işləyir.

## Oyunlar

- **X-O (Tic-tac-toe)**: iki nəfər bir cihazda və ya kompüterə qarşı oynamaq olar. X, O və heç-heçə xalları saxlanılır.
- **İlan (Snake)**: ekranı sürüşdürərək, ekrandakı düymələrlə, ox düymələri və ya W A S D ilə idarə olunur. Rekord brauzerdə yadda saxlanılır.
- **Yaddaş kartları (Memory)**: 8 cüt kartı tap. Xal, gediş sayı, vaxt və rekord göstərilir.

Hər oyunda **"Yenidən başla"** düyməsi var.

## Faylların quruluşu

```
index.html        Ana səhifə
tictactoe.html    X-O
snake.html        İlan
memory.html       Yaddaş kartları
css/style.css     Ümumi dizayn
js/*.js           Oyunların kodu
```

## GitHub Pages-də yayımlamaq

1. Repozitoriyada **Settings → Pages** bölməsinə keç.
2. **Source** hissəsində "Deploy from a branch" seç, budağı (məs. `main`) və `/ (root)` qovluğunu seç.
3. Yadda saxla. Bir neçə dəqiqədən sonra sayt `https://<istifadəçi-adı>.github.io/<repo-adı>/` ünvanında açılacaq.

Lokal yoxlamaq üçün `index.html` faylını brauzerdə açmaq kifayətdir.
