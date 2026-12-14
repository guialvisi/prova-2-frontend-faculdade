FROM node:25
WORKDIR /app/resources
COPY resources/package*.json ./
RUN if [ -f package-lock.json ]; then npm ci; else npm install; fi
COPY resources/ ./
CMD ["npm", "run", "build"]
