package controllers

import (
	"shortener-backend/config"
	"shortener-backend/models"
	"time"

	"github.com/gofiber/fiber/v2"
)

// Public Redirect (No Auth Required)
func RedirectToOriginalURL(c *fiber.Ctx) error {
	shortCode := c.Params("code")

	var link models.Link
	if err := config.DB.Where("short_code = ?", shortCode).First(&link).Error; err != nil {
		return c.Status(404).SendString("Link not found")
	}

	// Check if link is active
	if !link.IsActive {
		return c.Status(410).SendString("Link has been deactivated")
	}

	// Check if link is expired
	if link.ExpiresAt != nil && time.Now().After(*link.ExpiresAt) {
		return c.Status(410).SendString("Link has expired")
	}

	// Log the click (asynchronous to not block redirect)
	go logClick(&link, c)

	// Increment click count
	config.DB.Model(&link).UpdateColumn("click_count", link.ClickCount+1)

	// Redirect to original URL (302 = temporary redirect)
	return c.Redirect(link.OriginalURL, fiber.StatusFound)
}

// Log click details
func logClick(link *models.Link, c *fiber.Ctx) {
	clickLog := models.ClickLog{
		LinkID:    link.ID,
		IPAddress: c.IP(),
		UserAgent: c.Get("User-Agent"),
		Referer:   c.Get("Referer"),
		ClickedAt: time.Now(),
	}

	config.DB.Create(&clickLog)
}