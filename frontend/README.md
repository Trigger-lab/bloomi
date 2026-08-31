# BLOOMI React Website

A modern, responsive website for The BLOOMI Project built with React, Tailwind CSS, and advanced animations.

## 🚀 Features

- **Modern Design**: Clean, professional design with gradient backgrounds and glassmorphism effects
- **Responsive Layout**: Fully responsive across all device sizes
- **Advanced Animations**: 
  - Framer Motion for component animations
  - GSAP for scroll-triggered animations
  - Custom CSS animations and transitions
- **Interactive Elements**:
  - 3D brain visualization on AI Tutor page
  - Animated course cards with hover effects
  - Interactive registration form with countdown timer
  - Dynamic expert profiles with social links
- **Modern UI Components**:
  - Custom navigation with mobile menu
  - Animated hero sections
  - Interactive course modals
  - Contact form with validation
  - Blog with search and filtering

## 🛠️ Tech Stack

- **Frontend**: React 18 with JSX
- **Styling**: Tailwind CSS with custom configuration
- **Animations**: Framer Motion, GSAP
- **Icons**: Lucide React
- **Routing**: React Router DOM
- **Build Tool**: Vite

## 📦 Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd bloomi-react
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser and navigate to `http://localhost:5173`

## 🎨 Design System

### Colors
- **Primary**: Blue gradient (#667eea to #764ba2)
- **Secondary**: Pink gradient (#f093fb to #f5576c)
- **Accent**: Orange gradient (#f39c12 to #e67e22)
- **Dark**: Gray scale (#2c3e50 to #212529)

### Typography
- **Font Family**: Poppins (Google Fonts)
- **Weights**: 100-900

### Components
- **Buttons**: Gradient backgrounds with hover effects
- **Cards**: Glassmorphism with subtle shadows
- **Forms**: Clean inputs with focus states
- **Navigation**: Fixed header with mobile menu

## 📱 Pages

1. **Home**: Hero section, features, courses, registration, experts
2. **About**: Company story, timeline, team information
3. **Courses**: Course listing with search and filters
4. **AI Tutor**: Interactive AI tutor page with 3D elements
5. **Blog**: Article listing with search and categories
6. **Contact**: Contact form, map, and company information

## 🎯 Key Features

### Hero Section
- Animated 3D brain visualization
- Gradient backgrounds with particle effects
- Call-to-action buttons with hover animations

### Course Section
- Interactive course cards
- Modal popups for course details
- Search and filtering functionality
- Responsive grid layout

### AI Tutor Page
- 3D brain with orbiting elements
- Simulated typing animation
- Interactive chat interface
- Feature showcase with statistics

### Registration Section
- Live countdown timer
- Animated form with validation
- Gradient backgrounds
- Mobile-responsive design

### Expert Profiles
- Animated profile cards
- Social media links
- Hover effects and transitions
- Responsive grid layout

## 🚀 Performance

- **Lazy Loading**: Images and components load on demand
- **Code Splitting**: Routes are split for faster loading
- **Optimized Animations**: Hardware-accelerated animations
- **Responsive Images**: Optimized for different screen sizes

## 📱 Responsive Design

- **Mobile First**: Designed for mobile devices first
- **Breakpoints**: 
  - Mobile: < 768px
  - Tablet: 768px - 1024px
  - Desktop: > 1024px
- **Touch Friendly**: Large touch targets and gestures

## 🎨 Animation Details

### Framer Motion
- Page transitions
- Component entrance animations
- Hover effects
- Gesture interactions

### GSAP
- Scroll-triggered animations
- Timeline animations
- Complex sequences
- Performance optimizations

### CSS Animations
- Keyframe animations
- Transform effects
- Transition timing
- Custom easing functions

## 🔧 Customization

### Colors
Edit `tailwind.config.js` to modify the color palette:

```javascript
theme: {
  extend: {
    colors: {
      primary: {
        // Your custom primary colors
      }
    }
  }
}
```

### Animations
Modify animation timings in component files or add new animations to `index.css`.

### Content
Update content in the respective page components or create a content management system.

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📞 Support

For support, email info@bloomi.com or visit our contact page.

---

Built with ❤️ by The BLOOMI Project Team