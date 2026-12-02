---
layout: page
title: "Datenschutzhinweis / Privacy notice"
description: "Datenschutzhinweis für die Website und das Anfrageformular des SFB 1784 InTraC / Privacy notice for the website and request form of CRC 1784 InTraC."
permalink: /datenschutz/
nav_exclude: true
---

{% if site.contact_email and site.contact_email != '' %}
{% capture contact_de %}<a href="mailto:{{ site.contact_email }}">{{ site.contact_email }}</a>{% endcapture %}
{% assign contact_en = contact_de %}
{% else %}
{% assign contact_de = "[E-Mail-Adresse]" %}
{% assign contact_en = "[email address]" %}
{% endif %}

<p><a href="#deutsch">Deutsch</a> · <a href="#english">English</a></p>

<h2 id="deutsch">Deutsch</h2>

<p><em>SFB 1784 „InTraC“ – Website und Anfrageformular<br />Stand: 2. Dezember 2026</em></p>

<h3 id="de-1">1. Verantwortlicher</h3>
<p>Klinikum der Universität München (LMU Klinikum), Anstalt des öffentlichen Rechts<br />
Vertreten durch den Vorsitzenden und Ärztlichen Direktor Prof. Dr. med. Markus M. Lerch und den Kaufmännischen Direktor Markus Zendler<br />
Marchioninistraße 15, 81377 München<br />
E-Mail: <a href="mailto:info@klinikum.uni-muenchen.de">info@klinikum.uni-muenchen.de</a>, Telefon: 089 4400-0</p>
<p>Zuständige Organisationseinheit: Medizinische Klinik und Poliklinik I, AI-based Telemonitoring (Teilprojekt Z01 des SFB 1784 „InTraC“)<br />
Kontakt: {{ contact_de }}</p>

<h3 id="de-2">2. Datenschutzbeauftragter</h3>
<p>Behördlicher Datenschutzbeauftragter des LMU Klinikums<br />
Pettenkoferstraße 8, 80336 München<br />
E-Mail: <a href="mailto:datenschutz@med.uni-muenchen.de">datenschutz@med.uni-muenchen.de</a>, Telefon: 089 4400-58454</p>

<h3 id="de-3">3. Bereitstellung der Website</h3>
<p>Die Website wird über den Dienst GitHub Pages der GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, USA, bereitgestellt. Bei jedem Aufruf werden folgende Daten verarbeitet: IP-Adresse, Datum und Uhrzeit des Zugriffs, aufgerufene Seite, Browsertyp und Betriebssystem. Die Verarbeitung ist zur Auslieferung der Website und zur Gewährleistung der IT-Sicherheit erforderlich.</p>
<p>Rechtsgrundlage: Art. 6 Abs. 1 Buchst. e DSGVO i. V. m. Art. 4 Abs. 1 BayDSG.</p>
<p>Die Website verwendet keine Cookies, keine Analyse- oder Trackingdienste und – mit Ausnahme von Cloudflare Turnstile auf der Seite des Anfrageformulars (Abschnitt 5) – keine Inhalte externer Anbieter.</p>

<h3 id="de-4">4. Anfrageformular</h3>
<p>Zweck: Bearbeitung von Anfragen zu Beratung und Datenanalyse durch das Teilprojekt Z01, Kontaktaufnahme mit den Anfragenden und Koordination der Anfragen.</p>
<p>Verarbeitete Daten: Name, E-Mail-Adresse, Teilprojekt, beteiligte Projektleitungen, Datenart, Analyseplattform, Beschreibung der Forschungsfrage, gewünschter Zeitraum, bevorzugter Besprechungsort.</p>
<p><strong>In das Formular dürfen keine Patienten- oder Gesundheitsdaten eingegeben werden.</strong></p>
<p>Rechtsgrundlage: Art. 6 Abs. 1 Buchst. e DSGVO i. V. m. Art. 4 Abs. 1 BayDSG.</p>
<p>Die Angabe der als Pflichtfeld gekennzeichneten Daten ist für die Bearbeitung der Anfrage erforderlich. Alternativ ist eine Kontaktaufnahme unter {{ contact_de }} möglich.</p>
<p>Empfänger: Die Daten werden über den Dienst Cloudflare Workers der Cloudflare, Inc. an ein nicht öffentliches Repository der GitHub, Inc. übermittelt und dort gespeichert. Zugriff haben ausschließlich die Mitarbeitenden des Teilprojekts Z01. Cloudflare und GitHub sind als Auftragsverarbeiter gemäß Art. 28 DSGVO tätig.</p>
<p>Speicherdauer: Die Daten werden 12 Monate nach Abschluss der Anfrage gelöscht.</p>

<h3 id="de-5">5. Cloudflare Turnstile</h3>
<p>Zum Schutz des Formulars vor automatisierten Eingaben wird der Dienst Cloudflare Turnstile der Cloudflare, Inc., 101 Townsend St., San Francisco, CA 94107, USA, eingesetzt. Dabei werden die IP-Adresse sowie technische Merkmale des Browsers und des Endgeräts verarbeitet.</p>
<p>Rechtsgrundlage: Art. 6 Abs. 1 Buchst. e DSGVO i. V. m. Art. 4 Abs. 1 BayDSG.</p>
<p>Cloudflare verarbeitet diese Daten zusätzlich in eigener Verantwortung zur Verbesserung seiner Erkennung automatisierter Zugriffe. Datenschutzerklärung von Cloudflare: <a href="https://www.cloudflare.com/privacypolicy/">https://www.cloudflare.com/privacypolicy/</a></p>

<h3 id="de-6">6. Übermittlung in Drittländer</h3>
<p>GitHub und Cloudflare verarbeiten Daten auch in den USA. Beide Unternehmen sind nach dem EU-US Data Privacy Framework zertifiziert (Art. 45 DSGVO). Zusätzlich sind in den Auftragsverarbeitungsverträgen Standardvertragsklauseln der Europäischen Kommission vereinbart (Art. 46 Abs. 2 Buchst. c DSGVO).</p>

<h3 id="de-7">7. Rechte der betroffenen Personen</h3>
<p>Betroffene Personen haben das Recht auf Auskunft (Art. 15 DSGVO), Berichtigung (Art. 16 DSGVO), Löschung (Art. 17 DSGVO), Einschränkung der Verarbeitung (Art. 18 DSGVO) und Widerspruch (Art. 21 DSGVO). Anfragen sind an {{ contact_de }} zu richten.</p>
<p>Es besteht ein Beschwerderecht bei der Aufsichtsbehörde: Der Bayerische Landesbeauftragte für den Datenschutz (BayLfD), Postfach 22 12 19, 80502 München, <a href="mailto:poststelle@datenschutz-bayern.de">poststelle@datenschutz-bayern.de</a></p>
<p>Eine automatisierte Entscheidungsfindung einschließlich Profiling findet nicht statt.</p>

<hr />

<h2 id="english">English</h2>

<p><em>CRC 1784 “InTraC” – website and request form<br />Last updated: 2 December 2026</em></p>

<h3 id="en-1">1. Controller</h3>
<p>Klinikum der Universität München (LMU University Hospital), public-law institution<br />
Represented by the Chairman and Medical Director Prof. Dr. med. Markus M. Lerch and the Commercial Director Markus Zendler<br />
Marchioninistraße 15, 81377 Munich, Germany<br />
Email: <a href="mailto:info@klinikum.uni-muenchen.de">info@klinikum.uni-muenchen.de</a>, phone: +49 89 4400-0</p>
<p>Responsible unit: Department of Medicine I, AI-based Telemonitoring (project Z01 of CRC 1784 “InTraC”)<br />
Contact: {{ contact_en }}</p>

<h3 id="en-2">2. Data protection officer</h3>
<p>Data Protection Officer of LMU University Hospital<br />
Pettenkoferstraße 8, 80336 Munich, Germany<br />
Email: <a href="mailto:datenschutz@med.uni-muenchen.de">datenschutz@med.uni-muenchen.de</a>, phone: +49 89 4400-58454</p>

<h3 id="en-3">3. Provision of the website</h3>
<p>The website is provided via GitHub Pages, a service of GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, USA. Each visit involves the processing of the following data: IP address, date and time of access, page requested, browser type and operating system. Processing is necessary to deliver the website and to ensure IT security.</p>
<p>Legal basis: Art. 6(1)(e) GDPR in conjunction with Art. 4(1) BayDSG.</p>
<p>The website does not use cookies, analytics or tracking services, or – except for Cloudflare Turnstile on the request form page (section 5) – content from external providers.</p>

<h3 id="en-4">4. Request form</h3>
<p>Purpose: processing of requests for consulting and data analysis by project Z01, contacting the requesting persons, and coordinating requests.</p>
<p>Data processed: name, email address, project, principal investigators involved, data type, analysis platform, description of the research question, preferred time frame, preferred meeting location.</p>
<p><strong>Patient or health data must not be entered into the form.</strong></p>
<p>Legal basis: Art. 6(1)(e) GDPR in conjunction with Art. 4(1) BayDSG.</p>
<p>The fields marked as required are necessary to process the request. Alternatively, contact is possible via {{ contact_en }}.</p>
<p>Recipients: The data is transmitted via Cloudflare Workers, a service of Cloudflare, Inc., to a non-public repository of GitHub, Inc., where it is stored. Access is restricted to staff of project Z01. Cloudflare and GitHub act as processors pursuant to Art. 28 GDPR.</p>
<p>Retention: The data is deleted 12 months after the request has been closed.</p>

<h3 id="en-5">5. Cloudflare Turnstile</h3>
<p>Cloudflare Turnstile, a service of Cloudflare, Inc., 101 Townsend St., San Francisco, CA 94107, USA, is used to protect the form against automated submissions. This involves the processing of the IP address and technical characteristics of the browser and device.</p>
<p>Legal basis: Art. 6(1)(e) GDPR in conjunction with Art. 4(1) BayDSG.</p>
<p>Cloudflare additionally processes this data as an independent controller to improve its detection of automated access. Cloudflare privacy policy: <a href="https://www.cloudflare.com/privacypolicy/">https://www.cloudflare.com/privacypolicy/</a></p>

<h3 id="en-6">6. Transfers to third countries</h3>
<p>GitHub and Cloudflare also process data in the USA. Both companies are certified under the EU-US Data Privacy Framework (Art. 45 GDPR). In addition, Standard Contractual Clauses of the European Commission are included in the data processing agreements (Art. 46(2)(c) GDPR).</p>

<h3 id="en-7">7. Rights of data subjects</h3>
<p>Data subjects have the right of access (Art. 15 GDPR), rectification (Art. 16 GDPR), erasure (Art. 17 GDPR), restriction of processing (Art. 18 GDPR) and objection (Art. 21 GDPR). Requests should be sent to {{ contact_en }}.</p>
<p>Data subjects have the right to lodge a complaint with the supervisory authority: Der Bayerische Landesbeauftragte für den Datenschutz (BayLfD), Postfach 22 12 19, 80502 Munich, Germany, <a href="mailto:poststelle@datenschutz-bayern.de">poststelle@datenschutz-bayern.de</a></p>
<p>No automated decision-making, including profiling, takes place.</p>

<p><em>The German version is authoritative.</em></p>
