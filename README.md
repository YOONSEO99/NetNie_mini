# 🌐 NetNie_mini
> **Lightweight Collaboration & IP Management Tool for Network Engineers**

NetNie_mini is a specialized web application built for network professionals. It combines essential project management features with a high-precision IP subnet calculator to reduce human error and streamline infrastructure deployment workflows.

---

## ✨ Key Features

### 1. Project & Task Dashboard
- **Status Monitoring:** Track project progress with clear status badges: *In Progress, Pending, Done,* or *Blocked*.
- **Real-time Task Management:** Full CRUD (Create, Read, Update, Delete) functionality for tasks powered by Firebase Firestore.
- **Progress Tracking:** An automated progress bar that calculates the percentage of completed tasks in real-time.

### 2. Advanced IP Tool
- **Subnet Calculator:** Instantly calculates Subnet Mask, Network Address, Broadcast Address, and the range of usable host addresses.
- **Smart Detection:** Automatically identifies whether an IP address is Public or Private.
- **Class-based Logic:** Automatically estimates the CIDR prefix based on IP classes if the input is left empty.

### 3. Secure Authentication & Profile
- **Employee ID Login:** A custom authentication system using Firebase Auth, allowing users to log in with their unique Employee ID.
- **Profile Management:** Secure storage and retrieval of user metadata, including Name, Role, and Position, directly linked to their account.

---

## 🛠 Tech Stack

- **Frontend:** React.js, Vite
- **Styling:** Tailwind CSS
- **Database & Auth:** Firebase (Firestore & Authentication)
- **Routing:** React Router v6
- **Icons:** SVG-based custom icons

---

## 📂 Project Structure

```text
src/
├── components/     # UI components (Modals, Project/Task Cards)
├── firebase/       # Firebase configuration and authentication logic
├── pages/          # Main application views (Dashboard, IP Tool, Profile)
├── utils/          # Subnet calculation and IP utility functions
└── styles/         # Global styles and Tailwind configuration