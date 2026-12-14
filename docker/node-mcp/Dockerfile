FROM node:25
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY _mcp.js ./
COPY app/ ./app/
COPY database/ ./database/
COPY utils/ ./utils/
COPY bootstrap/ ./bootstrap/
CMD ["node", "_mcp.js"]
