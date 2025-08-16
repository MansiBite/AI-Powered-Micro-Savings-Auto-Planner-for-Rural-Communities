# AI-Powered Micro-Savings & Investment Advisor

A comprehensive FinTech web application with AI-powered investment recommendations, crypto integration, and gamification features designed for rural users.

## 🚀 Features

- **AI-Powered Recommendations**: Machine learning-based investment suggestions
- **Crypto Integration**: Real-time cryptocurrency prices via CoinGecko API
- **Mutual Fund Data**: Live mutual fund information via MFAPI
- **Gamification**: Badges, milestones, and streak tracking
- **Investment Simulation**: Portfolio simulation and projection tools
- **Responsive Design**: Modern UI/UX with Material-UI components
- **Secure Authentication**: JWT-based authentication with refresh tokens

## 🏗️ Architecture

- **Frontend**: React + TypeScript + Vite + Material-UI + Redux Toolkit
- **Backend**: FastAPI + Python + SQLAlchemy + Alembic
- **Database**: PostgreSQL
- **External APIs**: CoinGecko (crypto), MFAPI (mutual funds)
- **AI/ML**: scikit-learn, pandas, numpy for recommendations

## 📋 Prerequisites

- **Docker & Docker Compose** (for database)
- **Python 3.9+** (for backend)
- **Node.js 16+** (for frontend)
- **Git**

## 🛠️ Quick Start

### 1. Clone the Repository

```bash
git clone <repository-url>
cd fintech-ai-advisor
```

### 2. Environment Setup

Create a `.env` file in the root directory with the following content:

```env
# Database Configuration
POSTGRES_USER=fin
POSTGRES_PASSWORD=fin
POSTGRES_DB=fintech
POSTGRES_HOST=postgres
POSTGRES_PORT=5432
DATABASE_URL=postgresql://fin:fin@postgres:5432/fintech

# JWT Configuration
JWT_SECRET=dev_secret_key_change_in_production
ACCESS_TOKEN_EXPIRE_MINUTES=60
REFRESH_TOKEN_EXPIRE_DAYS=7

# Application URLs
FRONTEND_URL=http://localhost:5173
BACKEND_URL=http://localhost:8000

# External APIs
COINGECKO_BASE=https://api.coingecko.com/api/v3
MFAPI_BASE=https://api.mfapi.in

# Demo User Credentials
DEMO_USER_EMAIL=demo@fin.com
DEMO_USER_PASSWORD=Demo@1234
FIRST_SUPERUSER_EMAIL=demo@fin.com
FIRST_SUPERUSER_PASSWORD=Demo@1234

# PgAdmin Configuration
PGADMIN_DEFAULT_EMAIL=admin@admin.com
PGADMIN_DEFAULT_PASSWORD=admin

# Development Settings
DEBUG=true
ENVIRONMENT=development
```

### 3. Start the Database

```bash
# Start PostgreSQL and PgAdmin
docker-compose up -d db pgadmin
```

### 4. Start the Backend

#### Windows (PowerShell):
```powershell
cd backend
.\scripts\start.ps1
```

#### macOS/Linux:
```bash
cd backend
chmod +x scripts/start.sh
./scripts/start.sh
```

#### Manual Setup:
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
python scripts/init_db.py
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

### 5. Start the Frontend

#### Windows (PowerShell):
```powershell
cd frontend
.\scripts\start.ps1
```

#### macOS/Linux:
```bash
cd frontend
chmod +x scripts/start.sh
./scripts/start.sh
```

#### Manual Setup:
```bash
cd frontend
npm install
npm run dev
```

## 🌐 Access the Application

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:8000
- **API Documentation**: http://localhost:8000/docs
- **PgAdmin**: http://localhost:5052

## 🔑 Demo Credentials

- **Email**: demo@fin.com
- **Password**: Demo@1234

## 📁 Project Structure

```
fintech-ai-advisor/
├── backend/
│   ├── app/
│   │   ├── api/endpoints/     # API endpoints
│   │   ├── core/              # Configuration & security
│   │   ├── crud/              # Database operations
│   │   ├── db/                # Database setup
│   │   ├── models/            # SQLAlchemy models
│   │   ├── schemas/           # Pydantic schemas
│   │   └── services/          # Business logic
│   ├── migrations/            # Database migrations
│   ├── scripts/               # Setup scripts
│   └── tests/                 # Backend tests
├── frontend/
│   ├── src/
│   │   ├── components/        # React components
│   │   ├── contexts/          # React contexts
│   │   ├── features/          # Redux slices
│   │   ├── layouts/           # Layout components
│   │   ├── pages/             # Page components
│   │   ├── services/          # API services
│   │   ├── store/             # Redux store
│   │   └── types/             # TypeScript types
│   └── scripts/               # Frontend scripts
├── postgres/                  # Database initialization
└── docker-compose.yml         # Docker configuration
```

## 🔧 Development

### Backend Development

The backend uses FastAPI with the following key features:

- **Authentication**: JWT-based with refresh tokens
- **Database**: PostgreSQL with SQLAlchemy ORM
- **Migrations**: Alembic for database schema management
- **Validation**: Pydantic for request/response validation
- **Testing**: pytest for unit and integration tests

### Frontend Development

The frontend uses React with the following key features:

- **State Management**: Redux Toolkit with RTK Query
- **UI Framework**: Material-UI (MUI)
- **Routing**: React Router v6
- **Forms**: Formik with Yup validation
- **Charts**: Chart.js with react-chartjs-2

### API Endpoints

#### Authentication
- `POST /auth/login` - User login
- `POST /auth/register` - User registration
- `POST /auth/refresh` - Refresh access token
- `POST /auth/logout` - User logout

#### Users
- `GET /users/me` - Get current user
- `PUT /users/profile` - Update user profile
- `PUT /users/settings` - Update user settings

#### Investments
- `GET /investments` - Get user investments
- `POST /investments` - Create new investment
- `PUT /investments/{id}` - Update investment
- `DELETE /investments/{id}` - Delete investment

#### Crypto
- `GET /crypto/prices` - Get crypto prices
- `GET /crypto/holdings` - Get user crypto holdings
- `POST /crypto/holdings` - Add crypto holding

#### Recommendations
- `GET /recommendations/portfolio` - Get investment recommendations
- `POST /recommendations/simulate` - Simulate investment returns
- `GET /recommendations/analyze-risk` - Analyze risk profile

#### Gamification
- `GET /gamification/badges` - Get user badges
- `GET /gamification/milestones` - Get user milestones
- `GET /gamification/streaks` - Get user streaks

## 🧪 Testing

### Backend Tests
```bash
cd backend
pytest
```

### Frontend Tests
```bash
cd frontend
npm test
```

## 🚀 Deployment

### Production Environment Variables

Update the `.env` file with production values:

```env
DEBUG=false
ENVIRONMENT=production
JWT_SECRET=your_secure_jwt_secret_here
DATABASE_URL=postgresql://user:password@host:port/database
```

### Docker Deployment

```bash
# Build and start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Ensure all tests pass
6. Submit a pull request

## 📝 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the API documentation at http://localhost:8000/docs
- Review the code comments for implementation details

## 🔄 Updates

To update the application:

1. Pull the latest changes: `git pull origin main`
2. Update dependencies:
   - Backend: `pip install -r requirements.txt`
   - Frontend: `npm install`
3. Run database migrations: `python scripts/init_db.py`
4. Restart the services

---

**Note**: This is a development setup. For production deployment, ensure proper security configurations, environment variables, and SSL certificates are in place.
