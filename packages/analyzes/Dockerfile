# Build stage
FROM node:24-alpine AS builder

WORKDIR /app

# Copy root files
COPY package.json package-lock.json ./
COPY tsconfig.json ./

# Copy package files
COPY packages ./packages

# Install dependencies (from root to handle workspaces)
RUN npm ci

# Build TypeScript
WORKDIR /app/packages/analyzes
RUN npm run build

# Runtime stage
FROM node:24-alpine

WORKDIR /app

# Install Python for analysis scripts
RUN apk add --no-cache python3 py3-pip

# Copy built application from builder
COPY --from=builder /app/packages/analyzes/package.json ./package.json
COPY --from=builder /app/packages/analyzes/dist ./dist
COPY --from=builder /app/node_modules ./node_modules

# Copy scripts directory
COPY --from=builder /app/packages/analyzes/scripts ./scripts

# Create data directory for storage
RUN mkdir -p /app/data

# Expose port
EXPOSE 3001

# Health check
HEALTHCHECK --interval=10s --timeout=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3001/health', (res) => { if (res.statusCode !== 200) throw new Error(res.statusCode) })"

# Start application
CMD ["node", "dist/main.js"]
