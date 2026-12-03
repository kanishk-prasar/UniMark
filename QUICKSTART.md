# UniMark - Quick Start Guide

## 🚀 Get Started in 3 Minutes

### Step 1: Install Dependencies
```bash
cd unimark
npm install
```

### Step 2: Start Development Server
```bash
npm run dev
```

The app will open automatically at `http://localhost:3000`

### Step 3: Create Your Account

1. **Click "Sign Up"**
2. **Fill in the form:**
   - Full Name: `John Doe`
   - Email: `john.doe@university.edu` (must end with approved domain)
   - Student ID: `STU12345`
   - Hostel: `Block A, Room 301`
   - Phone: `9876543210`
   - Password: `password123`
   - Upload any image as Student ID card
3. **Click "Create Account"**
4. **You're in!** 🎉

---

## 📱 What You Can Do Now

### ✅ View Your Profile
- See your verification badge ✓
- Check your profile information
- Browse three empty tabs (ready for Stage 2)

### ✅ Navigate the App
- **Desktop**: Use top navigation bar
- **Mobile**: Use bottom navigation with icons
- Visit Give/Take placeholder pages

### ✅ Test Authentication
- Logout and login again
- Refresh page (session persists)
- Try accessing protected routes while logged out

---

## 🧪 Test Different Features

### Test Email Validation
Try signing up with these emails:
- ✅ `student@university.edu` - Works
- ✅ `test@campus.ac.in` - Works
- ❌ `test@gmail.com` - Rejected (not university domain)

### Test Form Validation
Try these to see validation errors:
- Short name (< 3 characters)
- Invalid student ID (< 4 characters)
- Phone number with letters
- File upload over 5MB
- Wrong image format

### Test Responsive Design
- Resize browser window
- Mobile view shows bottom navigation
- Desktop view shows top navigation
- Forms adapt to screen size

---

## 📂 Project Structure at a Glance

```
unimark/
├── src/
│   ├── components/      # Reusable UI components
│   ├── pages/          # Route pages
│   ├── context/        # Auth state
│   └── utils/          # Validators
├── public/             # Static files
└── package.json        # Dependencies
```

---

## 🎯 Ready for Stage 2?

When you're ready to build the marketplace features:

1. **Give Flow**: Product listing with images
2. **Take Flow**: Browse and search items
3. **Profile Tabs**: Populate with actual data

---

## 💡 Tips

- **Data Storage**: Currently uses localStorage (mock data)
- **Reset Data**: Clear browser localStorage to start fresh
- **Multiple Accounts**: Sign up with different emails
- **Image Preview**: Upload any image to test ID card feature

---

## 🐛 Troubleshooting

### "npm is not recognized"
Install Node.js from [nodejs.org](https://nodejs.org)

### Port 3000 already in use
Change port in `vite.config.js` or stop other apps using port 3000

### Images not showing
Check file size (< 5MB) and format (JPG/PNG only)

---

## 📚 More Information

See `README.md` for complete documentation.

---

**Happy Building! 🎓**
