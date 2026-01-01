package routes

import (
	"shortener-backend/controllers"
	"shortener-backend/middleware"

	"github.com/gofiber/fiber/v2"
)

func SetupRoutes(app *fiber.App) {
	api := app.Group("/api")

	// Auth Routes (Public)
	auth := api.Group("/auth")
	auth.Post("/register", controllers.Register)
	auth.Post("/login", controllers.Login)

	// Link Management (Protected - requires login)
	links := api.Group("/links", middleware.AuthRequired)
	links.Get("/", controllers.GetMyLinks)
	links.Post("/", controllers.CreateLink)
	links.Get("/:code/analytics", controllers.GetLinkAnalytics)
	links.Delete("/:code", controllers.DeleteLink)

	// QR Code (Public or Protected - with optional auth)
	api.Get("/qr/:code", middleware.OptionalAuth, controllers.GenerateQRCode)

	// Public Create Link (Optional - allow anonymous link creation)
	api.Post("/shorten", middleware.OptionalAuth, controllers.CreateLink)

	// Public Redirect (No Auth) - Must be last to avoid conflicts
	app.Get("/:code", controllers.RedirectToOriginalURL)
}
