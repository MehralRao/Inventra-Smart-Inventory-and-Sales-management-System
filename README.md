# Inventra – Smart Inventory & Sales Management System

Inventra is a web-based **Smart Inventory & Sales Management System** developed as part of the Database Management System Lab (CSL-220) at Bahria University Karachi Campus. The system is designed to help small retail businesses efficiently manage inventory, sales, customers, and reporting through a secure, role-based platform.

---

## Application screenshots

### Main login page

![Inventra login](screenshots/01-login.png)

### Admin dashboard

![Inventra admin dashboard](screenshots/02-admin-dashboard.png)

### Inventory manager dashboard

![Inventra inventory manager](screenshots/03-inventory-dashboard.png)

### Sales staff dashboard

![Inventra sales staff](screenshots/04-sales-dashboard.png)

These previews were rendered from the original frontend HTML and assets without a live database connection.

---

## Project Objective

To provide a cost-effective, user-friendly, and scalable solution** that digitizes inventory and sales operations, reduces manual errors, ensures data integrity, and supports better decision-making using a well-structured relational database.

---

## Key Features

* **Role-Based Authentication** (Admin, Sales Staff, Inventory Manager)
* **Secure Login & Signup** using JWT and bcrypt
* **Inventory Management** (add, update, delete products, stock monitoring)
* **Sales Management** with invoice generation and sales history
* **Customer Management** and order tracking
* **Automated Stock Logs** using database triggers
* **Reports & Analytics** using SQL views and stored procedures

---

## Tech Stack

### Frontend

* HTML5
* CSS3
* JavaScript (Vanilla)
* Google Fonts (Roboto, Playfair Display)

### Backend

* Node.js
* Express.js
* JWT (Authentication)
* bcrypt (Password Hashing)

### Database

* Microsoft SQL Server
* Stored Procedures
* Triggers
* Views
* ERD-based normalized schema

---

## Database Design Overview

Key tables used in the system:

* **Users** (UserID, Username, Password, RoleID)
* **Roles** (Admin, Sales Staff, Inventory Manager)
* **Products** (ProductID, Name, Category, Quantity, Price)
* **Sales** (SaleID, ProductID, QuantitySold, TotalPrice, Date)
* **Customers** (CustomerID, Name, Contact)
* **StockLogs** (Action, Quantity, Date, PerformedBy)

Database integrity is ensured using foreign keys, triggers, and stored procedures.

---

## Project Structure (High-Level)

```
/Inventra
 ├── frontend
 │   ├── project.html
 │   ├── admin.html
 │   ├── sales_staff.html
 │   ├── inventory_manager.html
 │   └── css & js files
 ├── backend
 │   ├── routes
 │   ├── controllers
 │   ├── middleware
 │   └── server.js
 ├── database
 │   ├── tables.sql
 │   ├── procedures.sql
 │   ├── triggers.sql
 │   └── views.sql
 └── README.md
```

---


## Academic Information

* **Course:** Database Management System Lab (CSL-220)
* **Department:** Artificial Intelligence
* **Institution:** Bahria University Karachi Campus
* **Instructor:** Ms. Munaza Azhar

---

## Limitations

* No supplier integration
* Limited mobile UI support
* No AI-based demand forecasting (yet)

---

## Future Enhancements

* Barcode scanning for products
* Predictive analytics for demand forecasting
* Mobile application (Android & iOS)
* Multi-store and cloud-based synchronization

---

## License

This project is licensed under the **MIT License**. You are free to use, modify, and distribute this project with proper attribution.

---

⭐ If you find this project useful, consider giving it a star

---

## Project team

**Mehral Arif Rao** — Project member

**Project partners:** Al-Anood Hussain & Ujala Sharief
