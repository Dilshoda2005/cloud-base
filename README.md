# Cloud Resume Builder

Professional resume builder application built with React and Tailwind CSS with Google Drive integration.

## Features

- 📝 Multiple resume templates (Professional, Creative, Developer, Academic, Minimal)
- 🎨 Modern dark theme with gradient effects
- 📄 Export resume as PDF
- ☁️ Save resume directly to Google Drive
- 👁️ Real-time preview
- 📱 Responsive design

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Google Drive Integration Setup

To enable Google Drive save functionality:

#### Step 1: Create a Google Cloud Project
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project
3. Enable the **Google Drive API** in the project

#### Step 2: Create OAuth 2.0 Credentials
1. Go to **Credentials** in the left sidebar
2. Click **Create Credentials** → **OAuth 2.0 Client ID**
3. Choose **Web Application** as the application type
4. Add the following to **Authorized JavaScript origins**:
   - `http://localhost:5173`
   - `http://localhost:5174`
   - `http://localhost:5175`
   - Your production domain (when deploying)

5. Add to **Authorized redirect URIs**:
   - `http://localhost:5173`
   - Your production domain (when deploying)

6. Copy your **Client ID**

#### Step 3: Add Client ID to Environment Variables
1. Create a `.env` file in the project root (copy from `.env.example`)
2. Add your Google Client ID:
   ```
   VITE_GOOGLE_CLIENT_ID=your_client_id_here
   ```

### 3. Run the Development Server

```bash
npm run dev
```

The app will be available at `http://localhost:5173` (or the next available port)

## Usage

### Creating a Resume

1. **Select Template**: Choose from 5 different templates on the home page
2. **Edit Information**: Fill in your personal info, summary, experience, education, skills, and languages
3. **Preview**: See your resume update in real-time on the right panel
4. **Export Options**:
   - Click **PDF YUKLASH** to download as PDF
   - Click **GOOGLE DRIVE'GA SAQLASH** to save directly to Google Drive

### Templates

- **Professional**: Blue and indigo theme for corporate roles
- **Creative**: Purple and pink theme for creative positions
- **Developer**: Dark slate theme for tech professionals
- **Academic**: Emerald and teal theme for academic content
- **Minimal**: Orange and red theme for minimalist design

## Build for Production

```bash
npm run build
```

The built files will be in the `dist/` directory.

## Technologies Used

- **React** 19.1.0
- **Vite** 7.0.0
- **Tailwind CSS** 4.1.18
- **Lucide React** 0.562.0
- **html2pdf.js** 0.14.0
- **@react-oauth/google** - for Google authentication

## Environment Variables

- `VITE_GOOGLE_CLIENT_ID`: Your Google OAuth 2.0 Client ID (required for Google Drive integration)

## License

MIT

