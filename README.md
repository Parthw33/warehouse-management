# 📦 WarehousePro - Inventory Management System

<div align="center">
  <img src="https://img.shields.io/badge/Next.js-15.1.3-black?style=for-the-badge&logo=next.js" alt="Next.js" />
  <img src="https://img.shields.io/badge/React-18.3.1-blue?style=for-the-badge&logo=react" alt="React" />
  <img src="https://img.shields.io/badge/TypeScript-5.7.2-blue?style=for-the-badge&logo=typescript" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-3.4.17-38B2AC?style=for-the-badge&logo=tailwind-css" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Prisma-Latest-2D3748?style=for-the-badge&logo=prisma" alt="Prisma" />
</div>

<div align="center">
  <h3>🚀 Modern Warehouse Inventory Management System</h3>
  <p>A comprehensive, production-ready inventory management solution built with Next.js, TypeScript, and modern web technologies.</p>
</div>

---

## ✨ Features

### 📊 **Dashboard & Analytics**

- Real-time inventory statistics and KPIs
- Interactive charts and data visualization
- Low stock alerts and notifications
- Recent activity tracking
- Quick action shortcuts

### 📦 **Inventory Management**

- Add, edit, and manage inventory items
- Auto-generated SKU system
- Category-based organization
- Stock level tracking and alerts
- Bulk operations and adjustments

### 🛒 **Order Management**

- Inbound and outbound order tracking
- Purchase order creation and management
- Sales order processing
- Order status tracking and updates
- Supplier integration

### 🏢 **Warehouse Management**

- Multiple warehouse support
- Location-based inventory tracking
- Warehouse capacity management
- Zone and section organization

### 👥 **User & Supplier Management**

- User role and permission system
- Supplier directory and management
- Contact information tracking
- Performance analytics

### 📈 **Reports & Analytics**

- Comprehensive inventory reports
- Financial analytics and insights
- Turnover rate calculations
- Export capabilities (PDF, Excel)
- Custom date range filtering

### ⚙️ **System Features**

- Responsive design for all devices
- Dark/Light theme support
- Multi-language support
- Advanced search and filtering
- Print functionality for bills and reports

---

## 🛠️ Tech Stack

| Technology       | Purpose            | Version |
| ---------------- | ------------------ | ------- |
| **Next.js**      | React Framework    | 15.1.3  |
| **React**        | UI Library         | 18.3.1  |
| **TypeScript**   | Type Safety        | 5.7.2   |
| **Tailwind CSS** | Styling            | 3.4.17  |
| **shadcn/ui**    | UI Components      | Latest  |
| **Prisma**       | Database ORM       | Latest  |
| **Lucide React** | Icons              | 0.468.0 |
| **Recharts**     | Data Visualization | 2.13.3  |

---

## 🚀 Quick Start

### Prerequisites

Make sure you have the following installed:

- **Node.js** (v18 or higher)
- **npm** or **yarn** or **pnpm**
- **Database** (PostgreSQL, MySQL, or SQLite)

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/warehousepro.git
cd warehousepro
```

### 2. Install Dependencies

```bash
npm install
# or
yarn install
# or
pnpm install
```

### 3. Environment Setup

Create a `.env` file in the root directory:

```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/warehousepro"
# or for SQLite (development)
# DATABASE_URL="file:./dev.db"

# Next.js
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key-here"

# Optional: External APIs
SMTP_HOST="your-smtp-host"
SMTP_PORT="587"
SMTP_USER="your-email@domain.com"
SMTP_PASS="your-email-password"
```

### 4. Database Setup with Prisma

#### Initialize Prisma (if not already done)

```bash
npx prisma init
```

#### Generate Prisma Client

```bash
npx prisma generate
```

#### Push Database Schema

```bash
npx prisma db push
```

#### Optional: Seed Database with Sample Data

```bash
npx prisma db seed
```

#### View Database in Prisma Studio

```bash
npx prisma studio
```

### 5. Run Development Server

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📁 Project Structure

```
warehousepro/
├── app/                          # Next.js App Router
│   ├── auth/                     # Authentication pages
│   ├── dashboard/                # Main application pages
│   │   ├── inventory/            # Inventory management
│   │   ├── orders/               # Order management
│   │   ├── suppliers/            # Supplier management
│   │   ├── warehouses/           # Warehouse management
│   │   ├── reports/              # Analytics & reports
│   │   └── settings/             # User settings
│   ├── globals.css               # Global styles
│   └── layout.tsx                # Root layout
├── components/                   # Reusable components
│   ├── ui/                       # shadcn/ui components
│   ├── dashboard/                # Dashboard-specific components
│   └── layout/                   # Layout components
├── lib/                          # Utility functions
├── prisma/                       # Database schema & migrations
│   ├── schema.prisma             # Database schema
│   └── migrations/               # Database migrations
├── public/                       # Static assets
└── types/                        # TypeScript type definitions
```

---

## 🗄️ Database Schema

### Core Tables

- **Users** - User accounts and authentication
- **Warehouses** - Warehouse locations and details
- **Categories** - Product categories
- **Products** - Inventory items
- **Suppliers** - Supplier information
- **Orders** - Purchase and sales orders
- **OrderItems** - Order line items
- **StockMovements** - Inventory transactions
- **Locations** - Storage locations within warehouses

### Key Relationships

- Products belong to Categories and Warehouses
- Orders are linked to Suppliers and contain OrderItems
- StockMovements track all inventory changes
- Users have role-based permissions

---

## 🔧 Available Scripts

| Command                  | Description                |
| ------------------------ | -------------------------- |
| `npm run dev`            | Start development server   |
| `npm run build`          | Build for production       |
| `npm run start`          | Start production server    |
| `npm run lint`           | Run ESLint                 |
| `npx prisma generate`    | Generate Prisma client     |
| `npx prisma db push`     | Push schema to database    |
| `npx prisma studio`      | Open Prisma Studio         |
| `npx prisma migrate dev` | Create and apply migration |

---

## 🎨 UI Components

This project uses **shadcn/ui** components built on top of **Radix UI** and styled with **Tailwind CSS**.

### Key Components Used:

- **Cards** - For content containers
- **Tables** - For data display
- **Forms** - For user input
- **Dialogs** - For modals and confirmations
- **Charts** - For data visualization
- **Navigation** - For sidebar and menus

---

## 📱 Responsive Design

The application is fully responsive and optimized for:

- 📱 **Mobile** (320px+)
- 📱 **Tablet** (768px+)
- 💻 **Desktop** (1024px+)
- 🖥️ **Large Desktop** (1440px+)

---

## 🔐 Authentication & Security

- **Role-based access control** (Admin, Manager, User)
- **Secure password hashing**
- **Session management**
- **CSRF protection**
- **Input validation and sanitization**

---

## 📊 Key Features Walkthrough

### 1. Dashboard

- Overview of key metrics and KPIs
- Quick access to common actions
- Real-time alerts and notifications

### 2. Inventory Management

- Add new items with auto-generated SKUs
- Track stock levels and locations
- Set reorder points and alerts
- Bulk import/export capabilities

### 3. Order Processing

- Create and manage purchase orders
- Process inbound shipments
- Handle outbound sales orders
- Track order status and history

### 4. Reporting

- Generate comprehensive reports
- Export data in multiple formats
- Custom date range filtering
- Visual analytics and charts

---

## 🚀 Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Connect your repository to Vercel
3. Configure environment variables
4. Deploy automatically

### Docker

```bash
# Build Docker image
docker build -t warehousepro .

# Run container
docker run -p 3000:3000 warehousepro
```

### Manual Deployment

```bash
# Build the application
npm run build

# Start production server
npm run start
```

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🆘 Support

If you encounter any issues or have questions:

1. Check the [Issues](https://github.com/your-username/warehousepro/issues) page
2. Create a new issue with detailed information
3. Contact the development team

---

## 🙏 Acknowledgments

- **shadcn/ui** for the beautiful component library
- **Vercel** for the amazing deployment platform
- **Prisma** for the excellent database toolkit
- **Tailwind CSS** for the utility-first CSS framework

---

<div align="center">
  <p>Made with ❤️ by the DataElegance Team</p>
  
</div>
