# FitCRM - Fitness Client Management System

FitCRM is a comprehensive frontend-only web application designed for fitness professionals to manage their clients, track progress, schedule sessions, and create personalized workout plans.

## 🎯 Project Description

FitCRM is a single-page application built with vanilla HTML, CSS, and JavaScript that provides fitness trainers and coaches with a complete client management solution. The application uses localStorage for data persistence, ensuring all client information remains available across page refreshes.

## 🛠️ Tech Stack

- **HTML5** - Semantic markup and structure
- **CSS3** - Modern styling with Flexbox and Grid layouts, responsive design
- **JavaScript (ES6+)** - Client-side logic and data management
- **localStorage API** - Client-side data persistence
- **Wger REST API** - External API for fetching exercise suggestions
- **No frameworks or libraries** - Pure vanilla JavaScript implementation

## ✨ Features

### Core Features

1. **Client Management**
   - Add new clients with comprehensive information
   - Edit existing client details
   - Delete clients with confirmation prompts
   - Search clients by name
   - View detailed client profiles

2. **Client Information**
   - Full name, email, phone number
   - Fitness goals (Weight Loss, Muscle Gain, Strength, Endurance, Flexibility, General Fitness)
   - Membership start date
   - Training history
   - Profile photo upload and display
   - Private notes section

3. **Exercise Suggestions**
   - Automatically fetches 5 suggested exercises for each client's next session
   - Uses Wger REST API based on client's fitness goal
   - Fallback exercises if API is unavailable

### Advanced Features

4. **Progress Tracking**
   - Log workout sessions with exercise type, reps, and weights
   - View workout history chronologically
   - Visual progress charts showing weight progression over time
   - Track client improvements

5. **Goal Reminders**
   - Automatic reminders for clients who haven't had recent progress updates
   - Visual notifications for follow-up opportunities

6. **Custom Workout Plans**
   - Create personalized workout plans for each client
   - Organize exercises by day of the week
   - Specify sets, reps, and weights for each exercise

7. **Client Notes & Attachments**
   - Add private notes about clients (injuries, preferences, etc.)
   - Upload and attach files/images to client profiles
   - Chronological note history

8. **Calendar Integration**
   - Monthly calendar view of all training sessions
   - Visual indicators for scheduled and completed sessions
   - Navigate between months
   - View session details by clicking on calendar days

9. **Dashboard**
   - Overview statistics (total clients, upcoming sessions, active goals)
   - Fitness goals distribution chart
   - Recent workout sessions visualization
   - Key metrics at a glance

### UI/UX Features

- **Responsive Design** - Works seamlessly on desktop, tablet, and mobile devices
- **Modern UI** - Clean, professional interface with smooth animations
- **Form Validation** - Real-time validation for required fields and email format
- **Accessibility** - Keyboard navigation, focus indicators, and semantic HTML
- **User Feedback** - Toast notifications for user actions
- **Modal Dialogs** - Confirmation prompts for destructive actions

## 📁 Project Structure

```
fitcrm/
├── index.html          # Main HTML file with all pages
├── css/
│   └── styles.css     # All styling and responsive design
├── js/
│   └── main.js        # Application logic and data management
├── assets/
│   └── icons/         # Optional icon assets
└── README.md          # This file
```

## 🚀 Deployment Instructions

### Option 1: GitHub Pages (Recommended)

1. **Create a GitHub Repository**
   ```bash
   git init
   git add .
   git commit -m "Initial commit: FitCRM application"
   git branch -M main
   git remote add origin https://github.com/yourusername/fitcrm.git
   git push -u origin main
   ```

2. **Enable GitHub Pages**
   - Go to your repository on GitHub
   - Navigate to Settings → Pages
   - Under "Source", select "main" branch and "/ (root)" folder
   - Click Save
   - Your site will be available at `https://yourusername.github.io/fitcrm/`

### Option 2: Netlify

1. **Drag and Drop Deployment**
   - Go to [Netlify](https://www.netlify.com/)
   - Sign up or log in
   - Drag the `fitcrm` folder to the Netlify dashboard
   - Your site will be deployed automatically

2. **Git-based Deployment**
   - Connect your GitHub repository to Netlify
   - Netlify will automatically deploy on every push

### Option 3: Local Development

1. **Using a Local Server**
   ```bash
   # Using Python 3
   cd fitcrm
   python3 -m http.server 8000
   
   # Using Node.js (if you have http-server installed)
   npx http-server fitcrm -p 8000
   ```

2. **Access the Application**
   - Open your browser and navigate to `http://localhost:8000`
   - The application will work with full localStorage functionality

## 📱 Browser Compatibility

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

## 🔧 Usage Instructions

### Adding a New Client

1. Click on "New Client" in the navigation
2. Fill in all required fields (marked with *)
3. Optionally upload a profile photo
4. Add training history and notes
5. Click "Add Client"

### Managing Clients

- **View**: Click "View" on any client card to see full details
- **Edit**: Click "Edit" to modify client information
- **Delete**: Click "Delete" and confirm to remove a client
- **Search**: Use the search box to filter clients by name

### Tracking Progress

1. Open a client's detail view
2. Scroll to "Progress Tracking" section
3. Fill in the workout session form
4. View progress charts and history

### Creating Workout Plans

1. Open a client's detail view
2. Scroll to "Custom Workout Plan" section
3. Click "Create Workout Plan"
4. Add exercises for each day of the week

### Scheduling Sessions

1. Navigate to "Calendar" in the main menu
2. Use arrow buttons to navigate months
3. Click on any day to view scheduled sessions
4. Sessions are automatically added when you log workouts

## 📊 Data Persistence

All data is stored in the browser's localStorage, which means:
- ✅ Data persists across page refreshes
- ✅ Data persists across browser sessions
- ⚠️ Data is specific to each browser/device
- ⚠️ Data is cleared if browser data is cleared

**Note**: For production use, consider implementing a backend API for data synchronization across devices.

## 🔐 Privacy & Security

- All data is stored locally in the browser
- No data is sent to external servers (except exercise API)
- Profile photos and attachments are stored as base64 in localStorage
- Be aware of localStorage size limits (typically 5-10MB)

## 🐛 Known Limitations

1. **localStorage Size**: Large attachments may exceed localStorage limits
2. **No Backend**: Data is not synced across devices
3. **API Dependency**: Exercise suggestions require internet connection
4. **Browser-specific**: Data is tied to the specific browser

## 🎨 Customization

The application uses CSS variables for easy theming. Modify the `:root` variables in `css/styles.css` to change colors:

```css
:root {
    --primary-color: #4a90e2;
    --secondary-color: #7b68ee;
    /* ... other variables */
}
```

## 📝 Future Enhancements

Potential improvements for future versions:
- Backend API integration for multi-device sync
- PDF report generation
- Email notifications
- Multi-language support
- Advanced analytics and insights
- Client login portal
- Payment tracking
- Nutrition planning

## 👨‍💻 Development

### Code Organization

- **main.js**: Organized into logical sections with clear comments
- **styles.css**: Modular CSS with responsive breakpoints
- **index.html**: Semantic HTML structure

### Adding New Features

1. Add HTML structure in `index.html`
2. Add styles in `css/styles.css`
3. Add JavaScript logic in `js/main.js`
4. Update localStorage keys if needed
5. Test across different browsers and devices

## 📄 License

This project is created for educational purposes as part of Assignment 2.

## 🙏 Acknowledgments

- **Wger API** - For providing exercise data
- Modern web standards for localStorage and Fetch API

## 📞 Support

For issues or questions:
1. Check the browser console for errors
2. Verify localStorage is enabled in your browser
3. Ensure JavaScript is enabled
4. Check network connectivity for API calls

---

**Built with ❤️ for fitness professionals**

