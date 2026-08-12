# Financely - Personal Finance Tracker Application

A full-featured Personal Finance Tracker application built with React, Email & Google Authentication, Interactive Financial Statistics Charts (Chart.js), Filterable/Sortable Transactions Table, and CSV Export & Import capabilities for AccioJob Capstone evaluation.

## 🔗 Submission Links
- **GitHub Repository**: [https://github.com/ARAVINTH0022/personal-finance-tracker](https://github.com/ARAVINTH0022/personal-finance-tracker)
- **Live Deployed App**: [https://aravinth0022.github.io/personal-finance-tracker/](https://aravinth0022.github.io/personal-finance-tracker/)

## ✨ Key Features & Requirements Covered
1. **Authentication (Part 1)**: Email & Password Signup/Login and Google Authentication button. Preserves user session on page refresh (`localStorage`).
2. **Dashboard Overview Cards (Part 2)**:
   - Current Balance (`Income - Expenses`)
   - Total Income
   - Total Expenses
   - Reset Balance button, Add Income Modal, and Add Expense Modal.
3. **Financial Statistics Charts (Part 2)**:
   - Line Chart displaying Income vs Expense trends over time.
   - Doughnut / Pie Chart visualizing spending distribution by Category/Tag.
4. **Transactions Table with Filtering & Sorting (Part 2)**:
   - Real-time text search filter matching transaction names or tags.
   - Dropdown filter for All, Income Only, or Expense Only.
   - Sorting by Date (Latest/Oldest) and Amount (High to Low, Low to High).
5. **CSV Export & Import Functionality (CSV Details)**:
   - **Export CSV**: Downloads `.csv` file of all transactions (`PapaParse`).
   - **Import CSV**: File input allowing users to upload a `.csv` file to parse and append transactions.
