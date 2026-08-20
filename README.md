<div align="center">

# 🎓 Amrita Attendance Intelligence

**Smart attendance intelligence calculator & visualizer for Amrita Bengaluru students.**

![Manifest V3](https://img.shields.io/badge/Manifest-V3-brightgreen?style=for-the-badge&logo=googlechrome)
![Supported Browsers](https://img.shields.io/badge/Browsers-Chrome%20%7C%20Edge%20%7C%20Brave-blue?style=for-the-badge)
![License](https://img.shields.io/badge/License-MIT-purple?style=for-the-badge)

</div>

---

## 🌟 Preview & User Interface

### 🟢 Injected Attendance Bars
Slim, liquid-glass single-row bars injected automatically below each course row on your attendance page:

![Injected Attendance Bars](assets/img1.png)

---

### 📊 Expanded Details & What-If Scenarios
Click **DETAILS** to view target summaries, what-if attendance projections, and exact class breakdown:

![Expanded Details View](assets/image.png)

---

## ✨ Features

- 🍏 **Apple Liquid Glass Design**: Frosted crimson background (`#BF0C4F`) with smooth liquid pill contours, high-contrast white Inter typography, and subtle glass glows.
- 🎯 **Target Selector Dropdown**: Instantly check how many classes you can miss (or need to attend) to stay above **75%**, **80%**, **85%**, or **90%**.
- 📖 **Bracketed Course Display**: Course names automatically formatted in liquid brackets right after your attendance target message.
- 🔗 **Direct GitHub Credit**: Quick link `visit my github` built into every bar.
- 🧮 **Formula Auto-Detection**: Automatically detects whether the portal counts Duty Leave (`(P+DL)/T` vs `P/T`).
- 🔮 **What-If Analysis**: Expand details to see exact percentage changes if you miss or attend future classes.
- ⚡ **SPA & Term Switch Support**: Smoothly handles dynamic React loading and term switches without breaking.
- 🔒 **Privacy First**: All calculations run 100% locally in your browser. Nothing is uploaded anywhere.

---

## 📁 Repository Structure

```
Bunkcount/
├── manifest.json                  # Manifest V3 extension configuration
├── Install_Extension.bat          # 1-Click setup script for Windows
├── README.md                      # Documentation & screenshots
├── assets/
│   ├── icon.png                   # Extension icon (128x128)
│   ├── image.png                  # Screenshot - Expanded details view
│   └── img1.png                   # Screenshot - Compact single-row bars
├── src/
│   ├── rules/amritaRules.js       # Official B.Tech 2023 R.12.1 rules
│   ├── calculator/attendanceEngine.js # Pure math engine & formula detection
│   ├── content/
│   │   ├── domParser.js           # Header-based DOM table parser
│   │   ├── pageInjector.js        # Liquid glass HTML builder & injector
│   │   ├── styles.css             # Apple Liquid Glass CSS design system
│   │   └── index.js               # MutationObserver & SPA orchestrator
│   └── timetable/timetableClient.js # Timetable client & cache
├── popup/
│   ├── popup.html                 # Extension popup window
│   └── popup.js                   # Popup launcher
└── options/
    ├── options.html               # Custom thresholds settings page
    └── options.js                 # Chrome sync storage handler
```

---

## 🚀 Quick Installation

### Option 1: 1-Click Setup (Windows)
1. Download or clone this repository.
2. Double-click **`Install_Extension.bat`**.
3. Chrome will open to `chrome://extensions` and the folder will pop up.
4. Turn **ON** `Developer mode` (top-right corner toggle).
5. Drag and drop the `Bunkcount` folder into Chrome!

### Option 2: Manual Installation (Chrome / Edge / Brave)
1. Clone or download this repository.
2. Open your browser and navigate to:
   - **Google Chrome**: `chrome://extensions`
   - **Microsoft Edge**: `edge://extensions`
   - **Brave Browser**: `brave://extensions`
3. Enable **Developer mode** (top-right toggle switch).
4. Click **Load unpacked** (top-left button).
5. Select the `Bunkcount` directory.
6. Open your attendance report on [students.amrita.edu/client/class-attendance](https://students.amrita.edu/client/class-attendance).

---

## 🛠 Built With

- **HTML5 & Vanilla JavaScript (ES6)**
- **CSS3 / Apple Liquid Glass System** (`backdrop-filter`, HSL, smooth keyframes)
- **Chrome Extension API Manifest V3**

---

## 👨‍💻 Author & Credits

Created with ❤️ by **Chiru**  
🔗 GitHub Profile: [https://github.com/chiru1122006/](https://github.com/chiru1122006/)
