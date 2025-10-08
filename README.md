# BeachBites Courier App

**Version:** 1.0.0  
**Framework:** React Native (Expo)  
**Author:** Manus AI

---

## 1. Overview

This is the official courier mobile application for the BeachBites food delivery platform. The app is designed specifically for couriers to manage deliveries, track earnings, and navigate to delivery locations.

### Key Features
- **Authentication:** Secure login for courier accounts
- **Order Management:** View available, active, and completed orders
- **Order Details:** Detailed information about each delivery
- **Accept Orders:** Accept available delivery orders
- **Navigation:** Integrated navigation to delivery spots
- **Call Customer:** Direct call functionality to contact customers
- **Complete Delivery:** Mark orders as delivered
- **Earnings Tracking:** View daily, weekly, and monthly earnings
- **Statistics:** Track delivery performance and completion rates
- **Profile Management:** View and manage courier profile

---

## 2. Technology Stack

- **React Native (Expo):** Core framework for cross-platform development
- **React Navigation:** Navigation and routing
- **Axios:** API communication
- **AsyncStorage:** Local data persistence
- **Expo Location:** Geolocation services
- **React Native Maps:** Map integration for navigation

---

## 3. Project Structure

```
beachbites-courier/
├── src/
│   ├── contexts/        # React contexts (AuthContext)
│   ├── navigation/      # Navigation setup
│   ├── screens/         # Application screens
│   │   ├── LoginScreen.js
│   │   ├── OrdersListScreen.js
│   │   ├── OrderDetailsScreen.js
│   │   ├── EarningsScreen.js
│   │   └── ProfileScreen.js
│   └── services/        # API services
├── App.js               # Main application component
└── package.json         # Project dependencies
```

---

## 4. Getting Started

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn
- Expo Go app on your mobile device

### Installation
1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd beachbites-courier
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

### Running the Application
1. **Start the development server:**
   ```bash
   npm start
   ```

2. **Run on your device:**
   - Install the **Expo Go** app from the App Store or Google Play
   - Scan the QR code with your device's camera
   - The app will open in Expo Go

---

## 5. Test Accounts

Use these test courier accounts to login:

| Courier | Phone | Password |
|---------|-------|----------|
| Courier 1 | +79005555555 | courier123 |
| Courier 2 | +79006666666 | courier123 |

---

## 6. Features Guide

### Order Management
- **Available Orders:** View orders ready for pickup
- **Active Orders:** Track ongoing deliveries
- **Completed Orders:** View delivery history

### Order Actions
- **Accept Order:** Take an available delivery
- **Call Customer:** Contact customer directly
- **Navigate:** Open maps for navigation to spot
- **Complete Delivery:** Mark order as delivered

### Earnings
- View earnings for today, this week, and this month
- Track total and completed order counts
- See recent delivery history

---

## 7. API Connection

The app connects to the BeachBites backend API at:
`https://p9hwiqcqdpw9.manus.space/api`

All API endpoints are defined in `src/services/api.js`.

---

## 8. Building for Production

### Android
```bash
npx expo build:android
```

### iOS
```bash
npx expo build:ios
```

**Note:** iOS builds require a macOS machine and Apple Developer account.

---

**Created by Manus AI**
