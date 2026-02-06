const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const readline = require('readline');

const dbPath = path.join(__dirname, 'database', 'mathlearn.db');
const db = new sqlite3.Database(dbPath);

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

console.log('Enrollment Cleanup Tool\n');
console.log('Options:');
console.log('1. Delete ALL enrollments');
console.log('2. Delete enrollments for a specific user (by email)');
console.log('3. Delete a specific enrollment (by ID)');
console.log('4. Cancel\n');

rl.question('Choose an option (1-4): ', (answer) => {
  switch(answer.trim()) {
    case '1':
      deleteAllEnrollments();
      break;
    case '2':
      rl.question('Enter user email: ', (email) => {
        deleteEnrollmentsByEmail(email.trim());
      });
      break;
    case '3':
      rl.question('Enter enrollment ID: ', (id) => {
        deleteEnrollmentById(id.trim());
      });
      break;
    case '4':
      console.log('Cancelled.');
      rl.close();
      db.close();
      break;
    default:
      console.log('Invalid option.');
      rl.close();
      db.close();
  }
});

function deleteAllEnrollments() {
  db.run('DELETE FROM enrollments', [], function(err) {
    if (err) {
      console.error('Error deleting enrollments:', err);
    } else {
      console.log(`Deleted ${this.changes} enrollment(s).`);
    }
    rl.close();
    db.close();
  });
}

function deleteEnrollmentsByEmail(email) {
  db.run(`
    DELETE FROM enrollments 
    WHERE user_id IN (SELECT id FROM users WHERE email = ?)
  `, [email], function(err) {
    if (err) {
      console.error('Error deleting enrollments:', err);
    } else {
      console.log(`Deleted ${this.changes} enrollment(s) for user ${email}.`);
    }
    rl.close();
    db.close();
  });
}

function deleteEnrollmentById(id) {
  db.run('DELETE FROM enrollments WHERE id = ?', [id], function(err) {
    if (err) {
      console.error('Error deleting enrollment:', err);
    } else {
      if (this.changes > 0) {
        console.log(`Deleted enrollment ${id}.`);
      } else {
        console.log(`Enrollment ${id} not found.`);
      }
    }
    rl.close();
    db.close();
  });
}
