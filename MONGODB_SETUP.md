# Rising Army Security Management System - MongoDB Setup

## Complete MongoDB Conversion Status ✅

The application has been successfully converted from MySQL to MongoDB with Mongoose ODM.

### What Was Converted:

1. **Database Connection**: `config/db.js` now uses Mongoose instead of MySQL connection pool
2. **Models Created**: 5 MongoDB models with proper schemas and relationships:
   - Admin (user authentication)
   - Site (security locations)
   - Employee (staff management)
   - Salary (payroll system)
   - Log (activity tracking)

3. **Controllers Updated**: All controllers converted to use Mongoose operations:
   - authController.js - MongoDB authentication with JWT
   - employeeController.js - Employee CRUD with site population
   - siteController.js - Site management with employee count aggregation
   - salaryController.js - Payroll with complex aggregation queries

4. **Main Server**: Updated to use MongoDB connection and enhanced dashboard stats

### Database Setup Options:

#### Option 1: MongoDB Atlas (Cloud - Recommended)
1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free account and cluster
3. Get your connection string
4. Update `.env` file with your MongoDB URI:
   ```
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/rising_army_security?retryWrites=true&w=majority
   ```

#### Option 2: Local MongoDB Installation
```bash
# macOS with Homebrew
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community

# Then use local URI
MONGODB_URI=mongodb://localhost:27017/rising_army_security
```

### Installation & Running:

```bash
# Backend setup
cd backend
npm install
npm run init-db    # Initialize database with sample data
npm run dev        # Start development server

# Frontend setup
cd ../frontend
npm install
npm run dev        # Start React development server
```

### Features Preserved:

- ✅ Role-based authentication (Admin/Viewer)
- ✅ Site management with employee tracking
- ✅ Employee CRUD operations with site assignments
- ✅ Payroll system with salary generation and payment tracking
- ✅ Dashboard with real-time statistics
- ✅ Activity logging for audit trails
- ✅ Data validation and error handling
- ✅ Search and filtering capabilities

### Technical Improvements:

- **Better Performance**: MongoDB aggregation pipelines for complex queries
- **Flexible Schema**: JSON documents allow easier data structure changes
- **Scalability**: MongoDB handles large datasets more efficiently
- **Modern Stack**: Mongoose ODM provides better development experience
- **Data Relationships**: Proper referencing between collections with population

### Ready to Use:

The application is now fully functional with MongoDB. Once you set up your database connection, you can:

1. Initialize sample data with `npm run init-db`
2. Login with: `username: admin, password: admin123`
3. Manage sites, employees, and payroll through the web interface

All original functionality has been preserved while gaining the benefits of a modern NoSQL database system.
