# Guest Management System

A mobile-based visitor management application designed to make residential community entry more organized and secure. Security guards can manage visitor registrations and monitor their status, while residents can review visitor requests and approve or reject them.

## Features
### Security Guard
- Guard account registration and login.
- Role-based access to the guard module.
- Dashboard showing visitor statistics and current visitor entries.
- QR code for opening the visitor registration flow.
- View visitor details, photographs, and approval status.
- Track pending, approved, and rejected visitor requests.
- View visitor history.

### Resident
- Resident account registration and login.
- Resident dashboard with flat information and visitor statistics.
- Receive and review visitor requests.
- View visitor information and the submitted photograph.
- Approve or reject visitor requests.
- Review completed visitor history.

### Visitor
- Open the registration flow using the QR code provided by the security guard.
- Submit visitor and visit details.
- Add a photograph using the camera or gallery option.
- Submit the request for resident approval.

## Technology Stack

- **React Native** – mobile application UI.
- **Expo** – development and application tooling.
- **JavaScript** – application logic.
- **Firebase Authentication** – user authentication.
- **Cloud Firestore** – application data storage.
- **QR Code** – visitor registration entry point.

The visitor registration page is accessed through the QR code. Update this description if your deployed registration URL or hosting arrangement changes.

## Getting Started

### Prerequisites

- Node.js (LTS recommended).
- npm.
- Expo Go on an Android/iOS device, or an Android emulator.
- A Firebase project with Authentication and Cloud Firestore enabled.

### 1. Clone the repository

```bash
git clone https://github.com/Nikita-kothiwala/GuestManagementSystem.git

cd GuestManagementSystem
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure Firebase

1. Create or open your project in the [Firebase Console](https://console.firebase.google.com/).
2. Enable the authentication sign-in method used by the application.
3. Create a Cloud Firestore database.
4. Open `src/firebase/config.js`.
5. Add your own Firebase project configuration using the structure expected by that file.

**Important:** Never commit private credentials, service-account JSON files, or other secrets. Configure Firebase security rules before using the application with real users or data. Do not use open test-mode Firestore rules in production.

### 4. Start the application

Start the Expo development server:

```bash
npx expo start
```

To run the web version (if supported by the project's installed dependencies):

```bash
npx expo start --web
```

Then scan the Expo QR code with Expo Go, or launch an available emulator from the Expo terminal.

## Project Structure

The main source folders include:

```text
GuestManagementSystem/
├── src/
│   ├── data/
│   │   └── visitors.js
│   ├── firebase/
│   │   └── config.js
│   └── screens/
│       ├── GuardSignupScreen.js
│       ├── ResidentSignupScreen.js
│       └── ...
├── readme-assets/
│   ├── demo/
│   │   └── guest-management-demo.mp4
│   └── screenshots/
├── App.js
├── package.json
└── README.md
```

Below is an overview of the main project directories and files.

## Application Workflow

1. A security guard or resident creates an account and signs in using the appropriate role.
2. The guard displays the visitor-registration QR code.
3. A visitor scans the QR code and submits their details and photograph.
4. The request becomes visible to the concerned resident.
5. The resident reviews the request and approves or rejects it.
6. The guard can view the updated status and visitor history.

> **Demo:** [▶ Watch the application walkthrough](readme-assets/demo/guest-management-demo.mp4)


## Screenshots

### App launch and onboarding

| Splash Screen | Security Guard Onboarding | Resident Onboarding |
|---|---|---|
| ![Splash screen](readme-assets/screenshots/splash-screen.webp) | ![Guard onboarding](readme-assets/screenshots/guard-onboarding.webp) | ![Resident onboarding](readme-assets/screenshots/resident-onboarding.webp) |

### Authentication and registration

| Guard Login | Guard Signup | Registration Success |
|---|---|---|
| ![Guard login](readme-assets/screenshots/guard-login.webp) | ![Guard signup](readme-assets/screenshots/guard-signup.webp) | ![Guard registration success](readme-assets/screenshots/guard-registration-success.webp) |

### Security guard module

| Guard Dashboard with QR Code | Visitor Registration Form | Pending Visitors |
|---|---|---|
| ![Guard dashboard QR](readme-assets/screenshots/guard-dashboard-qr.webp) | ![Visitor registration](readme-assets/screenshots/visitor-registration-form.webp) | ![Pending visitors](readme-assets/screenshots/guard-dashboard-pending-visitors.webp) |

### Resident module

| Resident Requests | Visitor Approval | Empty Requests |
|---|---|---|
| ![Resident requests](readme-assets/screenshots/resident-dashboard-requests.webp) | ![Visitor approval](readme-assets/screenshots/resident-visitor-approval.webp) | ![No pending requests](readme-assets/screenshots/resident-empty-requests.webp) |

### Visitor history and status

| Resident Visitor History | Guard Dashboard - Approved |
|---|---|
| ![Resident history](readme-assets/screenshots/resident-visitor-history.webp) | ![Guard approved dashboard](readme-assets/screenshots/guard-dashboard-approved.webp) |


## Author

**Nikita Kothiwala**


- GitHub: [Nikita Kothiwala](https://github.com/Nikita-kothiwala)
