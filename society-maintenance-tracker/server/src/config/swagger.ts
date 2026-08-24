import swaggerJSDoc from "swagger-jsdoc";

export const swaggerSpec = swaggerJSDoc({
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Society Maintenance Tracker API",
      version: "1.0.0"
    },
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT"
        }
      }
    },
    security: [{ bearerAuth: [] }],
    paths: {
      "/api/auth/register": {
        post: { summary: "Register a resident", tags: ["Auth"] }
      },
      "/api/auth/login": {
        post: { summary: "Login", tags: ["Auth"] }
      },
      "/api/auth/me": {
        get: { summary: "Current user", tags: ["Auth"] }
      },
      "/api/complaints": {
        get: { summary: "List complaints with role-aware filtering and pagination", tags: ["Complaints"] },
        post: { summary: "Create resident complaint with optional photo", tags: ["Complaints"] }
      },
      "/api/complaints/{id}": {
        get: { summary: "Get complaint details", tags: ["Complaints"] }
      },
      "/api/complaints/{id}/history": {
        get: { summary: "Get complaint status history", tags: ["Complaints"] }
      },
      "/api/complaints/{id}/priority": {
        patch: { summary: "Admin updates complaint priority", tags: ["Complaints"] }
      },
      "/api/complaints/{id}/status": {
        patch: { summary: "Admin updates complaint status and records history", tags: ["Complaints"] }
      },
      "/api/notices": {
        get: { summary: "List notices with important notices pinned", tags: ["Notices"] },
        post: { summary: "Admin creates notice", tags: ["Notices"] }
      },
      "/api/notices/{id}": {
        patch: { summary: "Admin updates notice", tags: ["Notices"] },
        delete: { summary: "Admin deletes notice", tags: ["Notices"] }
      },
      "/api/dashboard": {
        get: { summary: "Admin dashboard statistics", tags: ["Dashboard"] }
      }
    }
  },
  apis: []
});
