FROM node:23-alpine

WORKDIR /app

COPY package*.json ./

# Install dependencies (including devDependencies for types, but we only need production for running if we pruned, 
# but here we just install everything to be safe and simple as per "no build step" instruction)
RUN npm install

COPY . .

EXPOSE 3000

# Run directly with experimental strip types
CMD ["node", "--experimental-strip-types", "server.ts"]
