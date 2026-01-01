package main

import (
	"log"
	"os"
	"shortener-backend/config"
	"shortener-backend/models"
	"shortener-backend/routes"
	"shortener-backend/services"

	"github.com/gofiber/fiber/v2"
	"github.com/gofiber/fiber/v2/middleware/cors"
	"github.com/gofiber/fiber/v2/middleware/logger"
	"github.com/joho/godotenv"
)

func main() {
	// Load .env
	if err := godotenv.Load(); err != nil {
		log.Println("Warning: .env file not found")
	}

	// Connect DB
	config.ConnectDB()

	// Auto Migrate
	if err := config.DB.AutoMigrate(
		&models.User{},
		&models.Link{},
		&models.ClickLog{},
	); err != nil {
		log.Fatal("Failed to migrate database:", err)
	}
	log.Println("✅ Database migrated successfully!")

	// Start background cleanup service
	go services.StartCleanupService()

	// Initialize Fiber
	app := fiber.New(fiber.Config{
		ErrorHandler: func(c *fiber.Ctx, err error) error {
			return c.Status(500).JSON(fiber.Map{
				"error": err.Error(),
			})
		},
	})

	// Middleware
	app.Use(logger.New())
	app.Use(cors.New(cors.Config{
		AllowOrigins: "*",
		AllowHeaders: "Origin, Content-Type, Accept, Authorization",
	}))

	// Setup routes
	routes.SetupRoutes(app)

	// Health check
	app.Get("/", func(c *fiber.Ctx) error {
		return c.JSON(fiber.Map{
			"message": "URL Shortener API is running! 🚀",
			"version": "1.0.0",
			"docs":    "Use POST /api/shorten to create short links",
		})
	})

	// Start server
	port := os.Getenv("PORT")
	if port == "" {
		port = "8083"
	}

	log.Printf("🚀 Server running on http://localhost:%s", port)
	log.Printf("📎 Create short links: POST http://localhost:%s/api/shorten", port)
	if err := app.Listen(":" + port); err != nil {
		log.Fatal("Failed to start server:", err)
	}
}