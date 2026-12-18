# MT2-LABEXAM — Company Employee Directory Application

**Technology:** Node.js, Express.js, MongoDB  
**Part A:** Express REST API using an in-memory JavaScript array.  
**Part B:** MongoDB queries in `employees.mongodb.js`.

> Part A and Part B are independent, as required by the question. Part A does not connect to MongoDB.

## 1. Requirements

Install:
- Node.js (LTS recommended)
- Visual Studio Code (or another editor)
- MongoDB Community Server + `mongosh`, OR MongoDB Compass
- Postman (for API testing)

Check Node and npm in a terminal:
```bash
node -v
npm -v
```

## 2. Run Part A (Express API)

1. Extract the ZIP file.
2. Open the extracted `MT2-LABEXAM` folder in VS Code.
3. Open the VS Code terminal (**Terminal → New Terminal**).
4. Install dependencies:
   ```bash
   npm install
   ```
5. Start the server:
   ```bash
   node expressApp.js
   ```
   Or use `npm start`.

Expected terminal message:
```text
Express Server running at http://localhost:5000
```

6. Open these pages in your browser:
   - `http://localhost:5000/`
   - `http://localhost:5000/contact`
   - `http://localhost:5000/employees`

Keep the terminal open while testing. Press `Ctrl + C` to stop the server.

### API endpoints

| Method | URL | Expected result |
|---|---|---|
| GET | `http://localhost:5000/` | Company welcome page (HTML, 200) |
| GET | `http://localhost:5000/contact` | Contact details (HTML, 200) |
| GET | `http://localhost:5000/employees` | All employees (JSON, 200) |
| GET | `http://localhost:5000/employees?department=IT` | Employees in IT (JSON, 200) |
| GET | `http://localhost:5000/employees/1` | Employee with ID 1 (JSON, 200) |
| GET | `http://localhost:5000/employees/99` | Not found (JSON, 404) |
| POST | `http://localhost:5000/employees` | Add employee (201) |
| PUT | `http://localhost:5000/employees/1` | Update employee (200) |
| DELETE | `http://localhost:5000/employees/1` | Delete employee (200) |
| GET | `http://localhost:5000/unknown` | Unknown route (JSON, 404) |

### Test POST in Postman

1. Select **POST**.
2. Enter `http://localhost:5000/employees`.
3. Open **Body → raw → JSON**.
4. Paste:
   ```json
   {
     "id": 4,
     "name": "Arjun Bose",
     "department": "IT",
     "designation": "Developer",
     "salary": 58000,
     "leavesLeft": 14
   }
   ```
5. Click **Send**. Expected status: **201 Created**.

To test validation, send a missing field or `"salary": -100` (expect 400). To test duplicate ID, POST ID 4 again (expect 409).

### Test PUT in Postman

- Method: `PUT`
- URL: `http://localhost:5000/employees/1`
- Body → raw → JSON:
  ```json
  {
    "designation": "Senior Manager",
    "salary": 62000
  }
  ```
- Expected status: **200 OK**. The ID remains 1 even if an `id` is supplied in the body.

### Test DELETE in Postman

- Method: `DELETE`
- URL: `http://localhost:5000/employees/1`
- Expected status: **200 OK**. A second DELETE returns 404.

### Test invalid JSON

Send a POST to `/employees` with Body → raw → JSON, but enter malformed JSON such as `{ "id": 9, }`. Expected status: **400 Bad Request**.

**Important:** Part A data is stored in memory. Restarting the Node server resets the array to the three initial employees.

## 3. Run Part B (MongoDB)

1. Start MongoDB Community Server (if it is installed as a service, it may already be running).
2. Open a terminal and run:
   ```bash
   mongosh
   ```
   If `mongosh` is not recognized, install MongoDB Shell or use MongoDB Compass.
3. Open `employees.mongodb.js` in VS Code.
4. Copy and run the **SETUP** section first. Run it only once on a fresh database; running it again will cause duplicate-key-free duplicate records because this exercise uses `insertMany`.
5. Run Q5, Q6, Q7, Q8 and Q9 one by one, in order. The file contains each query and a verification query.
6. In Compass, connect to `mongodb://localhost:27017`, open `companyDB`, then `employees`. Use the embedded **Mongosh** tab to run the same commands.

### MongoDB task map

- **Q5:** `insertOne()` Meera Joshi, then find IT employees.
- **Q6:** `$gte` and `$lte` salary range with projection.
- **Q7:** `$in`, leaves filter, descending salary sort.
- **Q8:** `$inc` for IT salaries and `$addToSet` to avoid duplicate `team-lead` skills.
- **Q9:** One ordered `bulkWrite()` containing insert, decrement, upsert, and delete operations.

## 4. Suggested practical demonstration order

1. Show the project structure and `package.json`.
2. Run `node expressApp.js`; show the terminal URL.
3. Open `/` and `/contact` in the browser.
4. Show GET all employees and GET filtered IT employees.
5. Demonstrate GET by ID, POST, PUT, and DELETE in Postman.
6. Demonstrate a 404 and invalid JSON 400 response.
7. Open `employees.mongodb.js` and execute SETUP, Q5–Q9 in order.
8. Show the final MongoDB collection.

## 5. GitHub submission

Create an **empty** GitHub repository named `MT2-LABEXAM`. In the project terminal, run:

```bash
git init
git add .gitignore package.json
git commit -m "Initial project setup"

git add expressApp.js
git commit -m "Add Express employee directory API"

git add employees.mongodb.js
git commit -m "Add MongoDB queries"

git add README.md screenshots
git commit -m "Add documentation and screenshots"

git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/MT2-LABEXAM.git
git push -u origin main
```

Replace `YOUR-USERNAME` with your GitHub username. If Git says `remote origin already exists`, use:
```bash
git remote set-url origin https://github.com/YOUR-USERNAME/MT2-LABEXAM.git
```

## 6. Screenshots for submission

The `screenshots/` folder includes reference previews and a capture checklist. Before submitting, capture your own real screenshots from your machine after running the server and MongoDB:
- server terminal and browser `/` and `/contact`
- Postman GET, POST, PUT, DELETE, and one error response
- MongoDB output for each of Q5–Q9

Save them in `screenshots/` with clear names. The included reference previews are visual guides, not proof that your local environment has been executed.
