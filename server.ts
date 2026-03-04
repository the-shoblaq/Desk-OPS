import express from "express";
import { createServer as createViteServer } from "vite";
import { WebSocketServer, WebSocket } from "ws";
import http from "http";
import Database from "better-sqlite3";
import path from "path";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import * as dotenv from "dotenv";

dotenv.config();

const db = new Database("ops_desk.db");
const PORT = 3000;
const JWT_SECRET = process.env.JWT_SECRET || "fallback-secret";

// --- Database Initialization ---
function initDb() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS roles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT UNIQUE NOT NULL,
      permissions TEXT NOT NULL, -- JSON string
      is_deleted INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      full_name TEXT NOT NULL,
      role_id INTEGER NOT NULL,
      command_id TEXT NOT NULL,
      last_login DATETIME,
      is_deleted INTEGER DEFAULT 0,
      FOREIGN KEY (role_id) REFERENCES roles(id)
    );

    CREATE TABLE IF NOT EXISTS ob_entries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      entry_id TEXT UNIQUE NOT NULL, -- e.g. CMD-LAG-2026-00045
      type TEXT NOT NULL,
      narration TEXT NOT NULL,
      status TEXT DEFAULT 'Routine', -- Routine, Sensitive, Classified, Dispatched
      created_by INTEGER NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      is_deleted INTEGER DEFAULT 0,
      FOREIGN KEY (created_by) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS vide_references (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      source_ob_id INTEGER NOT NULL,
      target_ob_id INTEGER NOT NULL,
      relationship_type TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      is_deleted INTEGER DEFAULT 0,
      FOREIGN KEY (source_ob_id) REFERENCES ob_entries(id),
      FOREIGN KEY (target_ob_id) REFERENCES ob_entries(id)
    );

    CREATE TABLE IF NOT EXISTS movements (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      officer_name TEXT NOT NULL,
      vehicle_id TEXT,
      destination TEXT NOT NULL,
      time_out DATETIME DEFAULT CURRENT_TIMESTAMP,
      time_in DATETIME,
      status TEXT DEFAULT 'Active', -- Active, Returned, Overdue
      created_by INTEGER NOT NULL,
      is_deleted INTEGER DEFAULT 0,
      FOREIGN KEY (created_by) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS vip_arrivals (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      officer_name TEXT NOT NULL,
      rank TEXT NOT NULL,
      purpose TEXT NOT NULL,
      arrival_time DATETIME DEFAULT CURRENT_TIMESTAMP,
      departure_time DATETIME,
      status TEXT DEFAULT 'On-Site',
      created_by INTEGER NOT NULL,
      is_deleted INTEGER DEFAULT 0,
      FOREIGN KEY (created_by) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS visitors (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      full_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      id_number TEXT,
      escort_officer TEXT,
      entry_time DATETIME DEFAULT CURRENT_TIMESTAMP,
      exit_time DATETIME,
      is_blacklisted INTEGER DEFAULT 0,
      created_by INTEGER NOT NULL,
      is_deleted INTEGER DEFAULT 0,
      FOREIGN KEY (created_by) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS handovers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      outgoing_officer_id INTEGER NOT NULL,
      incoming_officer_id INTEGER NOT NULL,
      shift_summary TEXT NOT NULL,
      pending_issues TEXT,
      arms_status TEXT,
      incident_status TEXT,
      supervisor_id INTEGER,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
      is_deleted INTEGER DEFAULT 0,
      FOREIGN KEY (outgoing_officer_id) REFERENCES users(id),
      FOREIGN KEY (incoming_officer_id) REFERENCES users(id),
      FOREIGN KEY (supervisor_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS incidents (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      incident_id TEXT UNIQUE NOT NULL,
      category TEXT NOT NULL,
      threat_level TEXT NOT NULL, -- Low, Medium, High, Critical
      location TEXT NOT NULL,
      latitude REAL,
      longitude REAL,
      description TEXT NOT NULL,
      status TEXT DEFAULT 'Logged', -- Logged, Escalated, Updated, Closed
      created_by INTEGER NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      is_deleted INTEGER DEFAULT 0,
      FOREIGN KEY (created_by) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS arms_inventory (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      weapon_type TEXT NOT NULL,
      serial_number TEXT UNIQUE NOT NULL,
      status TEXT DEFAULT 'Available', -- Available, Issued, Maintenance
      is_deleted INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS arms_issuance (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      inventory_id INTEGER NOT NULL,
      officer_id INTEGER NOT NULL,
      quantity INTEGER DEFAULT 1,
      time_issued DATETIME DEFAULT CURRENT_TIMESTAMP,
      time_returned DATETIME,
      issued_by INTEGER NOT NULL,
      is_deleted INTEGER DEFAULT 0,
      FOREIGN KEY (inventory_id) REFERENCES arms_inventory(id),
      FOREIGN KEY (issued_by) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS suspects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      full_name TEXT NOT NULL,
      alias TEXT,
      gender TEXT,
      age INTEGER,
      offense TEXT NOT NULL,
      detention_date DATETIME DEFAULT CURRENT_TIMESTAMP,
      cell_number TEXT,
      status TEXT DEFAULT 'In Custody', -- In Custody, Released, Transferred, Deceased
      created_by INTEGER NOT NULL,
      is_deleted INTEGER DEFAULT 0,
      FOREIGN KEY (created_by) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS suspect_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      suspect_id INTEGER NOT NULL,
      log_type TEXT NOT NULL, -- Feeding, Visit, Medical, Statement, Court
      details TEXT NOT NULL,
      logged_by INTEGER NOT NULL,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (suspect_id) REFERENCES suspects(id),
      FOREIGN KEY (logged_by) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS staff_records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      service_number TEXT UNIQUE NOT NULL,
      rank TEXT NOT NULL,
      full_name TEXT NOT NULL,
      gender TEXT,
      unit TEXT,
      role TEXT,
      phone_number TEXT,
      status TEXT DEFAULT 'Active', -- Active, Detached, Suspended
      date_posted DATE,
      clearance_level TEXT DEFAULT 'Routine', -- Routine, Sensitive, Classified, Top Secret
      command_id TEXT NOT NULL,
      is_deleted INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS duty_officer_assignments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      start_date DATE NOT NULL,
      end_date DATE NOT NULL,
      command_id TEXT NOT NULL,
      is_deleted INTEGER DEFAULT 0,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS shifts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      type TEXT NOT NULL, -- Day, Night
      start_time DATETIME DEFAULT CURRENT_TIMESTAMP,
      end_time DATETIME,
      user_id INTEGER NOT NULL,
      status TEXT DEFAULT 'Active', -- Active, Completed
      command_id TEXT NOT NULL,
      is_deleted INTEGER DEFAULT 0,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS audit_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      action TEXT NOT NULL,
      module TEXT NOT NULL,
      details TEXT,
      hash TEXT,
      previous_hash TEXT,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );
  `);

  // Seed Roles
  const roles = [
    { name: 'Command Admin', permissions: 'manage_users,manage_staff,view_all,report_gen,audit_read,approve_handover' },
    { name: 'Duty Officer', permissions: 'approve_ob,approve_incident,view_arms,view_movements,daily_sitrep,operational_remarks,sign_off_shift' },
    { name: 'Desk Writer (Day)', permissions: 'create_ob,log_movement,record_incident,log_vip,log_visitor,prepare_handover' },
    { name: 'Desk Writer (Night)', permissions: 'create_ob,log_movement,record_incident,log_vip,log_visitor,prepare_handover' },
    { name: 'Armoury Officer', permissions: 'manage_arms,issue_arms,return_arms,arms_report' },
    { name: 'Intelligence Officer', permissions: 'view_all,incident_analysis' },
    { name: 'Super Admin', permissions: '*' }
  ];

  const insertRole = db.prepare('INSERT OR IGNORE INTO roles (name, permissions) VALUES (?, ?)');
  roles.forEach(r => insertRole.run(r.name, r.permissions));

  // Seed Initial Admin
  const adminPassword = bcrypt.hashSync("AdminPassword123!", 10);
  db.prepare(`
    INSERT OR IGNORE INTO users (username, password, full_name, role_id, command_id)
    VALUES (?, ?, ?, (SELECT id FROM roles WHERE name = 'Super Admin'), ?)
  `).run("admin", adminPassword, "System Administrator", "HQ-NAT");
}

initDb();

// Migration: Ensure new columns exist
const migrations = [
  { table: 'incidents', column: 'latitude', type: 'REAL' },
  { table: 'incidents', column: 'longitude', type: 'REAL' },
  { table: 'audit_logs', column: 'hash', type: 'TEXT' },
  { table: 'audit_logs', column: 'previous_hash', type: 'TEXT' },
  { table: 'vip_arrivals', column: 'departure_time', type: 'DATETIME' },
  { table: 'ob_entries', column: 'attachment_data', type: 'TEXT' },
  { table: 'ob_entries', column: 'command_code', type: 'TEXT' },
  { table: 'ob_entries', column: 'sequence_number', type: 'INTEGER' },
  { table: 'ob_entries', column: 'monthly_sequence', type: 'INTEGER' },
  { table: 'ob_entries', column: 'subject', type: 'TEXT' },
  { table: 'ob_entries', column: 'cross_reference_id', type: 'INTEGER' },
  { table: 'ob_entries', column: 'writer_service_number', type: 'TEXT' },
  { table: 'ob_entries', column: 'is_important', type: 'INTEGER DEFAULT 0' },
  { table: 'ob_entries', column: 'correction_details', type: 'TEXT' },
  { table: 'ob_entries', column: 'authorized_by', type: 'INTEGER' },
  { table: 'users', column: 'status', type: "TEXT DEFAULT 'Active'" },
  { table: 'arms_issuance', column: 'staff_id', type: 'INTEGER' }
];

migrations.forEach(m => {
  try {
    db.exec(`ALTER TABLE ${m.table} ADD COLUMN ${m.column} ${m.type}`);
  } catch (e) {}
});

// Migration: Ensure is_deleted column exists in all tables
const tablesToMigrate = [
  'roles', 'users', 'ob_entries', 'vide_references', 'movements', 
  'vip_arrivals', 'visitors', 'handovers', 'incidents', 
  'arms_inventory', 'arms_issuance', 'suspects', 'staff_records',
  'duty_officer_assignments', 'shifts'
];
tablesToMigrate.forEach(table => {
  try {
    db.exec(`ALTER TABLE ${table} ADD COLUMN is_deleted INTEGER DEFAULT 0`);
  } catch (e) {
    // Column likely already exists, ignore error
  }
});

// --- Server Setup ---
async function startServer() {
  const app = express();
  const server = http.createServer(app);
  const wss = new WebSocketServer({ server });
  const crypto = await import('crypto');

  app.use(express.json({ limit: '10mb' }));

  // WebSocket Broadcast
  function broadcast(data: any) {
    wss.clients.forEach(client => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(JSON.stringify(data));
      }
    });
  }

  // --- Middleware ---
  
  const authenticate = (req: any, res: any, next: any) => {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return res.status(401).json({ error: "Unauthorized" });
    try {
      req.user = jwt.verify(token, JWT_SECRET);
      next();
    } catch (e) {
      res.status(401).json({ error: "Invalid token" });
    }
  };

  const checkPermission = (permission: string) => {
    return (req: any, res: any, next: any) => {
      const user = db.prepare(`
        SELECT r.permissions 
        FROM users u 
        JOIN roles r ON u.role_id = r.id 
        WHERE u.id = ? AND u.is_deleted = 0
      `).get(req.user.id) as any;

      if (!user) return res.status(403).json({ error: "User not found or disabled" });
      
      const perms = user.permissions.split(',');
      if (perms.includes('*') || perms.includes(permission)) {
        next();
      } else {
        res.status(403).json({ error: "Insufficient permissions" });
      }
    };
  };

  // Audit Logger Middleware with Cryptographic Hashing and Diffing
  const auditLog = (module: string, action: string, tableName?: string) => {
    return (req: any, res: any, next: any) => {
      let oldData: any = null;
      if (tableName && req.params.id) {
        try {
          oldData = db.prepare(`SELECT * FROM ${tableName} WHERE id = ?`).get(req.params.id);
        } catch (e) {}
      }

      const originalSend = res.send;
      res.send = function (data: any) {
        if (res.statusCode >= 200 && res.statusCode < 300 && req.user) {
          try {
            const lastLog = db.prepare("SELECT hash FROM audit_logs ORDER BY id DESC LIMIT 1").get() as any;
            const previousHash = lastLog ? lastLog.hash : '0';
            
            let details = JSON.stringify(req.body);
            if (oldData) {
              const diff: any = {};
              Object.keys(req.body).forEach(key => {
                if (oldData[key] !== undefined && oldData[key] !== req.body[key]) {
                  diff[key] = { old: oldData[key], new: req.body[key] };
                }
              });
              details = JSON.stringify({ body: req.body, changes: diff });
            }

            const logData = {
              user_id: req.user.id,
              action,
              module,
              details,
              previous_hash: previousHash,
              timestamp: new Date().toISOString()
            };

            const hash = crypto.createHash('sha256').update(JSON.stringify(logData)).digest('hex');
            
            db.prepare(`
              INSERT INTO audit_logs (user_id, action, module, details, hash, previous_hash)
              VALUES (?, ?, ?, ?, ?, ?)
            `).run(req.user.id, action, module, logData.details, hash, previousHash);
          } catch (e) {
            console.error('Audit logging failed:', e);
          }
        }
        return originalSend.apply(res, arguments as any);
      };
      next();
    };
  };

  // --- API Routes ---

  app.post("/api/login", (req, res) => {
    const { username, password } = req.body;
    const user = db.prepare(`
      SELECT u.*, r.name as role_name, r.permissions 
      FROM users u 
      JOIN roles r ON u.role_id = r.id 
      WHERE u.username = ? AND u.is_deleted = 0
    `).get(username) as any;

    if (user && bcrypt.compareSync(password, user.password)) {
      const token = jwt.sign({ id: user.id, role: user.role_name, command: user.command_id }, JWT_SECRET);
      
      // Log login
      db.prepare("INSERT INTO audit_logs (user_id, action, module) VALUES (?, 'LOGIN', 'AUTH')").run(user.id);
      
      res.json({ token, user: { id: user.id, username: user.username, role: user.role_name, fullName: user.full_name } });
    } else {
      res.status(401).json({ error: "Invalid credentials" });
    }
  });

  // OB Entries with Search
  app.get("/api/ob", authenticate, (req, res) => {
    const { q, type, status, start_date, end_date } = req.query;
    let query = "SELECT * FROM ob_entries WHERE is_deleted = 0";
    const params: any[] = [];

    if (q) {
      query += " AND (narration LIKE ? OR subject LIKE ?)";
      params.push(`%${q}%`, `%${q}%`);
    }
    if (type) {
      query += " AND type = ?";
      params.push(type);
    }
    if (status) {
      query += " AND status = ?";
      params.push(status);
    }
    if (start_date && end_date) {
      query += " AND created_at BETWEEN ? AND ?";
      params.push(start_date, end_date);
    }

    query += " ORDER BY created_at DESC";
    const entries = db.prepare(query).all(...params);
    res.json(entries);
  });

  // Staff Records
  app.get("/api/staff", authenticate, (req, res) => {
    const staff = db.prepare("SELECT * FROM staff_records WHERE is_deleted = 0").all();
    res.json(staff);
  });

  app.post("/api/staff", authenticate, checkPermission('manage_staff'), auditLog('STAFF', 'CREATE'), (req: any, res) => {
    const { service_number, rank, full_name, gender, unit, role, phone_number, status, date_posted, clearance_level, command_id } = req.body;
    const result = db.prepare(`
      INSERT INTO staff_records (service_number, rank, full_name, gender, unit, role, phone_number, status, date_posted, clearance_level, command_id)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(service_number, rank, full_name, gender, unit, role, phone_number, status || 'Active', date_posted, clearance_level || 'Routine', command_id);
    res.json({ id: result.lastInsertRowid });
  });

  app.put("/api/staff/:id", authenticate, checkPermission('manage_staff'), auditLog('STAFF', 'UPDATE', 'staff_records'), (req, res) => {
    const { rank, full_name, gender, unit, role, phone_number, status, date_posted, clearance_level } = req.body;
    db.prepare(`
      UPDATE staff_records 
      SET rank = ?, full_name = ?, gender = ?, unit = ?, role = ?, phone_number = ?, status = ?, date_posted = ?, clearance_level = ?
      WHERE id = ? AND is_deleted = 0
    `).run(rank, full_name, gender, unit, role, phone_number, status, date_posted, clearance_level, req.params.id);
    res.json({ success: true });
  });

  // Shifts
  app.get("/api/shifts", authenticate, (req, res) => {
    const shifts = db.prepare(`
      SELECT s.*, u.full_name as user_name 
      FROM shifts s 
      JOIN users u ON s.user_id = u.id 
      WHERE s.is_deleted = 0 
      ORDER BY s.start_time DESC
    `).all();
    res.json(shifts);
  });

  app.post("/api/shifts/start", authenticate, auditLog('SHIFTS', 'START'), (req: any, res) => {
    const { type } = req.body;
    const result = db.prepare(`
      INSERT INTO shifts (type, user_id, command_id)
      VALUES (?, ?, ?)
    `).run(type, req.user.id, req.user.command);
    res.json({ id: result.lastInsertRowid });
  });

  app.post("/api/shifts/end/:id", authenticate, auditLog('SHIFTS', 'END'), (req: any, res) => {
    db.prepare(`
      UPDATE shifts SET status = 'Completed', end_time = CURRENT_TIMESTAMP
      WHERE id = ? AND user_id = ?
    `).run(req.params.id, req.user.id);
    res.json({ success: true });
  });

  // Duty Officer Assignments
  app.get("/api/do-assignments", authenticate, (req: any, res) => {
    const assignments = db.prepare(`
      SELECT d.*, u.full_name as user_name 
      FROM duty_officer_assignments d 
      JOIN users u ON d.user_id = u.id 
      WHERE d.is_deleted = 0
    `).all();
    res.json(assignments);
  });

  app.post("/api/do-assignments", authenticate, checkPermission('manage_users'), auditLog('DO_ASSIGNMENT', 'CREATE'), (req: any, res) => {
    const { user_id, start_date, end_date } = req.body;
    const result = db.prepare(`
      INSERT INTO duty_officer_assignments (user_id, start_date, end_date, command_id)
      VALUES (?, ?, ?, ?)
    `).run(user_id, start_date, end_date, req.user.command);
    res.json({ id: result.lastInsertRowid });
  });

  // Monthly Report Data
  app.get("/api/reports/monthly", authenticate, checkPermission('report_gen'), (req: any, res) => {
    const { month, year } = req.query;
    const dateStr = `${year}-${month}`;
    
    const totalOB = db.prepare("SELECT COUNT(*) as count FROM ob_entries WHERE strftime('%Y-%m', created_at) = ? AND is_deleted = 0").get(dateStr) as any;
    const totalIncidents = db.prepare("SELECT COUNT(*) as count FROM incidents WHERE strftime('%Y-%m', created_at) = ? AND is_deleted = 0").get(dateStr) as any;
    const threats = db.prepare("SELECT threat_level, COUNT(*) as count FROM incidents WHERE strftime('%Y-%m', created_at) = ? AND is_deleted = 0 GROUP BY threat_level").all();
    const arms = db.prepare("SELECT COUNT(*) as count FROM arms_issuance WHERE strftime('%Y-%m', time_issued) = ? AND is_deleted = 0").get(dateStr) as any;
    const staff = db.prepare("SELECT COUNT(*) as count FROM staff_records WHERE command_id = ? AND is_deleted = 0").get(req.user.command) as any;
    const visitors = db.prepare("SELECT COUNT(*) as count FROM visitors WHERE strftime('%Y-%m', entry_time) = ? AND is_deleted = 0").get(dateStr) as any;
    const movements = db.prepare("SELECT COUNT(*) as count FROM movements WHERE strftime('%Y-%m', time_out) = ? AND is_deleted = 0").get(dateStr) as any;

    res.json({
      totalOB: totalOB.count,
      totalIncidents: totalIncidents.count,
      threats,
      armsCount: arms.count,
      staffCount: staff.count,
      visitorsCount: visitors.count,
      movementsCount: movements.count
    });
  });

  app.post("/api/ob", authenticate, auditLog('OB', 'CREATE'), (req: any, res) => {
    const { type, narration, status, attachment_data, subject, cross_reference_id, writer_service_number, is_important, authorized_by } = req.body;
    
    try {
      const result = db.transaction(() => {
        const now = new Date();
        const timestamp = now.toISOString();
        const year = now.getFullYear().toString();
        const month = (now.getMonth() + 1).toString().padStart(2, '0');
        const commandCode = req.user.command || 'HQ';
        
        // Get next sequence number for this command and year (Global Seq)
        const lastEntry = db.prepare(`
          SELECT sequence_number 
          FROM ob_entries 
          WHERE command_code = ? AND strftime('%Y', created_at) = ?
          ORDER BY sequence_number DESC 
          LIMIT 1
        `).get(commandCode, year) as any;
        
        const nextSeq = (lastEntry?.sequence_number || 0) + 1;
        const entryId = `${commandCode}/${year}/${nextSeq.toString().padStart(4, '0')}`;

        // Get next monthly sequence number
        const lastMonthlyEntry = db.prepare(`
          SELECT monthly_sequence 
          FROM ob_entries 
          WHERE command_code = ? AND strftime('%Y-%m', created_at) = ?
          ORDER BY monthly_sequence DESC 
          LIMIT 1
        `).get(commandCode, `${year}-${month}`) as any;
        
        const nextMonthlySeq = (lastMonthlyEntry?.monthly_sequence || 0) + 1;

        const result = db.prepare(`
          INSERT INTO ob_entries (
            entry_id, type, narration, status, created_by, attachment_data, 
            command_code, sequence_number, monthly_sequence, subject, 
            cross_reference_id, writer_service_number, is_important, authorized_by,
            created_at
          )
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
          entryId, type, narration, status || 'Routine', req.user.id, attachment_data || null, 
          commandCode, nextSeq, nextMonthlySeq, subject || 'NO SUBJECT', 
          cross_reference_id || null, writer_service_number || 'N/A', is_important ? 1 : 0, 
          authorized_by || null, timestamp
        );

        // Bidirectional Cross-Referencing
        if (cross_reference_id) {
          db.prepare("UPDATE ob_entries SET cross_reference_id = ? WHERE id = ?").run(result.lastInsertRowid, cross_reference_id);
        }

        return result;
      })();
      
      const newEntry = db.prepare("SELECT * FROM ob_entries WHERE id = ?").get(result.lastInsertRowid);
      broadcast({ type: 'NEW_OB_ENTRY', data: newEntry });
      res.json(newEntry);
    } catch (e) {
      console.error('OB Entry creation failed:', e);
      res.status(500).json({ error: "Failed to create OB entry. Please try again." });
    }
  });

  app.put("/api/ob/:id", authenticate, auditLog('OB', 'UPDATE', 'ob_entries'), (req: any, res) => {
    const { type, narration, status, attachment_data, subject, cross_reference_id, writer_service_number, is_important, correction_details, authorized_by } = req.body;
    
    // Check if entry belongs to a completed shift that has been approved/locked
    const entry = db.prepare("SELECT created_at FROM ob_entries WHERE id = ?").get(req.params.id) as any;
    if (entry) {
      const shift = db.prepare(`
        SELECT * FROM shifts 
        WHERE start_time <= ? AND (end_time >= ? OR end_time IS NULL)
        AND status = 'Completed'
      `).get(entry.created_at, entry.created_at) as any;
      
      if (shift && req.user.role !== 'Command Admin' && req.user.role !== 'Duty Officer') {
        return res.status(403).json({ error: "Cannot edit entries from completed shifts without DO/Admin approval." });
      }
    }

    db.prepare(`
      UPDATE ob_entries 
      SET type = ?, narration = ?, status = ?, attachment_data = ?, 
          subject = ?, cross_reference_id = ?, writer_service_number = ?, 
          is_important = ?, correction_details = ?, authorized_by = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ? AND is_deleted = 0
    `).run(
      type, narration, status || 'Routine', attachment_data || null, 
      subject, cross_reference_id || null, writer_service_number, 
      is_important ? 1 : 0, correction_details || null, authorized_by || null, req.params.id
    );
    
    const updatedEntry = db.prepare("SELECT * FROM ob_entries WHERE id = ?").get(req.params.id);
    broadcast({ type: 'UPDATE_OB_ENTRY', data: updatedEntry });
    res.json(updatedEntry);
  });

  app.get("/api/ob/:id/history", authenticate, (req: any, res) => {
    const logs = db.prepare(`
      SELECT a.*, u.full_name as user_name 
      FROM audit_logs a
      JOIN users u ON a.user_id = u.id
      WHERE a.module = 'OB' AND (a.details LIKE ? OR a.details LIKE ?)
      ORDER BY a.timestamp DESC
    `).all(`%"id":${req.params.id}%`, `%"id":"${req.params.id}"%`);
    res.json(logs);
  });

  // SITREP Aggregator
  app.get("/api/sitrep/data", authenticate, (req: any, res) => {
    const { period } = req.query; // hourly, daily, weekly
    let timeFilter = "datetime('now', '-24 hours')";
    if (period === 'hourly') timeFilter = "datetime('now', '-1 hour')";
    if (period === 'weekly') timeFilter = "datetime('now', '-7 days')";

    const incidents = db.prepare(`SELECT COUNT(*) as count, threat_level FROM incidents WHERE created_at >= ${timeFilter} AND is_deleted = 0 GROUP BY threat_level`).all();
    const movements = db.prepare(`SELECT COUNT(*) as count FROM movements WHERE time_out >= ${timeFilter} AND is_deleted = 0`).get();
    const vips = db.prepare(`SELECT officer_name, rank, purpose FROM vip_arrivals WHERE arrival_time >= ${timeFilter} AND is_deleted = 0`).all();
    const arms = db.prepare(`SELECT COUNT(*) as count FROM arms_issuance WHERE time_issued >= ${timeFilter} AND is_deleted = 0`).get();

    res.json({
      period,
      incidents,
      movementsCount: (movements as any).count,
      vips,
      armsIssuedCount: (arms as any).count,
      generatedAt: new Date().toISOString()
    });
  });

  // Movements
  app.get("/api/movements", authenticate, (req: any, res) => {
    const movements = db.prepare("SELECT * FROM movements WHERE is_deleted = 0 ORDER BY time_out DESC").all();
    res.json(movements);
  });

  app.post("/api/movements", authenticate, auditLog('MOVEMENTS', 'CREATE'), (req: any, res) => {
    const { officer_name, vehicle_id, destination } = req.body;
    const result = db.prepare(`
      INSERT INTO movements (officer_name, vehicle_id, destination, created_by)
      VALUES (?, ?, ?, ?)
    `).run(officer_name, vehicle_id, destination, req.user.id);
    
    const newMovement = db.prepare("SELECT * FROM movements WHERE id = ?").get(result.lastInsertRowid);
    broadcast({ type: 'NEW_MOVEMENT', data: newMovement });
    res.json(newMovement);
  });

  app.put("/api/movements/return/:id", authenticate, auditLog('MOVEMENTS', 'RETURN', 'movements'), (req: any, res) => {
    db.prepare(`
      UPDATE movements SET status = 'Returned', time_in = CURRENT_TIMESTAMP
      WHERE id = ? AND is_deleted = 0
    `).run(req.params.id);
    res.json({ success: true });
  });

  // Incidents
  app.get("/api/incidents", authenticate, (req: any, res) => {
    const incidents = db.prepare("SELECT * FROM incidents WHERE is_deleted = 0 ORDER BY created_at DESC").all();
    res.json(incidents);
  });

  app.post("/api/incidents", authenticate, auditLog('INCIDENTS', 'CREATE'), (req: any, res) => {
    const { category, threat_level, location, description, latitude, longitude } = req.body;
    const incidentId = `INC-${req.user.command}-${Date.now()}`;
    const result = db.prepare(`
      INSERT INTO incidents (incident_id, category, threat_level, location, description, latitude, longitude, created_by)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(incidentId, category, threat_level, location, description, latitude || null, longitude || null, req.user.id);
    
    const newIncident = db.prepare("SELECT * FROM incidents WHERE id = ?").get(result.lastInsertRowid);
    broadcast({ type: 'NEW_INCIDENT', data: newIncident });
    res.json(newIncident);
  });

  app.get("/api/incidents/heatmap", authenticate, (req: any, res) => {
    const data = db.prepare(`
      SELECT latitude, longitude, threat_level, category 
      FROM incidents 
      WHERE is_deleted = 0 AND latitude IS NOT NULL AND longitude IS NOT NULL
    `).all();
    res.json(data);
  });

  // Arms Inventory
  app.get("/api/arms", authenticate, (req: any, res) => {
    const arms = db.prepare(`
      SELECT ai.*, (SELECT id FROM arms_issuance WHERE inventory_id = ai.id AND time_returned IS NULL LIMIT 1) as active_issuance_id
      FROM arms_inventory ai 
      WHERE ai.is_deleted = 0
    `).all();
    res.json(arms);
  });

  app.post("/api/arms/issue", authenticate, checkPermission('manage_arms'), auditLog('ARMS', 'ISSUE'), (req: any, res) => {
    const { inventory_id, staff_id, quantity } = req.body;
    
    // Operational Control Logic
    const staff = db.prepare("SELECT * FROM staff_records WHERE id = ? AND is_deleted = 0").get(staff_id) as any;
    if (!staff) return res.status(400).json({ error: "Staff not found" });
    if (staff.status !== 'Active') return res.status(403).json({ error: "Staff is not Active" });
    if (staff.command_id !== req.user.command) return res.status(403).json({ error: "Staff not in this command" });
    
    db.transaction(() => {
      db.prepare("INSERT INTO arms_issuance (inventory_id, staff_id, quantity, issued_by) VALUES (?, ?, ?, ?)").run(inventory_id, staff_id, quantity || 1, req.user.id);
      db.prepare("UPDATE arms_inventory SET status = 'Issued' WHERE id = ?").run(inventory_id);
    })();
    res.json({ success: true });
  });

  app.post("/api/arms/return", authenticate, checkPermission('manage_arms'), auditLog('ARMS', 'RETURN'), (req: any, res) => {
    const { issuance_id } = req.body;
    db.transaction(() => {
      const issuance = db.prepare("SELECT inventory_id FROM arms_issuance WHERE id = ?").get(issuance_id) as any;
      db.prepare("UPDATE arms_issuance SET time_returned = CURRENT_TIMESTAMP WHERE id = ?").run(issuance_id);
      db.prepare("UPDATE arms_inventory SET status = 'Available' WHERE id = ?").run(issuance.inventory_id);
    })();
    res.json({ success: true });
  });

  // VIP Arrivals
  app.get("/api/vip", authenticate, (req: any, res) => {
    const arrivals = db.prepare("SELECT * FROM vip_arrivals WHERE is_deleted = 0 ORDER BY arrival_time DESC").all();
    res.json(arrivals);
  });

  app.post("/api/vip", authenticate, (req: any, res) => {
    const { officer_name, rank, purpose } = req.body;
    const result = db.prepare(`
      INSERT INTO vip_arrivals (officer_name, rank, purpose, created_by)
      VALUES (?, ?, ?, ?)
    `).run(officer_name, rank, purpose, req.user.id);
    broadcast({ type: 'NEW_VIP_ARRIVAL', data: result.lastInsertRowid });
    res.json({ success: true });
  });

  app.put("/api/vip/depart/:id", authenticate, auditLog('VIP', 'DEPART', 'vip_arrivals'), (req: any, res) => {
    db.prepare(`
      UPDATE vip_arrivals SET status = 'Departed', departure_time = CURRENT_TIMESTAMP
      WHERE id = ? AND is_deleted = 0
    `).run(req.params.id);
    res.json({ success: true });
  });

  // Visitors
  app.get("/api/visitors", authenticate, (req: any, res) => {
    const visitors = db.prepare("SELECT * FROM visitors WHERE is_deleted = 0 ORDER BY entry_time DESC").all();
    res.json(visitors);
  });

  app.post("/api/visitors", authenticate, (req: any, res) => {
    const { full_name, phone, id_number, escort_officer, is_blacklisted } = req.body;
    const result = db.prepare(`
      INSERT INTO visitors (full_name, phone, id_number, escort_officer, is_blacklisted, created_by)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(full_name, phone, id_number, escort_officer, is_blacklisted ? 1 : 0, req.user.id);
    res.json({ success: true });
  });

  app.put("/api/visitors/blacklist/:id", authenticate, auditLog('VISITORS', 'BLACKLIST', 'visitors'), (req: any, res) => {
    const { is_blacklisted } = req.body;
    db.prepare(`
      UPDATE visitors SET is_blacklisted = ?
      WHERE id = ? AND is_deleted = 0
    `).run(is_blacklisted ? 1 : 0, req.params.id);
    res.json({ success: true });
  });

  // Handovers
  app.get("/api/handovers", authenticate, (req: any, res) => {
    const handovers = db.prepare("SELECT * FROM handovers WHERE is_deleted = 0 ORDER BY timestamp DESC").all();
    res.json(handovers);
  });

  app.post("/api/handovers", authenticate, (req: any, res) => {
    const { incoming_officer_id, shift_summary, pending_issues, arms_status, incident_status } = req.body;
    const result = db.prepare(`
      INSERT INTO handovers (outgoing_officer_id, incoming_officer_id, shift_summary, pending_issues, arms_status, incident_status)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(req.user.id, incoming_officer_id, shift_summary, pending_issues, arms_status, incident_status);
    res.json({ success: true });
  });

  // Dashboard Stats
  app.get("/api/stats", authenticate, (req: any, res) => {
    const activeIncidents = db.prepare("SELECT COUNT(*) as count FROM incidents WHERE status != 'Closed' AND is_deleted = 0").get() as any;
    const activeMovements = db.prepare("SELECT COUNT(*) as count FROM movements WHERE status = 'Active' AND is_deleted = 0").get() as any;
    const armsIssued = db.prepare("SELECT COUNT(*) as count FROM arms_issuance WHERE time_returned IS NULL AND is_deleted = 0").get() as any;
    const pendingDispatches = db.prepare("SELECT COUNT(*) as count FROM ob_entries WHERE status = 'Dispatched' AND is_deleted = 0").get() as any;
    
    res.json({
      activeIncidents: activeIncidents.count,
      activeMovements: activeMovements.count,
      armsIssued: armsIssued.count,
      pendingDispatches: pendingDispatches.count,
      recentOB: db.prepare("SELECT * FROM ob_entries WHERE is_deleted = 0 ORDER BY created_at DESC LIMIT 5").all()
    });
  });

  // Users Management
  app.get("/api/users", authenticate, checkPermission('manage_users'), (req: any, res) => {
    const users = db.prepare(`
      SELECT u.id, u.username, u.full_name, u.command_id, u.last_login, r.name as role_name 
      FROM users u 
      JOIN roles r ON u.role_id = r.id 
      WHERE u.is_deleted = 0
    `).all();
    res.json(users);
  });

  app.post("/api/users", authenticate, checkPermission('manage_users'), auditLog('USERS', 'CREATE'), (req, res) => {
    const { username, password, full_name, role_id, command_id } = req.body;
    const hashedPassword = bcrypt.hashSync(password, 10);
    const result = db.prepare(`
      INSERT INTO users (username, password, full_name, role_id, command_id)
      VALUES (?, ?, ?, ?, ?)
    `).run(username, hashedPassword, full_name, role_id, command_id);
    res.json({ id: result.lastInsertRowid });
  });

  app.put("/api/users/:id", authenticate, checkPermission('manage_users'), auditLog('USERS', 'UPDATE', 'users'), (req, res) => {
    const { full_name, role_id, command_id } = req.body;
    db.prepare(`
      UPDATE users SET full_name = ?, role_id = ?, command_id = ?
      WHERE id = ? AND is_deleted = 0
    `).run(full_name, role_id, command_id, req.params.id);
    res.json({ success: true });
  });

  app.delete("/api/users/:id", authenticate, checkPermission('manage_users'), auditLog('USERS', 'DELETE'), (req, res) => {
    db.prepare("UPDATE users SET is_deleted = 1 WHERE id = ?").run(req.params.id);
    res.json({ success: true });
  });

  // Roles
  app.get("/api/roles", authenticate, (req: any, res) => {
    const roles = db.prepare("SELECT * FROM roles WHERE is_deleted = 0").all();
    res.json(roles);
  });

  // Suspects
  app.get("/api/suspects", authenticate, (req: any, res) => {
    const suspects = db.prepare("SELECT * FROM suspects WHERE is_deleted = 0 ORDER BY detention_date DESC").all();
    res.json(suspects);
  });

  app.post("/api/suspects", authenticate, auditLog('SUSPECTS', 'CREATE'), (req: any, res) => {
    const { full_name, alias, gender, age, offense, cell_number } = req.body;
    const result = db.prepare(`
      INSERT INTO suspects (full_name, alias, gender, age, offense, cell_number, created_by)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(full_name, alias, gender, age, offense, cell_number, req.user.id);
    res.json({ id: result.lastInsertRowid });
  });

  app.get("/api/suspects/:id/logs", authenticate, (req: any, res) => {
    const logs = db.prepare("SELECT * FROM suspect_logs WHERE suspect_id = ? ORDER BY timestamp DESC").all(req.params.id);
    res.json(logs);
  });

  app.post("/api/suspects/:id/logs", authenticate, auditLog('SUSPECTS', 'LOG'), (req: any, res) => {
    const { log_type, details } = req.body;
    db.prepare(`
      INSERT INTO suspect_logs (suspect_id, log_type, details, logged_by)
      VALUES (?, ?, ?, ?)
    `).run(req.params.id, log_type, details, req.user.id);
    res.json({ success: true });
  });

  app.put("/api/suspects/:id/status", authenticate, auditLog('SUSPECTS', 'UPDATE_STATUS', 'suspects'), (req: any, res) => {
    const { status } = req.body;
    db.prepare("UPDATE suspects SET status = ? WHERE id = ?").run(status, req.params.id);
    res.json({ success: true });
  });

  // Command & Control Status
  app.get("/api/command/status", authenticate, (req: any, res) => {
    const now = new Date();
    const hour = now.getHours();
    
    // Working hours 8am - 4pm (0800 - 1600)
    const isWorkingHours = hour >= 8 && hour < 16;
    
    const supervisorRole = isWorkingHours ? 'DSO' : 'Duty Officer (SIO I/II)';
    const supervisor = db.prepare(`
      SELECT u.full_name, r.name as role_name 
      FROM users u 
      JOIN roles r ON u.role_id = r.id 
      WHERE r.name = ? AND u.is_deleted = 0
      LIMIT 1
    `).get(supervisorRole) as any;

    const stationOfficer = db.prepare(`
      SELECT u.full_name, r.name as role_name 
      FROM users u 
      JOIN roles r ON u.role_id = r.id 
      WHERE r.name = 'Station Officer (ASO/CD)' AND u.is_deleted = 0
      LIMIT 1
    `).get() as any;

    res.json({
      isWorkingHours,
      supervisor: supervisor || { full_name: 'VACANT', role_name: supervisorRole },
      stationOfficer: stationOfficer || { full_name: 'VACANT', role_name: 'Station Officer (ASO/CD)' },
      timestamp: now.toISOString()
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
