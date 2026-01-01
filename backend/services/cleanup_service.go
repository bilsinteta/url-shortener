package services

import (
	"log"
	"shortener-backend/config"
	"shortener-backend/models"
	"time"
)

// Background job to clean up expired links
func StartCleanupService() {
	ticker := time.NewTicker(1 * time.Hour) // Run every hour
	defer ticker.Stop()

	log.Println("🧹 Cleanup service started (runs every 1 hour)")

	for range ticker.C {
		cleanupExpiredLinks()
	}
}

func cleanupExpiredLinks() {
	now := time.Now()
	
	var expiredLinks []models.Link
	result := config.DB.Where("expires_at IS NOT NULL AND expires_at < ? AND is_active = true", now).
		Find(&expiredLinks)

	if result.Error != nil {
		log.Printf("❌ Error finding expired links: %v", result.Error)
		return
	}

	if len(expiredLinks) == 0 {
		log.Println("✅ No expired links to clean up")
		return
	}

	// Mark as inactive instead of deleting
	config.DB.Model(&models.Link{}).
		Where("expires_at IS NOT NULL AND expires_at < ? AND is_active = true", now).
		Update("is_active", false)

	log.Printf("🧹 Marked %d expired links as inactive", len(expiredLinks))
}