```
# Prima Library Management System - Documentation

## 1. Project Overview & Architecture

### Overview
The **Prima Library Management System** is a full-stack web application designed to streamline library operations. It features two primary interfaces:
1. **Student Kiosk**: A self-service portal for students to log facility attendance (check-in/check-out) and browse/checkout books.
2. **Admin Dashboard**: A secure, passcode-protected workspace for librarians to manage book inventory, student records, view active loans, and monitor attendance logs.

### Architecture
The system follows a **RESTful Client-Server Architecture**:
*   **Frontend (Client)**: A single-page application (`index.html`) built with vanilla HTML, CSS, and JavaScript. It handles UI rendering and makes asynchronous HTTP requests to the backend.
*   **Backend (Server)**: A Node.js/Express server (`server.js`) that exposes REST API endpoints. 
*   **Database**: A lightweight, file-based JSON database (`db.json`). The server reads from and writes to this file on every request to ensure data persistence without requiring a heavy relational database setup.

### Data Structures & Algorithms
*   **Data Structures**: 
    *   *Arrays of Objects*: Used to store collections of `students`, `books`, `loans`, and `attendance` records.
    *   *Hash Maps (Objects)*: Used transiently in memory (e.g., `studentStatus` object) to quickly track and toggle the "currently inside" state of students based on their latest attendance logs.
*   **Algorithms**:
    *   *Linear Search*: Utilized via JavaScript's `.find()` method to locate specific entities (e.g., finding a book by its `code` or a student by their `id`).
    *   *Filtering & Aggregation*: Utilized via `.filter()` and `.reduce()` to compute real-time dashboard statistics (e.g., summing total available books, counting today's visits).
    *   *State-Machine Logic*: Applied in the attendance module to determine whether a student is checking "in" or "out" by evaluating their most recent historical record.

---

## 2. Development Tools & Environment

### Environment & Runtime
*   **Runtime**: Node.js (JavaScript execution environment).
*   **Package Manager**: npm (Node Package Manager).
*   **IDE**: Visual Studio Code (VS Code) or GitHub Codespaces (Cloud-based VS Code).
*   **Compiler/Interpreter**: V8 JavaScript Engine (bundled with Node.js).

### Libraries Used
**Third-Party Dependencies:**
*   `express` (^4.18.2): Fast, unopinionated, minimalist web framework for Node.js used for routing and handling HTTP requests/responses.
*   `cors` (^2.8.5): Middleware used to enable Cross-Origin Resource Sharing, allowing the frontend to communicate with the backend seamlessly.

**Built-in Node.js Modules:**
*   `fs` (File System): Used to read from and write to the `db.json` file for data persistence.
*   `path`: Used to construct file paths securely across different operating systems.

---

## 3. User Manual / How-to-Run

### Prerequisites
*   [Node.js](https://nodejs.org/) (v14 or higher recommended)
*   Git (for cloning the repository)

### Step-by-Step Setup (Local Machine)
1. **Clone the Repository**:
   ```bash
   git clone <your-repo-url>
   cd prima-library-system
   ```
2. **Install Dependencies**:
   ```bash
   npm install
   ```
3. **Start the Server**:
   ```bash
   npm start
   ```
4. **Access the Application**:
   Open your web browser and navigate to `http://localhost:3000`.

### Alternative: GitHub Codespaces
1. Go to the GitHub Repository and click **Code** -> **Codespaces** -> **Create codespace on main**.
2. Once the cloud VM terminal opens, run:
   ```bash
   npm install
   npm start
   ```
3. Click the "Open in Browser" prompt in the bottom right corner.

### Testing Scenarios
*   **Scenario 1: Student Attendance**
    *   *Action*: On the Student Kiosk, type `STU-001` in the Gate Pass section and click "Process Gate Scan".
    *   *Expected Result*: The system logs an "in" action. Scanning again will log an "out" action.
*   **Scenario 2: Book Checkout**
    *   *Action*: Search for Book Code `BK-001`. Click "Confirm Checkout" and enter Student ID `STU-001`.
    *   *Expected Result*: The book's available copies decrease by 1, and a new active loan is generated.
*   **Scenario 3: Admin Access & Stats**
    *   *Action*: Switch to the Admin Dashboard. Enter the passcode `BossWakWak`.
    *   *Expected Result*: Access is granted. Dashboard stats (Total Books, Active Loans, Today's Visits) reflect the actions performed in Scenarios 1 & 2.

---

## 4. Time & Space Complexity Analysis

*Note: Because the system uses a file-based JSON database, every API request incurs a disk I/O operation $O(N)$ where $N$ is the file size. The complexities below represent the **in-memory algorithmic operations** after the data is loaded.*

Let:
*   $B$ = Total number of books
*   $S$ = Total number of students
*   $A$ = Total number of attendance records
*   $L$ = Total number of loan records

### Database I/O (`getDB`, `saveDB`)
*   **Time Complexity**: $O(N)$ where $N$ is the size of the JSON file in bytes (Disk Read/Write).
*   **Space Complexity**: $O(B + S + A + L)$ to parse and hold the entire database in RAM.

### Attendance Toggle (`POST /api/attendance`)
*   **Algorithm**: Reverses the attendance array to find the user's last record, then appends a new record.
*   **Time Complexity**: $O(A)$ to copy and reverse the array, plus $O(1)$ to append. Total: **$O(A)$**.
*   **Space Complexity**: $O(A)$ auxiliary space to hold the reversed array copy.

### Book Lookup (`GET /api/books?code=...`)
*   **Algorithm**: Linear search using `.find()`.
*   **Time Complexity**: **$O(B)$** in the worst case (book is at the end or not found).
*   **Space Complexity**: $O(1)$ auxiliary space.

### Statistics Generation (`GET /api/stats`)
*   **Algorithm**: Iterates through attendance to build a status map and count today's visits; iterates through books to sum available copies.
*   **Time Complexity**: **$O(A + B)$**.
*   **Space Complexity**: **$O(S)$** to store the `studentStatus` hash map tracking the latest state of each student.

### Checkout Processing (`POST /api/checkout`)
*   **Algorithm**: Linear search to find the book, linear search to find the student, then updates the book's availability and pushes a new loan.
*   **Time Complexity**: **$O(B + S)$**.
*   **Space Complexity**: $O(1)$ auxiliary space.
```