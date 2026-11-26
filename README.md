# Chapter 14 Project 2

Web Development II assignment for browsing textbook adoptions with React, Express, and MongoDB.

## Run locally

Start MongoDB Community Server on port 27017. With Node.js 22 or later installed, run the following in the repository root.

```sh
npm ci
npm run seed
npm start
```

Open http://localhost:3000. The seed command imports 9,046 adoptions. To use a different MongoDB instance, set `MONGODB_URI` in the environment before running both the seed and the server.

For the development and validation results, see [Project_Report.docx](Project_Report.docx).
