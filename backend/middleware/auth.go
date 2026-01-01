package middleware

import (
	"shortener-backend/utils"
	"strings"

	"github.com/gofiber/fiber/v2"
)

func AuthRequired(c *fiber.Ctx) error {
	authHeader := c.Get("Authorization")
	if authHeader == "" {
		return c.Status(401).JSON(fiber.Map{
			"error": "Unauthorized: No token provided",
		})
	}

	tokenString := strings.Replace(authHeader, "Bearer ", "", 1)

	claims, err := utils.VerifyToken(tokenString)
	if err != nil {
		return c.Status(401).JSON(fiber.Map{
			"error": "Unauthorized: Invalid token",
		})
	}

	c.Locals("userID", claims.UserID)
	c.Locals("email", claims.Email)

	return c.Next()
}

// Optional Auth (doesn't fail if no token)
func OptionalAuth(c *fiber.Ctx) error {
	authHeader := c.Get("Authorization")
	if authHeader != "" {
		tokenString := strings.Replace(authHeader, "Bearer ", "", 1)
		claims, err := utils.VerifyToken(tokenString)
		if err == nil {
			c.Locals("userID", claims.UserID)
			c.Locals("email", claims.Email)
		}
	}
	return c.Next()
}