# Use official Node.js image with full glibc support
FROM node:18-slim

# Create app directory
WORKDIR /usr/src/app

# Install app dependencies
COPY package*.json ./
RUN npm install --production

# Bundle app source (excluding frontend via .dockerignore)
COPY . .

# Create directory for database and logs
RUN mkdir -p /usr/src/app/data

# Expose the correct port (API runs on 3001)
EXPOSE 3001

# Set environment variables
ENV NODE_ENV=production
ENV PORT=3001

# Run the API microservice
CMD ["node", "api.js"]
