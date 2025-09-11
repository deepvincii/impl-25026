# Use official Node.js image with full glibc support
FROM node:18-slim

# Create app directory
WORKDIR /usr/src/app

# Install app dependencies
COPY package*.json ./
RUN npm install --production

# Bundle app source (excluding frontend via .dockerignore)
COPY . .

# Create directory for logs
RUN mkdir -p /usr/src/app/logs

# Expose the correct port (API runs on 3001)
EXPOSE 3001

# Set environment variables
ENV NODE_ENV=production
ENV PORT=3001

# Run database migration and start the API microservice
CMD ["sh", "-c", "node migrate.js && node api.js"]
