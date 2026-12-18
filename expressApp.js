import express from "express";

const app = express();
const PORT = 5000;

// Part A uses an in-memory JavaScript array (no database).
let employees = [
  { id: 1, name: "Anil Kumar", department: "HR", designation: "Manager", salary: 55000, leavesLeft: 12 },
  { id: 2, name: "Pooja Sharma", department: "IT", designation: "Developer", salary: 60000, leavesLeft: 8 },
  { id: 3, name: "Rahul Verma", department: "IT", designation: "Tester", salary: 45000, leavesLeft: 0 }
];

// Logging middleware: runs for every incoming request.
app.use((req, res, next) => {
  console.log(`${new Date().toLocaleString()} | ${req.method} ${req.originalUrl}`);
  next();
});

// Parse JSON request bodies.
app.use(express.json());

// Q1: HTML responses.
app.get("/", (req, res) => {
  res.status(200).type("html").send(`<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Company Employee Directory</title>
<style>
  body{font-family:Arial,sans-serif;background:#f3f6fb;margin:0;color:#172033}
  main{max-width:760px;margin:12vh auto;padding:42px;background:white;border-radius:16px;
  box-shadow:0 12px 35px #17203318;text-align:center}
  h1{color:#174ea6;margin-bottom:12px}p{line-height:1.6;color:#526078}
  a{display:inline-block;margin:12px;padding:11px 18px;background:#174ea6;color:white;
  text-decoration:none;border-radius:8px}
</style></head>
<body><main><h1>Welcome to ABC Technologies</h1>
<p>Employee Directory API is running successfully.</p>
<a href="/contact">Contact & Office Information</a>
<a href="/employees">View Employees (JSON)</a></main></body></html>`);
});

app.get("/contact", (req, res) => {
  res.status(200).type("html").send(`<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Contact | ABC Technologies</title>
<style>
  body{font-family:Arial,sans-serif;background:#f3f6fb;margin:0;color:#172033}
  main{max-width:680px;margin:10vh auto;padding:36px;background:white;border-radius:16px;
  box-shadow:0 12px 35px #17203318}h1{color:#174ea6}
  li{padding:8px 0;color:#526078}a{color:#174ea6}
</style></head><body><main><h1>ABC Technologies</h1>
<h2>Contact & Office Information</h2><ul>
<li><strong>Office address:</strong> 21, Knowledge Park, New Delhi, India</li>
<li><strong>Working hours:</strong> Monday to Friday, 9:00 AM – 6:00 PM</li>
</ul><a href="/">Back to home</a></main></body></html>`);
});

// Q2: Get all employees, optionally filtered by department.
app.get("/employees", (req, res) => {
  const { department } = req.query;
  const result = department
    ? employees.filter((employee) => employee.department.toLowerCase() === String(department).toLowerCase())
    : employees;
  return res.status(200).json(result);
});

// Q2: Get one employee by route parameter.
app.get("/employees/:id", (req, res) => {
  const employee = employees.find((item) => item.id === Number(req.params.id));
  if (!employee) {
    return res.status(404).json({ message: "Employee not found" });
  }
  return res.status(200).json(employee);
});

const requiredFields = ["id", "name", "department", "designation", "salary", "leavesLeft"];

function validateEmployee(data, { partial = false } = {}) {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return "Request body must be a JSON object";
  }

  if (!partial) {
    const missing = requiredFields.filter((field) =>
      data[field] === undefined || data[field] === null || data[field] === ""
    );
    if (missing.length) return `Missing required field(s): ${missing.join(", ")}`;
  } else {
    const editableFields = ["name", "department", "designation", "salary", "leavesLeft"];
    const hasEditableField = editableFields.some((field) => data[field] !== undefined);
    if (!hasEditableField) return "Provide at least one field to update";
  }

  if (data.salary !== undefined &&
      (typeof data.salary !== "number" || !Number.isFinite(data.salary) || data.salary <= 0)) {
    return "Salary must be a positive number";
  }
  if (data.id !== undefined && (!Number.isInteger(Number(data.id)) || Number(data.id) <= 0)) {
    return "ID must be a positive integer";
  }
  if (data.leavesLeft !== undefined &&
      (!Number.isInteger(data.leavesLeft) || data.leavesLeft < 0)) {
    return "leavesLeft must be a non-negative integer";
  }
  for (const field of ["name", "department", "designation"]) {
    if (data[field] !== undefined && (typeof data[field] !== "string" || !data[field].trim())) {
      return `${field} must be a non-empty string`;
    }
  }
  return null;
}

// Q3: Add employee.
app.post("/employees", (req, res) => {
  const validationError = validateEmployee(req.body);
  if (validationError) return res.status(400).json({ message: validationError });

  const newEmployee = { ...req.body, id: Number(req.body.id) };
  if (employees.some((employee) => employee.id === newEmployee.id)) {
    return res.status(409).json({ message: "Employee ID already exists" });
  }

  employees.push(newEmployee);
  return res.status(201).json({
    message: "Employee added successfully",
    employee: newEmployee
  });
});

// Q3: Update employee fields. The route ID is immutable.
app.put("/employees/:id", (req, res) => {
  const employeeId = Number(req.params.id);
  const employeeIndex = employees.findIndex((item) => item.id === employeeId);
  if (employeeIndex === -1) {
    return res.status(404).json({ message: "Employee not found" });
  }

  const validationError = validateEmployee(req.body, { partial: true });
  if (validationError) return res.status(400).json({ message: validationError });

  const { id, ...updates } = req.body; // Ignore ID changes from the request body.
  employees[employeeIndex] = { ...employees[employeeIndex], ...updates, id: employeeId };
  return res.status(200).json({
    message: "Employee updated successfully",
    employee: employees[employeeIndex]
  });
});

// Q3: Delete employee.
app.delete("/employees/:id", (req, res) => {
  const employeeId = Number(req.params.id);
  const employeeIndex = employees.findIndex((item) => item.id === employeeId);
  if (employeeIndex === -1) {
    return res.status(404).json({ message: "Employee not found" });
  }

  const [deletedEmployee] = employees.splice(employeeIndex, 1);
  return res.status(200).json({
    message: "Employee deleted successfully",
    employee: deletedEmployee
  });
});

// Q4: Unknown route handler.
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

// Q4: Central error handler (must have four parameters).
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({ message: "Invalid JSON in request body" });
  }
  console.error("Server error:", err);
  return res.status(500).json({ message: "Internal server error" });
});

app.listen(PORT, () => {
  console.log(`Express Server running at http://localhost:${PORT}`);
});
