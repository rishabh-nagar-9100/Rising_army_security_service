# MongoDB Setup Guide for Rising Army Security

## Quick Setup Options

### Option 1: MongoDB Atlas (Cloud) - RECOMMENDED ⭐
This is the easiest and most reliable option.

1. **Sign up**: Go to https://cloud.mongodb.com
2. **Create free cluster**: Choose M0 Sandbox (Free)
3. **Configure access**:
   - Add your IP address to whitelist
   - Create database user with username/password
4. **Get connection string**: 
   ```
   mongodb+srv://username:password@cluster0.mongodb.net/rising_army_security?retryWrites=true&w=majority
   ```
5. **Update backend/.env**:
   ```
   MONGODB_URI=mongodb+srv://username:password@cluster0.mongodb.net/rising_army_security?retryWrites=true&w=majority
   ```

### Option 2: Local MongoDB (Alternative)
If you prefer local setup:

```bash
# Install MongoDB
brew tap mongodb/brew
brew install mongodb-community@8.0

# Start MongoDB service
brew services start mongodb-community@8.0

# Use local connection string
MONGODB_URI=mongodb://localhost:27017/rising_army_security
```

### Option 3: Docker MongoDB (Quick Local)
```bash
# Run MongoDB in Docker
docker run --name mongodb -d -p 27017:27017 mongo:latest

# Use local connection string
MONGODB_URI=mongodb://localhost:27017/rising_army_security
```

## Using MongoDB Compass (GUI)

### For Atlas (Cloud):
1. In Compass, click "New Connection"
2. Paste your Atlas connection string
3. Name: "Rising Army Security - Atlas"
4. Click "Save & Connect"

### For Local:
1. In Compass, use: `mongodb://localhost:27017`
2. Name: "Rising Army Security - Local"
3. Click "Save & Connect"

## Next Steps After Connection

1. **Test Connection**: Your backend should now connect successfully
2. **Initialize Database**: Run `npm run init-db` to add sample data
3. **Access Application**: Frontend at http://localhost:5173, Backend at http://localhost:3001

## Troubleshooting

- **Connection Issues**: Check firewall settings and IP whitelist (for Atlas)
- **Authentication**: Verify username/password are correct
- **Database Name**: Ensure database name matches in connection string

Choose Option 1 (Atlas) for the best experience!
