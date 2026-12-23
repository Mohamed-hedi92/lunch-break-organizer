# 🥗 Mittag: Lunch-Break-Organizer

Wer kann heute mit wem essen gehen, wann und wo? Die App findet für 100 Personen in einem Berliner Büro passende Mittagspausen. Geschrieben mit React und TypeScript, ohne Server und ohne Datenbank.

**[▶️ Live ausprobieren](https://mohamed-hedi92.github.io/lunch-break-organizer/)**

![Trefferliste für Lena Berg mit Uhrzeit, Dauer und Restaurant](docs/screenshot.png)

## Funktionen

- **Treffer mit Vorschlag:** Person, Uhrzeit, Dauer und Restaurant, der beste Vorschlag zuerst
- **Tag wählen:** Montag bis Freitag, am Wochenende die kommende Woche
- **Klare Begründung:** Gibt es keinen Treffer, nennt die App den Grund
- **Beispielpersonen:** Homeoffice, Teilzeit, Allergie oder kleines Budget mit einem Klick ansehen

<details>
<summary>Screenshot: kein Treffer wegen des Budgets</summary>

![Pia Hoffmann findet mit 6 Euro Budget kein Restaurant](docs/no-match.png)
</details>

## 🚀 Starten

Mit Node.js ab Version 22.18:

```bash
git clone https://github.com/Mohamed-hedi92/lunch-break-organizer.git
cd lunch-break-organizer
npm install
npm run dev
```

Danach <http://localhost:5173> öffnen.

## 🧠 So entstehen die Treffer

Die Regeln stehen in [`src/domain/match.ts`](src/domain/match.ts), getrennt von der Oberfläche.

1. **Freie Zeiten:** Zwischen 11:00 und 14:30 Uhr werden die Termine abgezogen. Übrig bleiben Lücken ab 30 Minuten.
2. **Gemeinsame Zeit:** Für jedes Paar zählt die längste Überschneidung.
3. **Feste Regeln:** Ein Restaurant muss offen sein, in beide Budgets passen und für alle Allergien sicher sein.
4. **Reihenfolge:** Eine längere Pause und eine passende Ernährung geben mehr Punkte. Bei Gleichstand gewinnt das günstigere Restaurant.

## ✅ Tests

```bash
npm test
```

Die Tests prüfen unter anderem für alle 100 Personen und alle fünf Tage, dass kein Vorschlag eine feste Regel verletzt. Sie laufen auf GitHub bei jedem Pull Request und vor jeder Veröffentlichung.

## 🧰 Technik

React 19, TypeScript, Vite, Tailwind CSS, shadcn/ui, GitHub Actions und GitHub Pages.

Alle Personen, Termine und Restaurants sind erfunden.
