FROM node:18-alpine

WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm install

# Copy app files
COPY . .

# Build workspace
RUN npm run build --workspaces

EXPOSE 3000

CMD ["npm", "run", "dev:backend"]
