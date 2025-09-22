# Multi-stage build for both backend API and frontend
FROM node:18-slim as base

# Install pnpm globally
RUN npm install -g pnpm@9.15.4

# Set working directory
WORKDIR /usr/src/app

# Copy package files for dependency installation
COPY package*.json pnpm-lock.yaml ./

# Install dependencies
RUN pnpm install --frozen-lockfile

# Copy source code
COPY . .

# Create logs directory
RUN mkdir -p /usr/src/app/logs

# Backend API stage
FROM base as backend

# Set environment variables for backend
ENV NODE_ENV=production
ENV PORT=3001

# Expose API port
EXPOSE 3001

# Run database migration and start the API
CMD ["sh", "-c", "node migrate.js && node api.js"]

# Frontend build stage
FROM base as frontend-build

# Set working directory for frontend
WORKDIR /usr/src/app/demo-emr-vendor

# Copy frontend package files
COPY demo-emr-vendor/package*.json demo-emr-vendor/pnpm-lock.yaml ./

# Install frontend dependencies
RUN pnpm install --frozen-lockfile

# Copy frontend source code
COPY demo-emr-vendor/ .

# Build the Next.js application
RUN pnpm build

# Production stage with both backend and frontend
FROM node:18-slim as production

# Install pnpm
RUN npm install -g pnpm@9.15.4

# Create app directory
WORKDIR /usr/src/app

# Copy backend dependencies and source
COPY --from=base package*.json pnpm-lock.yaml ./
COPY --from=base . .

# Install only production dependencies for backend
RUN pnpm install --frozen-lockfile --prod

# Copy built frontend
COPY --from=frontend-build /usr/src/app/demo-emr-vendor/.next ./demo-emr-vendor/.next
COPY --from=frontend-build /usr/src/app/demo-emr-vendor/public ./demo-emr-vendor/public
COPY --from=frontend-build /usr/src/app/demo-emr-vendor/package*.json ./demo-emr-vendor/

# Install frontend production dependencies
WORKDIR /usr/src/app/demo-emr-vendor
RUN pnpm install --frozen-lockfile --prod

# Go back to root directory
WORKDIR /usr/src/app

# Create logs directory
RUN mkdir -p /usr/src/app/logs

# Set environment variables
ENV NODE_ENV=production
ENV PORT=3001
ENV NEXT_PORT=3000

# Expose both ports
EXPOSE 3001 3000

# Create startup script
RUN echo '#!/bin/bash\n\
set -e\n\
\n\
echo "🚀 Starting NAMASTE Application..."\n\
\n\
# Function to handle shutdown gracefully\n\
cleanup() {\n\
    echo "🛑 Shutting down services..."\n\
    kill $BACKEND_PID $FRONTEND_PID 2>/dev/null || true\n\
    wait $BACKEND_PID $FRONTEND_PID 2>/dev/null || true\n\
    exit 0\n\
}\n\
\n\
# Set up signal handlers\n\
trap cleanup SIGTERM SIGINT\n\
\n\
# Start backend API\n\
echo "📡 Starting backend API on port 3001..."\n\
node migrate.js && node api.js &\n\
BACKEND_PID=$!\n\
\n\
# Wait for backend to be ready\n\
echo "⏳ Waiting for backend to be ready..."\n\
sleep 10\n\
\n\
# Start frontend Next.js app\n\
echo "🎨 Starting frontend on port 3000..."\n\
cd demo-emr-vendor && pnpm start &\n\
FRONTEND_PID=$!\n\
\n\
echo "✅ Both services started successfully!"\n\
echo "   Backend API: http://localhost:3001"\n\
echo "   Frontend: http://localhost:3000"\n\
\n\
# Wait for both processes\n\
wait $BACKEND_PID $FRONTEND_PID' > /usr/src/app/start.sh && chmod +x /usr/src/app/start.sh

# Start both services
CMD ["/usr/src/app/start.sh"]
