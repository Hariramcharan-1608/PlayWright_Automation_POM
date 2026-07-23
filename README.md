# 🎭 Playwright E2E Automation Framework

An enterprise-grade test automation framework built with **TypeScript** and the **Page Object Model** pattern, demonstrating comprehensive test engineering skills across functional, visual, performance, accessibility, and security testing.

![Playwright](https://img.shields.io/badge/Playwright-1.61-45ba4b?logo=playwright&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.5-3178C6?logo=typescript&logoColor=white)
![CI](https://img.shields.io/badge/CI-GitHub%20Actions-2088FF?logo=githubactions&logoColor=white)
![Tests](https://img.shields.io/badge/Tests-149-success)
![Cross--Browser](https://img.shields.io/badge/Browsers-5-orange)

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        Test Spec Layer                           │
│  E2E │ Data-Driven │ Visual │ Mobile │ API Mock │ Security │ A11y│
├─────────────────────────────────────────────────────────────────┤
│                     Page Object Layer                            │
│  LoginPage │ ProductsPage │ CartPage │ CheckoutPage │ Sidebar   │
├─────────────────────────────────────────────────────────────────┤
│                     Utilities Layer                              │
│          Test Data Generators │ Dynamic Checkout Info            │
├─────────────────────────────────────────────────────────────────┤
│                     Config & CI Layer                            │
│     playwright.config.ts │ GitHub Actions │ Multi-Browser Matrix │
└─────────────────────────────────────────────────────────────────┘
```

## 📋 Test Coverage — 149 Tests

| Suite | File | Tests | Description |
|-------|------|:-----:|-------------|
| **E2E Flows** | `saucedemo-e2e.spec.ts` | 7 | Full purchase, cart ops, login, sorting, checkout |
| **Data-Driven** | `saucedemo-data-driven.spec.ts` | 13 | Parameterized login, purchase, sort validation |
| **Product Detail** | `saucedemo-product-detail.spec.ts` | 6 | Detail page info, cart from detail, navigation |
| **Products Extended** | `saucedemo-products-extended.spec.ts` | 12 | Display validation, button states, footer |
| **Cart Extended** | `saucedemo-cart-extended.spec.ts` | 7 | Persistence, empty cart, quantity, ordering |
| **Checkout Extended** | `saucedemo-checkout-extended.spec.ts` | 18 | Form validation, totals, tax, cancel flows |
| **Sidebar Menu** | `saucedemo-sidebar.spec.ts` | 5 | Navigation, logout, reset state |
| **Logout/Session** | `saucedemo-logout.spec.ts` | 4 | Session invalidation, back button, URL access |
| **Login Extended** | `saucedemo-login-extended.spec.ts` | 10 | Special users, keyboard a11y, Enter submit |
| **Special Users** | `saucedemo-special-users.spec.ts` | 8 | problem_user, error_user, perf_glitch_user |
| **API Mocking** | `saucedemo-api-mock.spec.ts` | 8 | Route interception, mocking, throttling |
| **Network Extended** | `saucedemo-network-extended.spec.ts` | 5 | 404, timeout, offline mode, resource types |
| **Visual Regression** | `saucedemo-visual.spec.ts` | 4 | Page screenshots, component screenshots |
| **Visual Extended** | `saucedemo-visual-extended.spec.ts` | 6 | Checkout visuals, special user comparison |
| **Mobile** | `saucedemo-mobile.spec.ts` | 4 | Responsive login, products, purchase flow |
| **Mobile Extended** | `saucedemo-mobile-extended.spec.ts` | 6 | Detail page, checkout forms, landscape |
| **Accessibility** | `saucedemo-accessibility.spec.ts` | 11 | ARIA, labels, focus order, keyboard-only flow |
| **Performance** | `saucedemo-performance.spec.ts` | 6 | Load times, timing comparisons, stability |
| **Security** | `saucedemo-security.spec.ts` | 7 | XSS, SQL injection, session, unauthorized access |
| **k6 Performance** | `perf/*.js` | 4 | Load, stress, spike, soak tests |

## 🛠️ Tech Stack

| Tool | Purpose |
|------|---------|
| **Playwright** | Browser automation with auto-wait and built-in assertions |
| **TypeScript** | Type-safe, maintainable test code |
| **Page Object Model** | Scalable, reusable test architecture |
| **GitHub Actions** | CI/CD with parallel cross-browser matrix |
| **k6** | Performance and load testing |

## 🌐 Cross-Browser Matrix

| Browser | Type | Device |
|---------|------|--------|
| Chromium | Desktop | Default viewport |
| Firefox | Desktop | Gecko engine |
| Microsoft Edge | Desktop | Chromium-based |
| Mobile Chrome | Mobile | Pixel 7 emulation |
| Mobile Safari | Mobile | iPhone 14 emulation |

## 📁 Project Structure

```
├── tests/
│   ├── saucedemo-e2e.spec.ts              # Core E2E purchase flows
│   ├── saucedemo-data-driven.spec.ts      # Parameterized tests
│   ├── saucedemo-product-detail.spec.ts   # Product detail page
│   ├── saucedemo-products-extended.spec.ts# Products page validation
│   ├── saucedemo-cart-extended.spec.ts    # Cart scenarios
│   ├── saucedemo-checkout-extended.spec.ts# Checkout validation & overview
│   ├── saucedemo-sidebar.spec.ts          # Sidebar menu navigation
│   ├── saucedemo-logout.spec.ts           # Session management
│   ├── saucedemo-login-extended.spec.ts   # Login edge cases
│   ├── saucedemo-special-users.spec.ts    # Special user behaviors
│   ├── saucedemo-api-mock.spec.ts         # Network interception
│   ├── saucedemo-network-extended.spec.ts # Extended network scenarios
│   ├── saucedemo-visual.spec.ts           # Visual regression
│   ├── saucedemo-visual-extended.spec.ts  # Extended visual tests
│   ├── saucedemo-mobile.spec.ts           # Mobile responsive
│   ├── saucedemo-mobile-extended.spec.ts  # Extended mobile tests
│   ├── saucedemo-accessibility.spec.ts    # Accessibility validation
│   ├── saucedemo-performance.spec.ts      # Performance timing
│   ├── saucedemo-security.spec.ts         # Security edge cases
│   └── utils/
│       ├── pages/                         # Page Object classes
│       │   ├── LoginPage.ts
│       │   ├── ProductsPage.ts
│       │   ├── CartPage.ts
│       │   ├── CheckoutPage.ts
│       │   ├── ProductDetailPage.ts
│       │   └── SidebarMenu.ts
│       └── test-data.ts                   # Dynamic test data generators
├── perf/
│   ├── basic-load.js                      # k6 basic load test
│   ├── load-test.js                       # k6 load test
│   ├── staged-load.js                     # k6 stress test
│   ├── spike-test.js                      # k6 spike test
│   └── soak-test.js                       # k6 soak/endurance test
├── .github/workflows/playwright.yml       # CI pipeline
├── playwright.config.ts                   # Multi-project configuration
└── package.json
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- npm
- k6 (optional, for performance tests)

### Installation

```bash
git clone https://github.com/<your-username>/playwright-automation-framework.git
cd playwright-automation-framework
npm install
npx playwright install
```

### Running Tests

```bash
# Run all tests on Chromium (default)
npm test

# Run in headed mode (watch the browser)
npm run test:headed

# Run on all configured browsers
npm run test:all

# Cross-browser (Chrome + Firefox + Edge)
npm run test:cross-browser

# Mobile devices only
npm run test:mobile

# Debug mode (step through with inspector)
npm run test:debug

# Interactive UI mode
npm run test:ui

# Run specific suite
npx playwright test saucedemo-security
npx playwright test saucedemo-accessibility
npx playwright test saucedemo-special-users

# View HTML report
npm run report
```

### Running Performance Tests

```bash
k6 run perf/basic-load.js      # Basic load test
k6 run perf/staged-load.js     # Stress test
k6 run perf/spike-test.js      # Spike test
k6 run perf/soak-test.js       # Soak/endurance test
```

## 🔑 Key Design Decisions

| Decision | Rationale |
|----------|-----------|
| Role-based selectors (`getByRole`) | Resilient to CSS changes, validates accessibility, Playwright-recommended |
| Dynamic test data generators | Prevents test collisions in parallel execution |
| Navigation assertions in page objects | Single responsibility — page objects know when navigation succeeded |
| Separate login per test | Tests must be independent, no shared state |
| `waitForLoadState` over hard waits | Condition-based, adapts to actual page speed |
| k6 for performance (not Playwright) | Purpose-built for load testing, lower overhead per VU |

## 📊 CI/CD Pipeline

GitHub Actions runs on every push/PR:
- ✅ Parallel cross-browser execution (Chromium, Firefox, Edge)
- ✅ Automatic retries on first failure
- ✅ HTML report + trace artifacts uploaded per browser
- ✅ Fail-fast disabled — all browsers complete independently

## 🧪 Test Data Strategy

| Data Type | Approach |
|-----------|----------|
| Credentials | Static constants (SauceDemo built-in users) |
| Checkout info | Dynamic generators — unique per run |
| Product names | Referenced by exact text from inventory |

### Available Test Users

| User | Purpose |
|------|---------|
| `standard_user` | Happy path flows |
| `locked_out_user` | Login error validation |
| `problem_user` | UI glitch detection |
| `performance_glitch_user` | Timing/delay validation |
| `error_user` | Runtime error handling |
| `visual_user` | Visual regression detection |

## 📈 Skills Demonstrated

- ✅ Page Object Model architecture
- ✅ TypeScript with strict typing
- ✅ Cross-browser & mobile testing
- ✅ Data-driven / parameterized testing
- ✅ Network interception & API mocking
- ✅ Visual regression testing
- ✅ Accessibility (a11y) validation
- ✅ Security testing (XSS, injection, session)
- ✅ Performance measurement & comparison
- ✅ CI/CD pipeline with GitHub Actions
- ✅ Load/stress/spike/soak testing with k6
- ✅ Special user behavior validation

## 📄 License

ISC

---

> **Target Application:** [SauceDemo](https://www.saucedemo.com) — a public demo e-commerce app
