# Build stage
FROM node:20-alpine AS builder

WORKDIR /app

# Copy root files
COPY package.json package-lock.json ./
COPY tsconfig.json ./

# Copy package files
COPY packages ./packages

# Install dependencies (from root to handle workspaces)
RUN npm ci

# Build TypeScript
WORKDIR /app/packages/metrics-simulator
RUN npm run build

# Runtime stage
FROM node:20-alpine

WORKDIR /app

# Copy built application from builder
COPY --from=builder /app/packages/metrics-simulator/package.json ./package.json
COPY --from=builder /app/packages/metrics-simulator/dist ./dist
COPY --from=builder /app/node_modules ./node_modules

# Expose port
EXPOSE 4000

# Health check
HEALTHCHECK --interval=10s --timeout=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:4000/health', (res) => { if (res.statusCode !== 200) throw new Error(res.statusCode) })"

# Start application
CMD ["node", "dist/index.js"]
