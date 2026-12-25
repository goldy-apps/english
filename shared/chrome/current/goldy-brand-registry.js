/* GA-BRAND: canonical bilingual identities; never route by display name. */
(()=>{'use strict';const config={
  "revision": "20261225-1328",
  "apps": {
    "english": {
      "id": "english",
      "brand": {
        "zh": "金耀AI英语",
        "en": "Goldy AI English"
      },
      "desktop": {
        "zh": "金耀AI英语",
        "en": "Goldy English"
      },
      "languageKey": "goldy.english.interface-language",
      "home": "/english/",
      "manifest": {
        "zh": "/english/goldy-icons-f065b48025-zh.webmanifest",
        "en": "/english/goldy-icons-f065b48025.webmanifest"
      },
      "notificationIcon": "/english/goldy-icon-f065b48025-192.png",
      "wakeEnabled": true
    },
    "ledger": {
      "id": "ledger",
      "brand": {
        "zh": "金耀AI记账本",
        "en": "Goldy AI Ledger"
      },
      "desktop": {
        "zh": "金耀AI记账本",
        "en": "Goldy Ledger"
      },
      "languageKey": "goldy.ledger.interface-language",
      "home": "/ledger/",
      "manifest": {
        "zh": "/ledger/goldy-icons-e0558dd204-zh.webmanifest",
        "en": "/ledger/goldy-icons-e0558dd204.webmanifest"
      },
      "notificationIcon": "/ledger/goldy-icon-e0558dd204-192.png",
      "wakeEnabled": false
    },
    "drive": {
      "id": "drive",
      "brand": {
        "zh": "金耀AI云盘",
        "en": "Goldy AI Drive"
      },
      "desktop": {
        "zh": "金耀AI云盘",
        "en": "Goldy Drive"
      },
      "languageKey": "goldy.drive.interface-language",
      "home": "/drive/",
      "manifest": {
        "zh": "/drive/manifest.webmanifest",
        "en": "/drive/manifest-en.webmanifest"
      },
      "notificationIcon": "/drive/goldy-album-icon-27592f8be8-192.png",
      "wakeEnabled": false
    },
    "destiny": {
      "id": "destiny",
      "brand": {
        "zh": "Goldy AI命理",
        "en": "Goldy AI Destiny"
      },
      "desktop": {
        "zh": "Goldy AI命理",
        "en": "Goldy AI Destiny"
      },
      "languageKey": "goldy.destiny.interface-language",
      "home": "/destiny/",
      "manifest": {
        "zh": "/destiny/goldy-icons-101716705d-zh.webmanifest",
        "en": "/destiny/goldy-icons-101716705d.webmanifest"
      },
      "notificationIcon": "/destiny/destiny-brand-20261217-0756-192.png",
      "wakeEnabled": false
    },
    "period": {
      "id": "period",
      "brand": {
        "zh": "金耀AI生理期",
        "en": "Goldy AI Period"
      },
      "desktop": {
        "zh": "金耀AI生理期",
        "en": "Goldy Period"
      },
      "languageKey": "goldy.period.ui",
      "home": "/period/",
      "manifest": {
        "zh": "/period/manifest-zh.webmanifest",
        "en": "/period/manifest.webmanifest"
      },
      "notificationIcon": "/period/app-icon.jpg",
      "wakeEnabled": false
    },
    "marketing": {
      "id": "marketing",
      "brand": {
        "zh": "金耀AI营销",
        "en": "Goldy AI Marketing"
      },
      "desktop": {
        "zh": "金耀AI营销",
        "en": "Goldy Marketing"
      },
      "languageKey": "goldy.marketing.ui",
      "home": "/marketing/",
      "manifest": {
        "zh": "/marketing/manifest-zh.webmanifest",
        "en": "/marketing/manifest.webmanifest"
      },
      "notificationIcon": "/marketing/app-icon.jpg",
      "wakeEnabled": false
    },
    "memory": {
      "id": "memory",
      "brand": {
        "zh": "AI记忆",
        "en": "Goldy AI Memory"
      },
      "desktop": {
        "zh": "AI记忆",
        "en": "Goldy AI Memory"
      },
      "languageKey": "goldy.notepad.lang",
      "home": "/memory/",
      "manifest": {
        "zh": "/memory/manifest-zh.webmanifest",
        "en": "/memory/manifest.webmanifest"
      },
      "notificationIcon": "/memory/icons/memory-winged-192.png",
      "wakeEnabled": true
    },
    "world": {
      "id": "world",
      "brand": {
        "zh": "金耀AI世界",
        "en": "Goldy AI World"
      },
      "desktop": {
        "zh": "金耀AI世界",
        "en": "Goldy World"
      },
      "languageKey": "goldy.world.interface-language",
      "home": "/world/",
      "manifest": {
        "zh": "/world/manifest-zh.webmanifest",
        "en": "/world/manifest-en.webmanifest"
      },
      "notificationIcon": "/world/icon-192.png",
      "wakeEnabled": false
    },
    "mail": {
      "id": "mail",
      "brand": {
        "zh": "GoldyAi 邮箱",
        "en": "GoldyAi Mail"
      },
      "desktop": {
        "zh": "GoldyAi 邮箱",
        "en": "GoldyAi Mail"
      },
      "languageKey": "goldy.mail.interface-language",
      "home": "/mail/",
      "manifest": {
        "zh": "/mail/manifest.webmanifest",
        "en": "/mail/manifest-en.webmanifest"
      },
      "notificationIcon": "/mail/goldy-mail-icon-192.png",
      "wakeEnabled": false
    },
    "website": {
      "id": "website",
      "brand": {
        "zh": "金耀系列应用",
        "en": "Goldy Apps"
      },
      "desktop": {
        "zh": "金耀系列应用",
        "en": "Goldy Apps"
      },
      "languageKey": "goldy.website.interface-language",
      "home": "/",
      "manifest": {
        "zh": "/website-install-zh.webmanifest",
        "en": "/website-install.webmanifest"
      },
      "notificationIcon": "/goldy-website-install-192.png",
      "wakeEnabled": false
    },
    "angel": {
      "id": "angel",
      "brand": {
        "zh": "金耀 AI 天使",
        "en": "Goldy AI Angel"
      },
      "desktop": {
        "zh": "金耀AI天使",
        "en": "Goldy Angel"
      },
      "languageKey": "goldy.angel.interface-language",
      "home": "/angel/",
      "manifest": {
        "zh": "/angel/manifest-zh.webmanifest",
        "en": "/angel/manifest-en.webmanifest"
      },
      "notificationIcon": "/angel/angel-icon-192.png",
      "wakeEnabled": false
    },
    "resume": {
      "id": "resume",
      "brand": {
        "zh": "金耀AI简历",
        "en": "Goldy AI Resume"
      },
      "desktop": {
        "zh": "金耀AI简历",
        "en": "Goldy Resume"
      },
      "languageKey": "goldy.resume.interface-language",
      "home": "/resume/",
      "manifest": {
        "zh": "/resume/manifest-zh.webmanifest",
        "en": "/resume/manifest-en.webmanifest"
      },
      "notificationIcon": "/resume/resume-icon-192.png",
      "wakeEnabled": false
    }
  }
};
for(const a of Object.values(config.apps)){Object.freeze(a.brand);Object.freeze(a.desktop);Object.freeze(a.manifest);Object.freeze(a)}Object.freeze(config.apps);Object.freeze(config);if(typeof module==='object'&&module.exports)module.exports=config;else globalThis.GoldyBrandRegistry=config;})();

