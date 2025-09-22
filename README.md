# SpamSafe Analyzer

A comprehensive file and document analysis platform for detecting spam, malware, and security threats in various file formats.

## 🚀 Features

- **Multi-format Support**: Analyze PDFs, Word documents, Excel spreadsheets, text files, and more
- **Advanced Threat Detection**: Static analysis, metadata analysis, and dynamic sandbox analysis
- **Security Indicators**: Detect suspicious keywords, executable files, and malicious patterns
- **Real-time Analysis**: Background processing with status tracking
- **User Management**: Role-based access control with admin and user roles
- **Comprehensive Reporting**: Detailed analysis reports with threat assessments
- **Modern UI**: Responsive design with dark mode support

## 📁 Supported File Types

- **Documents**: PDF, DOC, DOCX, RTF
- **Spreadsheets**: XLS, XLSX, CSV
- **Text Files**: TXT, HTML, XML, JSON
- **Maximum Size**: 50MB per file

## 🏗️ Architecture

### Backend
- **Node.js** with Express.js framework
- **MySQL** database with Sequelize ORM
- **File Processing**: PDF parsing, document analysis, text extraction
- **Security**: JWT authentication, role-based permissions
- **File Storage**: Secure upload handling with multer

### Frontend
- **React.js** with modern hooks and context
- **Tailwind CSS** for responsive styling
- **Drag & Drop**: Intuitive file upload interface
- **Real-time Updates**: Live status tracking and history

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ 
- MySQL 8.0+
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd SpamSafe-Analyzer
   ```

2. **Backend Setup**
   ```bash
   cd backend
   npm install
   cp env.example .env
   # Configure your .env file with database and other settings
   npm run db:setup
   npm run dev
   ```

3. **Frontend Setup**
   ```bash
   cd frontend
   npm install
   npm start
   ```

4. **Access the Application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:3001

## 🔧 Configuration

### Environment Variables

Create a `.env` file in the backend directory:

```env
# Database
DB_HOST=localhost
DB_PORT=3306
DB_NAME=spamsafe_analyzer
DB_USER=your_username
DB_PASSWORD=your_password

# JWT
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRES_IN=24h

# Server
PORT=3001
NODE_ENV=development

# File Upload
MAX_FILE_SIZE=52428800
UPLOAD_DIR=./uploads
```

### Database Setup

The application includes automatic database migrations and seeding:

```bash
# Run migrations
npm run db:migrate

# Seed initial data
npm run db:seed

# Reset database (migrate + seed)
npm run db:reset
```

## 📊 Analysis Features

### Static Analysis
- File metadata extraction
- Content analysis and keyword detection
- Security indicator identification
- File type validation

### Threat Detection
- Suspicious keyword scanning
- Executable file detection
- Malicious pattern recognition
- Risk scoring and classification

### File Processing
- PDF text extraction and analysis
- Word document content parsing
- Text file keyword scanning
- Metadata analysis

## 🔐 Security Features

- **Authentication**: JWT-based user authentication
- **Authorization**: Role-based access control
- **File Validation**: Type checking and size limits
- **Input Sanitization**: Protection against malicious uploads
- **Rate Limiting**: API request throttling

## 📱 User Interface

### Dashboard
- File upload with drag & drop
- Analysis history and status
- Threat overview and statistics
- User profile management

### Analysis Results
- Detailed threat assessment
- Security indicators breakdown
- File metadata display
- Export capabilities

## 🧪 Testing

```bash
# Backend tests
cd backend
npm test

# Frontend tests
cd frontend
npm test
```

## 📈 Performance

- **File Processing**: Optimized for documents up to 50MB
- **Database**: Indexed queries for fast retrieval
- **Caching**: Duplicate file detection and result caching
- **Background Processing**: Non-blocking analysis execution

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the documentation
- Contact the development team

## 🔄 Changelog

### v2.0.0 - File Analysis Focus
- Complete restructure from URL/email analysis to file analysis
- Added support for PDF, Word, Excel, and text files
- Implemented file upload with drag & drop
- Enhanced security analysis and threat detection
- Updated UI for file-centric workflow

### v1.0.0 - Initial Release
- URL and email analysis capabilities
- Basic threat detection
- User management system
- Reporting functionality # spamsafe
