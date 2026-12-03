# UniMark - Campus Rental Marketplace

## 🎓 About UniMark

UniMark is a peer-to-peer campus rental marketplace where verified university students can lend (Give) and borrow (Take) personal items within the campus. Built with modern web technologies for a clean, mobile-first experience.

## 🚀 Current Stage: Stage 2 (Give Flow Complete)

### ✅ Completed Features (Stage 1 + Stage 2)

**Stage 1: Foundation & Authentication**
- Pre-registered student login system (100 LPU students)
- Registration number-based authentication
- Change password feature
- Student profile dashboard with verification
- Responsive navigation (desktop + mobile)
- Protected routes

**Stage 2: Product Listing ("Give" Flow)**
- 2-step product listing flow (Category → Details)
- 7 product categories with visual icons
- Client-side image compression (~250KB target)
- AWS Amplify Gen 2 backend configuration
- S3 storage setup (5GB free-tier)
- DynamoDB Product model
- My Products management (view, toggle status, delete)
- Real-time product cards
- Success notifications

### 🚧 Coming Next: Stage 3

**Browse & Request Flow ("Take")**
- Product catalog with filters
- Search functionality
- Product detail pages
- Rental request system

## 📦 Tech Stack

- **Frontend**: React 18 + Vite
- **Styling**: Tailwind CSS
- **Routing**: React Router v6
- **State Management**: React Context API
- **Backend**: AWS Amplify Gen 2
- **Database**: Amazon DynamoDB
- **Storage**: Amazon S3
- **Authentication**: AWS Cognito (migration from mock auth)
- **Image Processing**: Client-side compression (HTML5 Canvas)

## 🛠️ Installation & Setup

### Prerequisites

- Node.js (v18 or higher) - [Download](https://nodejs.org/)
- npm (comes with Node.js)
- AWS Account (Free Tier) - [Sign up](https://aws.amazon.com/free/) **[Required for Stage 2+]**

### Quick Start (Local Development)

1. **Navigate to project**
   ```bash
   cd unimark
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```

4. **Login with pre-registered credentials**
   - Go to `http://localhost:5173`
   - **Registration Number:** `12301001`
   - **Password:** `Lpu@12301001`
   - Or use any RegNo from `12301001` to `12301100`

### Full Setup (With AWS Backend - Stage 2)

See **[STAGE2_SETUP.md](./STAGE2_SETUP.md)** for complete AWS deployment guide including:
- AWS CLI configuration
- Amplify backend deployment
- Pre-registered student seeding to Cognito
- S3 storage integration
- DynamoDB data operations

See **[AUTH_SYSTEM.md](./AUTH_SYSTEM.md)** for authentication system details.

## 📱 Usage Guide

### Quick Login

**🚀 Use Pre-Registered Credentials:**

- **Registration Number:** `12301001` to `12301100`
- **Default Password:** `Lpu@<RegNo>` (e.g., `Lpu@12301001`)

### For Testing

1. **Login**
   - Go to Student Login page
   - Enter a registration number (e.g., `12301001`)
   - Enter password: `Lpu@12301001`
   - You'll be redirected to your profile

2. **Change Password**
   - Go to My Profile
   - Click "Change Password" button
   - Enter current password (default: `Lpu@<RegNo>`)
   - Set new password (min 6 characters)
   - Login with new password

3. **Explore**
   - View your pre-filled profile with verification badge
   - Navigate through the profile tabs
   - List items in the Give flow
   - View your products in My Products tab

### Demo Accounts

Any registration number from `12301001` to `12301100` works with password `Lpu@<RegNo>`:

- `12301001` / `Lpu@12301001` - Aarav Sharma
- `12301010` / `Lpu@12301010` - Ishaan Sharma
- `12301050` / `Lpu@12301050` - Nikhil Verma
- `12301099` / `Lpu@12301099` - Omkar Das

## 🎨 Design System

### Colors
- **Primary**: Blue (#3B82F6)
- **Primary Dark**: Dark Blue (#1E40AF)
- **Success**: Green (#10B981)
- **Background**: White & Slate-50
- **Text**: Slate-900 (primary), Slate-500 (secondary)

### Components
- Clean cards with subtle shadows
- Rounded buttons with hover states
- Form inputs with focus rings
- Verification badges with icons

## 📂 Project Structure

```
unimark/
├── src/
│   ├── data/
│   │   └── students.ts              # Pre-registered students (100)
│   ├── components/
│   │   ├── layout/
│   │   │   └── Navbar.jsx           # Navigation (desktop + mobile)
│   │   ├── auth/
│   │   │   └── LoginForm.jsx        # Login with Registration Number
│   │   ├── profile/
│   │   │   ├── ProfileHeader.jsx    # Profile info & Change Password
│   │   │   ├── ChangePasswordModal.jsx # Password change modal
│   │   │   └── ProfileTabs.jsx      # Three tabs with empty states
│   │   └── give/
│   │       ├── CategorySelection.jsx # Category picker
│   │       └── ProductForm.jsx      # Product listing form
│   ├── pages/
│   │   ├── LandingPage.jsx          # Home page
│   │   ├── LoginPage.jsx            # Login page
│   │   ├── ProfilePage.jsx          # Profile dashboard
│   │   ├── GivePage.jsx             # Product listing flow
│   │   └── TakePage.jsx             # Browse products (Stage 3)
│   ├── context/
│   │   └── AuthContext.jsx          # Authentication with pre-registered users
│   ├── types/
│   │   └── user.js                  # Type definitions
│   ├── utils/
│   │   ├── validators.js            # Form validators
│   │   ├── imageCompression.js      # Image compression utility
│   │   └── categories.js            # Product categories
│   ├── App.jsx                      # Main app with routing
│   ├── main.jsx                     # Entry point
│   └── index.css                    # Global styles + Tailwind
├── scripts/
│   └── seedStudentsToAWS.ts         # AWS Cognito/DynamoDB seeding
├── amplify/
│   ├── auth/
│   │   └── resource.ts              # Cognito configuration
│   ├── data/
│   │   └── resource.ts              # DynamoDB schema
│   ├── storage/
│   │   └── resource.ts              # S3 configuration
│   └── backend.ts                   # Amplify backend setup
├── public/                          # Static assets
├── index.html                       # HTML template
├── package.json                     # Dependencies
├── vite.config.js                   # Vite configuration
├── tailwind.config.js               # Tailwind configuration
└── postcss.config.js                # PostCSS configuration
```

## 🔐 Authentication System

### Pre-Registered Student Login

UniMark uses a **university ERP/UMS-style** authentication system:

- **100 Pre-registered Students** (LPU)
- **Registration Numbers:** `12301001` to `12301100`
- **Default Password Format:** `Lpu@<registrationNumber>`
- **No Sign-Up Required** - Direct login only

### Features

- ✅ Registration number-based login
- ✅ Pre-filled student profiles (name, email, hostel, phone)
- ✅ All students pre-verified
- ✅ Change password in My Profile
- ✅ Local mode (localStorage) + AWS mode (Cognito)
- ✅ Bulk-seed script for AWS deployment

### Session Management
- User data stored in localStorage (local mode)
- Cognito tokens (AWS mode)
- Auto-login on page refresh
- Logout clears session
- Protected routes redirect to login

For complete authentication documentation, see **[AUTH_SYSTEM.md](./AUTH_SYSTEM.md)**.

## 🚧 Coming Next: Stage 2

**Product Listing & Browse Flow**
- Give: List items with photos, descriptions, and rental terms
- Take: Browse available items with filters and search
- Item detail pages
- Request system (foundation for Stage 3)

## 🤝 Development Notes

### Local Development Mode
- Uses in-memory pre-registered student dataset
- Password changes stored in localStorage
- No AWS connection required
- Perfect for rapid testing

### AWS Production Mode
- Cognito for secure authentication
- DynamoDB for profile storage
- 100 students seeded via script
- Token-based sessions

### Responsive Design
- Mobile-first approach
- Breakpoints: Mobile (<640px), Tablet (640-1024px), Desktop (>1024px)
- Bottom navigation on mobile, top navigation on desktop

### Code Quality
- Clean component structure
- Reusable form validators
- Consistent naming conventions
- Ready for TypeScript migration

## 📄 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run amplify:sandbox` - Start AWS Amplify sandbox (backend)
- `npm run amplify:deploy` - Deploy to AWS production
- `npm run seed:students` - Seed 100 students to Cognito + DynamoDB

## 🧹 Cleanup (AWS Resources)

### Stop Development Sandbox
```bash
# Press Ctrl+C in the sandbox terminal
```
Resources are automatically deleted.

### Delete All AWS Resources
```bash
npx ampx delete
```

This deletes:
- Cognito User Pool
- DynamoDB tables
- S3 buckets
- AppSync API

---

**See [STAGE2_SETUP.md](./STAGE2_SETUP.md) for detailed AWS deployment instructions!**

## 📝 License

Private project for educational/demo purposes.

---

**Built with ❤️ for university students**
