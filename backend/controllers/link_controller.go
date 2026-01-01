package controllers

import (
	"os"
	"shortener-backend/config"
	"shortener-backend/models"
	"shortener-backend/utils"
	"strconv"
	"time"

	"github.com/gofiber/fiber/v2"
	qrcode "github.com/skip2/go-qrcode"
)

type CreateLinkRequest struct {
	OriginalURL    string `json:"original_url"`
	CustomCode     string `json:"custom_code,omitempty"`
	ExpirationHours int   `json:"expiration_hours,omitempty"`
}

// Create Short Link
func CreateLink(c *fiber.Ctx) error {
	req := new(CreateLinkRequest)
	if err := c.BodyParser(req); err != nil {
		return c.Status(400).JSON(fiber.Map{"error": "Invalid request"})
	}

	if req.OriginalURL == "" {
		return c.Status(400).JSON(fiber.Map{"error": "URL is required"})
	}

	var shortCode string
	var err error

	// Check if custom code provided
	if req.CustomCode != "" {
		if !utils.ValidateCustomCode(req.CustomCode) {
			return c.Status(400).JSON(fiber.Map{
				"error": "Invalid custom code. Use 3-20 alphanumeric characters only",
			})
		}

		// Check if custom code already exists
		var existingLink models.Link
		if err := config.DB.Where("short_code = ?", req.CustomCode).First(&existingLink).Error; err == nil {
			return c.Status(400).JSON(fiber.Map{"error": "Custom code already taken"})
		}

		shortCode = req.CustomCode
	} else {
		// Generate random code
		shortCode, err = utils.GenerateUniqueShortCode(6)
		if err != nil {
			return c.Status(500).JSON(fiber.Map{"error": "Failed to generate short code"})
		}
	}

	// Calculate expiration
	var expiresAt *time.Time
	if req.ExpirationHours > 0 {
		expiry := time.Now().Add(time.Duration(req.ExpirationHours) * time.Hour)
		expiresAt = &expiry
	} else {
		// Default expiration from env
		defaultHours, _ := strconv.Atoi(os.Getenv("LINK_EXPIRATION_HOURS"))
		if defaultHours > 0 {
			expiry := time.Now().Add(time.Duration(defaultHours) * time.Hour)
			expiresAt = &expiry
		}
	}

	// Get user ID if authenticated
	var userID *uint
	if c.Locals("userID") != nil {
		uid := c.Locals("userID").(uint)
		userID = &uid
	}

	link := models.Link{
		ShortCode:   shortCode,
		OriginalURL: req.OriginalURL,
		UserID:      userID,
		ExpiresAt:   expiresAt,
		IsActive:    true,
	}

	if err := config.DB.Create(&link).Error; err != nil {
		return c.Status(500).JSON(fiber.Map{"error": "Failed to create link"})
	}

	baseURL := os.Getenv("BASE_URL")
	shortURL := baseURL + "/" + shortCode

	return c.Status(201).JSON(fiber.Map{
		"message":   "Link created successfully",
		"short_url": shortURL,
		"link":      link,
	})
}

// Get User's Links
func GetMyLinks(c *fiber.Ctx) error {
	userID := c.Locals("userID").(uint)

	var links []models.Link
	if err := config.DB.Where("user_id = ?", userID).
		Order("created_at DESC").
		Find(&links).Error; err != nil {
		return c.Status(500).JSON(fiber.Map{"error": "Failed to fetch links"})
	}

	baseURL := os.Getenv("BASE_URL")
	for i := range links {
		links[i].OriginalURL = baseURL + "/" + links[i].ShortCode
	}

	return c.JSON(fiber.Map{
		"links": links,
	})
}

// Get Link Analytics
func GetLinkAnalytics(c *fiber.Ctx) error {
	shortCode := c.Params("code")
	userID := c.Locals("userID").(uint)

	var link models.Link
	if err := config.DB.Where("short_code = ? AND user_id = ?", shortCode, userID).
		First(&link).Error; err != nil {
		return c.Status(404).JSON(fiber.Map{"error": "Link not found"})
	}

	// Get click logs
	var clicks []models.ClickLog
	config.DB.Where("link_id = ?", link.ID).
		Order("clicked_at DESC").
		Limit(100).
		Find(&clicks)

	return c.JSON(fiber.Map{
		"link":   link,
		"clicks": clicks,
	})
}

// Delete Link
func DeleteLink(c *fiber.Ctx) error {
	shortCode := c.Params("code")
	userID := c.Locals("userID").(uint)

	var link models.Link
	if err := config.DB.Where("short_code = ? AND user_id = ?", shortCode, userID).
		First(&link).Error; err != nil {
		return c.Status(404).JSON(fiber.Map{"error": "Link not found"})
	}

	if err := config.DB.Delete(&link).Error; err != nil {
		return c.Status(500).JSON(fiber.Map{"error": "Failed to delete link"})
	}

	return c.JSON(fiber.Map{
		"message": "Link deleted successfully",
	})
}

// Generate QR Code
func GenerateQRCode(c *fiber.Ctx) error {
	shortCode := c.Params("code")

	var link models.Link
	if err := config.DB.Where("short_code = ?", shortCode).First(&link).Error; err != nil {
		return c.Status(404).JSON(fiber.Map{"error": "Link not found"})
	}

	baseURL := os.Getenv("BASE_URL")
	shortURL := baseURL + "/" + shortCode

	// Generate QR code
	png, err := qrcode.Encode(shortURL, qrcode.Medium, 256)
	if err != nil {
		return c.Status(500).JSON(fiber.Map{"error": "Failed to generate QR code"})
	}

	c.Set("Content-Type", "image/png")
	return c.Send(png)
}