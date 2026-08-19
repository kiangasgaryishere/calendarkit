# CalendarKit

A comprehensive productivity application combining calendar management, task organization, Pomodoro timer, and knowledge base functionality. Built with modern web technologies for optimal user experience and performance.

## 🚀 Features

### 📅 **Calendar Management**
- Interactive calendar view with drag-and-drop task scheduling
- Monthly navigation with year controls
- Date-based task filtering and management
- Visual priority indicators for tasks
- Seamless integration with task management system

### ✅ **Task Management** 
- Kanban-style task board with drag-and-drop functionality
- Priority-based task organization (Low, Medium, High)
- Due date assignment and calendar integration
- Task completion tracking
- Bulk task operations

### 🍅 **Pomodoro Timer**
- Customizable focus and break intervals
- Multiple task focus sessions
- Pet growth gamification system
- Session statistics and progress tracking
- Stopwatch mode for flexible timing
- Audio notifications and visual feedback

### 📚 **Knowledge Base**
- Rich text editor with markdown support
- Note organization and management
- Real-time editing with TipTap editor
- Syntax highlighting for code blocks
- Slash commands for quick formatting

### 🎨 **User Experience**
- Dark/Light theme support
- Responsive design for all devices
- Toast notifications for user feedback
- Smooth animations and transitions
- Accessibility-compliant interface

## 🛠️ Tech Stack

### Frontend
- **React 18** - Modern React with hooks and concurrent features
- **TypeScript** - Type-safe development
- **Vite** - Fast build tool and development server
- **Tailwind CSS** - Utility-first CSS framework
- **Framer Motion** - Smooth animations and transitions

### UI Components
- **shadcn/ui** - High-quality, accessible UI components
- **Radix UI** - Unstyled, accessible UI primitives
- **Lucide React** - Beautiful icon library

### State Management & Data
- **TanStack Query** - Server state management
- **React Hook Form** - Form state management with validation
- **Supabase** - Backend-as-a-Service for authentication and database
- **LocalForage** - Client-side storage

### Editor & Rich Text
- **TipTap** - Headless rich-text editor
- **React Markdown** - Markdown rendering
- **Prism.js** - Code syntax highlighting

### Drag & Drop
- **React DnD** - Drag and drop functionality
- **React Beautiful DnD** - Beautiful drag and drop lists

## 📦 Installation

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn package manager

### Setup Instructions

1. **Clone the repository**
   ```bash
   git clone <YOUR_GIT_URL>
   cd calendarkit
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   ```

3. **Environment Configuration**
   ```bash
   cp .env.example .env
   ```
   Configure your environment variables:
   - Supabase URL and API key
   - Any other required API keys

4. **Start development server**
   ```bash
   npm run dev
   # or
   yarn dev
   ```

5. **Open your browser**
   Navigate to `http://localhost:5173`

## 🚀 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run build:dev` - Build for development
- `npm run lint` - Run ESLint
- `npm run preview` - Preview production build

## 🏗️ Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── calendar/       # Calendar-specific components
│   ├── tasks/          # Task management components
│   ├── pomodoro/       # Pomodoro timer components
│   ├── knowledge/      # Knowledge base components
│   ├── layout/         # Layout components
│   ├── settings/       # Settings components
│   └── ui/            # Base UI components (shadcn/ui)
├── pages/              # Page components
├── hooks/              # Custom React hooks
├── contexts/           # React contexts
├── lib/               # Utility functions
└── main.tsx           # Application entry point
```

## 🎯 Key Features Breakdown

### Calendar Integration
- Seamless task scheduling with visual calendar interface
- Date-based task filtering and organization
- Monthly/yearly navigation with URL-based routing
- Drag-and-drop task assignment to specific dates

### Task Management System
- Three-column Kanban board (To Do, In Progress, Done)
- Priority-based color coding and sorting
- Due date management with calendar integration
- Bulk operations for task management

### Pomodoro Productivity
- Customizable work and break intervals
- Pet growth system for gamification
- Session tracking and statistics
- Multi-task focus sessions
- Audio and visual notifications

### Knowledge Management
- Rich text editing with markdown support
- Note organization and search capabilities
- Real-time editing experience
- Code syntax highlighting

## 🔧 Configuration

### Theme Customization
The application supports both light and dark themes with automatic system preference detection. Theme settings are persisted in localStorage.

### Notification Settings
Users can configure audio and visual notifications for:
- Pomodoro session completions
- Task reminders
- System feedback

### Pomodoro Settings
Customizable timing configurations:
- Focus session duration (default: 25 minutes)
- Short break duration (default: 5 minutes)
- Long break duration (default: 15 minutes)
- Sessions before long break (default: 4)

## 🧪 Development

### Code Quality
- ESLint configuration for code quality
- TypeScript for type safety
- Component-based architecture
- Custom hooks for reusable logic

### Performance Optimization
- Code splitting with React Router
- Lazy loading of components
- Optimized bundle size with Vite
- Efficient state management with TanStack Query

## 🌐 Deployment

### Production Build
```bash
npm run build
```

### Deployment Options
- **Netlify** - Recommended for static deployment
- **Vercel** - Optimized for React applications  
- **GitHub Pages** - Free hosting for public repositories

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙋‍♂️ Support

For support and questions:
- Create an issue in the GitHub repository
- Check the documentation for common solutions
- Review the code examples in the components directory

---

Built with ❤️ using React, TypeScript, and modern web technologies.
