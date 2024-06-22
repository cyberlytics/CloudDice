# Verwende ein Basisimage
FROM node:16-alpine

# Arbeitsverzeichnis setzen
WORKDIR /app

# Abhängigkeiten installieren
COPY package*.json ./

RUN npm install
RUN npm install @emotion/react @emotion/styled

# Anwendung kopieren
COPY . .

ENV PORT=5173

# Port freigeben und Anwendung starten
EXPOSE 5173

CMD ["npm", "run", "dev"]