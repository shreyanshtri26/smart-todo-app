# Smart Todo App

Create and run migrations:

```bash
# Backend setup
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Create migrations
python manage.py makemigrations tasks
python manage.py makemigrations contexts
python manage.py makemigrations ai_engine

# Run migrations
python manage.py migrate

# Create superuser (optional)
python manage.py createsuperuser

# Run server
python manage.py runserver
```

### 21. Frontend Setup Commands

```bash
# Frontend setup
cd frontend

# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build
npm start
```

---

## Key Features Implemented:

### Backend Features:
1. **Django REST Framework** with PostgreSQL database
2. **AI Integration** using Gemini API for:
   - Task prioritization and enhancement
   - Context analysis and insights
   - Smart categorization and suggestions
3. **Comprehensive APIs** for all CRUD operations
4. **Advanced Models** with AI-powered fields
5. **Admin Interface** for easy management

### Frontend Features:
1. **Modern Next.js** application with Tailwind CSS
2. **Responsive Design** with intuitive user interface
3. **Real-time AI Features**:
   - AI-powered task suggestions
   - Context-aware task enhancement
   - Smart priority indicators
4. **Context Management** for daily communications
5. **Analytics Dashboard** with insights

### AI Capabilities:
1. **Context Processing**: Analyzes daily context from multiple sources
2. **Task Prioritization**: Uses AI to rank tasks based on urgency and context
3. **Smart Categorization**: Auto-suggests categories and tags
4. **Deadline Suggestions**: Recommends realistic deadlines
5. **Task Enhancement**: Improves descriptions with context-aware details

The application provides a complete smart todo list solution with AI integration that analyzes user context to provide intelligent task management recommendations.
