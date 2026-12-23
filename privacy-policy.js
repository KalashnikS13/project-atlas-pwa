(function () {
  var CONTENT = {
    UK: {
      htmlLang: 'uk',
      pageTitle: 'Політика конфіденційності · Створення Атланту (Project Atlas)',
      brand: 'Створення Атланту · Project Atlas',
      openApp: 'Відкрити додаток',
      kicker: 'Створення Атланту (Project Atlas) · v3.10 · Останнє оновлення: 13 грудня 2026',
      title: 'Політика конфіденційності',
      lead:
        '«Створення Атланту» (Project Atlas) — це автономний PWA-трекер дисципліни та особистих зобов’язань. Усі обчислення виконуються локально на вашому пристрої без централізованих серверів розробника, трекерів чи реклами.',
      metaApp: 'Офіційна назва додатку (OAuth)',
      metaUrl: 'Канонічна адреса додатку',
      metaScope: 'Мінімальний scope Google OAuth',
      metaContact: 'Контакт підтримки і приватності',
      footer: 'Створення Атланту (Project Atlas) · v3.10 · AtlasOfflineDB v9',
      sections: [
        {
          heading: '1. 0% серверного стеження та локальна автоматизація',
          paragraphs: [
            'Додаток <code>Створення Атланту</code> (<code>Project Atlas</code>) не має власних серверів баз даних і не передає ваші записи розробнику чи третім особам. У додатку відсутні сторонні аналітичні SDK, рекламні трекери, маркетингові пікселі або cookie-профілювання.'
          ],
          bullets: [
            'Системні нагадування та фоновий аудит дня працюють локально у вашому браузері без серверної інфраструктури Web Push.',
            'Календарні нагадування генеруються клієнтом у вигляді локальних файлів <code>.ics</code> або URL-посилань без запиту OAuth-дозволу <code>calendar.events</code>.'
          ]
        },
        {
          heading: '2. Локальне сховище AtlasOfflineDB v9 та захист L1',
          paragraphs: [
            'Усі ваші угоди, щоденні відмітки виконання, записи щоденника, чернетки майстра угод (<code>app_kv</code>), криптографічні ланцюги цілісності та збережені картки розділу «Інсайт» (<code>insight_bookmarks</code>) зберігаються безпосередньо на вашому пристрої в базі IndexedDB <code>AtlasOfflineDB v9</code> (<code>Dexie.js v4</code>).'
          ],
          bullets: [
            'Додаток використовує <code>navigator.storage.persist()</code> (де підтримується браузером) та стандарти ізоляції WebKit Storage для захисту локальних даних від автоматичного витіснення.',
            'Угоди з рівнем захисту <code>L1</code> маскуються в оперативній пам’яті та відкриваються лише після введення локального PIN-коду (4–8 цифр, хешування <code>PBKDF2-SHA256</code> із сумісністю попередніх угод) і автоблокуванням при згортанні чи бездії.'
          ]
        },
        {
          heading: '3. Google OAuth 2.0, мінімальні дозволи (drive.file) та Limited Use',
          paragraphs: [
            'Опціональна авторизація через Google призначена виключно для синхронізації вашої бази даних із вашим особистим Google Диском. Додаток запитує виключно нечутливий дозвіл <code>https://www.googleapis.com/auth/drive.file</code> та базову e-mail адресу профілю.'
          ],
          bullets: [
            'Сфера <code>drive.file</code> надає доступ лише до файлів, створених самим додатком у вашій приватній папці <code>Project_Atlas_DB</code> (або тестовій <code>Project_Atlas_DB_DEV</code>): <code>atlas_database.json</code>, <code>atlas_deltas.json</code>, <code>atlas_archive.json</code> та резервних копій.',
            'Додаток НЕ запитує та НЕ має доступу до жодних інших файлів на вашому Google Drive чи до Google Calendar (<code>calendar.events</code>).',
            'Відповідність Google API Services User Data Policy (Limited Use): дані з Google API використовуються виключно для роботи синхронізації користувача, ніколи не продаються, не передаються рекламодавцям і не застосовуються для навчання ШІ/ML моделей.'
          ]
        },
        {
          heading: '4. Zero-Knowledge шифрування ATLAS_E2EE_V1 vs режим без PIN-коду',
          paragraphs: [
            'Ми дотримуємося повної технічної чесності щодо того, як саме захищаються ваші дані залежно від обраних налаштувань безпеки:'
          ],
          bullets: [
            'Режим із E2EE (<code>ATLAS_E2EE_V1</code>): коли ви встановлюєте PIN-код сховища (≥ 6 символів або парольну фразу для нових сховищ; існуючі 4–5-значні бази зберігають сумісність) і фразу відновлення з 12 слів <code>BIP-39</code>, усі дані шифруються на вашому пристрої за стандартом <code>AES-GCM-256</code> (ключ через <code>PBKDF2-SHA256</code>, 150 000 ітерацій) перед відправкою в хмару. Google Drive отримує лише нечитабельний шифротекст.',
            'Режим без E2EE PIN: якщо ви не встановлюєте PIN-код шифрування, файли у вашій приватній папці <code>Project_Atlas_DB</code> на Google Drive зберігаються у стандартному відкритому форматі <code>JSON</code> (захищеному шифруванням каналу <code>HTTPS</code> та безпекою вашого акаунта Google). Локальна обфускація <code>ATLAS_E2EE_LOCAL_V1</code> використовується виключно на вашому пристрої для аварійного експорту та технічно заблокована від завантаження на Google Drive.'
          ]
        },
        {
          heading: '5. Ваші права (GDPR / DSGVO), зберігання та повне видалення даних',
          paragraphs: [
            'Оскільки розробник не володіє вашим сховищем, дані зберігаються стільки, скільки ви самі вирішите тримати їх на своєму пристрої або Google Диску. Ви зберігаєте повне право на доступ, перенесення (експорт <code>.json</code>, <code>.csv</code>, <code>.md</code>, <code>.ics</code>) та видалення (GDPR / DSGVO).'
          ],
          bullets: [
            'Локальне видалення: очистіть дані сайту (IndexedDB / Local Storage) у налаштуваннях браузера.',
            'Хмарне видалення: видаліть папку <code>Project_Atlas_DB</code> (або <code>Project_Atlas_DB_DEV</code>) у вашому Google Drive та очистьте кошик.',
            'Відкликання доступу OAuth: скасуйте дозвіл для «Створення Атланту / Project Atlas» у налаштуваннях безпеки вашого Google-акаунта (<code>myaccount.google.com/permissions</code>).'
          ]
        }
      ]
    },
    EN: {
      htmlLang: 'en',
      pageTitle: 'Privacy Policy · Project Atlas (Створення Атланту)',
      brand: 'Project Atlas · Створення Атланту',
      openApp: 'Open App',
      kicker: 'Project Atlas (Створення Атланту) · v3.10 · Last updated: December 13, 2026',
      title: 'Privacy Policy',
      lead:
        'Project Atlas («Створення Атланту») is an offline-first Progressive Web App for personal discipline and self-commitment tracking. All processing happens locally on your device with zero developer backend servers, ads, or third-party tracking.',
      metaApp: 'Application Name (OAuth)',
      metaUrl: 'Canonical App URL',
      metaScope: 'Minimum Google OAuth Scope',
      metaContact: 'Privacy & Support Contact',
      footer: 'Project Atlas (Створення Атланту) · v3.10 · AtlasOfflineDB v9',
      sections: [
        {
          heading: '1. Zero Server Tracking & Client-Side Automation',
          paragraphs: [
            '<code>Project Atlas</code> (<code>Створення Атланту</code>) operates no central application database servers and never transmits your records to the developer or third parties. There are zero analytics SDKs, ad trackers, telemetry pixels, or profiling cookies.'
          ],
          bullets: [
            'Local reminders and periodic day audits execute directly inside your browser without server Web Push infrastructure.',
            'Calendar reminders are exported strictly client-side as <code>.ics</code> files or Google Calendar links without ever requesting the <code>calendar.events</code> OAuth scope.'
          ]
        },
        {
          heading: '2. Local AtlasOfflineDB v9 Storage & L1 Memory Masking',
          paragraphs: [
            'All agreements, verification logs, journal reflections, wizard drafts (<code>app_kv</code>), cryptographic integrity chains, and Insight bookmarks (<code>insight_bookmarks</code>) are stored directly on your device inside IndexedDB <code>AtlasOfflineDB v9</code> (<code>Dexie.js v4</code>).'
          ],
          bullets: [
            'The app calls <code>navigator.storage.persist()</code> where supported and honors WebKit Storage isolation to protect local records against automatic eviction.',
            'Sensitive <code>L1</code> agreements are masked in memory and only unmasked after entering your local 4–8-digit PIN (protected with <code>PBKDF2-SHA256</code> and full compatibility for earlier agreements), automatically re-locking on tab switch, minimize, or inactivity.'
          ]
        },
        {
          heading: '3. Google OAuth 2.0, Minimum Scopes (drive.file) & Limited Use',
          paragraphs: [
            'Optional Google Sign-In is used exclusively to synchronize your own vault files with your personal Google Drive. The app requests strictly the non-sensitive <code>https://www.googleapis.com/auth/drive.file</code> scope and basic account profile email.'
          ],
          bullets: [
            'The <code>drive.file</code> scope grants access only to files created by Project Atlas inside your dedicated <code>Project_Atlas_DB</code> (or test <code>Project_Atlas_DB_DEV</code>) folder: <code>atlas_database.json</code>, <code>atlas_deltas.json</code>, <code>atlas_archive.json</code>, and optional encrypted backups.',
            'Project Atlas never requests and cannot access any other files in your Google Drive or your Google Calendar (<code>calendar.events</code>).',
            'Google API Services User Data Policy (Limited Use): Data obtained via Google APIs is used solely to deliver user-facing sync inside your own Google Drive, never sold, never shared with advertisers, and never used to train AI/ML models.'
          ]
        },
        {
          heading: '4. Zero-Knowledge ATLAS_E2EE_V1 vs. Non-PIN Storage Mode',
          paragraphs: [
            'We clearly distinguish how your records are stored depending on whether you enable End-to-End Encryption:'
          ],
          bullets: [
            'With E2EE enabled (<code>ATLAS_E2EE_V1</code>): When you configure a vault PIN (≥ 6 characters or passphrase for new/updated vaults; legacy 4–5-digit vaults remain supported) and 12-word <code>BIP-39</code> recovery phrase, records are encrypted locally with <code>AES-GCM-256</code> (<code>PBKDF2-SHA256</code>, 150,000 iterations) before upload. Google Drive receives only opaque ciphertext.',
            'Without an E2EE PIN: If no vault PIN is set, files synced to your private <code>Project_Atlas_DB</code> folder on Google Drive are stored as standard <code>JSON</code> (protected in transit by <code>HTTPS</code> and by your Google Account access controls). Device-only obfuscation <code>ATLAS_E2EE_LOCAL_V1</code> is restricted strictly to local emergency exports and is technically blocked from uploading to Google Drive.'
          ]
        },
        {
          heading: '5. GDPR / DSGVO Rights, Retention & Complete Erasure',
          paragraphs: [
            'Because the developer holds no copy of your data, retention is controlled exclusively by you. You keep full rights of access, portability (<code>.json</code>, <code>.csv</code>, <code>.md</code>, <code>.ics</code> exports), and permanent erasure under GDPR / DSGVO.'
          ],
          bullets: [
            'Local erasure: Clear browser site storage (IndexedDB and Local Storage) for this origin.',
            'Cloud erasure: Delete the <code>Project_Atlas_DB</code> (or <code>Project_Atlas_DB_DEV</code>) folder from your Google Drive and empty Trash.',
            'Revoke OAuth permission: Remove Project Atlas («Створення Атланту») anytime in your Google Account permissions (<code>myaccount.google.com/permissions</code>).'
          ]
        }
      ]
    },
    DE: {
      htmlLang: 'de',
      pageTitle: 'Datenschutzerklärung · Project Atlas (Створення Атланту)',
      brand: 'Project Atlas · Створення Атланту',
      openApp: 'App öffnen',
      kicker: 'Project Atlas (Створення Атланту) · v3.10 · Stand: 13. Dezember 2026',
      title: 'Datenschutzerklärung',
      lead:
        'Project Atlas («Створення Атланту») ist eine Offline-First-PWA für persönliche Disziplin und Selbstverpflichtungen. Sämtliche Verarbeitung findet lokal auf Ihrem Gerät statt – ohne eigene Server, Werbung oder Drittanbieter-Tracking.',
      metaApp: 'Offizieller App-Name (OAuth)',
      metaUrl: 'Kanonische App-Adresse',
      metaScope: 'Minimaler Google-OAuth-Scope',
      metaContact: 'Datenschutz- & Support-Kontakt',
      footer: 'Project Atlas (Створення Атланту) · v3.10 · AtlasOfflineDB v9',
      sections: [
        {
          heading: '1. Null Server-Tracking & lokale Automatisierung',
          paragraphs: [
            '<code>Project Atlas</code> (<code>Створення Атланту</code>) betreibt keine zentralen Anwendungsserver und überträgt Ihre Daten niemals an Entwickler oder Dritte. Es gibt keine Analyse-SDKs, Werbetracker, Pixel oder Tracking-Cookies.'
          ],
          bullets: [
            'Lokale Erinnerungen und Hintergrundprüfungen laufen direkt im Browser ohne serverseitige Web-Push-Infrastruktur.',
            'Kalendererinnerungen werden lokal als <code>.ics</code>-Datei oder Kalender-Link erzeugt, ohne jemals die OAuth-Berechtigung <code>calendar.events</code> anzufordern.'
          ]
        },
        {
          heading: '2. Lokaler Speicher AtlasOfflineDB v9 & L1-Maskierung',
          paragraphs: [
            'Alle Verträge, Ausführungsprotokolle, Tagebucheinträge, Assistenten-Entwürfe (<code>app_kv</code>), Integritätsketten und Lesezeichen der Erkenntnis-Bibliothek (<code>insight_bookmarks</code>) liegen lokal auf Ihrem Gerät in der IndexedDB <code>AtlasOfflineDB v9</code> (<code>Dexie.js v4</code>).'
          ],
          bullets: [
            'Die App fordert <code>navigator.storage.persist()</code> an (sofern unterstützt) und beachtet WebKit-Storage-Isolation zum Schutz vor automatischer Speicherbereinigung.',
            'Sensible <code>L1</code>-Verträge bleiben im Arbeitsspeicher maskiert und werden nur über eine lokale 4–8-stellige PIN entsperrt (<code>PBKDF2-SHA256</code> mit vollständiger Kompatibilität älterer Verträge; automatische Sperre bei Tab-Wechsel, Minimieren oder Inaktivität).'
          ]
        },
        {
          heading: '3. Google OAuth 2.0, minimale Scopes (drive.file) & Limited Use',
          paragraphs: [
            'Die optionale Google-Anmeldung dient ausschließlich der Synchronisation mit Ihrem persönlichen Google Drive. Angefordert werden lediglich der nicht-sensitive Scope <code>https://www.googleapis.com/auth/drive.file</code> sowie die grundlegende Profil-E-Mail-Adresse.'
          ],
          bullets: [
            'Der Scope <code>drive.file</code> beschränkt den Zugriff strikt auf von Project Atlas selbst erstellte Dateien in Ihrem Ordner <code>Project_Atlas_DB</code> (bzw. <code>Project_Atlas_DB_DEV</code>): <code>atlas_database.json</code>, <code>atlas_deltas.json</code>, <code>atlas_archive.json</code> und optionale verschlüsselte Backups.',
            'Es besteht keinerlei Zugriff auf sonstige Google-Drive-Dateien oder Google Kalender (<code>calendar.events</code>).',
            'Google API Services User Data Policy (Limited Use): Daten aus Google-APIs dienen ausschließlich der Nutzer-Synchronisation in Ihrem eigenen Drive, werden niemals verkauft, nicht für Werbung genutzt und nicht für KI/ML-Training verwendet.'
          ]
        },
        {
          heading: '4. Zero-Knowledge-Verschlüsselung ATLAS_E2EE_V1 vs. Modus ohne PIN',
          paragraphs: [
            'Wir legen offen dar, wie Ihre Daten je nach gewählter Sicherheitsstufe geschützt werden:'
          ],
          bullets: [
            'Mit aktivem E2EE (<code>ATLAS_E2EE_V1</code>): Bei eingerichteter Tresor-PIN (≥ 6 Zeichen oder Passphrase für neue/aktualisierte Tresore; bestehende 4–5-stellige Tresore bleiben kompatibel) und 12 <code>BIP-39</code>-Wörtern werden Daten vor dem Upload lokal per <code>AES-GCM-256</code> (<code>PBKDF2-SHA256</code>, 150.000 Iterationen) verschlüsselt. Google Drive speichert ausschließlich unlesbaren Geheimtext.',
            'Ohne E2EE-PIN: Ist keine Verschlüsselungs-PIN gesetzt, liegen Dateien in Ihrem privaten Ordner <code>Project_Atlas_DB</code> auf Google Drive als Standard-<code>JSON</code> (geschützt durch <code>HTTPS</code>-Transportverschlüsselung und die Sicherheit Ihres Google-Kontos). Die reine Geräte-Obfuskation <code>ATLAS_E2EE_LOCAL_V1</code> gilt nur für lokale Notfallexporte und ist technisch vom Drive-Upload ausgeschlossen.'
          ]
        },
        {
          heading: '5. DSGVO-/GDPR-Rechte, Speicherdauer & vollständige Löschung',
          paragraphs: [
            'Da der Entwickler keine Kopie Ihrer Daten speichert, bestimmen allein Sie über die Speicherdauer. Sie behalten sämtliche Rechte auf Auskunft, Datenübertragbarkeit (Export als <code>.json</code>, <code>.csv</code>, <code>.md</code>, <code>.ics</code>) und Löschung gemäß DSGVO / GDPR.'
          ],
          bullets: [
            'Lokale Löschung: Löschen Sie die Website-Daten (IndexedDB & Local Storage) in Ihren Browsereinstellungen.',
            'Cloud-Löschung: Entfernen Sie den Ordner <code>Project_Atlas_DB</code> (bzw. <code>Project_Atlas_DB_DEV</code>) aus Ihrem Google Drive samt Papierkorb.',
            'OAuth-Widerruf: Entziehen Sie Project Atlas («Створення Атланту») jederzeit den Zugriff unter <code>myaccount.google.com/permissions</code>.'
          ]
        }
      ]
    }
  };

  function normalizeLang(raw) {
    var val = String(raw || '').trim().toUpperCase();
    if (val === 'EN' || val.indexOf('EN') === 0) return 'EN';
    if (val === 'DE' || val.indexOf('DE') === 0) return 'DE';
    return 'UK';
  }

  function detectInitialLang() {
    try {
      var params = new URLSearchParams(window.location.search || '');
      if (params.has('lang')) {
        return normalizeLang(params.get('lang'));
      }
      var stored = window.localStorage && window.localStorage.getItem('atlas_lang');
      if (stored) {
        return normalizeLang(stored);
      }
    } catch (e) {}
    return 'UK';
  }

  function appendFormattedInlineCode(parent, rawText) {
    var text = String(rawText || '');
    var regex = /<code>([\s\S]*?)<\/code>/g;
    var lastIndex = 0;
    var match;
    while ((match = regex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        parent.appendChild(document.createTextNode(text.slice(lastIndex, match.index)));
      }
      var codeEl = document.createElement('code');
      codeEl.textContent = match[1];
      parent.appendChild(codeEl);
      lastIndex = regex.lastIndex;
    }
    if (lastIndex < text.length) {
      parent.appendChild(document.createTextNode(text.slice(lastIndex)));
    }
  }

  function render(langCode) {
    var lang = CONTENT[langCode] ? langCode : 'UK';
    var copy = CONTENT[lang];

    document.documentElement.lang = copy.htmlLang;
    document.title = copy.pageTitle;
    document.getElementById('brand-link').textContent = copy.brand;
    document.getElementById('open-app-link').textContent = copy.openApp;
    document.getElementById('doc-kicker').textContent = copy.kicker;
    document.getElementById('doc-title').textContent = copy.title;
    document.getElementById('doc-lead').textContent = copy.lead;
    document.getElementById('meta-app-label').textContent = copy.metaApp;
    document.getElementById('meta-url-label').textContent = copy.metaUrl;
    document.getElementById('meta-scope-label').textContent = copy.metaScope;
    document.getElementById('meta-contact-label').textContent = copy.metaContact;
    document.getElementById('footer-copy').textContent = copy.footer;

    var container = document.getElementById('policy-sections');
    while (container.firstChild) {
      container.removeChild(container.firstChild);
    }

    copy.sections.forEach(function (sec) {
      var sectionEl = document.createElement('section');
      sectionEl.className = 'clause';

      var h2 = document.createElement('h2');
      h2.textContent = sec.heading;
      sectionEl.appendChild(h2);

      sec.paragraphs.forEach(function (pText) {
        var p = document.createElement('p');
        appendFormattedInlineCode(p, pText);
        sectionEl.appendChild(p);
      });

      if (sec.bullets && sec.bullets.length) {
        var ul = document.createElement('ul');
        sec.bullets.forEach(function (itemText) {
          var li = document.createElement('li');
          appendFormattedInlineCode(li, itemText);
          ul.appendChild(li);
        });
        sectionEl.appendChild(ul);
      }

      container.appendChild(sectionEl);
    });

    var buttons = document.querySelectorAll('.lang-btn');
    buttons.forEach(function (btn) {
      var active = btn.getAttribute('data-lang') === lang;
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  var buttons = document.querySelectorAll('.lang-btn');
  buttons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var nextLang = btn.getAttribute('data-lang') || 'UK';
      render(nextLang);
    });
  });

  render(detectInitialLang());
})();
