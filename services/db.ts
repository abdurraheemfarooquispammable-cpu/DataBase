import { Student, Instructor, Course, Enrollment, Feedback, Log } from '../types';

declare global {
  interface Window {
    initSqlJs: any;
  }
}

class SQLiteService {
  db: any = null;
  ready: boolean = false;

  constructor() {
    this.init();
  }

  async init() {
    if (this.ready) return;

    try {
      const SQL = await window.initSqlJs({
        locateFile: (file: string) => `https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.8.0/${file}`
      });
      
      // Load from local storage if exists
      const savedDb = localStorage.getItem('coursepulse_sqlite_db');
      if (savedDb) {
        const uInt8Array = new Uint8Array(JSON.parse(savedDb));
        this.db = new SQL.Database(uInt8Array);
      } else {
        this.db = new SQL.Database();
        this.createSchema();
        this.seedData();
      }
      
      this.ready = true;
      console.log("SQLite Database Initialized");
    } catch (err) {
      console.error("Failed to initialize SQLite:", err);
    }
  }

  save() {
    if (!this.db) return;
    const data = this.db.export();
    const arr = Array.from(data);
    localStorage.setItem('coursepulse_sqlite_db', JSON.stringify(arr));
  }

  reset() {
    localStorage.removeItem('coursepulse_sqlite_db');
    window.location.reload();
  }

  createSchema() {
    const schema = `
      -- 1. Tables
      CREATE TABLE Student (
        student_id TEXT PRIMARY KEY,
        s_name TEXT NOT NULL,
        email TEXT,
        program TEXT,
        year TEXT,
        enrolled_on TEXT
      );

      CREATE TABLE Instructor (
        instructor_id TEXT PRIMARY KEY,
        i_name TEXT NOT NULL,
        email TEXT,
        designation TEXT,
        department TEXT,
        password TEXT
      );

      CREATE TABLE Admin (
        admin_id TEXT PRIMARY KEY,
        password TEXT
      );

      CREATE TABLE Courses (
        course_id TEXT PRIMARY KEY,
        instructor_id TEXT,
        c_name TEXT,
        credits INTEGER,
        semester INTEGER,
        FOREIGN KEY(instructor_id) REFERENCES Instructor(instructor_id)
      );

      CREATE TABLE Enrollment (
        std_id TEXT,
        co_id TEXT,
        semester INTEGER,
        year TEXT,
        grade TEXT,
        PRIMARY KEY (std_id, co_id),
        FOREIGN KEY(std_id) REFERENCES Student(student_id),
        FOREIGN KEY(co_id) REFERENCES Courses(course_id)
      );

      CREATE TABLE Feedback (
        feedback_id TEXT PRIMARY KEY,
        std_id TEXT,
        co_id TEXT,
        q1 INTEGER CHECK(q1 BETWEEN 1 AND 9),
        q2 INTEGER CHECK(q2 BETWEEN 1 AND 9),
        q3 INTEGER CHECK(q3 BETWEEN 1 AND 9),
        q4 INTEGER CHECK(q4 BETWEEN 1 AND 9),
        q5 INTEGER CHECK(q5 BETWEEN 1 AND 9),
        q6 INTEGER CHECK(q6 BETWEEN 1 AND 9),
        q7 INTEGER CHECK(q7 BETWEEN 1 AND 9),
        comments TEXT,
        date_submitted TEXT,
        masked_student_id TEXT,
        FOREIGN KEY(std_id) REFERENCES Student(student_id),
        FOREIGN KEY(co_id) REFERENCES Courses(course_id)
      );

      CREATE TABLE Logs (
        log_id INTEGER PRIMARY KEY AUTOINCREMENT,
        action TEXT,
        timestamp TEXT,
        details TEXT
      );

      -- 2. Triggers

      -- Trigger 1: Prevent Enrollment > 5
      CREATE TRIGGER check_enrollment_limit
      BEFORE INSERT ON Enrollment
      BEGIN
        SELECT CASE
          WHEN (SELECT COUNT(*) FROM Enrollment WHERE std_id = NEW.std_id) >= 5
          THEN RAISE(ABORT, 'Error: Student cannot enroll in more than 5 courses.')
        END;
      END;

      -- Trigger 2: Prevent Duplicate Feedback
      CREATE TRIGGER check_duplicate_feedback
      BEFORE INSERT ON Feedback
      BEGIN
        SELECT CASE
          WHEN (SELECT COUNT(*) FROM Feedback WHERE std_id = NEW.std_id AND co_id = NEW.co_id) > 0
          THEN RAISE(ABORT, 'Error: You have already submitted feedback for this course.')
        END;
      END;

      -- Trigger 3: Ensure Student is Enrolled
      CREATE TRIGGER check_is_enrolled
      BEFORE INSERT ON Feedback
      BEGIN
        SELECT CASE
          WHEN (SELECT COUNT(*) FROM Enrollment WHERE std_id = NEW.std_id AND co_id = NEW.co_id) = 0
          THEN RAISE(ABORT, 'Error: Student must be enrolled in the course to submit feedback.')
        END;
      END;

      -- Trigger 4: Auto-log Feedback Submission
      CREATE TRIGGER log_feedback_submission
      AFTER INSERT ON Feedback
      BEGIN
        INSERT INTO Logs (action, timestamp, details)
        VALUES ('FEEDBACK_SUBMITTED', datetime('now'), 'Feedback submitted for course ' || NEW.co_id);
      END;

      -- Trigger 5: Anonymize Student ID (Masking)
      CREATE TRIGGER anonymize_student_id
      AFTER INSERT ON Feedback
      BEGIN
         UPDATE Feedback 
         SET masked_student_id = 'ANON-' || hex(randomblob(4))
         WHERE feedback_id = NEW.feedback_id;
      END;

      -- Trigger 6: Log Admin Activity (Simulated on Insert to Courses for demo)
      CREATE TRIGGER log_course_creation
      AFTER INSERT ON Courses
      BEGIN
        INSERT INTO Logs (action, timestamp, details)
        VALUES ('COURSE_CREATED', datetime('now'), 'New course created: ' || NEW.course_id);
      END;

      -- Trigger 7: Prevent deletion of student with records
      CREATE TRIGGER prevent_student_delete
      BEFORE DELETE ON Student
      BEGIN
         SELECT CASE
            WHEN (SELECT COUNT(*) FROM Enrollment WHERE std_id = OLD.student_id) > 0
            THEN RAISE(ABORT, 'Cannot delete student with active enrollments.')
         END;
      END;
      
      -- Trigger 8: Validate Ratings (Redundant with CHECK but requested)
      CREATE TRIGGER validate_ratings
      BEFORE INSERT ON Feedback
      BEGIN
        SELECT CASE
          WHEN NEW.q1 < 1 OR NEW.q1 > 9 OR NEW.q7 < 1 OR NEW.q7 > 9
          THEN RAISE(ABORT, 'Ratings must be between 1 and 9.')
        END;
      END;

      -- 3. Views

      CREATE VIEW View_Instructor_Insights AS
      SELECT 
          c.course_id, 
          c.c_name, 
          c.instructor_id,
          COUNT(f.feedback_id) as response_count,
          ROUND(AVG((f.q1+f.q2+f.q3+f.q4+f.q5+f.q6+f.q7)/7.0), 1) as average_rating
      FROM Courses c
      LEFT JOIN Feedback f ON c.course_id = f.co_id
      GROUP BY c.course_id;

      CREATE VIEW View_Anonymous_Feedback AS
      SELECT 
          f.feedback_id,
          f.co_id,
          f.q1, f.q2, f.q3, f.q4, f.q5, f.q6, f.q7,
          f.comments,
          f.date_submitted,
          f.masked_student_id
      FROM Feedback f;
    `;
    this.db.run(schema);
  }

  seedData() {
    this.db.run("BEGIN TRANSACTION");
    
    // Admin
    this.db.run("INSERT INTO Admin VALUES ('admin', 'admin')");

    // Students
    for (let i = 0; i < 100; i++) {
      this.db.run("INSERT INTO Student VALUES (?, ?, ?, ?, ?, ?)", [
        `S${1000 + i}`, `Student ${i+1}`, `student${i+1}@uni.edu`, 'Computer Science', '2024', '2023-09-01'
      ]);
    }

    // Instructors
    for (let i = 0; i < 30; i++) {
      this.db.run("INSERT INTO Instructor VALUES (?, ?, ?, ?, ?, ?)", [
        `I${200 + i}`, `Dr. Instructor ${i+1}`, `instructor${i+1}@uni.edu`, 'Professor', 'Engineering', 'password123'
      ]);
    }

    // Courses
    const subjects = ['Database Systems', 'Algorithms', 'Web Development', 'AI Ethics', 'Calculus', 'Physics', 'Networking', 'Cybersecurity'];
    for (let i = 0; i < 50; i++) {
        const instructorId = `I${200 + (i % 30)}`;
        const subject = subjects[i % subjects.length];
        this.db.run("INSERT INTO Courses VALUES (?, ?, ?, ?, ?)", [
            `CS${300 + i}`, instructorId, `${subject} ${Math.floor(i/8)+1}`, 3, 1
        ]);
    }

    // Enrollment (Random 1-5 per student)
    // We do this carefully to avoid trigger violations during seeding, or we accept the constraint
    for (let i = 0; i < 100; i++) {
        const stdId = `S${1000 + i}`;
        const numCourses = Math.floor(Math.random() * 5) + 1;
        
        // Pick random courses
        const courseIndices = Array.from({length: 50}, (_, k) => k).sort(() => 0.5 - Math.random()).slice(0, numCourses);
        
        for (const cIdx of courseIndices) {
            const courseId = `CS${300 + cIdx}`;
            try {
                this.db.run("INSERT INTO Enrollment VALUES (?, ?, ?, ?, ?)", [
                    stdId, courseId, 1, '2024', 'A'
                ]);
            } catch (e) {
                // Ignore unique constraint or limit constraint hits during random seed
            }
        }
    }

    // Random Feedback (for 60% of enrollments)
    const enrollments = this.db.exec("SELECT * FROM Enrollment")[0]?.values || [];
    enrollments.forEach((row: any) => {
        const [stdId, coId] = row;
        if (Math.random() > 0.4) {
             const feedbackId = Math.random().toString(36).substring(7);
             const q = () => Math.floor(Math.random() * 9) + 1;
             const comments = Math.random() > 0.5 ? "Excellent course, very engaging!" : "The pacing was a bit fast.";
             try {
                this.db.run(`INSERT INTO Feedback (feedback_id, std_id, co_id, q1, q2, q3, q4, q5, q6, q7, comments, date_submitted) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [
                    feedbackId, stdId, coId, q(), q(), q(), q(), q(), q(), q(), comments, new Date().toISOString().split('T')[0]
                ]);
             } catch(e) {}
        }
    });

    this.db.run("COMMIT");
    this.save();
  }

  // --- PUBLIC API (Simulating Stored Procedures) ---

  // Procedure: Authenticate Student
  getStudent(id: string): Student | null {
    const res = this.db.exec("SELECT * FROM Student WHERE student_id = ?", [id]);
    if (!res.length) return null;
    const row = res[0].values[0];
    return {
      student_id: row[0] as string,
      s_name: row[1] as string,
      email: row[2] as string,
      program: row[3] as string,
      year: row[4] as string,
      enrolled_on: row[5] as string
    };
  }

  // Procedure: Authenticate Instructor
  getInstructor(id: string, pass: string): Instructor | null {
    const res = this.db.exec("SELECT * FROM Instructor WHERE instructor_id = ? AND password = ?", [id, pass]);
    if (!res.length) return null;
    const row = res[0].values[0];
    return {
      instructor_id: row[0] as string,
      i_name: row[1] as string,
      email: row[2] as string,
      designation: row[3] as string,
      department: row[4] as string
    };
  }

  // Procedure: Get Student Courses with Status
  getStudentCourses(std_id: string): any[] {
    const query = `
      SELECT c.*, 
             CASE WHEN f.feedback_id IS NOT NULL THEN 1 ELSE 0 END as feedbackSubmitted
      FROM Enrollment e
      JOIN Courses c ON e.co_id = c.course_id
      LEFT JOIN Feedback f ON e.std_id = f.std_id AND e.co_id = f.co_id
      WHERE e.std_id = ?
    `;
    const res = this.db.exec(query, [std_id]);
    if (!res.length) return [];
    
    return res[0].values.map((row: any) => ({
       course_id: row[0],
       instructor_id: row[1],
       c_name: row[2],
       credits: row[3],
       semester: row[4],
       feedbackSubmitted: row[5] === 1
    }));
  }

  // Procedure: Submit Feedback (Transactional)
  submitFeedback(std_id: string, co_id: string, ratings: any) {
    try {
        const feedbackId = Math.random().toString(36).substring(7);
        const date = new Date().toISOString().split('T')[0];
        
        this.db.run("BEGIN TRANSACTION");
        this.db.run(
            `INSERT INTO Feedback (feedback_id, std_id, co_id, q1, q2, q3, q4, q5, q6, q7, comments, date_submitted) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [feedbackId, std_id, co_id, ratings.q1, ratings.q2, ratings.q3, ratings.q4, ratings.q5, ratings.q6, ratings.q7, ratings.comments, date]
        );
        this.db.run("COMMIT");
        this.save();
    } catch (err: any) {
        this.db.run("ROLLBACK");
        // SQLite triggers raise errors that we can catch here
        throw new Error(err.message.replace('Error: ', '')); 
    }
  }

  // Procedure: Get Instructor Dashboard Data (Uses Views)
  getInstructorStats(instructor_id: string) {
    const query = `
        SELECT * FROM View_Instructor_Insights WHERE instructor_id = ?
    `;
    const res = this.db.exec(query, [instructor_id]);
    if (!res.length) return [];

    const stats = res[0].values.map((row: any) => ({
        course_id: row[0],
        c_name: row[1],
        instructor_id: row[2],
        responseCount: row[3],
        averageRating: row[4]
    }));

    // Attach comments and per-question breakdown (Requires standard query)
    return stats.map((stat: any) => {
        const commentsRes = this.db.exec(
            "SELECT comments, date_submitted, masked_student_id, q1, q2, q3, q4, q5, q6, q7 FROM View_Anonymous_Feedback WHERE co_id = ?", 
            [stat.course_id]
        );
        
        let comments: any[] = [];
        let qSums = [0,0,0,0,0,0,0];
        
        if (commentsRes.length) {
             commentsRes[0].values.forEach((r: any) => {
                 if (r[0]) comments.push({ text: r[0], date: r[1], maskedId: r[2] });
                 for(let k=0; k<7; k++) qSums[k] += r[3+k];
             });
        }
        
        const qAverages = stat.responseCount > 0 ? qSums.map(s => (s / stat.responseCount).toFixed(1)) : [];

        return {
            ...stat,
            comments,
            qAverages,
            averageRating: stat.averageRating || 'N/A'
        };
    });
  }

  // Procedure: Admin Data
  getAllStudents() {
      const res = this.db.exec("SELECT * FROM Student");
      if (!res.length) return [];
      return res[0].values.map((r: any) => ({
          student_id: r[0], s_name: r[1], email: r[2], program: r[3], year: r[4], enrolled_on: r[5]
      }));
  }

  getLogs() {
      const res = this.db.exec("SELECT * FROM Logs ORDER BY log_id DESC LIMIT 50");
      if (!res.length) return [];
      return res[0].values.map((r: any) => ({
          log_id: r[0], action: r[1], timestamp: r[2], details: r[3]
      }));
  }
}

export const db = new SQLiteService();
