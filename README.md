# Vakisiivooja – sijaisuusdemo

Minidemo siivousyrityksen työnjohtoon. Kun siivooja on poissa, demo etsii hänen asiakkailleen sijaisen, joka on **käynyt kodissa ennenkin**.

- **Demo:** https://songhyon.github.io/kotova-demo/ (ei kirjautumista)
- **Koodi:** https://github.com/Songhyon/kotova-demo

Kaikki nimet ja tiedot ovat keksittyjä. Demo ei ole yhteydessä mihinkään oikeaan järjestelmään.

## Ongelma

Kotova lupaa asiakkaille tutun vakisiivoojan. Kun vakisiivooja sairastuu, työnjohtajan pitää nopeasti löytää sijainen jokaiselle hänen asiakkaalleen. Kiireessä on helppo valita kuka tahansa, jolla on aikaa, ja asiakas saa vieraan siivoojan.

Demo hoitaa tämän näin:

1. löytää käynnit, jotka jäävät ilman siivoojaa
2. ehdottaa sijaista, jolla on aikaa sinä päivänä ja joka on käynyt asiakkaalla ennenkin
3. näyttää syyn ("Käynyt ennen: 4 kertaa"), jotta työnjohtaja voi luottaa ehdotukseen.

## Kokeile näin

Demon "tänään" on ma 7.12.2026.

1. Paina **Liisa poissa 9.–16.12. → etsi sijaiset**.
2. **Korhonen 14.12.** saa sijaisen automaattisesti: Sara, joka on käynyt siellä 4 kertaa.
3. **Virtanen 9.12.** on alle 5 päivän päässä, joten työnjohtaja päättää. Paina **Hyväksy** tai **Peru**.
4. **Nieminen 15.12.**: kaikilla on päivä täynnä. Paina **Siirrä vakisiivoojalle**, niin käynti siirtyy Liisalle ensimmäiseen vapaaseen päivään poissaolon jälkeen (17.12.).

**Palauta alkutilanne** aloittaa alusta.

## Poikkeustilanteet

- **Alle 5 päivän muutos:** ei vaihdeta automaattisesti, työnjohtaja hyväksyy. Kotovan sivujen mukaan alle 5 päivän muutokset hoidetaan erikseen, joten sääntö on sama.
- **Ei sopivaa sijaista:** demo ei pakota vierasta siivoojaa. Se siirtää käynnin oman vakisiivoojan kanssa poissaolon jälkeen, tai käynnin voi perua.

## Miten sijainen valitaan

Säännöt ovat tiedostossa `src/logic.ts`.

1. Sijainen ei ole itse poissa, ja hänellä on tilaa sinä päivänä (max käynnit / päivä).
2. Ensin se, joka on käynyt kodissa eniten kertoja.
3. Jos tasapeli, ensin se, joka asuu samalla alueella.

## Tärkeimmät valinnat

- **React + TypeScript + Vite.** Nopea tehdä, ja tyypit auttavat välttämään virheitä datassa.
- **Logiikka erillään käyttöliittymästä.** `logic.ts` sisältää pelkät funktiot, joten säännöt on helppo testata ja muuttaa.
- **Ei palvelinta.** Data on selaimen muistissa, joten demon voi avata linkistä ilman tunnuksia. Oikeassa käytössä data tulisi toiminnanohjausjärjestelmästä.
- **Kiinteä "tänään" (7.12.2026)**, jotta demo toimii aina samalla tavalla.

## Testaus

- **Yksikkötestit (Vitest), 8 kpl:** sijaisen valinta, 5 päivän sääntö, "ei sijaista", hyväksyntä, siirto ja täyden päivän ohitus.
- **Selaintestit (Playwright), 2 kpl:** käy koko työnkulun läpi niin kuin käyttäjä.
- **GitHub Actions** ajaa yksikkötestit jokaisen pushin yhteydessä ja julkaisee sivun vain, jos testit menevät läpi.

## Käynnistys

Tarvitset Node.js 22 tai uudemman.

```
git clone https://github.com/Songhyon/kotova-demo.git
cd kotova-demo
npm install
npm run dev
```

Avaa http://localhost:5173

Testit:

```
npm test
npx playwright install chromium
npm run test:e2e
```

## Keskeneräistä

- Poissaolo on valmiiksi asetettu (Liisa 9.–16.12.). Seuraava askel olisi lomake, jossa työnjohtaja valitsee siivoojan ja päivät.
- Kellonajat ja matka-ajat puuttuvat. Nyt tarkistetaan vain käyntien määrä päivässä.
- Muutokset katoavat, kun sivu ladataan uudelleen.
- Asiakkaalle ei lähetetä viestiä muutoksesta.

## Tekoälyn käyttö

Tein demon tekoälyn (Claude) avustuksella. Valitsin itse ongelman, poikkeustilanteet, sijaisen valintasäännöt ja testaustavan. Koodi kirjoitettiin yhdessä vaihe vaiheelta, ja kävin jokaisen osan läpi, jotta ymmärrän miten se toimii.