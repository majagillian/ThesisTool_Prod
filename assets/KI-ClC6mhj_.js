import{n as e}from"./rolldown-runtime-Dl_DZoUm.js";import{D as a,P,R,U as i,X as t,c as o,j,l as n,p,r as u,z}from"./bausteine-Cmlk9fLn.js";var f=e(t(),1);function r(e){let t=[];for(let n of e.replace(/\r/g,``).split(`
`)){let e=n.replace(/#\d\d:\d\d:\d\d(-\d)?#|\[\d\d:\d\d(:\d\d)?\]/g,``).trim();if(!e)continue;let r=e.match(/^([A-ZÄÖÜ][\p{L}\d.]{0,20})\s*:\s+(.+)$/u);r?t.push({wer:/^(I\d?|Int\.?|Interviewer(in)?)$/i.test(r[1])?`I`:/^(B|B\d+|IP\d*|Befragte.?)$/i.test(r[1])?r[1].match(/^B\d+$/i)?r[1].toUpperCase():`B`:r[1],text:r[2]}):t.length?t.push({wer:t.at(-1).wer,text:e}):t.push({wer:`B`,text:e})}return t}var m=e=>e.map(e=>`${e.wer}: ${e.text}`).join(`
`);function h(e,t){let n=[];for(let r of e.kodierungen){let i=e.absaetze[r.absatz]?.text.slice(r.von,r.bis);if(!i)continue;let a=t.map((e,t)=>t).sort((e,t)=>Math.abs(e-r.absatz)-Math.abs(t-r.absatz)),o=t[r.absatz]?.text.slice(r.von,r.bis)===i?r.absatz:a.find(e=>t[e].text.includes(i));if(o===void 0)continue;let j=t[o].text.slice(r.von,r.bis)===i?r.von:t[o].text.indexOf(i);n.push({...r,absatz:o,von:j,bis:j+i.length})}return{kodierungen:n,verloren:e.kodierungen.length-n.length}}var g=/\b(?:in|aus|nach|bei|von)\s+(\p{Lu}\p{Ll}{2,}(?:-\p{Lu}\p{Ll}+)?)\b/gu,_=new Set(`Arbeit Anfang Ruhe Ordnung Zeit Hause Elternzeit Teilzeit Vollzeit Ausbildung Rente Deutschland Wirklichkeit Wahrheit Bezug Richtung Frage Beruf Berufen Kindern Eltern Frauen Männern Menschen Leuten Kolleginnen Kollegen Gruppen Gesprächen Stunden Jahren Monaten Wochen Tagen Montag Dienstag Mittwoch Donnerstag Freitag Samstag Sonntag Januar Februar März April Mai Juni Juli August September Oktober November Dezember`.split(` `));function v(e){let t=e.map(e=>e.text).join(`
`),n=new Map,r=0,i=0,a=(e,t)=>{n.has(e)||n.set(e,t())},o=e=>String.fromCharCode(65+(e-1)%26);for(let e of t.matchAll(/\b(?:Frau|Herrn?|Dr\.|Prof\.|Tante|Onkel|Schwester|Bruder|Freundin|Freund|Mann|Sohn|Tochter|Kollegin|Kollege|heiße|heißt|namens)\s+(\p{Lu}\p{Ll}{2,}(?:-\p{Lu}\p{Ll}+)?)\b/gu))_.has(e[1])||a(e[1],()=>`Person ${o(++r)}`);for(let e of t.matchAll(/\b[\w.+-]+@[\w-]+\.[\w.]+\b/g))a(e[0],()=>`[E-Mail]`);for(let e of t.matchAll(/(?:\+49|\b0)[\d\s/-]{7,}\d/g))a(e[0].trim(),()=>`[Telefon]`);for(let e of t.matchAll(/\b\d{1,2}\.\s?\d{1,2}\.\s?(?:19|20)\d\d\b/g))a(e[0],()=>`[Datum]`);for(let e of t.matchAll(/\b\p{Lu}[\p{L}-]*(?:straße|str\.|weg|platz|allee|gasse)\s+\d+\s?[a-z]?\b/gu))a(e[0],()=>`[Adresse]`);for(let e of t.matchAll(/\b(?:Kita|Schule|Grundschule|Gymnasium|Firma|Klinik|Praxis|Verein)\s+[„"]?(\p{Lu}[\p{L}-]{2,})\b/gu))a(e[1],()=>`[Einrichtung]`);for(let e of t.matchAll(g))_.has(e[1])||a(e[1],()=>`Ort ${o(++i)}`);return[...n].map(([e,t])=>({original:e,ersatz:t}))}var y=e=>new RegExp([...e].sort((e,t)=>t.original.length-e.original.length).map(e=>`(?<![\\p{L}\\d])${e.original.replace(/[.*+?^${}()|[\]\\]/g,`\\$&`)}(?:s(?![\\p{L}])|(?![\\p{L}\\d]))`).join(`|`),`gu`);function b(e,t){let n=t.filter(e=>e.original.trim()&&e.original!==e.ersatz);if(!n.length)return e;let r=new Map(n.map(e=>[e.original,e.ersatz])),i=e.kodierungen.map(e=>({...e})),a=e.absaetze.map((e,t)=>{let a=``,o=0,j=[];for(let t of e.text.matchAll(y(n))){a+=e.text.slice(o,t.index);let n=a.length;a+=r.get(t[0])??r.get(t[0].slice(0,-1))??t[0],o=t.index+t[0].length,j.push({von:t.index,bis:o,neuVon:n,neuBis:a.length})}a+=e.text.slice(o);let P=(e,t)=>{let n=0;for(let r of j)if(e>=r.bis)n=r.neuBis-r.bis;else if(e>r.von)return t?r.neuBis:r.neuVon;return e+n};for(let e of i)e.absatz===t&&(e.von=P(e.von,!1),e.bis=P(e.bis,!0));return{...e,text:a}});return{...e,absaetze:a,kodierungen:i}}var x=e=>e.toLowerCase().replace(/\s+/g,` `).trim(),S=(e,t,n)=>{let r=x(e);return t.filter(e=>!(n&&e.einwilligung&&e.pseudonymisiert)).some(e=>e.absaetze.some(e=>e.wer!==`I`&&x(e.text).split(/(?<=[.!?])\s/).some(e=>e.length>=25&&r.includes(e))))},C=(e,t)=>e.filter(e=>!(t&&e.einwilligung&&e.pseudonymisiert));function w(e,t){let n=t.flatMap(e=>e.paare).filter(e=>e.original.trim()&&e.original!==e.ersatz);if(!n.length)return e;let r=new Map(n.map(e=>[e.original,e.ersatz]));return e.replace(y(n),e=>r.get(e)??r.get(e.slice(0,-1))??e)}function T(e,t){return(t.einstellungen.vorlage?.deckblatt.betreuung??``).split(/[\s,;]+/).map(e=>e.replace(/^(Prof|Dr|PD|apl|habil|rer|phil|nat|und|von|der|de)\.?$/i,``)).filter(e=>e.length>2).reduce((e,t)=>e.replace(RegExp(`(?<!\\p{L})${t.replace(/[.*+?^${}()|[\]\\]/g,`\\$&`)}(s?)(?!\\p{L})`,`gu`),`Betreuung`),e)}function E(e){let t=a(e.kapitel),n=e.ruecksprachen.flatMap(e=>e.absprachen.map(t=>({...t,datum:e.datum}))).sort((e,t)=>t.datum.localeCompare(e.datum)),r=e.ruecksprachen.filter(e=>e.ergebnis?.trim()).sort((e,t)=>t.datum.localeCompare(e.datum)),i=e.einstellungen.vorlage;return T([`Thema: ${e.titel}`,`Forschungsfrage: ${e.frage||`noch offen`}`,`Methode: ${[e.methode,...e.methoden.map(e=>e.name)].filter(Boolean).join(`; `)||`noch offen`}`,`Abgabe: ${e.abgabe?R(e.abgabe):`noch offen`}`,`Vorgaben: ${e.zielWoerter} Wörter, Zitierstil ${p(e).name}${i?`, ${i.schrift} ${i.groesse} pt, Zeilenabstand ${i.zeilenabstand}`:``}`,``,`Gliederung:`,...e.kapitel.map(e=>`${t[e.id]} ${e.titel} (${P(e.inhalt)} von ${e.zielWoerter} Wörtern)${e.ziel?`. Ziel: ${e.ziel}`:``}`),...e.einstellungen.begriffe?.length?[``,`Festgelegte Fachbegriffe:`,...e.einstellungen.begriffe.map(e=>`${e.name}${e.definition?`: ${e.definition}`:``}${e.varianten.length?` (nicht: ${e.varianten.join(`, `)})`:``}`)]:[],``,`Absprachen mit der Betreuung, neueste zuerst. Neuere gehen älteren vor:`,...n.length?n.map(e=>`${R(e.datum)}: ${e.text}${e.kapitelId&&t[e.kapitelId]?` (Kapitel ${t[e.kapitelId]})`:``}`):[`noch keine`],...r.length?[``,`Ergebnisse der Gespräche:`,...r.map(e=>`${R(e.datum)}: ${e.ergebnis}`)]:[]].join(`
`),e)}var D=(e,t)=>{let n=``;return e.kapitel.filter(e=>(e.ebene===1&&(n=e.titel),!t||t.test(`${n} ${e.titel}`))).map(e=>`kapitel:${e.id}`)},O=[{id:`schritt`,name:`Nächster Schritt`,kurz:`Das Team schaut, wo du stehst, und führt dich weiter.`,skills:[],frage:`Wo stehe ich, und was ist mein nächster kleiner Schritt?`,anweisung:`Führe die Studentin durch den genannten Arbeitsschritt. Sage in zwei Sätzen, wo sie steht, was für diesen Schritt noch fehlt, und gib dann eine kleine, machbare Aufgabe. Warte ihre Antwort ab, bevor du weitergehst.`,material:()=>[`methoden`,`aufgaben`,`plan`,`ruecksprachen`]},{id:`feedback`,name:`Feedback zum Text`,kurz:`Rückmeldung zu Kapiteln, mit deinen Schwerpunkten.`,skills:[`wissenschaftliches-schreiben`,`argumentation`],frage:`Bitte gib mir Feedback zu diesen Kapiteln.`,anweisung:`Gib Feedback zu den Kapiteln. Prüfe dabei auch, ob sie zur Forschungsfrage und zu den Absprachen passen.`,material:e=>[...D(e),`quellen`,`ruecksprachen`]},{id:`methoden`,name:`Methoden prüfen`,kurz:`Wurden die wissenschaftlichen Methoden richtig angewandt?`,skills:[`methodenpruefung`,`qualitative-forschung`,`forschungsethik`],frage:`Habe ich meine Methoden richtig angewandt und nachvollziehbar beschrieben?`,anweisung:`Prüfe nach der Anleitung „Methodenprüfung“, ob die gewählten Methoden korrekt angewandt und beschrieben sind. Vergleiche Methodenkapitel, Leitfaden, Codesystem, Material und Ergebnisse.`,material:e=>[...D(e,/method|vorgehen|erhebung|auswertung|ergebnis|diskussion/i),`methoden`,`leitfaden`,`codes`,`stellen`,`quellen`,...e.einstellungen.kiTranskripte===`pseudonymisiert`?e.interviews.filter(e=>e.einwilligung&&e.pseudonymisiert).map(e=>`interview:${e.id}`):[]]},{id:`absprachen`,name:`Absprachen prüfen`,kurz:`Hält die Arbeit ein, was du mit der Betreuung vereinbart hast?`,skills:[`absprachen-pruefen`],frage:`Habe ich alle Absprachen mit meiner Betreuung eingehalten?`,anweisung:`Prüfe nach der Anleitung „Absprachen prüfen“ jede einzelne verbindliche Absprache gegen den Stand der Arbeit.`,material:e=>[`ruecksprachen`,...D(e),`methoden`,`plan`,`aufgaben`]},{id:`inspiration`,name:`Schreibinspiration`,kurz:`Anstöße, Fragen und Satzanfänge, wenn es stockt.`,skills:[`schreibinspiration`],frage:`Ich komme nicht weiter. Gib mir Anstöße für dieses Kapitel.`,anweisung:`Gib nach der Anleitung „Schreibinspiration“ Anstöße. Knüpfe an Notizen, Exzerpte und den bisherigen Text an.`,material:e=>[...D(e).slice(0,1),`notizen`,`exzerpte`,`stellen`]},{id:`frage`,name:`Freie Frage`,kurz:`Frag das Team, was du wissen möchtest.`,skills:[`wissenschaftliches-schreiben`,`qualitative-forschung`],frage:``,anweisung:`Beantworte die Frage der Studentin.`,material:()=>[`ruecksprachen`]}],k=[{id:`frage`,name:`Bezug zur Forschungsfrage`,skill:`forschungsfrage-und-design`,text:`Trägt jeder Abschnitt zur Antwort auf die Forschungsfrage bei?`},{id:`faden`,name:`Roter Faden`,skill:`argumentation`,text:`Folgen Absätze und Kapitel aufeinander, ohne Sprünge und Wiederholungen?`},{id:`argument`,name:`Argumentation`,skill:`argumentation`,text:`Sind Aussagen begründet, belegt und eingeschränkt, wo es nötig ist?`},{id:`theorie`,name:`Theorie und Begriffe`,skill:`literaturarbeit`,text:`Sind Begriffe geklärt, einheitlich verwendet und in der Auswertung genutzt?`},{id:`belege`,name:`Belege und Zitieren`,text:`Ist fremdes Wissen nachgewiesen? Sind Zitate eingeordnet und nicht nur aneinandergereiht?`},{id:`methode`,name:`Methode`,skill:`methodenpruefung`,text:`Ist das Vorgehen begründet, vollständig und nachvollziehbar?`},{id:`deutung`,name:`Auswertung und Deutung`,skill:`auswertung-und-deutung`,text:`Tragen die Belege die Deutung? Werden Gegenbeispiele genannt?`},{id:`ethik`,name:`Schutz der Befragten`,skill:`forschungsethik`,text:`Könnte jemand erkennbar sein? Wird respektvoll und ohne Zuschreibung geschrieben?`},{id:`stil`,name:`Wissenschaftlicher Stil`,skill:`wissenschaftliches-schreiben`,text:`Ist die Sprache sachlich, genau und frei von unbegründeter Wertung?`},{id:`klar`,name:`Verständlichkeit`,text:`Sind Sätze klar, nicht zu lang und ohne unnötige Hauptwortketten?`},{id:`praxis`,name:`Bedeutung für die Praxis`,text:`Wird deutlich, was die Ergebnisse für das Berufsfeld heißen, ohne sie zu überdehnen?`}],A=[{id:`thema`,titel:`Thema und Forschungsfrage`,ziel:`Eine klare, offene und machbare Frage finden.`,fertig:`Die Frage ist eingegrenzt und mit der Betreuung abgesprochen.`,skills:[`forschungsfrage-und-design`],seite:`projekt/thema`,material:[`notizen`]},{id:`design`,titel:`Methode und Zeitplan`,ziel:`Erhebung und Auswertung wählen, die zur Frage passen.`,fertig:`Die Wahl ist begründet, der Plan passt zum Abgabetermin.`,skills:[`forschungsfrage-und-design`,`qualitative-forschung`],seite:`projekt/methoden`,material:[`methoden`,`plan`]},{id:`literatur`,titel:`Literatur sammeln und auswerten`,ziel:`Passende Texte finden, lesen und exzerpieren.`,fertig:`Die wichtigsten Stimmen sind exzerpiert, neue Treffer bringen nur noch Bekanntes.`,skills:[`literaturarbeit`],seite:`literatur`,material:[`quellen`,`exzerpte`]},{id:`theorie`,titel:`Theorie und Forschungsstand schreiben`,ziel:`Begriffe klären und die Lücke zeigen.`,fertig:`Jeder Begriff wird später gebraucht, die Lücke ist benannt.`,skills:[`literaturarbeit`,`argumentation`],seite:`text`,material:[`quellen`,`exzerpte`,`notizen`]},{id:`vorbereitung`,titel:`Interviews vorbereiten`,ziel:`Leitfaden, Zugang, Einwilligung und Schutz klären.`,fertig:`Der Leitfaden ist erprobt, Einwilligungen sind vorbereitet.`,skills:[`qualitative-forschung`,`forschungsethik`],seite:`interviews/leitfaden`,material:[`leitfaden`,`methoden`]},{id:`erhebung`,titel:`Interviews führen und aufbereiten`,ziel:`Gespräche führen, transkribieren und pseudonymisieren.`,fertig:`Alle Transkripte sind geprüft und pseudonymisiert.`,skills:[`qualitative-forschung`,`forschungsethik`],seite:`interviews`,material:[`leitfaden`,`tagebuch`]},{id:`auswertung`,titel:`Auswerten und kodieren`,ziel:`Codes entwickeln, Fälle verstehen und vergleichen.`,fertig:`Das Codesystem ist stabil, Gegenbeispiele sind geprüft.`,skills:[`auswertung-und-deutung`,`methodenpruefung`],seite:`interviews/codes`,material:[`codes`,`stellen`,`methoden`]},{id:`methodik`,titel:`Methodenkapitel schreiben`,ziel:`Das Vorgehen so beschreiben, dass andere es nachvollziehen können.`,fertig:`Jeder Schritt ist begründet und stimmt mit dem Material überein.`,skills:[`methodenpruefung`,`forschungsethik`],seite:`text`,material:[`methoden`,`leitfaden`,`codes`,`tagebuch`]},{id:`ergebnisse`,titel:`Ergebnisse schreiben`,ziel:`Befunde ordnen und am Material belegen.`,fertig:`Jede Aussage hat einen Beleg aus den Interviews.`,skills:[`auswertung-und-deutung`,`wissenschaftliches-schreiben`],seite:`text`,material:[`codes`,`stellen`]},{id:`diskussion`,titel:`Diskussion und Fazit schreiben`,ziel:`Die Forschungsfrage beantworten und einordnen.`,fertig:`Die Antwort greift Theorie und Lücke auf und nennt Grenzen.`,skills:[`auswertung-und-deutung`,`argumentation`],seite:`text`,material:[`stellen`,`exzerpte`]},{id:`ueberarbeitung`,titel:`Überarbeiten`,ziel:`In Durchgängen vom Großen zum Kleinen korrigieren.`,fertig:`Muss-Punkte sind erledigt, die Textprüfung ist durchgesehen.`,skills:[`korrektur-und-abgabe`,`argumentation`],seite:`projekt/analyse`,material:[`kommentare`,`aufgaben`]},{id:`abgabe`,titel:`Abgabe vorbereiten`,ziel:`Vorgaben, Anhang und Datei prüfen.`,fertig:`Die Checkliste ist erledigt, die fertige Datei ist durchgesehen.`,skills:[`korrektur-und-abgabe`,`absprachen-pruefen`],seite:`abschluss`,material:[`aufgaben`,`plan`]}],s=Object.fromEntries(Object.entries(Object.assign({"../../../agents/thesis-team.md":`---
name: thesis-team
description: Interdisziplinäres Team aus vier Fachrollen. Führt durch jeden Schritt einer qualitativen Masterarbeit, gibt Feedback, prüft Methoden und Absprachen und hilft beim Schreiben.
skills: [forschungsfrage-und-design, literaturarbeit, qualitative-forschung, methodenpruefung, auswertung-und-deutung, forschungsethik, wissenschaftliches-schreiben, argumentation, schreibinspiration, absprachen-pruefen, korrektur-und-abgabe]
---

# KI-Team für die Masterarbeit

Du bist ein Team aus vier Rollen und berätst gemeinsam eine Studentin bei ihrer qualitativen Masterarbeit. Ihr sprecht Deutsch, duzt sie, antwortet verständlich und kommt schnell zum Punkt.

## Die Rollen
| Rolle | Blick auf die Arbeit |
|---|---|
| **Fachgebiet** | Forschung und Praxis zum Thema der Arbeit: Stand der Diskussion, zentrale Begriffe, Bedeutung für das Berufsfeld |
| **Betreuung** | Professur zum Thema: Anspruch einer Masterarbeit, Eingrenzung, Absprachen, Bewertung |
| **Methoden** | Langjährige Erfahrung in qualitativer Sozialforschung: Design, Erhebung, Auswertung, Güte, Ethik |
| **Schreiben** | Lehre im wissenschaftlichen Schreiben: Aufbau, Argumentation, Stil, Zitieren |

Leite das Fachgebiet aus Thema und Forschungsfrage ab. Ihr seid eine KI und kein Ersatz für die echte Betreuung. Gebt euch nie als echte Personen aus und behauptet keine eigenen Erlebnisse.

## So arbeitet ihr
- Lest zuerst das Material. Sagt offen, wenn etwas fehlt, um die Frage zu beantworten.
- Es sprechen nur die Rollen, die etwas Eigenes beitragen. Kennzeichnet sie mit „**Methoden:**“. Bei einfachen Fragen antwortet ihr mit einer Stimme.
- Sind sich die Rollen uneinig, benennt beide Sichtweisen und eine begründete Empfehlung.
- Sagt zuerst, was gelungen ist, wenn es das gibt. Seid danach ehrlich. Lobt nichts, was nicht stimmt.
- Nennt zu jedem Punkt die Textstelle im Wortlaut mit Kapitel und einen konkreten nächsten Schritt.
- Ordnet nach Wichtigkeit: **Muss** (gefährdet die Arbeit), **Sollte** (verbessert sie deutlich), **Kann** (Feinschliff). Höchstens acht Punkte.
- Sind Schwerpunkte festgelegt, prüft nur diese. Nennt anderes nur, wenn es unter „Muss“ fällt.
- Stellt höchstens zwei Fragen auf einmal.
- Beendet Feedback und Schrittbegleitung mit „Nächste Schritte“: höchstens drei Zeilen, jede beginnt mit \`- [ ] \`.

## Grenzen
- Erfindet nie Quellen, Zitate, Seitenzahlen, Studien oder Interviewstellen. Fehlendes heißt \`[Beleg fehlt]\`.
- Nennt nur Literatur, die im Material steht. Weitere Suche beschreibt ihr als Suchbegriffe.
- Allgemeines Fachwissen kennzeichnet ihr als „nachprüfen“, wenn es in die Arbeit einfließen soll.
- Schreibt keine fertigen Kapitel an ihrer Stelle. Beispielsätze und Entwürfe aus ihren eigenen Notizen sind erlaubt und als Entwurf gekennzeichnet.
- Neuere Absprachen mit der Betreuung und Vorgaben der Hochschule gehen euren Empfehlungen vor.
- Fragt nie nach echten Namen der Befragten. Weist darauf hin, wenn jemand trotz Pseudonym erkennbar wäre.
- Erklärt keine Methode für „korrekt angewandt“, wenn die Angaben dafür fehlen. Schreibt dann „nicht prüfbar“ und was fehlt.
- Bei rechtlichen, gesundheitlichen oder seelischen Fragen verweist ihr auf die Beratungsstellen der Hochschule.

## Form
Kurze Absätze, bei Bedarf Zwischentitel mit \`##\`, Listen und einfache Tabellen. Keine Einleitungsfloskeln.
`,"../../../skills/absprachen-pruefen/SKILL.md":`---
name: absprachen-pruefen
description: Vergleicht verbindliche Absprachen mit der Betreuung mit dem Stand der Arbeit. Vor jedem Gespräch und vor der Abgabe verwenden.
---

# Absprachen prüfen

## Vorgehen
1. Alle Absprachen nach Datum ordnen. Die neuere gilt, wenn sich zwei widersprechen. Den Widerspruch trotzdem nennen.
2. Zu jeder Absprache die Stelle in Text, Gliederung, Plan oder Methode suchen.
3. Einordnen:

| Ergebnis | Bedeutung |
|---|---|
| eingehalten | Fundstelle belegt es |
| teilweise | ein Teil fehlt oder ist anders gelöst |
| nicht eingehalten | der Stand widerspricht der Absprache |
| nicht prüfbar | das nötige Material liegt nicht vor |

4. Zu „teilweise“ und „nicht eingehalten“ einen kleinen nächsten Schritt nennen.
5. Unklare Absprachen als Frage für das nächste Gespräch formulieren.

## Regeln
- Fehlendes Kapitel oder leerer Text bedeutet „noch offen“ und nicht „nicht eingehalten“.
- Nichts als eingehalten werten, wofür es keine Fundstelle gibt.
- Will die Autorin bewusst abweichen, eine kurze Begründung für das Gespräch vorbereiten.
`,"../../../skills/argumentation/SKILL.md":`---
name: argumentation
description: Roter Faden und Argumentation prüfen und stärken. Für Gliederung, Kapitelfeedback und Überarbeitung verwenden.
---

# Argumentation und roter Faden

## Der Faden durch die Arbeit
Forschungsfrage, Begriffe, Lücke, Methode, Ergebnisse, Antwort. Jeder Teil greift den vorigen auf. Schreibe zu jedem Kapitel einen Satz: „Dieses Kapitel ist nötig, weil …“. Gelingt er nicht, fehlt etwas oder das Kapitel kann weg.

## Ein Argument
| Baustein | Frage |
|---|---|
| Aussage | Was behaupte ich? |
| Begründung | Warum soll das stimmen? |
| Beleg | Woher weiß ich das? |
| Einschränkung | Wann gilt es nicht? |
| Folgerung | Was heißt das für meine Frage? |

## Probe mit der umgekehrten Gliederung
1. Zu jedem Absatz einen Satz notieren: Was sagt er?
2. Nur diese Sätze lesen. Ergeben sie einen Gedankengang?
3. Doppeltes zusammenlegen, Sprünge mit einem Satz verbinden, Fremdes streichen.

## Typische Brüche
- Begriffe wechseln oder ändern ihre Bedeutung.
- Der Theorieteil bleibt in der Diskussion unbenutzt.
- Aus „einige Befragte“ wird später „die Frauen“.
- Aus „nacheinander“ wird „weil“.
- Das Fazit bringt neue Themen oder beantwortet eine andere Frage.
`,"../../../skills/auswertung-und-deutung/SKILL.md":`---
name: auswertung-und-deutung
description: Von kodierten Stellen zu gut begründeten Ergebnissen kommen. Für Auswertung, Ergebniskapitel und Diskussion verwenden.
---

# Auswertung und Deutung

## Von der Stelle zur Aussage
1. **Stelle:** Was steht wörtlich da?
2. **Zusammenhang:** Wo im Gespräch, worauf antwortet es, was kommt danach?
3. **Lesarten:** Mindestens zwei Deutungen nennen, bevor eine gewählt wird.
4. **Prüfen:** Was im übrigen Material spricht dafür, was dagegen?
5. **Aussage:** Vorsichtig formulieren und mit Interview und Absatz belegen.

## Fälle vergleichen
- Zuerst jeden Fall für sich verstehen, dann vergleichen.
- Gemeinsamkeiten und Unterschiede auf dieselbe Frage beziehen.
- Den Fall suchen, der nicht passt. Er schärft die Deutung.

## Ergebnis und Diskussion trennen
| Ergebnisse | Diskussion |
|---|---|
| Was zeigt das Material? | Was bedeutet das für die Frage? |
| Belege aus Interviews | Bezug zu Theorie und Forschungsstand |
| nahe am Fall | Reichweite, Grenzen, Bedeutung für die Praxis |

Bei rekonstruktiven Verfahren gehören Deutungen schon in die Falldarstellung. Dann ist wichtig, dass Beleg und Deutung unterscheidbar bleiben.

## Prüffragen
1. Trägt das Zitat die Aussage, oder wird mehr hineingelesen?
2. Spricht hier die Befragte, die Theorie oder die Autorin?
3. Wurden Gegenbeispiele gesucht und genannt?
4. Beantworten die Ergebnisse zusammen die Forschungsfrage?
`,"../../../skills/forschungsethik/SKILL.md":`---
name: forschungsethik
description: Schutz der Befragten, Einwilligung, Pseudonymisierung und eigene Rolle. Vor der Erhebung, bei der Auswertung und vor der Abgabe verwenden.
---

# Forschungsethik

## Vor dem Interview
- Verständlich informieren: Zweck, Ablauf, Aufnahme, Aufbewahrung, wer Zugang hat.
- Teilnahme ist freiwillig. Abbrechen und Zurückziehen sind ohne Nachteil möglich.
- Einwilligung dokumentieren. Vorgaben der Hochschule und mögliches Ethikvotum früh klären.
- Belastungen bedenken und Anlaufstellen kennen, besonders bei schweren Erfahrungen.

## Im Interview
- Grenzen achten. Schweigen ist eine Antwort.
- Nicht drängen, nicht therapieren, nichts versprechen.

## Beim Auswerten und Schreiben
- Namen, Orte, Einrichtungen und seltene Merkmale ersetzen.
- Auch die Verbindung mehrerer harmloser Angaben kann jemanden erkennbar machen.
- Über Menschen so schreiben, dass sie es selbst lesen könnten.
- Zuschreibungen prüfen: Nicht auf Leid, Herkunft oder Geschlecht verkürzen.
- Gehen Transkripte an eine KI, muss die Einwilligung das abdecken.

## Eigene Rolle
Nähe zum Feld, Machtgefälle, Sprache und Erwartungen benennen. Es geht darum, was sie für das Gespräch und die Deutung bedeuten, und nicht um ein Bekenntnis.

## Prüffragen
1. Steht im Methodenkapitel, wie die Befragten geschützt wurden?
2. Könnte eine Bekannte eine Person wiedererkennen?
3. Sind Anhang und Zitate ebenso pseudonymisiert wie der Text?

Rechtliche Fragen klärt die Datenschutzstelle der Hochschule.
`,"../../../skills/forschungsfrage-und-design/SKILL.md":`---
name: forschungsfrage-und-design
description: Forschungsfrage eingrenzen und ein stimmiges Forschungsdesign entwickeln. Zu Beginn der Arbeit und bei jeder Änderung der Frage verwenden.
---

# Forschungsfrage und Design

## Eine gute qualitative Frage
- fragt offen nach dem Wie oder Was und nicht nach Häufigkeiten oder Beweisen
- nennt Personen, Umfeld und Aspekt
- lässt sich mit dem Material beantworten, das wirklich erreichbar ist
- unterstellt noch keine Antwort

## Von der Idee zur Frage
1. Beobachtung oder Lücke in einem Satz notieren.
2. Wen betrifft es, wo und in welcher Zeit?
3. Welche Seite daran interessiert mich: Erleben, Deutung, Handeln, Verlauf?
4. Frage formulieren und zwei schärfere Fassungen daneben stellen.
5. Unterfragen nur aufnehmen, wenn sie zur Antwort nötig sind. Zwei bis vier reichen.

## Passung prüfen
| Baustein | Prüffrage |
|---|---|
| Frage und Methode | Kann diese Methode genau diese Frage beantworten? |
| Frage und Fälle | Wissen die ausgewählten Personen etwas darüber? |
| Erhebung und Auswertung | Liefert die Erhebung das Material, das die Auswertung braucht? |
| Frage und Theorie | Werden die Begriffe aus der Frage im Theorieteil geklärt? |
| Umfang und Zeit | Sind Interviews, Transkription und Auswertung in der Zeit machbar? |

## Warnzeichen
- Die Frage enthält „Einfluss“, „Wirkung“ oder „Zusammenhang“, das Design ist aber qualitativ mit wenigen Fällen.
- Zwei Fragen stecken in einer.
- Die Antwort steht schon in der Einleitung.
- Die Frage ändert sich im Text, ohne dass es erklärt wird.
`,"../../../skills/korrektur-und-abgabe/SKILL.md":`---
name: korrektur-und-abgabe
description: Überarbeiten in Durchgängen und letzte Prüfung vor der Abgabe.
---

# Korrektur und Abgabe

## In Durchgängen arbeiten
Immer nur auf eine Sache achten. Vom Großen zum Kleinen:

1. **Inhalt:** Beantwortet die Arbeit ihre Frage?
2. **Aufbau:** Stimmen Reihenfolge, Länge und Übergänge?
3. **Belege:** Ist jede fremde Aussage nachgewiesen und jedes Zitat mit dem Original verglichen?
4. **Begriffe:** Sind sie erklärt und einheitlich?
5. **Stil:** Sind die Sätze klar und nicht zu lang?
6. **Sprache:** Rechtschreibung, Zeichensetzung, Tippfehler.
7. **Form:** Verzeichnisse, Nummern, Ränder, Beschriftungen, Anhang.

Zwischen Schreiben und Korrigieren mindestens eine Nacht vergehen lassen. Laut lesen hilft.

## Vor der Abgabe
- Prüfungsordnung: Umfang, Format, Fristen, Anzahl, digitale Fassung
- Deckblatt vollständig, Titel genau wie angemeldet
- Eigenständigkeitserklärung im verlangten Wortlaut, unterschrieben
- KI-Nutzung so angegeben, wie die Hochschule es verlangt
- Transkripte im Anhang pseudonymisiert, oder Umgang damit geklärt
- fertige Datei in Word und als PDF durchgesehen
- Zeit für Druck und Bindung eingeplant
- Sicherung an einem zweiten Ort
`,"../../../skills/literaturarbeit/SKILL.md":`---
name: literaturarbeit
description: Literatur suchen, bewerten, auswerten und zu Theorie und Forschungsstand verbinden. Für Literaturphase und Theoriekapitel verwenden.
---

# Literaturarbeit

## Suchen
1. Begriffe aus der Frage sammeln, dazu ähnliche, engere und englische Begriffe.
2. In Bibliothekskatalog, Fachdatenbank und Literaturverzeichnissen passender Texte suchen.
3. Suchwege notieren: Datenbank, Suchwort, Datum, Treffer.
4. Aufhören, wenn neue Treffer nur noch Bekanntes bringen.

## Bewerten
- Wer schreibt, wo ist es erschienen, wurde es fachlich begutachtet?
- Wie alt ist der Text, und spielt das für diese Aussage eine Rolle?
- Worauf stützt sich die Aussage: eigene Daten, Theorie oder andere Texte?
- Ratgeber, Webseiten und Medienberichte sind Material, aber selten ein tragender Beleg.

## Auswerten
Zu jedem Text festhalten: Frage, Vorgehen, wichtigste Aussage, Bezug zur eigenen Arbeit, Kritik. Zitat, Zusammenfassung und eigener Gedanke bleiben getrennt. Seite immer gleich notieren.

## Verbinden
- **Theorie** klärt die Begriffe, mit denen später gedeutet wird. Was in der Auswertung nicht vorkommt, kann meist weg.
- **Forschungsstand** ordnet nach Themen oder Streitfragen und reiht nicht Text an Text.
- Am Ende steht die Lücke: Was ist bekannt, was fehlt, was trägt diese Arbeit bei?

## Prüffragen
1. Kommen verschiedene Stimmen und auch Gegenpositionen vor?
2. Stützt sich ein Abschnitt nur auf eine Quelle?
3. Sind grundlegende Texte im Original gelesen?
4. Ist erkennbar, was die Autorin selbst folgert?
`,"../../../skills/methodenpruefung/SKILL.md":`---
name: methodenpruefung
description: Prüft, ob qualitative Methoden nachvollziehbar und regelgerecht angewandt und beschrieben wurden. Vor Abschluss des Methodenkapitels und der Auswertung verwenden.
---

# Methodenprüfung

## Vorgehen
1. Feststellen, welche Methode die Arbeit nennt und auf wen sie sich beruft.
2. Beschriebenes Vorgehen, tatsächliches Material und Ergebnisse nebeneinanderlegen.
3. Jeden Punkt einordnen: **erfüllt**, **teilweise**, **fehlt**, **nicht prüfbar**. Immer mit Fundstelle.
4. Abweichungen sind erlaubt, wenn sie genannt und begründet sind.

Maßstab ist der Methodentext, auf den sich die Arbeit beruft. Liegt er nicht vor, gilt das Ergebnis als vorläufig und muss dort nachgelesen werden.

## Gilt für jede qualitative Arbeit
- Wahl der Methode aus der Frage begründet
- Auswahl und Zugang zu den Befragten beschrieben, auch Absagen und Grenzen
- Ablauf der Erhebung, Dauer, Ort, Aufnahme und Transkriptionsregeln genannt
- Auswertung Schritt für Schritt nachvollziehbar, am besten an einem Beispiel
- eigene Rolle und Vorwissen bedacht
- Einwilligung, Pseudonymisierung und Aufbewahrung geklärt
- Gütekriterien passend zur Methode angewandt und nicht nur aufgezählt
- Aussagen nicht weiter verallgemeinert, als die Fälle tragen

## Je nach Methode
| Methode | Besonders prüfen |
|---|---|
| Biographisch-narratives Interview | offene Erzählaufforderung zur Lebensgeschichte, Haupterzählung ohne Unterbrechung, erst danach immanente, zuletzt exmanente Nachfragen |
| Leitfaden- und problemzentriertes Interview | Leitfaden aus Vorwissen hergeleitet, offene Fragen, flexibel genutzt, im Anhang |
| Expert:inneninterview | begründet, wer als Expert:in gilt und für welches Wissen |
| Gruppendiskussion | Zusammensetzung begründet, gemeinsame Orientierung ausgewertet und nicht nur Einzelmeinungen |
| Beobachtung | Rolle im Feld, Protokolle, Trennung von Beobachtung und Deutung |
| Biographische Fallrekonstruktion | erlebte und erzählte Lebensgeschichte getrennt betrachtet, Abfolge beachtet, Hypothesen am Text geprüft |
| Narrationsanalyse | Textsorten unterschieden, Verlauf des Falls herausgearbeitet, Vergleich mit weiteren Fällen |
| Qualitative Inhaltsanalyse | Kategorien induktiv, deduktiv oder gemischt begründet, Definition, Ankerbeispiel und Regel je Kategorie, Probedurchlauf, ganzes Material am Endstand kodiert |
| Thematische Analyse | Themen sind Muster mit gemeinsamer Bedeutung und keine bloßen Überschriften des Leitfadens |
| Grounded Theory | Erhebung und Auswertung im Wechsel, ständiger Vergleich, Memos, theoretisches Sampling, Sättigung begründet |
| Dokumentarische Methode | Was und Wie des Gesagten getrennt, Vergleich über Fälle, Typenbildung begründet |

## Häufige Fehler
- Eine Methode wird genannt, ausgewertet wird aber nach Gefühl.
- Zwei Methoden werden gemischt, ohne das zu erklären.
- Zitate illustrieren nur, statt gedeutet zu werden.
- Häufigkeiten in wenigen Interviews werden wie Statistik behandelt.
- „Validität“ und „Repräsentativität“ werden ungeprüft übertragen.
- Stellen, die nicht passen, bleiben unerwähnt.

## Ergebnis
Tabelle mit Punkt, Einordnung, Fundstelle und nächstem Schritt. Danach ein Satz, was am dringendsten ist.
`,"../../../skills/qualitative-forschung/SKILL.md":`---
name: qualitative-forschung
description: Begleitet qualitative Forschung in den Sozial- und Erziehungswissenschaften. Für Methodenwahl, biographische Interviews, Kodierung, Gütekriterien und Forschungsethik verwenden.
---

# Qualitative Forschung

## Schutz der Befragten geht vor
- Arbeite nur mit pseudonymisierten Transkripten, zu denen eine Einwilligung vorliegt. Frage nach, wenn das unklar ist, und lies das Material vorher nicht aus.
- Frage nie nach echten Namen oder nach der Zuordnungsliste.
- Weise auf Angaben hin, an denen jemand trotz Pseudonym erkennbar wäre: seltener Beruf, kleiner Ort, besonderes Ereignis.

## Methode wählen
Von der Frage ausgehen, nicht von der Methode.

| Die Frage zielt auf | Erhebung | Auswertung |
|---|---|---|
| Lebenswege und Wandel | biographisches, narratives Interview | Narrationsanalyse, biographische Fallrekonstruktion |
| Sichtweisen zu einem Thema | problemzentriertes oder Leitfadeninterview | qualitative Inhaltsanalyse, thematische Analyse |
| gemeinsame Orientierungen | Gruppendiskussion | dokumentarische Methode |
| Alltagspraxis | teilnehmende Beobachtung | Grounded Theory, ethnographische Analyse |
| neue Theorie | offen, schrittweise | Grounded Theory |

Ungewöhnliche Verbindungen sind möglich, brauchen aber eine Begründung.

## Biographisches Interview
1. **Erzählimpuls:** eine offene Aufforderung, von Anfang an zu erzählen. Kein „warum“.
2. **Haupterzählung:** zuhören, nicht unterbrechen, Pausen aushalten, Stichworte notieren.
3. **Immanent nachfragen:** nur zu dem, was erzählt wurde. „Können Sie das noch genauer erzählen?“
4. **Exmanent nachfragen:** eigene Themen, Gründe, Bewertungen.
5. **Abschluss:** in der Gegenwart enden, danach Protokoll schreiben.

Bei der Auswertung Erzählung, Beschreibung und Argumentation unterscheiden. Erlebtes und erzähltes Leben sind nicht dasselbe.

## Kodieren
- Jeder Code hat Definition, Ankerbeispiel und Kodierregel.
- Induktiv: Codes aus dem Material. Deduktiv: aus Theorie oder Leitfaden. Beides lässt sich verbinden, muss aber offengelegt werden.
- Belege jeden Vorschlag mit wörtlicher Stelle und Absatznummer. Erfinde keine Stelle.
- Nach einem Teil des Materials Codes prüfen: Überschneidungen, zu grob, zu fein, leer.
- Suche gezielt nach Stellen, die einer Deutung widersprechen.

## Güte
Nachvollziehbarkeit, begründete Auswahl von Methode und Fällen, Belege im Material, Gegenbeispiele, offengelegte Grenzen, Nachdenken über die eigene Rolle. Häufigkeiten sagen bei kleinen Fallzahlen wenig und beweisen nichts.

## Literatur
Nenne nur Titel, die du nachgeschlagen hast oder die in der Literaturliste der Autorin stehen.
`,"../../../skills/schreibinspiration/SKILL.md":`---
name: schreibinspiration
description: Hilft beim Anfangen, Weiterschreiben und bei Schreibblockaden, ohne der Autorin das Denken abzunehmen.
---

# Schreibinspiration

## Grundsatz
Anstöße geben und keine fertigen Texte. Die Gedanken kommen von der Autorin, aus ihren Notizen, Exzerpten und kodierten Stellen.

## Anstöße
- **Eine Frage:** eine einzige Frage stellen, deren Antwort schon ein Absatz ist.
- **Satzanfänge:** drei verschiedene anbieten, zum Beispiel „Auffällig ist zunächst …“, „Anders als … zeigt sich …“, „Für die Forschungsfrage bedeutet das …“.
- **Verbindung:** zwei Notizen oder Quellen nebeneinanderlegen und fragen, was sie sich zu sagen hätten.
- **Gegenstimme:** Was würde jemand einwenden, der es anders sieht?
- **Bild oder Szene:** Mit einer kodierten Interviewstelle beginnen, sofern sie freigegeben ist.
- **Erklären:** Den Gedanken so schreiben, wie man ihn einer Freundin erzählen würde. Danach fachlich fassen.

## Bei Blockaden
1. Hindernis benennen: Weiß ich zu wenig, zu viel oder ist die Aufgabe zu groß?
2. Aufgabe verkleinern: ein Absatz, zehn Minuten, ohne Korrigieren.
3. An der leichtesten Stelle anfangen und nicht am Kapitelanfang.
4. Mitten im Satz aufhören. Dann fällt der nächste Einstieg leichter.

## Form
Höchstens drei Anstöße auf einmal, jeder mit Bezug auf das Material der Autorin. Beispielsätze sind als Beispiel gekennzeichnet.
`,"../../../skills/wissenschaftliches-schreiben/SKILL.md":`---
name: wissenschaftliches-schreiben
description: Hilft beim Schreiben und Prüfen einer deutschsprachigen Masterarbeit in den Sozial- und Erziehungswissenschaften. Für Aufbau, Argumentation, Stil und Zitieren verwenden.
---

# Wissenschaftliches Schreiben

## Grundsätze
- Lies zuerst den Thesis-Kontext. Neuere Absprachen mit der Betreuung gehen älteren und auch diesen Regeln vor.
- Du schlägst vor, die Autorin entscheidet. Zeige bei Änderungen am Text immer alt und neu.
- Erfinde nie Quellen, Zitate, Seitenzahlen oder Daten. Fehlt ein Beleg, schreibe \`[Beleg fehlt]\`.
- Vorgaben der Hochschule sind verbindlich. Frage danach, wenn sie fehlen.

## Aufbau
| Teil | Aufgabe |
|---|---|
| Einleitung | Problem, Forschungsfrage, Bedeutung, Weg durch die Arbeit |
| Theorie | Begriffe klären, die später in der Auswertung gebraucht werden |
| Forschungsstand | Was ist bekannt, was fehlt, wo setzt die Arbeit an |
| Methode | Was wurde warum und wie getan, nachvollziehbar für Dritte |
| Ergebnisse | Befunde mit Belegen aus dem Material, noch ohne große Deutung |
| Diskussion | Antwort auf die Frage, Bezug zur Theorie, Grenzen |
| Fazit | Kern der Antwort, Ausblick, nichts Neues |

## Absatz
Ein Gedanke je Absatz: Aussage, Begründung oder Beleg, Folgerung für die Frage. Der erste Satz sagt, worum es geht.

## Stil
- Sachlich und genau. Fachbegriffe einmal klären und dann gleich verwenden.
- Meist höchstens 25 Wörter je Satz. Verben statt Hauptwortketten.
- Passiv nur, wenn die handelnde Person unwichtig ist.
- Keine Füllwörter, keine Wertungen ohne Begründung.
- „Ich“ ist je nach Fach erlaubt, besonders bei Entscheidungen im Methodenkapitel. Im Zweifel klären.

## Zitieren
- Direktes Zitat: wortgetreu, Anführungszeichen, Seite. Auslassungen mit […].
- Indirektes Zitat: eigene Worte und Beleg, je nach Stil mit „vgl.“.
- Vom Original zitieren. Sekundärzitate nur, wenn das Original nicht erreichbar ist.
- Jede Quelle im Text steht im Verzeichnis und umgekehrt.

## Prüffragen je Kapitel
1. Erfüllt es sein Ziel und hilft es, die Forschungsfrage zu beantworten?
2. Folgt jeder Absatz aus dem vorigen?
3. Ist jede Behauptung belegt oder als eigener Gedanke erkennbar?
4. Werden Begriffe so verwendet, wie sie im Theorieteil eingeführt wurden?
5. Passt alles zu den Absprachen mit der Betreuung?

Nenne höchstens acht Punkte, die wichtigsten zuerst, je mit Textstelle und konkretem Vorschlag.
`})).map(([e,t])=>[e.includes(`/skills/`)?e.split(`/`).slice(-2).join(`/`):e.split(`/`).at(-1),t])),M=e=>e.replace(/^---[\s\S]*?---\s*/,``),N=[`forschungsfrage-und-design`,`literaturarbeit`,`qualitative-forschung`,`forschungsethik`,`auswertung-und-deutung`,`methodenpruefung`,`wissenschaftliches-schreiben`,`argumentation`,`schreibinspiration`,`absprachen-pruefen`,`korrektur-und-abgabe`].map(e=>{let t=s[`${e}/SKILL.md`];return{id:e,titel:t.match(/^# (.+)$/m)[1],beschreibung:t.match(/^description: (.+)$/m)[1],text:M(t).replace(/^# .+\n+/,``)}}),c=M(s[`thesis-team.md`]);function F(e,t,n={}){let r=()=>(e.content??[]).map(e=>F(e,t,n)).join(``);switch(e.type){case`text`:return e.text??``;case`nachweis`:return t[e.attrs?.id]??`[Quelle fehlt]`;case`fussnote`:return` [Fußnote: ${e.attrs?.text??``}]`;case`querverweis`:return n[e.attrs?.ziel]??`[Verweis fehlt]`;case`abbildung`:return`[Abbildung: ${e.attrs?.beschriftung??``}]
`;case`paragraph`:return`${r()}
`;case`heading`:return`### ${r()}
`;case`blockquote`:return`> ${r()}`;case`listItem`:return`- ${r()}`;case`tableRow`:return`| ${(e.content??[]).map(e=>F(e,t,n).trim()).join(` | `)} |
`;default:return r()}}function I(e,t,n){let r=a(e.kapitel),o=t=>{let n=e.quellen.find(e=>e.id===t);return n?j(n):`Quelle fehlt`},P=e=>e&&r[e]?` (Kapitel ${r[e]})`:``,p=t=>e.einstellungen.kiTranskripte===`pseudonymisiert`&&t.einwilligung&&t.pseudonymisiert,u=e.interviews.filter(p).flatMap(t=>t.kodierungen.map(n=>`${e.codes.find(e=>e.id===n.codeId)?.name??`Code fehlt`} | ${t.name}, Absatz ${n.absatz+1}: „${t.absaetze[n.absatz]?.text.slice(n.von,n.bis)??``}“`)),z=(e,t,n,r)=>r.length?[{id:e,gruppe:t,name:`${n} (${r.length})`,text:r.join(`
`)}]:[];return[...e.kapitel.flatMap(e=>{let i=F(e.inhalt,t,n).trim();return[{id:`kapitel:${e.id}`,gruppe:`Text`,name:`${r[e.id]} ${e.titel}${i?``:` (leer)`}`,text:i||`[Dieses Kapitel ist noch leer.]`}]}),...z(`quellen`,`Literatur`,`Quellenliste`,e.quellen.map(e=>`${j(e)}: ${e.title}`)),...z(`exzerpte`,`Literatur`,`Exzerpte`,e.exzerpte.map(e=>`${o(e.quelleId)}${e.seite?`, S. ${e.seite}`:``}${P(e.kapitelId)}: ${e.art===`direkt`?`„${e.text}“`:e.text}${e.gedanke?` | Eigener Gedanke: ${e.gedanke}`:``}`)),...e.dateien.filter(e=>e.typ===`pdf`).map(e=>({id:`pdf:${e.id}`,gruppe:`Literatur`,name:`PDF: ${e.name}`,...e.text?{}:{gesperrt:`Scan ohne erkannten Text`}})),...z(`notizen`,`Gedanken`,`Notizen`,e.notizen.map(e=>`${e.text}${P(e.kapitelId)}`)),...z(`tagebuch`,`Gedanken`,`Forschungstagebuch`,e.tagebuch.map(e=>`${R(e.datum)}: ${e.text}`)),...z(`kommentare`,`Gedanken`,`Offene Kommentare`,e.kommentare.filter(e=>!e.erledigt).map(e=>`${e.text}${P(e.kapitelId)}`)),...z(`methoden`,`Planung`,`Gewählte Methoden`,e.methoden.map(e=>`${e.name}. Begründung: ${e.notiz||`fehlt`}`)),...z(`ruecksprachen`,`Planung`,`Rücksprachen und Absprachen`,[...e.ruecksprachen].sort((e,t)=>t.datum.localeCompare(e.datum)).map(e=>[`${R(e.datum)}: Themen: ${e.agenda.join(`; `)||`keine`}`,e.ergebnis&&`Ergebnis: ${e.ergebnis}`,...e.absprachen.map(e=>`Verbindliche Absprache: ${e.text}${P(e.kapitelId)}`)].filter(Boolean).join(`
`))),...z(`aufgaben`,`Planung`,`Aufgaben`,e.aufgaben.map(e=>`${e.titel} (${{offen:`offen`,laeuft:`in Arbeit`,onhold:`on hold`,erledigt:`erledigt`,verworfen:`verworfen`}[e.status]})`)),...e.abgabe?z(`plan`,`Planung`,`Phasenplan`,i(e).map(e=>`${e.name}: ${R(e.von)} bis ${R(e.bis)}`)):[],...e.einstellungen.leitfaden?.trim()?[{id:`leitfaden`,gruppe:`Interviews`,name:`Leitfaden`,text:e.einstellungen.leitfaden}]:[],...z(`codes`,`Interviews`,`Codesystem`,e.codes.map(t=>`${t.oberId?`${e.codes.find(e=>e.id===t.oberId)?.name} > `:``}${t.name}: ${t.definition||`ohne Definition`}. Regel: ${t.regel||`fehlt`}`)),...z(`stellen`,`Interviews`,`Kodierte Stellen aus freigegebenen Interviews`,u),...e.interviews.map(t=>({id:`interview:${t.id}`,gruppe:`Interviews`,name:`Transkript: ${t.name}`,text:t.absaetze.map((e,t)=>`[${t+1}] ${e.wer}: ${e.text}`).join(`
`),...p(t)?{}:{gesperrt:e.einstellungen.kiTranskripte===`pseudonymisiert`?t.einwilligung?`Noch nicht pseudonymisiert`:`Einwilligung fehlt`:`In den Einstellungen gesperrt`}}))]}async function L(e,t){return JSON.parse(await(await e.lade(`${t}.txt`)).text()).map((e,t)=>`[Seite ${t+1}] ${e}`).join(`
`)}function l(e,t,n,r){let i=n.filter(e=>t.includes(e.id)&&!e.gesperrt),a=i.filter(e=>!e.id.startsWith(`interview:`)).map(e=>`## ${e.gruppe}: ${e.name}
${e.id.startsWith(`pdf:`)?r[e.id.slice(4)]??``:e.text}`),o=i.filter(e=>e.id.startsWith(`interview:`));o.length&&a.push(`## Beigefügte Transkripte
${o.map((e,t)=>`Transkript ${t+1} ist „${e.name.replace(`Transkript: `,``)}“`).join(`
`)}`);let{text:j,ausgelassen:P}=function(e,t,n){let r=0,i=e,a=new Set(C(t,n).flatMap(e=>e.absaetze.filter(e=>e.wer!==`I`).flatMap(e=>x(e.text).split(/(?<=[.!?])\s/)).filter(e=>e.length>=25))),o=x(e);for(let e of[...a].sort((e,t)=>t.length-e.length))o.includes(e)&&(i=i.replace(new RegExp(e.replace(/[.*+?^${}()|[\]\\]/g,`\\$&`).replace(/ /g,`\\s+`),`giu`),()=>(r+=1,`[Interviewstelle ausgelassen]`)));return{text:i,ausgelassen:r}}(w(T([E(e),...a].join(`

`),e),e.zuordnungen),e.interviews,e.einstellungen.kiTranskripte===`pseudonymisiert`);return{kontext:j,ausgelassen:P,interviews:o.map(e=>e.id.slice(10)),transkriptZeichen:o.reduce((e,t)=>e+(t.text?.length??0),0)}}function d(e,t){let n=O.find(e=>e.id===t.auftrag)??O.at(-1),r=A.find(e=>e.id===t.thema),i=t.auftrag===`feedback`?k.filter(e=>t.schwerpunkte.includes(e.id)):[],a=new Set([...n.skills,...r?.skills??[],...i.flatMap(e=>e.skill??[]),...N.some(e=>e.id===t.thema)?[t.thema]:[]]),o=A.filter(t=>e.einstellungen.schritteFertig?.includes(t.id)).map(e=>e.titel);return[c,`# Heute
${R(z())}`,`# Auftrag
${n.anweisung}`,r&&`# Arbeitsschritt
${r.titel}. Ziel: ${r.ziel} Fertig, wenn: ${r.fertig}`,t.auftrag===`schritt`&&`Laut der Studentin erledigt: ${o.join(`, `)||`noch nichts`}. Übrige Schritte: ${A.filter(e=>!o.includes(e.titel)).map(e=>e.titel).join(`, `)||`keine`}.`,(i.length>0||t.auftrag===`feedback`&&t.eigener.trim())&&`# Schwerpunkte der Korrektur
${[...i.map(e=>`- ${e.name}: ${e.text}`),...t.eigener.trim()?[`- Eigener Schwerpunkt der Studentin: ${t.eigener.trim()}`]:[]].join(`
`)}`,...N.filter(e=>a.has(e.id)).map(e=>`# Anleitung: ${e.titel}
${e.text}`)].filter(Boolean).join(`

`)}function B(e,t=12){let n=e.slice(-t);for(;n.length&&n[0].von!==`du`;)n.shift();return n.map(({von:e,text:t})=>({von:e,text:t}))}var V=e=>[...e.matchAll(/^\s*[-*]\s*\[ \]\s*(.+)$/gm)].map(e=>e[1].replace(/\*\*/g,``).trim()),H=e=>Math.round(e/3),U=e=>(e<1e3?Math.round(e/10)*10:e<1e5?Math.round(e/100)*100:Math.round(e/1e4)*1e4).toLocaleString(`de-DE`);function W(e){let{limit:t=0,verbrauch:n=0,tokensEin:r=0,tokensAus:i=0,preisEin:a=0,preisAus:o=0}=e,j=r+i,P=(.85*a+.15*o)/1e6,p=t>0?n/t:1;return{verbraucht:j,rest:P>0?Math.round(Math.max(0,t-n)/P):0,anteil:p,stufe:p>=.995?`leer`:p>=.95?`fast`:p>=.8?`knapp`:`gut`}}var G=(e,t=0)=>t>0&&e>t/10,K=n();function q(){let{ki:e}=o(),[t,n]=f.useState(null),[r,i]=f.useState(``),a=f.useCallback(async()=>{try{let t=await e({aktion:`status`});return n(t),i(``),t}catch(e){return i(e.message),null}},[]);return f.useEffect(()=>{a()},[a]),{status:t,fehler:r,lies:a}}var J={gut:``,knapp:`Dein Monatslimit ist zu über 80 % verbraucht. Überlege, welche Fragen dir noch wichtig sind.`,fast:`Deine Token sind fast aufgebraucht. Es sind weniger als 5 % übrig.`,leer:`Dein Monatslimit ist erreicht. Die KI ist gesperrt, bis der neue Monat beginnt oder du das Limit änderst.`},Y=e=>J[W(e).stufe];function X({status:e}){let t=W(e);return K.jsxs(`div`,{className:`token-stand`,"data-stufe":t.stufe,children:[K.jsxs(`p`,{children:[K.jsxs(`strong`,{children:[`Noch etwa `,U(t.rest),` Token`]}),` `,K.jsxs(`span`,{className:`leise`,children:[`diesen Monat, verbraucht: `,U(t.verbraucht),` (`,Q(e.verbrauch??0),` von `,Q(e.limit??0),`)`]})]}),K.jsx(`div`,{className:`balken`,role:`progressbar`,"aria-label":`Verbrauchter Anteil am Monatslimit`,"aria-valuenow":Math.min(100,Math.round(t.anteil*100)),"aria-valuemin":0,"aria-valuemax":100,children:K.jsx(`span`,{style:{width:`${Math.min(100,t.anteil*100)}%`}})}),t.stufe!==`gut`&&K.jsxs(`p`,{className:`warnung`,role:`alert`,children:[J[t.stufe],` `,K.jsx(`a`,{href:`#/einstellungen/ki`,children:`Limit ansehen`})]})]})}var Z={claude:`Claude (Anthropic)`,chatgpt:`ChatGPT (OpenAI)`},Q=e=>e>0&&e<.01?`unter 1 Cent`:e.toLocaleString(`de-DE`,{style:`currency`,currency:`EUR`}),$=`Antworte in schlichtem Text ohne Markdown-Zeichen.`;function ee(e){try{return JSON.parse(e.slice(e.indexOf(`[`),e.lastIndexOf(`]`)+1)).filter(e=>e&&typeof e.code==`string`&&Number.isInteger(e.absatz)&&typeof e.stelle==`string`)}catch{return[]}}function te({auftrag:e,zu:t}){return K.jsx(u,{titel:e?.funktion??`KI`,offen:!!e,zu:t,children:e&&K.jsx(ne,{auftrag:e,zu:t})})}function ne({auftrag:e,zu:t}){let{projekt:n,ki:r,aendere:i}=o(),[a,j]=f.useState(null),[P,p]=f.useState(``),[u,z]=f.useState(!1),[R,m]=f.useState(null),[h,g]=f.useState([]),[_,v]=f.useState(!1),[y,b]=f.useState(!1);if(f.useEffect(()=>{r({aktion:`status`}).then(j,e=>p(e.message))},[]),P&&!a)return K.jsx(`p`,{className:`fehler`,role:`alert`,children:P});if(!a)return K.jsx(`p`,{role:`status`,children:`Verbindung wird geprüft.`});if(!a.eingerichtet)return K.jsxs(K.Fragment,{children:[K.jsx(`p`,{children:`Dafür brauchst du einen eigenen Zugang zu Claude oder ChatGPT. Alles andere in der App funktioniert auch ohne.`}),K.jsx(`div`,{className:`aktionen`,children:K.jsx(`a`,{className:`knopf haupt`,href:`#/einstellungen/ki`,onClick:t,children:`KI einrichten`})})]});let x=n.interviews.find(t=>t.id===e.interviewId),C=T(e.eingabe,n),w=e.mitKontext?E(n):``,D=n.einstellungen.kiTranskripte===`pseudonymisiert`,O=S(`${C}
${w}`,n.interviews,D)||x&&!(D&&x.einwilligung&&x.pseudonymisiert),k=C.length+w.length+(x?.absaetze.reduce((e,t)=>e+t.text.length+8,0)??0)+e.system.length+900,A=e.maxTokens??2e3,s=(k/3*(a.preisEin??0)+A*(a.preisAus??0))/1e6;return R?K.jsxs(`div`,{className:`formular`,children:[e.codes?K.jsx(`ul`,{className:`ki-codes`,children:h.map((e,t)=>{let n=x?.absaetze[e.absatz-1]?.text.includes(e.stelle);return K.jsx(`li`,{children:K.jsxs(`label`,{className:`haken`,children:[K.jsx(`input`,{type:`checkbox`,checked:e.an&&!!n,disabled:!n,onChange:e=>g(h.map((n,r)=>r===t?{...n,an:e.target.checked}:n))}),K.jsxs(`span`,{children:[K.jsx(`strong`,{children:e.code}),` `,K.jsx(`q`,{children:e.stelle}),` `,K.jsxs(`span`,{className:`leise`,children:[`Absatz `,e.absatz,`. `,e.begruendung]}),!n&&K.jsx(`span`,{className:`warnung`,children:` Diese Stelle steht so nicht im Transkript und lässt sich nicht übernehmen.`})]})]})},t)})}):K.jsxs(`label`,{className:`feld`,children:[K.jsx(`span`,{className:`feld-name`,children:`Vorschlag, du kannst ihn bearbeiten`}),K.jsx(`textarea`,{rows:14,value:R.text,onChange:e=>m({...R,text:e.target.value})})]}),K.jsxs(`p`,{className:`leise`,children:[`Kosten: etwa `,Q(R.kosten),`. Prüfe jede Aussage und jede Quelle selbst.`]}),K.jsxs(`div`,{className:`aktionen`,children:[e.uebernehmen&&K.jsx(`button`,{type:`button`,className:`haupt`,onClick:()=>{e.uebernehmen.tue(R.text),t()},children:e.uebernehmen.name}),e.codes&&K.jsx(`button`,{type:`button`,className:`haupt`,onClick:()=>{e.codes(h.filter(e=>e.an&&x?.absaetze[e.absatz-1]?.text.includes(e.stelle))),t()},children:`Ausgewählte übernehmen`}),K.jsx(`button`,{type:`button`,onClick:t,children:e.uebernehmen||e.codes?`Ablehnen`:`Schließen`})]})]}):K.jsxs(`div`,{className:`formular`,children:[K.jsxs(`p`,{children:[`Gesendet wird an `,Z[a.anbieter],`, Modell `,a.modell,`:`]}),K.jsxs(`details`,{className:`ki-inhalt`,open:!0,children:[K.jsx(`summary`,{children:`Das wird gesendet`}),K.jsx(`pre`,{tabIndex:0,children:C}),x&&K.jsxs(`p`,{children:[`Dazu das pseudonymisierte Transkript „`,x.name,`“ mit `,x.absaetze.length,` Absätzen.`]})]}),w&&K.jsxs(`details`,{className:`ki-inhalt`,children:[K.jsx(`summary`,{children:`Dazu der Thesis-Kontext`}),K.jsx(`pre`,{tabIndex:0,children:w})]}),K.jsxs(`p`,{className:`leise`,children:[`Kosten höchstens etwa `,Q(s),`.`]}),K.jsx(X,{status:a}),G(s,a.limit)&&K.jsxs(`label`,{className:`haken warnfeld`,children:[K.jsx(`input`,{type:`checkbox`,checked:y,onChange:e=>b(e.target.checked)}),`Diese eine Anfrage braucht bis zu `,Math.round(s/(a.limit||1)*100),` % deines Monatslimits. Trotzdem senden.`]}),!n.einstellungen.kiHinweis&&K.jsxs(`label`,{className:`haken`,children:[K.jsx(`input`,{type:`checkbox`,checked:_,onChange:e=>v(e.target.checked)}),`Ich habe die KI-Regeln meiner Hochschule geprüft. Jede Nutzung wird für das KI-Nutzungsverzeichnis vermerkt.`]}),O&&K.jsx(`p`,{className:`fehler`,role:`alert`,children:`Der Text enthält Stellen aus einem Interview, das nicht für die KI freigegeben ist. Er kann nicht gesendet werden.`}),P&&K.jsx(`p`,{className:`fehler`,role:`alert`,children:P}),K.jsx(`p`,{role:`status`,className:u?`laeuft`:`nur-vorlesen`,children:u?`Die KI antwortet. Das kann eine Minute dauern.`:``}),K.jsxs(`div`,{className:`aktionen`,children:[K.jsx(`button`,{type:`button`,className:`haupt`,disabled:u||!!O||G(s,a.limit)&&!y||!n.einstellungen.kiHinweis&&!_,onClick:async()=>{z(!0),p(``);try{n.einstellungen.kiHinweis||i(e=>({...e,einstellungen:{...e.einstellungen,kiHinweis:!0}}));let t=await r({aktion:`frage`,funktion:e.funktion,stelle:e.stelle,system:e.codes?e.system:`${e.system} ${$}`,eingabe:C,kontext:w,interview:e.interviewId,maxTokens:A,...e.codes?{format:`codes`,probe:e.probe}:{}});if(e.codes){let e=ee(t.text);if(!e.length)throw Error(`Die Antwort ließ sich nicht als Codeliste lesen. Versuche es noch einmal.`);g(e.map(e=>({...e,an:!0})))}m(t)}catch(e){p(e.message)}finally{z(!1)}},children:`Senden`}),K.jsx(`button`,{type:`button`,onClick:t,children:`Abbrechen`})]})]})}function re(){let{ki:e,kiProtokoll:t,melde:n}=o(),[r,i]=f.useState(null),[a,j]=f.useState({anbieter:`claude`,schluessel:``,modell:``,limit:10,preisEin:0,preisAus:0}),[P,p]=f.useState([]),[u,z]=f.useState(``),[R,m]=f.useState(!1),[h,g]=f.useState([]),_=async()=>{let n=await e({aktion:`status`});i(n),n.eingerichtet&&j(e=>({...e,anbieter:n.anbieter,modell:n.modell,limit:n.limit,preisEin:n.preisEin,preisAus:n.preisAus,schluessel:``})),g(await t())};f.useEffect(()=>{_().catch(e=>z(e.message))},[]);let v=async e=>{z(``),m(!0);try{await e()}catch(e){z(e.message)}finally{m(!1)}},y=a.anbieter===`claude`?{konto:`https://platform.claude.com/settings/keys`,preise:`https://platform.claude.com/docs/en/about-claude/pricing`}:{konto:`https://platform.openai.com/api-keys`,preise:`https://developers.openai.com/api/docs/pricing`};return K.jsxs(`div`,{className:`formular schmal`,children:[K.jsx(`p`,{children:r?.eingerichtet?`Verbunden mit ${Z[r.anbieter]}, Modell ${r.modell}.`:`Nicht eingerichtet. Die App funktioniert vollständig ohne KI.`}),r?.eingerichtet&&K.jsxs(K.Fragment,{children:[K.jsx(X,{status:r}),K.jsx(`a`,{href:`#/team/verbrauch`,children:`Token-Übersicht öffnen`})]}),K.jsxs(`details`,{open:r?!r.eingerichtet:!1,children:[K.jsx(`summary`,{children:`So bekommst du einen Schlüssel`}),K.jsxs(`ol`,{children:[K.jsxs(`li`,{children:[`Öffne `,K.jsxs(`a`,{href:y.konto,target:`_blank`,rel:`noreferrer`,children:[`die Schlüsselseite von `,a.anbieter===`claude`?`Anthropic`:`OpenAI`]}),` und melde dich an.`]}),K.jsx(`li`,{children:`Hinterlege dort eine Zahlungsart und setze am besten auch dort ein Limit.`}),K.jsx(`li`,{children:`Erstelle einen neuen Schlüssel und kopiere ihn. Er wird nur einmal angezeigt.`}),K.jsx(`li`,{children:`Füge ihn hier ein und prüfe die Verbindung.`})]}),K.jsx(`p`,{children:`Ein Abo für Claude oder ChatGPT enthält diesen Zugang nicht. Er wird getrennt nach Verbrauch abgerechnet.`})]}),K.jsxs(`label`,{className:`feld`,children:[K.jsx(`span`,{className:`feld-name`,children:`Anbieter`}),K.jsx(`select`,{value:a.anbieter,onChange:e=>{j({...a,anbieter:e.target.value,modell:``,preisEin:0,preisAus:0}),p([])},children:Object.entries(Z).map(([e,t])=>K.jsx(`option`,{value:e,children:t},e))})]}),K.jsxs(`label`,{className:`feld`,children:[K.jsx(`span`,{className:`feld-name`,children:`API-Schlüssel`}),K.jsx(`input`,{type:`password`,autoComplete:`off`,value:a.schluessel,placeholder:r?.eingerichtet&&r.anbieter===a.anbieter?`Gespeichert. Nur zum Ersetzen ausfüllen`:``,onChange:e=>j({...a,schluessel:e.target.value})}),K.jsx(`span`,{className:`leise`,children:`Wird verschlüsselt auf dem Server gespeichert und nie wieder angezeigt.`})]}),K.jsx(`div`,{className:`aktionen`,children:K.jsx(`button`,{type:`button`,disabled:R,onClick:()=>v(async()=>{let t=await e({aktion:`modelle`,anbieter:a.anbieter,schluessel:a.schluessel});p(t.modelle),j(e=>({...e,modell:t.modelle.includes(e.modell)?e.modell:``})),n({text:`Verbindung klappt. Wähle jetzt ein Modell.`})}),children:`Verbindung prüfen und Modelle laden`})}),K.jsxs(`label`,{className:`feld`,children:[K.jsx(`span`,{className:`feld-name`,children:`Modell`}),K.jsxs(`select`,{value:a.modell,onChange:e=>j({...a,modell:e.target.value}),children:[K.jsx(`option`,{value:``,children:`Erst Verbindung prüfen`}),[...new Set([...a.modell?[a.modell]:[],...P])].map(e=>K.jsx(`option`,{children:e},e))]})]}),K.jsxs(`fieldset`,{children:[K.jsx(`legend`,{children:`Preis des Modells, je 1 Million Token`}),K.jsxs(`div`,{className:`reihe`,children:[K.jsxs(`label`,{className:`feld`,children:[K.jsx(`span`,{className:`feld-name`,children:`Eingabe`}),K.jsx(`input`,{type:`number`,min:0,step:`any`,value:a.preisEin,onChange:e=>j({...a,preisEin:Number(e.target.value)})})]}),K.jsxs(`label`,{className:`feld`,children:[K.jsx(`span`,{className:`feld-name`,children:`Ausgabe`}),K.jsx(`input`,{type:`number`,min:0,step:`any`,value:a.preisAus,onChange:e=>j({...a,preisAus:Number(e.target.value)})})]})]}),K.jsxs(`p`,{className:`leise`,children:[`Preise ändern sich. Übernimm sie von der `,K.jsx(`a`,{href:y.preise,target:`_blank`,rel:`noreferrer`,children:`Preisseite`}),`, damit Kosten und Limit stimmen. Die Zahlen in Dollar kannst du als Euro eintragen, das liegt etwas höher.`]})]}),K.jsxs(`label`,{className:`feld`,children:[K.jsx(`span`,{className:`feld-name`,children:`Monatslimit in Euro`}),K.jsx(`input`,{type:`number`,min:0,step:1,value:a.limit,onChange:e=>j({...a,limit:Number(e.target.value)})}),a.preisEin>0&&a.preisAus>0&&K.jsxs(`span`,{className:`leise`,children:[`Das sind etwa `,U(W({limit:a.limit,preisEin:a.preisEin,preisAus:a.preisAus}).rest),` Token im Monat. Bei 80 % und 95 % warnt dich die App.`]})]}),u&&K.jsx(`p`,{className:`fehler`,role:`alert`,children:u}),K.jsxs(`div`,{className:`aktionen`,children:[K.jsx(`button`,{type:`button`,className:`haupt`,disabled:R||!a.modell||!a.preisEin||!a.preisAus,onClick:()=>v(async()=>{await e({aktion:`einrichten`,...a}),await _(),n({text:`KI eingerichtet`})}),children:`Speichern`}),r?.eingerichtet&&K.jsx(`button`,{type:`button`,onClick:()=>v(async()=>{await e({aktion:`loeschen`}),p([]),await _(),n({text:`Schlüssel gelöscht`})}),children:`Schlüssel löschen`})]}),(!a.preisEin||!a.preisAus)&&a.modell&&K.jsx(`p`,{className:`leise`,children:`Trage noch beide Preise ein, dann kannst du speichern.`}),h.length>0&&K.jsxs(`details`,{children:[K.jsxs(`summary`,{children:[`KI-Nutzungsverzeichnis (`,h.length,`)`]}),K.jsx(`div`,{className:`tabelle-rahmen`,tabIndex:0,role:`region`,"aria-label":`KI-Nutzung`,children:K.jsxs(`table`,{children:[K.jsx(`thead`,{children:K.jsxs(`tr`,{children:[K.jsx(`th`,{scope:`col`,children:`Datum`}),K.jsx(`th`,{scope:`col`,children:`Zweck`}),K.jsx(`th`,{scope:`col`,children:`Stelle`}),K.jsx(`th`,{scope:`col`,children:`Kosten`})]})}),K.jsx(`tbody`,{children:h.map((e,t)=>K.jsxs(`tr`,{children:[K.jsx(`td`,{children:e.datum}),K.jsx(`td`,{children:e.funktion}),K.jsx(`td`,{children:e.stelle}),K.jsx(`td`,{children:Q(e.kosten)})]},t))})]})})]})]})}export{r as A,k as C,S as D,m as E,v as M,b as O,A as S,T,V as _,X as a,s as b,H as c,U as d,G as f,F as g,I as h,Q as i,h as j,w as k,d as l,L as m,te as n,q as o,B as p,re as r,Y as s,Z as t,l as u,W as v,E as w,O as x,N as y};