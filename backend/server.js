require('dotenv').config();
const express = require('express');
const cors = require('cors');

// --- Swagger Imports ---
const swaggerUI = require('swagger-ui-express');
const swaggerJsDoc = require('swagger-jsdoc');

const app = express();
const PORT = process.env.PORT || 5000;

// --- Middleware ---
app.use(cors());
app.use(express.json());

// --- Swagger Configuration (Pure JavaScript Method) ---
const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'PrimeTrade API',
      version: '1.0.0',
      description: 'API documentation for the PrimeTrade full-stack trading platform',
    },
    servers: [
      {
        url: 'http://localhost:5000',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
    paths: {
      '/api/auth/register': {
        post: {
          summary: 'Register a new user',
          tags: ['Auth'],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['name', 'email', 'password'],
                  properties: {
                    name: { type: 'string', example: 'Shrey Karmankar' },
                    email: { type: 'string', example: 'shrey@example.com' },
                    password: { type: 'string', example: 'supersecret123' }
                  }
                }
              }
            }
          },
          responses: {
            '201': { description: 'User registered successfully and JWT returned' },
            '400': { description: 'Validation error or user exists' }
          }
        }
      },
      '/api/auth/login': {
        post: {
          summary: 'Login an existing user',
          tags: ['Auth'],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['email', 'password'],
                  properties: {
                    email: { type: 'string', example: 'shrey@example.com' },
                    password: { type: 'string', example: 'supersecret123' }
                  }
                }
              }
            }
          },
          responses: {
            '200': { description: 'User logged in successfully and JWT returned' },
            '401': { description: 'Invalid credentials' }
          }
        }
      },
      '/api/trades': {
        post: {
          summary: 'Create a new trade',
          tags: ['Trades'],
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['symbol', 'trade_type', 'quantity', 'price'],
                  properties: {
                    symbol: { type: 'string', example: 'NVDA' },
                    trade_type: { type: 'string', example: 'BUY' },
                    quantity: { type: 'number', example: 5 },
                    price: { type: 'number', example: 850.50 }
                  }
                }
              }
            }
          },
          responses: {
            '201': { description: 'Trade executed successfully' },
            '400': { description: 'Validation error' },
            '401': { description: 'Not authorized, token failed' }
          }
        }
      },
      '/api/trades/user/{userId}': {
        get: {
          summary: 'Get all trades for a specific user',
          tags: ['Trades'],
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              in: 'path',
              name: 'userId',
              required: true,
              schema: { type: 'integer' },
              description: 'The ID of the user'
            }
          ],
          responses: {
            '200': { description: 'List of trades retrieved successfully' },
            '401': { description: 'Not authorized, token failed' }
          }
        }
      },
      '/api/trades/{id}': {
        delete: {
          summary: 'Cancel/Delete a specific trade',
          tags: ['Trades'],
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              in: 'path',
              name: 'id',
              required: true,
              schema: { type: 'integer' },
              description: 'The ID of the trade to delete'
            }
          ],
          responses: {
            '200': { description: 'Trade deleted successfully' },
            '404': { description: 'Trade not found or unauthorized' }
          }
        }
      }
    }
  },
  apis: [], // Left empty because we defined all paths manually above!
};

// --- Initialize Swagger ---
const swaggerDocs = swaggerJsDoc(swaggerOptions);
app.use('/api-docs', swaggerUI.serve, swaggerUI.setup(swaggerDocs));

// --- Mount API Routes ---
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/trades', require('./routes/tradeRoutes'));
app.use('/api/market', require('./routes/marketRoutes'));

// If you still have userRoutes, keep this line, otherwise it's safe to leave out:
// app.use('/api/users', require('./routes/userRoutes')); 

// --- Start Server ---
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`Swagger Docs available at http://localhost:${PORT}/api-docs`);
});