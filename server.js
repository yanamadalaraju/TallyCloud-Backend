// require('dotenv').config();
// const express = require('express');
// const mysql = require('mysql2/promise');
// const bodyParser = require('body-parser');
// const cors = require('cors');

// const app = express();
// const port = process.env.PORT || 3001;

// // Middleware
// app.use(cors());
// app.use(bodyParser.json());

// // MySQL Connection Pool
// const pool = mysql.createPool({
//   host: process.env.DB_HOST || 'localhost',
//   user: process.env.DB_USER || 'root',
//   password: process.env.DB_PASSWORD || '',
//   database: process.env.DB_NAME || 'tally_cloud',
//   waitForConnections: true,
//   connectionLimit: 10,
//   queueLimit: 0
// });

// // Initialize Database (create table if not exists)
// async function initializeDatabase() {
//   try {
//     const connection = await pool.getConnection();
//     await connection.query(`
//       CREATE TABLE IF NOT EXISTS registrations (
//         id INT AUTO_INCREMENT PRIMARY KEY,
//         user_type VARCHAR(50) NOT NULL,
//         business_type VARCHAR(50) NOT NULL,
//         name VARCHAR(100) NOT NULL,
//         phone VARCHAR(20) NOT NULL,
//         email VARCHAR(100) NOT NULL,
//         pincode VARCHAR(10) NOT NULL,
//         created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
//         UNIQUE KEY unique_email (email)
//       )
//     `);
//     connection.release();
//     console.log('Database initialized successfully');
//   } catch (error) {
//     console.error('Database initialization failed:', error);
//     process.exit(1); // Exit if database setup fails
//   }
// }

// // Health Check Endpoint
// // Get all registrations
// // Get all registrations
// // app.get('/api/registrations', async (req, res) => {
// //   try {
// //     const connection = await pool.getConnection();
// //     const [rows] = await connection.query(`
// //       SELECT 
// //         id,
// //         name,
// //         email,
// //         phone,
// //         user_type,
// //         business_type,
// //         pincode,
// //         created_at
// //       FROM registrations
// //       ORDER BY created_at DESC
// //     `);
// //     connection.release();

// //     res.status(200).json(rows);
// //   } catch (error) {
// //     console.error('Error fetching registrations:', error);
// //     res.status(500).json({ error: 'Internal server error' });
// //   }
// // });

// // Get single registration
// app.get('/api/registrations/:id', async (req, res) => {
//   try {
//     const connection = await pool.getConnection();
//     const [rows] = await connection.query(
//       'SELECT * FROM registrations WHERE id = ?',
//       [req.params.id]
//     );
//     connection.release();

//     if (rows.length === 0) {
//       return res.status(404).json({ error: 'Registration not found' });
//     }

//     res.status(200).json(rows[0]);
//   } catch (error) {
//     console.error('Error fetching registration:', error);
//     res.status(500).json({ error: 'Internal server error' });
//   }
// });

// // Update registration
// app.put('/api/registrations/:id', async (req, res) => {
//   // Validate required fields
//   const requiredFields = ['name', 'email', 'phone', 'user_type', 'business_type', 'pincode'];
//   const missingFields = requiredFields.filter(field => !req.body[field]);
  
//   if (missingFields.length > 0) {
//     return res.status(400).json({ 
//       error: 'Missing required fields',
//       missingFields
//     });
//   }

//   // Validate email format
//   const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
//   if (!emailRegex.test(req.body.email)) {
//     return res.status(400).json({ error: 'Invalid email format' });
//   }

//   // Validate phone number
//   if (!/^\d{10,15}$/.test(req.body.phone)) {
//     return res.status(400).json({ error: 'Phone number must be 10-15 digits' });
//   }

//   try {
//     const { name, email, phone, user_type, business_type, pincode } = req.body;
//     const connection = await pool.getConnection();
    
//     // Check if email is being used by another registration
//     const [emailCheck] = await connection.query(
//       'SELECT id FROM registrations WHERE email = ? AND id != ?',
//       [email, req.params.id]
//     );
    
//     if (emailCheck.length > 0) {
//       connection.release();
//       return res.status(409).json({ error: 'Email already registered' });
//     }

//     const [result] = await connection.query(
//       `UPDATE registrations 
//        SET name = ?, email = ?, phone = ?, user_type = ?, business_type = ?, pincode = ?
//        WHERE id = ?`,
//       [name, email, phone, user_type, business_type, pincode, req.params.id]
//     );
//     connection.release();

//     if (result.affectedRows === 0) {
//       return res.status(404).json({ error: 'Registration not found' });
//     }

//     res.status(200).json({ 
//       success: true,
//       message: 'Registration updated'
//     });
//   } catch (error) {
//     console.error('Error updating registration:', error);
//     res.status(500).json({ error: 'Internal server error' });
//   }
// });

// // Registration Endpoint
// // app.post('/api/register', async (req, res) => {
// //   // Validate required fields
// //   const requiredFields = ['userType', 'businessType', 'name', 'phone', 'email', 'pincode'];
// //   const missingFields = requiredFields.filter(field => !req.body[field]);
  
// //   if (missingFields.length > 0) {
// //     return res.status(400).json({ 
// //       error: 'Missing required fields',
// //       missingFields
// //     });
// //   }

// //   // Validate email format
// //   const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// //   if (!emailRegex.test(req.body.email)) {
// //     return res.status(400).json({ error: 'Invalid email format' });
// //   }

// //   // Validate phone number (basic check for 10 digits)
// //   if (!/^\d{10,15}$/.test(req.body.phone)) {
// //     return res.status(400).json({ error: 'Phone number must be 10-15 digits' });
// //   }

// //   try {
// //     const { userType, businessType, name, phone, email, pincode } = req.body;
    
// //     const connection = await pool.getConnection();
// //     const [result] = await connection.query(
// //       `INSERT INTO registrations 
// //        (user_type, business_type, name, phone, email, pincode) 
// //        VALUES (?, ?, ?, ?, ?, ?)`,
// //       [userType, businessType, name, phone, email, pincode]
// //     );
// //     connection.release();

// //     res.status(201).json({ 
// //       success: true,
// //       message: 'Registration successful',
// //       registrationId: result.insertId
// //     });

// //   } catch (error) {
// //     console.error('Registration error:', error);
    
// //     if (error.code === 'ER_DUP_ENTRY') {
// //       return res.status(409).json({ error: 'Email already registered' });
// //     }
    
// //     res.status(500).json({ 
// //       error: 'Internal server error',
// //       details: process.env.NODE_ENV === 'development' ? error.message : undefined
// //     });
// //   }
// // });

// // Error Handling Middleware
// app.use((err, req, res, next) => {
//   console.error('Unhandled error:', err);
//   res.status(500).json({ error: 'Something went wrong' });
// });

// // Start Server
// async function startServer() {
//   try {
//     await initializeDatabase();
//     app.listen(port, () => {
//       console.log(`Server running on http://localhost:${port}`);
//       console.log(`Registration endpoint: POST http://localhost:${port}/api/register`);
//     });
//   } catch (error) {
//     console.error('Failed to start server:', error);
//     process.exit(1);
//   }
// }

// startServer();

// // Handle shutdown gracefully
// process.on('SIGTERM', () => {
//   console.log('SIGTERM received. Shutting down gracefully...');
//   pool.end(() => {
//     console.log('MySQL pool closed');
//     process.exit(0);
//   });
// });

// process.on('SIGINT', () => {
//   console.log('SIGINT received. Shutting down gracefully...');
//   pool.end(() => {
//     console.log('MySQL pool closed');
//     process.exit(0);
//   });
// });


require('dotenv').config();
const express = require('express');
const mysql = require('mysql2/promise');
const bodyParser = require('body-parser');
const cors = require('cors');
const nodemailer = require('nodemailer');


const app = express();
const port = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// MySQL Connection Pool
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'tally_cloud',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Initialize Database (create table if not exists)
async function initializeDatabase() {
  try {
    const connection = await pool.getConnection();
    await connection.query(`
      CREATE TABLE IF NOT EXISTS registrations (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_type VARCHAR(50) NOT NULL,
        business_type VARCHAR(50) NOT NULL,
        name VARCHAR(100) NOT NULL,
        phone VARCHAR(20) NOT NULL,
        email VARCHAR(100) NOT NULL,
        pincode VARCHAR(10) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE KEY unique_email (email)
      )
    `);
    connection.release();
    console.log('Database initialized successfully');
  } catch (error) {
    console.error('Database initialization failed:', error);
    process.exit(1);
  }
}

// Health Check Endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'healthy' });
});

// Get all registrations
app.get('/api/registrations', async (req, res) => {
  try {
    const connection = await pool.getConnection();
    const [rows] = await connection.query('SELECT * FROM registrations ORDER BY created_at DESC');
    connection.release();
    res.status(200).json(rows);
  } catch (error) {
    console.error('Error fetching registrations:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create new registration
// app.post('/api/registrations', async (req, res) => {
//   const requiredFields = ['user_type', 'business_type', 'name', 'phone', 'email', 'pincode'];
//   const missingFields = requiredFields.filter(field => !req.body[field]);
  
//   if (missingFields.length > 0) {
//     return res.status(400).json({ 
//       error: 'Missing required fields',
//       missingFields
//     });
//   }

//   const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
//   if (!emailRegex.test(req.body.email)) {
//     return res.status(400).json({ error: 'Invalid email format' });
//   }

//   if (!/^\d{10}$/.test(req.body.phone)) {
//     return res.status(400).json({ error: 'Phone number must be 10 digits' });
//   }

//   try {
//     const { user_type, business_type, name, phone, email, pincode } = req.body;
//     const connection = await pool.getConnection();
//     const [result] = await connection.query(
//       `INSERT INTO registrations 
//        (user_type, business_type, name, phone, email, pincode) 
//        VALUES (?, ?, ?, ?, ?, ?)`,
//       [user_type, business_type, name, phone, email, pincode]
//     );
//     connection.release();

//     res.status(201).json({ 
//       success: true,
//       message: 'Registration successful',
//       id: result.insertId
//     });
//   } catch (error) {
//     console.error('Registration error:', error);
//     if (error.code === 'ER_DUP_ENTRY') {
//       return res.status(409).json({ error: 'Email already registered' });
//     }
//     res.status(500).json({ error: 'Internal server error' });
//   }
// });

// Email transporter configuration
const transporter = nodemailer.createTransport({
  service: 'gmail', // or your email provider
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD
  }
});

//----------alert if same email id registered again
// Updated registration endpoint with email notification
// app.post('/api/registrations', async (req, res) => {
//   const requiredFields = ['user_type', 'business_type', 'name', 'phone', 'email', 'pincode'];
//   const missingFields = requiredFields.filter(field => !req.body[field]);
  
//   if (missingFields.length > 0) {
//     return res.status(400).json({ 
//       error: 'Missing required fields',
//       missingFields
//     });
//   }

//   const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
//   if (!emailRegex.test(req.body.email)) {
//     return res.status(400).json({ error: 'Invalid email format' });
//   }

//   if (!/^\d{10}$/.test(req.body.phone)) {
//     return res.status(400).json({ error: 'Phone number must be 10 digits' });
//   }

//   try {
//     const { user_type, business_type, name, phone, email, pincode } = req.body;
//     const connection = await pool.getConnection();
//     const [result] = await connection.query(
//       `INSERT INTO registrations 
//        (user_type, business_type, name, phone, email, pincode) 
//        VALUES (?, ?, ?, ?, ?, ?)`,
//       [user_type, business_type, name, phone, email, pincode]
//     );
//     connection.release();

//     // Send confirmation email
//     const mailOptions = {
//       from: process.env.EMAIL_USER,
//       to: email,
//       subject: 'Thank you for registering with Tally Cloud',
//       html: `
//         <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
//           <h2 style="color: #3a4aff;">Welcome to Tally Cloud!</h2>
//           <p>Dear ${name},</p>
//           <p>Thank you for registering with Tally Cloud. We're excited to have you on board!</p>
          
//           <div style="background-color: #f5f7ff; padding: 15px; border-radius: 5px; margin: 20px 0;">
//             <h3 style="color: #3a4aff;">Your Registration Details</h3>
//             <p><strong>Name:</strong> ${name}</p>
//             <p><strong>Email:</strong> ${email}</p>
//             <p><strong>Phone:</strong> ${phone}</p>
//             <p><strong>User Type:</strong> ${user_type.replace('-', ' ')}</p>
//             <p><strong>Business Type:</strong> ${business_type}</p>
//           </div>
          
//           <p>Our team will contact you shortly to help you get started with your Tally Cloud experience.</p>
//           <p>If you have any questions, please don't hesitate to contact our support team.</p>
          
//           <p>Best regards,<br>The Tally Cloud Team</p>
          
//           <div style="margin-top: 30px; font-size: 12px; color: #666;">
//             <p>This is an automated message. Please do not reply directly to this email.</p>
//           </div>
//         </div>
//       `
//     };

//     await transporter.sendMail(mailOptions);

//     res.status(201).json({ 
//       success: true,
//       message: 'Registration successful',
//       id: result.insertId
//     });
//   } catch (error) {
//     console.error('Registration error:', error);
//     if (error.code === 'ER_DUP_ENTRY') {
//       return res.status(409).json({ error: 'Email already registered' });
//     }
//     res.status(500).json({ error: 'Internal server error' });
//   }
// });

app.post('/api/registrations', async (req, res) => {
  const requiredFields = ['user_type', 'business_type', 'name', 'phone', 'email', 'pincode'];
  const missingFields = requiredFields.filter(field => !req.body[field]);
  
  if (missingFields.length > 0) {
    return res.status(400).json({ 
      error: 'Missing required fields',
      missingFields
    });
  }

  // Validate email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(req.body.email)) {
    return res.status(400).json({ error: 'Invalid email format' });
  }

  // Validate phone number (10 digits)
  if (!/^\d{10}$/.test(req.body.phone)) {
    return res.status(400).json({ error: 'Phone number must be 10 digits' });
  }

  try {
    const { user_type, business_type, name, phone, email, pincode } = req.body;
    const connection = await pool.getConnection();
    
    // Insert registration without checking for duplicates
    const [result] = await connection.query(
      `INSERT INTO registrations 
       (user_type, business_type, name, phone, email, pincode) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [user_type, business_type, name, phone, email, pincode]
    );
    connection.release();

    // Send confirmation email (even if it's a duplicate)
    try {
      const mailOptions = {
        from: process.env.EMAIL_USER,
        to: email,
        subject: 'Thank you for registering with Tally Cloud',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #3a4aff;">Welcome to Tally Cloud!</h2>
            <p>Dear ${name},</p>
            <p>Thank you for registering with Tally Cloud. We're excited to have you on board!</p>
            
            <div style="background-color: #f5f7ff; padding: 15px; border-radius: 5px; margin: 20px 0;">
              <h3 style="color: #3a4aff;">Your Registration Details</h3>
              <p><strong>Name:</strong> ${name}</p>
              <p><strong>Email:</strong> ${email}</p>
              <p><strong>Phone:</strong> ${phone}</p>
              <p><strong>User Type:</strong> ${user_type.replace('-', ' ')}</p>
              <p><strong>Business Type:</strong> ${business_type}</p>
            </div>
            
            <p>Our team will contact you shortly to help you get started with your Tally Cloud experience.</p>
            <p>If you have any questions, please don't hesitate to contact our support team.</p>
            
            <p>Best regards,<br>The Tally Cloud Team</p>
            
            <div style="margin-top: 30px; font-size: 12px; color: #666;">
              <p>This is an automated message. Please do not reply directly to this email.</p>
            </div>
          </div>
        `
      };

      await transporter.sendMail(mailOptions);
    } catch (emailError) {
      console.error('Email sending error:', emailError);
      // Continue with the response even if email fails
    }

    res.status(201).json({ 
      success: true,
      message: 'Registration successful',
      id: result.insertId
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update registration
app.put('/api/registrations/:id', async (req, res) => {
  const requiredFields = ['user_type', 'business_type', 'name', 'phone', 'email', 'pincode'];
  const missingFields = requiredFields.filter(field => !req.body[field]);
  
  if (missingFields.length > 0) {
    return res.status(400).json({ 
      error: 'Missing required fields',
      missingFields
    });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(req.body.email)) {
    return res.status(400).json({ error: 'Invalid email format' });
  }

  if (!/^\d{10,15}$/.test(req.body.phone)) {
    return res.status(400).json({ error: 'Phone number must be 10-15 digits' });
  }

  try {
    const { user_type, business_type, name, phone, email, pincode } = req.body;
    const connection = await pool.getConnection();
    
    const [emailCheck] = await connection.query(
      'SELECT id FROM registrations WHERE email = ? AND id != ?',
      [email, req.params.id]
    );
    
    if (emailCheck.length > 0) {
      connection.release();
      return res.status(409).json({ error: 'Email already registered' });
    }

    const [result] = await connection.query(
      `UPDATE registrations 
       SET user_type = ?, business_type = ?, name = ?, phone = ?, email = ?, pincode = ?
       WHERE id = ?`,
      [user_type, business_type, name, phone, email, pincode, req.params.id]
    );
    connection.release();

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Registration not found' });
    }

    res.status(200).json({ success: true, message: 'Registration updated' });
  } catch (error) {
    console.error('Error updating registration:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete registration
app.delete('/api/registrations/:id', async (req, res) => {
  try {
    const connection = await pool.getConnection();
    const [result] = await connection.query(
      'DELETE FROM registrations WHERE id = ?',
      [req.params.id]
    );
    connection.release();

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Registration not found' });
    }

    res.status(200).json({ success: true, message: 'Registration deleted' });
  } catch (error) {
    console.error('Error deleting registration:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});




// Start Server
async function startServer() {
  try {
    await initializeDatabase();
    app.listen(port, () => {
      console.log(`Server running on http://localhost:${port}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();